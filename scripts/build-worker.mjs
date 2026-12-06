import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Sites static hosting doesn't apply _headers. Generate a self-contained
// Worker from exactly the public files used by the local static distributions.
const root = fileURLToPath(new URL("../", import.meta.url));
const mime = {
  ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript",
  ".css": "text/css", ".json": "application/json", ".hocon": "text/plain",
  ".md": "text/plain", ".txt": "text/plain",
};

async function collect(base, folder, files) {
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    if (entry.name.startsWith(".") && entry.name !== ".well-known") continue;
    const file = path.join(folder, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "server") await collect(base, file, files);
      continue;
    }
    const type = mime[path.extname(file)];
    if (entry.isFile() && type) {
      const route = "/" + path.relative(base, file).split(path.sep).join("/");
      files[route] = [type, await readFile(file, "utf8")];
    }
  }
}

for (const site of ["venue", "library"]) {
  const base = path.join(root, site, "dist");
  const files = Object.create(null);
  await collect(base, base, files);
  const handler = await readFile(new URL("./worker-handler.mjs", import.meta.url), "utf8");
  const output = path.join(base, "server");
  await mkdir(output, { recursive: true });
  await writeFile(path.join(output, "index.js"), "const files = " + JSON.stringify(files) + ";\n" + handler);
  console.log(site + ": built " + Object.keys(files).length + " public assets");
}
