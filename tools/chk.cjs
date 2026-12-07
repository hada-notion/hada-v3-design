const s = require("fs").readFileSync(process.argv[2], "utf8");
const m = s.match(/data-dc-script[^>]*>([\s\S]*?)<\/script>/);
try { new Function("DCLogic", m[1] + ";return Component"); console.log("syntax ok"); } catch (e) { console.log("ERR", e.message); }
for (const t of ["div", "span", "button", "textarea", "sc-if", "sc-for", "svg", "section", "nav", "aside"]) {
  const o = (s.match(new RegExp("<" + t + "[ >]", "g")) || []).length;
  const c = (s.match(new RegExp("</" + t + ">", "g")) || []).length;
  console.log(t, o, c);
}
console.log("emoji", /[\u{1F300}-\u{1FAFF}]/u.test(s));
