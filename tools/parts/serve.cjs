// node serve.cjs <dir> <port> — 정적 파일 서버(미리보기용)
const http = require("http"), fs = require("fs"), path = require("path");
const root = path.resolve(process.argv[2]), port = +process.argv[3] || 5177;
const T = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".json": "application/json" };
http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split("?")[0]); if (p.endsWith("/")) p += "index.html";
  const f = path.join(root, p); if (!f.startsWith(root)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end("없음"); } r.writeHead(200, { "Content-Type": T[path.extname(f)] || "application/octet-stream" }); r.end(b); });
}).listen(port, "127.0.0.1", () => console.log("serving", root, port));
