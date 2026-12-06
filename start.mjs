import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const venue = "http://127.0.0.1:4173";
const library = "http://localhost:4174";
const liveVenue = "https://workshop-ready-planner.taupecricket64.chatgpt.site";
const liveLibrary = "https://workshop-ready-library.taupecricket64.chatgpt.site";
const types = {".html":"text/html",".json":"application/json",".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",".hocon":"text/plain"};
const servers = [];
async function serve(site,port) {
  const base = path.join(root,site,"dist");
  const worker = process.argv.includes("--worker")
    ? (await import(pathToFileURL(path.join(base,"server/index.js")).href)).default
    : null;
  const server = createServer(async (req,res) => {
    try {
      let pathname = decodeURIComponent(new URL(req.url,"http://localhost").pathname);
      if (pathname.endsWith("/")) pathname += "index.html";
      const file = path.resolve(base,"." + pathname);
      if (!file.startsWith(base + path.sep)) {res.writeHead(403).end();return;}
      const type = types[path.extname(file)] || "application/octet-stream";
      const response = worker ? await worker.fetch(new Request(new URL(req.url,"http://localhost"), {method:req.method})) : null;
      const headers = response ? Object.fromEntries(response.headers) : {"Content-Type":type,"Access-Control-Allow-Origin":"*","Cache-Control":"no-store"};
      if (response && (response.status !== 200 || req.method === "HEAD")) {
        res.writeHead(response.status,headers).end();
        return;
      }
      let content = response ? await response.text() : await readFile(file);
      if (/^\/(?:index\.html|config\.js|agent-manifest\.json|\w+\.(?:network\.json|hocon))$/.test(pathname)) {
        content = content.toString().replaceAll(liveVenue,venue).replaceAll(liveLibrary,library);
      }
      res.writeHead(200,headers);
      res.end(content);
    } catch {res.writeHead(404).end("File unavailable");}
  });
  server.on("error", err => { console.error(site + ": " + err.message); process.exit(1); });
  server.listen(port,"127.0.0.1",() => console.log(site + " ready at " + (site === "venue" ? venue : library)));
  servers.push(server);
}
await Promise.all([serve("venue",4173),serve("library",4174)]);
process.on("SIGINT",() => servers.forEach(server => server.close()));

