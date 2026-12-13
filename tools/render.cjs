// usage: node render.cjs <file.dc.html> <out.png> [setup.cjs]   -- static render of renderVals() via headless Edge
const fs = require("fs"), cp = require("child_process"), path = require("path");
const f = process.argv[2], outPng = process.argv[3], setup = process.argv[4];
const s = fs.readFileSync(f, "utf8");
const m = s.match(/data-dc-script[^>]*>([\s\S]*?)<\/script>/);
class D { constructor(p) { this.props = p || {}; } setState(o) { this.state = Object.assign({}, this.state, o); } }
global.window = { innerWidth: 1920, addEventListener() {} }; global.document = { addEventListener() {}, getElementById() { return null; }, querySelector() { return null; } };
const C = new Function("DCLogic", m[1] + ";return Component")(D);
const c = new C({}); c.flash = c.flash || (() => {});
if (setup) require(path.resolve(setup))(c);
const v = c.renderVals();
const st = s.indexOf("<style>"), en = s.indexOf("</style>") + 8;
const tpl = s.slice(s.indexOf("</helmet>") + 9, s.indexOf("</x-dc>"));
const interp = `
function get(sc, p){ p=p.trim(); if(p==='false')return false; if(p==='true')return true; if(p==='null')return null; const parts=p.split('.'); let cur; const first=parts[0]; for(let i=sc.length-1;i>=0;i--){ if(sc[i]&&Object.prototype.hasOwnProperty.call(sc[i],first)){cur=sc[i][first];break;} } for(let i=1;i<parts.length&&cur!=null;i++)cur=cur[parts[i]]; return cur; }
function sub(str, sc){ return str.replace(/\\{\\{([^}]*)\\}\\}/g,(a,p)=>{const x=get(sc,p);return x==null?'':String(x);}); }
function expand(node, sc, out){
  if(node.nodeType===3){ out.appendChild(document.createTextNode(sub(node.nodeValue,sc))); return; }
  if(node.nodeType!==1) return;
  const tag=node.tagName.toLowerCase();
  if(tag==='sc-if'){ const x=get(sc,(node.getAttribute('value')||'').replace(/[{}]/g,'')); if(x) for(const ch of node.childNodes) expand(ch,sc,out); return; }
  if(tag==='sc-for'){ const list=get(sc,(node.getAttribute('list')||'').replace(/[{}]/g,''))||[]; const as=node.getAttribute('as'); for(const it of list){ const n={}; n[as]=it; for(const ch of node.childNodes) expand(ch,sc.concat([n]),out); } return; }
  const el=document.createElement(tag==='svg'||node.namespaceURI.indexOf('svg')>=0?'div':tag);
  let e2 = node.namespaceURI==='http://www.w3.org/2000/svg' ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
  for(const a of node.attributes){ if(/^on/i.test(a.name)||a.name.indexOf('hint-')===0) continue; let val=sub(a.value,sc); try{ e2.setAttribute(a.name,val);}catch(e){} }
  for(const ch of node.childNodes) expand(ch,sc,e2);
  out.appendChild(e2);
}
const root=document.getElementById('tpl'); const holder=document.getElementById('out');
for(const ch of root.content.childNodes) expand(ch,[VALS],holder);
document.title='done '+holder.getBoundingClientRect().height;
`;
const html = `<!doctype html><meta charset=utf-8>${s.slice(st, en)}<body style="margin:0"><template id="tpl">${tpl}</template><div id="out"></div><script>const VALS=${JSON.stringify(v).replace(/</g, "\\u003c")};${interp}</script>`;
const hf = path.join(path.dirname(outPng), path.basename(outPng, ".png") + ".html");
fs.writeFileSync(hf, html);
const r = cp.spawnSync(require("./browser-path.cjs").need(), ["--headless", ...require("./browser-path.cjs").extraArgs(), "--disable-gpu", "--hide-scrollbars", "--window-size=1920,1080", "--virtual-time-budget=3000", "--screenshot=" + outPng, "file:///" + hf.replace(/\\/g, "/")], { encoding: "utf8" });
console.log("shot", fs.existsSync(outPng) ? "ok" : "FAIL " + (r.stderr || "").slice(0, 200));
