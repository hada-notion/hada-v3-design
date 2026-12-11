// usage: node vsim.cjs <file> ; renders values, lists template ids missing from vals (excluding loop vars)
const fs = require("fs");
const f = process.argv[2]; const s = fs.readFileSync(f, "utf8");
const m = s.match(/data-dc-script[^>]*>([\s\S]*?)<\/script>/);
class D { constructor(p) { this.props = p || {}; } setState(o) { this.state = Object.assign({}, this.state, o); } }
global.window = { innerWidth: 1920, addEventListener() {} }; global.document = { addEventListener() {}, getElementById() { return null; }, querySelector() { return null; } };
const C = new Function("DCLogic", m[1] + ";return Component")(D);
const c = new C({}); c.flash = c.flash || (() => {});
let v; try { v = c.renderVals(); } catch (e) { console.log("RENDER THROW", e.stack.split("\n").slice(0, 4).join(" | ")); process.exit(1); }
const tpl = s.slice(s.indexOf("<x-dc>"), s.indexOf("</x-dc>"));
const ids = new Set([...tpl.matchAll(/\{\{\s*([A-Za-z_]\w*)/g)].map(x => x[1]));
const loops = new Set([...tpl.matchAll(/\bas="([A-Za-z_]\w*)"/g)].map(x => x[1]));
const miss = [...ids].filter(k => !loops.has(k) && !(k in v) && !["false", "true", "null"].includes(k));
console.log("keys", Object.keys(v).length, "missing:", miss.join(","));
global.__c = c; global.__v = v;
if (process.argv[3]) { const t = require(process.argv[3]); t(c, v); }
