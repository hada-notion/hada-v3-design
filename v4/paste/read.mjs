// 붙여 넣은 글 · 파일 읽기 — 표(줄 × 칸 글)로만 바꾼다. 화면 · 메뉴를 모르고, 파일은 이 기기 안에서만 읽는다.
//   textRows(글, 나누는 글자 = 탭) → [[칸 글 …] …] · 따옴표로 묶은 칸(줄 바꿈 · 나누는 글자가 든 칸)도 한 칸 · 맨 끝의 빈 줄 하나는 뺌
//   fileSheets(파일 이름, 바이트) → Promise [{ name, rows }](못 읽는 꼴이면 거절된 Promise) — .xlsx(시트마다) · .csv(쉼표 · 쌍반점 · 탭 / UTF-8 · EUC-KR)
// 원본: tools/menus/students/stu-block.js xlsxSheets(압축 풀기 · 시트 · 공유 글) · tools/parts/xlsx-lib.js xlText · xlTable. 다르게 한 곳: 화면 없이도 돌게 태그를 글로 읽음 · 날짜 꼴로 꾸민 칸은 일련번호 대신 날짜 글로
import { serialText } from "./values.mjs";

export function textRows(text, sep = "\t") {
  const s = String(text == null ? "" : text).replace(/^\ufeff/, ""), rows = []; if (s === "") return rows;
  const quoted = new RegExp('"([^"]*(?:""[^"]*)*)"(?=[' + sep + "\\r\\n]|$)", "y"), plain = new RegExp("[^" + sep + "\\r\\n]*", "y");
  let row = [], i = 0;
  for (;;) {
    quoted.lastIndex = plain.lastIndex = i; const q = s[i] === '"' ? quoted.exec(s) : null, m = q || plain.exec(s);
    row.push(q ? q[1].replace(/""/g, '"').replace(/\r\n?/g, "\n") : m[0]); i += m[0].length;
    if (s[i] === sep) { i++; continue; }
    rows.push(row); row = []; if (i >= s.length) return rows;
    i += s[i] === "\r" && s[i + 1] === "\n" ? 2 : 1; if (i >= s.length) return rows;
  }
}
const decode = (buf) => { try { return new TextDecoder("utf-8", { fatal: true }).decode(buf); } catch (e) { return new TextDecoder("euc-kr").decode(buf); } };
function csvRows(buf) { const s = decode(buf), one = s.split(/\r?\n/)[0], n = (c) => one.split(c).length; return textRows(s, n("\t") > 1 ? "\t" : n(";") > n(",") ? ";" : ","); }

