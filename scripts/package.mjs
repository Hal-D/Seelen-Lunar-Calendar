import { mkdirSync, cpSync, rmSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const version = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version;
const stage = join(root, "release/seelen-lunar-calendar");
const zipName = `seelen-lunar-calendar-v${version}.zip`;
const zipPath = join(root, "release", zipName);

rmSync(stage, { recursive: true, force: true });
mkdirSync(stage, { recursive: true });

for (const name of [
  "metadata.yml",
  "toolbar-plugin.yml",
  "index.html",
  "index.js",
  "index.css",
  "i18n",
]) {
  cpSync(join(root, "widget", name), join(stage, name), { recursive: true });
}
cpSync(join(root, "holidays.json"), join(stage, "holidays.json"));
cpSync(join(root, "README.md"), join(stage, "README.md"));
cpSync(join(root, "README.md"), join(root, "release/README.md"));

rmSync(zipPath, { force: true });
const script = `
import zipfile
from pathlib import Path
root = Path(${JSON.stringify(join(root, "release"))})
src = root / "seelen-lunar-calendar"
zip_path = root / ${JSON.stringify(zipName)}
with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as z:
    for p in src.rglob("*"):
        if p.is_file():
            z.write(p, p.relative_to(root))
`;
const zipped = spawnSync("python3", ["-c", script], { encoding: "utf8" });
if (zipped.status !== 0) {
  console.error(zipped.stderr);
  process.exit(zipped.status ?? 1);
}
console.log("packed", zipPath, "bytes", readFileSync(zipPath).length);
