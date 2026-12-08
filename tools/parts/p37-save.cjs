// node p37-save.cjs <dir> <port> — POST /save?n=name  → <dir>/<name>.html (CORS 열림, 로컬 전용)
const http = require("http"), fs = require("fs"), path = require("path");
const dir = path.resolve(process.argv[2]), port = +process.argv[3] || 5195;
fs.mkdirSync(dir, { recursive: true });
http.createServer((q, r) => {
  r.setHeader("Access-Control-Allow-Origin", "*");
  r.setHeader("Access-Control-Allow-Headers", "*");
  if (q.method === "OPTIONS") { r.writeHead(204); return r.end(); }
  const u = new URL(q.url, "http://x");
  if (q.method === "GET" && u.pathname === "/snap.js") { r.writeHead(200, { "Content-Type": "text/javascript" }); return r.end(fs.readFileSync(path.join(__dirname, "p37-snap.js"))); }
  if (q.method === "GET" && u.pathname.startsWith("/p/")) { const f = path.join(dir, path.basename(u.pathname)); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); return r.end(fs.readFileSync(f)); }
  const n = (u.searchParams.get("n") || "").replace(/[^\w.-]/g, "");
  if (q.method !== "POST" || !n) { r.writeHead(400); return r.end("bad"); }
  let b = ""; q.setEncoding("utf8"); q.on("data", (c) => (b += c));
  q.on("end", () => { fs.writeFileSync(path.join(dir, n + ".html"), b); console.log("saved", n, b.length); r.writeHead(200); r.end("ok " + b.length); });
}).listen(port, "127.0.0.1", () => console.log("save", dir, port));
