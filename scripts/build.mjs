import { build } from "esbuild";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

await build({
  entryPoints: [join(root, "src/main.js")],
  bundle: true,
  format: "esm",
  target: "es2022",
  platform: "browser",
  outfile: join(root, "widget/index.js"),
  minify: true,
  legalComments: "none",
});

console.log("built widget/index.js");
