// 부품 장 끝 카드 둘('쓰는 곳' · '입력 값 규격') 공용 함수 (대표 261213 "부품에 집중 — 모든 장에 두 표")
// 쓰는 법: gen-pNN.cjs 끝에서 `const T = require("./sheet-tail.cjs"); … T.tail({ id, no:["07","08"], sources, check, vals, note })`을 부르고, 돌려받은 글을 카드 목록 끝에 붙인다.
//   id      = "C-P14" 같은 장 번호(sheet-parts.json의 줄 이름)
//   no      = 끝 카드 두 개의 번호(그 장 마지막 카드 다음 두 번호)
//   sources = 그림을 그리는 부품 원본(파일 · 함수 이름) 글 목록 — 코드에서 읽어 적을 것
//   check   = [{ file: "tools/…", names?: [...] }] 입력 값 규격 이름이 실제 그 파일들 글에 있는지 만들 때 확인(없으면 멈춤 — 코드에 없는 값을 적지 않게)
//   vals    = [[이름, 형, 예, 뜻]…] 그 부품이 실제로 받는 값(함수 인자 · 템플릿 {{값}} · 엔진 값)
//   note    = 규격 위 한 줄(선택) · notAvail = 앱에 아직 없는 부품(선택)
// 표 꼴은 gen-a-lib(specCard)와 같고, 색은 values.json 이름만(장에 hex를 새로 쓰지 않음). 쓰는 화면은 sheet-parts.json 그 장 줄 × rebuild --where 출처 표(build-viewer와 같은 계산).
// 산출물에 data-tail 표지를 남김 — tail-check.cjs가 이 표지로 두 카드 없는 장을 셈.
const fs = require("fs"), path = require("path");
const A = require("./gen-a-lib.cjs");
const { C, esc, SUB, LINE, WHITE, WELL, ACC, BODY, INK } = A;
const ROOT = path.join(__dirname, "..", "..");

const code = (k) => `<code style="font-family:ui-monospace,Consolas,monospace;font-size:12px;background:${WELL};padding:1px 5px;border-radius:4px">${esc(k)}</code>`;
const tx = `font-size:13px;line-height:1.8;color:${BODY}`;
const shell = (tag, n, t, inner) => `<section data-tail="${tag}" style="grid-column:1 / -1;width:100%;box-sizing:border-box;background:${WHITE};border:1px solid ${LINE};border-radius:16px;padding:24px 28px;display:flex;flex-direction:column;gap:12px;color:${INK}"><div style="display:flex;align-items:baseline;gap:10px"><span style="font-size:13px;font-weight:700;color:${ACC}">${n}</span><span style="font-size:17px;font-weight:700">${t}</span></div>${inner}</section>`;

// 입력 값 규격 이름이 코드에 있는지 확인: 이름 첫 낱말(영문 · 숫자 · _ · $)을 뽑아 check 파일 글에서 찾음
const verify = (id, vals, check) => {
  if (!check || !check.length) throw new Error(id + ": check(원본 파일)가 없음 — 입력 값 규격은 코드에서 읽어 확인할 것");
  const src = check.map((c) => fs.readFileSync(path.join(ROOT, c.file), "utf8")).join("\n");
  const miss = [];
  for (const r of vals) for (const w of String(r[0]).split(/\s*[·,/]\s*|\s+/).map((x) => (x.match(/^[A-Za-z_$][\w$]*/) || [""])[0]).filter(Boolean)) if (!new RegExp("(^|[^\\w$])" + w.replace(/\$/g, "\\$") + "([^\\w$]|$)").test(src)) miss.push(w);
  if (miss.length) throw new Error(id + ": 입력 값 이름이 원본 코드에 없음 — " + [...new Set(miss)].join(", "));
};

function tail(o) {
  if (!o.id || !o.no || o.no.length !== 2) throw new Error("tail: id · no[2] 필요");
  if (!o.vals || !o.vals.length) throw new Error(o.id + ": 입력 값 규격 vals 비어 있음");
  verify(o.id, o.vals, o.check);
  const u = A.usesOf(o.id), wr = o.sources || [];
  const uses = `<div style="${tx}"><b>부품 원본</b> · ${wr.length ? wr.map(esc).join("<br>") : "—"}</div>`
    + `<div style="${tx}"><b>쓰는 곳 연결</b> (tools/parts/sheet-parts.json · ${esc(o.id)}) · ${u.keys.length ? u.keys.map(code).join(" ") : "연결 안 적힘"}</div>`
    + `<div style="${tx}"><b>쓰는 화면</b> (node tools/rebuild.cjs --where) · ${u.scope === "전부" ? "모든 화면(" + u.list.length + "개)" : u.scope === "엔진" ? "엔진 바탕 표 화면 전부(" + u.list.length + "개)" : u.list.length + "개"}${u.list.length ? " — " + u.list.map(code).join(" ") : " — 없음"}</div>`
    + (u.notes.length ? `<div style="font-size:12px;color:${SUB};line-height:1.7">${u.notes.map(esc).join("<br>")}</div>` : "")
    + (o.notAvail && o.notAvail.length ? `<div style="${tx}"><b>앱에 아직 없음</b> (추측으로 새로 그리지 않음) · ${o.notAvail.map(esc).join(" · ")}</div>` : "");
  return shell("쓰는 곳", o.no[0], "쓰는 곳", uses) + "\n" + shell("입력 값 규격", o.no[1], "입력 값 규격" + (o.title ? " — " + esc(o.title) : ""), (o.note ? `<div style="${tx}">${o.note}</div>` : "") + A.spec4(o.vals));
}
module.exports = { tail, verify };
