// usage: node live.cjs <file.dc.html> <out.html>  -- standalone interactive preview (no canvas runtime)
const fs = require("fs");
const f = process.argv[2], out = process.argv[3];
const s = fs.readFileSync(f, "utf8");
const m = s.match(/<script[^>]*data-dc-script[^>]*>([\s\S]*?)<\/script>/);
if (!m) { console.error("no script"); process.exit(1); }
const helm = s.slice(s.indexOf("<helmet>") + 8, s.indexOf("</helmet>"));
const tpl = s.slice(s.indexOf("</helmet>") + 9, s.indexOf("</x-dc>")).replace(/<script[^>]*data-dc-script[^>]*>[\s\S]*?<\/script>/, "");
const rt = `
class DCLogic { constructor(p){ this.props = p || {}; this.state = {}; } setState(o, cb){ this.state = Object.assign({}, this.state, typeof o === 'function' ? o(this.state) : o); schedule(); if (cb) setTimeout(cb, 0); } }
let C = null, comp = null, pend = false;
let composing = false;
document.addEventListener('compositionstart', () => { composing = true; }, true);
document.addEventListener('compositionend', () => { composing = false; schedule(); }, true);
function schedule(){ if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; if (composing) return; draw(); }); }
function get(sc, p){ p=p.trim(); if(p==='false')return false; if(p==='true')return true; if(p==='null')return null; const parts=p.split('.'); let cur; const first=parts[0]; for(let i=sc.length-1;i>=0;i--){ if(sc[i]&&Object.prototype.hasOwnProperty.call(sc[i],first)){cur=sc[i][first];break;} } for(let i=1;i<parts.length&&cur!=null;i++)cur=cur[parts[i]]; return cur; }
function sub(str, sc){ return str.replace(/\\{\\{([^}]*)\\}\\}/g,(a,p)=>{const x=get(sc,p);return x==null?'':String(x);}); }
function expand(node, sc, out){
  if(node.nodeType===3){ out.appendChild(document.createTextNode(sub(node.nodeValue,sc))); return; }
  if(node.nodeType!==1) return;
  const tag=node.tagName.toLowerCase();
  if(tag==='sc-if'){ const x=get(sc,(node.getAttribute('value')||'').replace(/[{}]/g,'')); if(x) for(const ch of node.childNodes) expand(ch,sc,out); return; }
  if(tag==='sc-for'){ const list=get(sc,(node.getAttribute('list')||'').replace(/[{}]/g,''))||[]; const as=node.getAttribute('as'); for(const it of list){ const n={}; n[as]=it; for(const ch of node.childNodes) expand(ch,sc.concat([n]),out); } return; }
  const e2 = node.namespaceURI==='http://www.w3.org/2000/svg' ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
  for(const a of node.attributes){
    if(a.name.indexOf('hint-')===0) continue;
    if(/^on/i.test(a.name)){ const fn=get(sc,a.value.replace(/[{}]/g,'')); if(typeof fn==='function'){ const ev=a.name.slice(2).toLowerCase(); e2.addEventListener(ev, (e)=>fn(e)); } continue; }
    const val=sub(a.value,sc);
    if(a.name==='checked'||a.name==='disabled'||a.name==='selected'){ if(val==='false'||val==='') continue; }
    try{ e2.setAttribute(a.name,val);}catch(e){}
    if(a.name==='value' && 'value' in e2) e2.value = val;
  }
  for(const ch of node.childNodes) expand(ch,sc,e2);
  out.appendChild(e2);
}
function pathOf(el, root){ const p=[]; while(el && el!==root){ const par=el.parentNode; if(!par) return null; p.unshift([].indexOf.call(par.childNodes, el)); el=par; } return el===root ? p : null; }
function byPath(root, p){ let el=root; for(const i of p){ if(!el||!el.childNodes[i]) return null; el=el.childNodes[i]; } return el; }
function draw(){
  const holder=document.getElementById('out');
  const ae=document.activeElement, ap=ae&&ae!==document.body?pathOf(ae,holder):null; let sel=null; try{ if(ap&&ae.selectionStart!=null) sel=[ae.selectionStart,ae.selectionEnd]; }catch(e){}
  const scr=[]; holder.querySelectorAll('*').forEach(n=>{ if(n.scrollTop||n.scrollLeft){ const p=pathOf(n,holder); if(p) scr.push([p,n.scrollTop,n.scrollLeft]); } });
  const v=comp.renderVals(); const frag=document.createElement('div');
  const root=document.getElementById('tpl'); for(const ch of root.content.childNodes) expand(ch,[v],frag);
  holder.innerHTML=''; while(frag.firstChild) holder.appendChild(frag.firstChild);
  for(const [p,t,l] of scr){ const n=byPath(holder,p); if(n){ n.scrollTop=t; n.scrollLeft=l; } }
  if(ap){ const n=byPath(holder,ap); if(n&&n.focus){ n.focus(); if(sel&&n.setSelectionRange) try{ n.setSelectionRange(sel[0],sel[1]); }catch(e){} } }
}
`;
const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>${(s.match(/<title>([^<]*)/) || [])[1] || "preview"}</title>${helm}</head><body style="margin:0"><template id="tpl">${tpl}</template><div id="out"></div><script>${rt}
C = (function(){ ${m[1]}; return Component; })();
comp = new C({}); if (comp.componentDidMount) setTimeout(()=>comp.componentDidMount(),0); draw();
</script></body></html>`;
fs.writeFileSync(out, html); console.log("ok", html.length);
