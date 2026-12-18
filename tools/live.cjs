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
function sub(str, sc){ if(str.indexOf('{{')<0) return str; return str.replace(/\\{\\{([^}]*)\\}\\}/g,(a,p)=>{const x=get(sc,p);return x==null?'':String(x);}); }
// light copy (vnode) first; real elements only where something changed
function expand(node, sc, out){
  if(node.nodeType===3){ out.push({t:3, src:node, x:sub(node.nodeValue,sc)}); return; }
  if(node.nodeType!==1) return;
  const tag=node.__tag||(node.__tag=node.tagName.toLowerCase());
  if(tag==='sc-if'){ const x=get(sc,(node.getAttribute('value')||'').replace(/[{}]/g,'')); if(x) for(const ch of node.childNodes) expand(ch,sc,out); return; }
  if(tag==='sc-part'){ const t=document.getElementById('scp-'+node.getAttribute('name')); if(t) for(const ch of t.content.childNodes) expand(ch,sc,out); return; }
  if(tag==='sc-for'){ const list=get(sc,(node.getAttribute('list')||'').replace(/[{}]/g,''))||[]; const as=node.getAttribute('as'); for(const it of list){ const n={}; n[as]=it; for(const ch of node.childNodes) expand(ch,sc.concat([n]),out); } return; }
  const v={t:1, src:node, tag, svg:node.namespaceURI==='http://www.w3.org/2000/svg', a:{}, h:null, k:[]};
  for(const a of node.attributes){
    if(a.name.indexOf('hint-')===0) continue;
    if(a.name.charCodeAt(0)===111 && a.name.charCodeAt(1)===110){ const fn=get(sc,a.value.replace(/[{}]/g,'')); if(typeof fn==='function') (v.h||(v.h={}))[a.name.slice(2).toLowerCase()]=fn; continue; }
    const val=sub(a.value,sc);
    if(a.name==='checked'||a.name==='disabled'||a.name==='selected'){ if(val==='false'||val==='') continue; }
    v.a[a.name]=val;
  }
  if('data-rk' in v.a) v.key=v.a['data-rk'];
  for(const ch of node.childNodes) expand(ch,sc,v.k);
  out.push(v);
}
function listen(el, ev){ if(!el.__ev) el.__ev={}; if(el.__ev[ev]) return; el.__ev[ev]=1; el.addEventListener(ev, function(e){ const f=el.__h&&el.__h[ev]; if(f) f(e); }); }
function create(v){
  if(v.t===3){ const n=document.createTextNode(v.x); n.__src=v.src; return n; }
  const e=v.svg?document.createElementNS('http://www.w3.org/2000/svg', v.tag):document.createElement(v.tag);
  for(const n in v.a){ try{ e.setAttribute(n, v.a[n]); }catch(x){} }
  e.__a=v.a; e.__h=v.h; e.__key=v.key; if(v.h) for(const ev in v.h) listen(e,ev);
  for(const k of v.k) e.appendChild(create(k));
  setVal(e, v); e.__src=v.src; return e;
}
function textOf(v){ let s=''; for(const k of v.k) if(k.t===3) s+=k.x; return s; }
function setVal(o, v){
  const t=v.tag;
  if(t==='textarea'){ const x=('value' in v.a)?v.a.value:textOf(v); if(o.value!==x) o.value=x; }
  else if(t==='select'){ let x=null; if('value' in v.a) x=v.a.value; else { for(const k of v.k) if(k.t===1&&('selected' in k.a)){ x=('value' in k.a)?k.a.value:textOf(k); break; } } if(x!=null&&o.value!==x) o.value=x; }
  else if(t==='input'){ if('value' in v.a&&o.value!==v.a.value) o.value=v.a.value; const c=('checked' in v.a); if(o.checked!==c) o.checked=c; }
}
// match children by template origin (src): a node shown/hidden by sc-if no longer shifts its siblings
// data-rk="<key>" on list rows: also match by key, so a sliding list (scrolling a big table) keeps each row's element
function morphKids(o, vk){ let j=0;
  for(const v of vk){ const oc=o.childNodes; let k=j;
    while(k<oc.length && (oc[k].__src!==v.src || oc[k].__key!==v.key)) k++;
    if(k>=oc.length){ o.insertBefore(create(v), oc[j]||null); j++; continue; }
    while(k>j){ o.removeChild(oc[j]); k--; }
    const a=oc[j]; j++;
    if(v.t===3){ if(a.nodeValue!==v.x) a.nodeValue=v.x; }
    else morphEl(a,v); }
  while(o.childNodes.length>j) o.removeChild(o.lastChild); }
// attributes are compared with what the template set last time, so direct style/class changes made by code (fade, hover marks) survive
function morphEl(o, v){
  const pa=o.__a||{};
  for(const n in pa) if(!(n in v.a)) o.removeAttribute(n);
  for(const n in v.a) if(pa[n]!==v.a[n]){ try{ o.setAttribute(n, v.a[n]); }catch(x){} }
  o.__a=v.a; o.__h=v.h; if(v.h) for(const ev in v.h) listen(o,ev);
  morphKids(o, v.k); setVal(o, v);
}
function pathOf(el, root){ const p=[]; while(el && el!==root){ const par=el.parentNode; if(!par) return null; p.unshift([].indexOf.call(par.childNodes, el)); el=par; } return el===root ? p : null; }
function byPath(root, p){ let el=root; for(const i of p){ if(!el||!el.childNodes[i]) return null; el=el.childNodes[i]; } return el; }
function draw(){
  const holder=document.getElementById('out');
  const ae=document.activeElement, ap=ae&&ae!==document.body?pathOf(ae,holder):null; let sel=null; try{ if(ap&&ae.selectionStart!=null) sel=[ae.selectionStart,ae.selectionEnd]; }catch(e){}
  const scr=[]; holder.querySelectorAll('*').forEach(n=>{ if(n.scrollTop||n.scrollLeft){ const p=pathOf(n,holder); if(p) scr.push([p,n.scrollTop,n.scrollLeft,n]); } });
  const v=comp.renderVals(); const vk=[];
  const root=document.getElementById('tpl'); for(const ch of root.content.childNodes) expand(ch,[v],vk);
  morphKids(holder, vk);
  for(const [p,t,l,was] of scr){ if(was.isConnected) continue; const n=byPath(holder,p); if(n){ n.scrollTop=t; n.scrollLeft=l; } }
  if(ap && !ae.isConnected){ const n=byPath(holder,ap); if(n&&n.focus){ n.focus(); if(sel&&n.setSelectionRange) try{ n.setSelectionRange(sel[0],sel[1]); }catch(e){} } }
}
`;
const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>${(s.match(/<title>([^<]*)/) || [])[1] || "preview"}</title>${helm}</head><body style="margin:0"><template id="tpl">${tpl}</template><div id="out"></div><script>${rt}
C = (function(){ ${m[1]}; return Component; })();
comp = new C({}); if (comp.componentDidMount) setTimeout(()=>comp.componentDidMount(),0); draw();
</script></body></html>`;
fs.writeFileSync(out, html); console.log("ok", html.length);
