import { build } from "esbuild";
import { createServer } from "node:http";
import { readFileSync, mkdirSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "release/screenshots");
mkdirSync(outDir, { recursive: true });

const previewJs = join(root, "dev/preview.js");
const previewCss = readFileSync(join(root, "widget/index.css"), "utf8");

await build({
  entryPoints: [join(root, "src/preview-entry.js")],
  bundle: true,
  format: "esm",
  target: "es2022",
  platform: "browser",
  outfile: previewJs,
  legalComments: "none",
});

const previewHtml = (query) => `<!DOCTYPE html>
<html lang="zh-CN" data-theme="${new URLSearchParams(query).get("theme") === "light" ? "light" : "dark"}">
<head>
  <meta charset="utf-8" />
  <style>
    html, body { margin: 0; background: ${new URLSearchParams(query).get("theme") === "light" ? "#d9d9d9" : "#0d0d0d"}; }
    ${previewCss}
    /* preview-only: system tokens that Seelen would inject */
    :root[data-theme="dark"] {
      color-scheme: dark;
      --slu-std-bg-color: oklch(21% 0 0);
      --slu-std-fg-color: oklch(92% 0 0);
      --slu-std-fg-secondary-color: oklch(79% 0 0);
      --slu-std-fg-muted-color: oklch(63% 0 0);
      --slu-std-ui-color: #0a84ff;
      --slu-std-ui-fg-color: #ffffff;
      --radius-m: 10px;
      --radius-s: 6px;
    }
    :root[data-theme="light"] {
      color-scheme: light;
      --slu-std-bg-color: #f4f4f4;
      --slu-std-fg-color: #1a1a1a;
      --slu-std-fg-secondary-color: #5c5c5c;
      --slu-std-fg-muted-color: #6b6b6b;
      --slu-std-ui-color: #0a84ff;
      --slu-std-ui-fg-color: #ffffff;
    }
    .stage { display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 36px; }
  </style>
</head>
<body>
  <div class="stage"><div id="app"><div id="root" class="slu-std-popover lunar-cal"></div></div></div>
  <script type="module" src="/dev/preview.js"></script>
</body>
</html>`;

const mime = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json" };
const server = createServer((req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  if (url.pathname === "/" || url.pathname === "/index.html") {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(previewHtml(url.search));
    return;
  }
  const file = join(root, url.pathname);
  try {
    const data = readFileSync(file);
    res.writeHead(200, { "content-type": mime[extname(file)] || "application/octet-stream" });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end("not found");
  }
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const port = server.address().port;

const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: "shell",
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none", "--hide-scrollbars"],
});

async function shot(query, name) {
  const page = await browser.newPage();
  await page.emulateMediaFeatures([
    { name: "prefers-color-scheme", value: query.includes("theme=light") ? "light" : "dark" },
  ]);
  await page.setViewport({ width: 520, height: 820, deviceScaleFactor: 2 });
  await page.goto(`http://127.0.0.1:${port}/${query}`, { waitUntil: "networkidle0" });
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 200));
  const el = await page.$(".lunar-cal");
  const dest = join(outDir, name);
  await el.screenshot({ path: dest, type: "png" });
  await page.close();
  console.log("wrote", dest);
}

await shot("?today=2026-11-26&select=2026-11-26&view=2026-11", "calendar-2026-11.png");
await shot("?today=2026-11-26&select=2026-02-17&view=2026-02", "calendar-2026-02.png");
await shot("?today=2026-11-26&select=2026-11-26&view=2026-11&theme=light", "calendar-2026-11-light.png");
await shot("?today=2027-02-06&select=2027-02-06&view=2027-02", "calendar-2027-02.png");

await browser.close();
server.close();