// ── .xlsx = 압축 파일 속 글(XML) ──
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const plainText = (s) => s.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (all, d, x, n) => (d ? String.fromCodePoint(+d) : x ? String.fromCodePoint(parseInt(x, 16)) : ENT[n] || all));
const attr = (a, name) => { const m = new RegExp("(?:^|\\s)" + name + "\\s*=\\s*([\"'])(.*?)\\1").exec(a || ""); return m ? plainText(m[2]) : ""; };
/* 그 이름의 태그들 → [{ a 속성 글, x 속 글 }] */
const tags = (xml, name) => [...xml.matchAll(new RegExp("<(?:\\w+:)?" + name + "(\\s[^>]*?)?(?:/>|>([\\s\\S]*?)</(?:\\w+:)?" + name + "\\s*>)", "g"))].map((m) => ({ a: m[1] || "", x: m[2] || "" }));
const inner = (xml, name) => tags(xml, name).map((t) => plainText(t.x)).join("");
async function unzip(buf) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength), dec = new TextDecoder("utf-8"), ent = {};
  let eo = -1; for (let i = buf.length - 22; i >= Math.max(0, buf.length - 70000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eo = i; break; }
  if (eo < 0) throw new Error("압축 꼴이 아님");
  let p = dv.getUint32(eo + 16, true);
  for (let k = dv.getUint16(eo + 10, true); k > 0 && dv.getUint32(p, true) === 0x02014b50; k--) {
    const n = dv.getUint16(p + 28, true); ent[dec.decode(buf.subarray(p + 46, p + 46 + n)).replace(/^\//, "")] = { how: dv.getUint16(p + 10, true), size: dv.getUint32(p + 20, true), at: dv.getUint32(p + 42, true) };
    p += 46 + n + dv.getUint16(p + 30, true) + dv.getUint16(p + 32, true);
  }
  return async (name) => {
    const e = ent[name]; if (!e) return "";
    const at = e.at + 30 + dv.getUint16(e.at + 26, true) + dv.getUint16(e.at + 28, true), raw = buf.subarray(at, at + e.size);
    if (e.how === 0) return dec.decode(raw); if (e.how !== 8) throw new Error("모르는 압축");
    return dec.decode(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
  };
}
/* 꾸밈 번호 → 날짜 꼴인가(정해진 번호 또는 직접 적은 꼴에 y · m · d) */
function dateStyles(xml) {
  const own = Object.fromEntries(tags(xml, "numFmt").map((t) => [attr(t.a, "numFmtId"), attr(t.a, "formatCode").replace(/"[^"]*"|\[[^\]]*\]|\\./g, "")]));
  return tags(inner1(xml, "cellXfs"), "xf").map((t) => { const id = attr(t.a, "numFmtId"), n = +id; return own[id] != null ? /[yd]/i.test(own[id]) : (n >= 14 && n <= 17) || n === 22 || (n >= 27 && n <= 36) || (n >= 50 && n <= 58); });
}
const inner1 = (xml, name) => (tags(xml, name)[0] || { x: "" }).x;
async function xlsxSheets(buf) {
  const read = await unzip(buf), book = await read("xl/workbook.xml"), base = /^(1|true)$/.test(attr((tags(book, "workbookPr")[0] || {}).a, "date1904")) ? 1462 : 0, to = {}, out = [];
  tags(await read("xl/_rels/workbook.xml.rels"), "Relationship").forEach((t) => { const f = attr(t.a, "Target"); to[attr(t.a, "Id")] = f[0] === "/" ? f.slice(1) : "xl/" + f.replace(/^\.\//, ""); });
  const words = tags((await read("xl/sharedStrings.xml")).replace(/<(?:\w+:)?rPh[\s>][\s\S]*?<\/(?:\w+:)?rPh>/g, ""), "si").map((t) => inner(t.x, "t")), isDate = dateStyles(await read("xl/styles.xml"));   /* rPh = 읽는 법 글(값이 아님) */
  for (const sh of tags(book, "sheet")) {
    const xml = await read(to[attr(sh.a, "\\w+:id")] || ""), rows = []; if (!xml) continue;
    tags(xml, "row").forEach((r) => {
      const y = (+attr(r.a, "r") || rows.length + 1) - 1, line = [];
      tags(r.x, "c").forEach((c) => {
        const ref = /^[A-Z]+/.exec(attr(c.a, "r")), x = ref ? [...ref[0]].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1 : line.length, t = attr(c.a, "t"), v = inner(c.x, "v");
        line[x] = t === "s" ? words[+v] || "" : t === "inlineStr" ? inner(c.x, "t") : !t || t === "n" ? (v !== "" && isDate[+attr(c.a, "s")] && +v >= 1 ? serialText(+v + base) : /e/i.test(v) && !isNaN(v) ? String(Number(v)) : v) : v;
      });
      rows[y] = Array.from(line, (v) => v || "");
    });
    out.push({ name: attr(sh.a, "name"), rows: Array.from(rows, (r) => r || []) });
  }
  if (!out.length) throw new Error("시트가 없음");
  return out;
}
export async function fileSheets(name, buf) {
  if (/\.csv$/i.test(name)) return [{ name, rows: csvRows(buf) }];
  return xlsxSheets(buf);
}
