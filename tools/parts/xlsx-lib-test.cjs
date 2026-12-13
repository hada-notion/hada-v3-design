// xlsx-lib(엑셀 · CSV 읽기/내보내기) 순수 함수 시험 — node tools/parts/xlsx-lib-test.cjs  (예시 데이터만)
const fs = require("fs"), path = require("path"), assert = require("assert");
const src = fs.readFileSync(path.join(__dirname, "xlsx-lib.js"), "utf8").replace(/^\s*\/\/ [○●].*$/gm, "");
const X = new (new Function("return class { " + src + " }")())();
(async () => {
  // CSV: 따옴표 · 줄바꿈 · "" · CRLF · BOM
  assert.deepStrictEqual(X.xlCsv('a,b\r\n"x,1","y ""q""\nz"\r\n'), [["a", "b"], ["x,1", 'y "q"\nz']]);
  // 닫히지 않은 따옴표: 읽기는 그대로 · 경고 한 줄(rows.warn = [{ line, msg }], 열거 안 됨 — 줄 배열 비교에 안 섞임)
  { const W = X.xlCsv('a,b\n1,"x\ny,z\n'); assert.deepStrictEqual(W, [['a', 'b'], ['1', 'x\ny,z\n']]); assert.strictEqual(W.warn.length, 1); assert.strictEqual(W.warn[0].line, 2); assert.ok(!X.xlCsv('a,b\n1,"ok"\n').warn); }
  // 붙여넣기(탭) · 세미콜론 · 쉼표 자동
  assert.deepStrictEqual(X.xlTable("이름\t학교\n가\t나"), [["이름", "학교"], ["가", "나"]]);
  assert.deepStrictEqual(X.xlTable("a;b\n1;2"), [["a", "b"], ["1", "2"]]);
  assert.deepStrictEqual(X.xlTable("﻿a,b\n1,2"), [["a", "b"], ["1", "2"]]);
  // 머리 · 몸통: 빈 줄 빼고 칸 수 맞춤
  const G = X.xlGrid([[" 이름 ", "학교"], [], ["가"], ["", ""]]); assert.deepStrictEqual(G, { head: ["이름", "학교"], body: [["가", ""]] });
  // 칸 맞춤: 같은 이름 · 비슷한 이름 · 지난번 · 겹침 막기
  const cols = [{ k: "name", t: "이름", req: 1, syn: ["성명"] }, { k: "sch", t: "학교" }];
  assert.deepStrictEqual(X.xlAuto(["성명", "학교", "학교"], cols, {}), { map: ["name", "sch", ""], how: ["비슷한 이름", "자동", ""] });
  assert.deepStrictEqual(X.xlAuto(["X"], cols, { x: "sch" }), { map: ["sch"], how: ["지난번대로"] });
  // 검사 · 다듬기
  const ck = { sch: (v) => (/중$/.test(v) ? { v, note: "ok" } : "학교 이름 꼴") };
  const c1 = X.xlCheck({ name: " ", sch: "가나" }, cols, ck); assert.deepStrictEqual([c1.e.name, c1.e.sch], ["비어 있음", "학교 이름 꼴"]);
  const c2 = X.xlCheck({ name: "가", sch: "예시중" }, cols, ck); assert.deepStrictEqual([c2.e, c2.note.sch], [{}, "ok"]);
  // 내보내기 → 다시 읽기
  const rows = [["이름", "메모"], ["가,나", '큰"따옴표'], ["줄\n바꿈", ""]];
  assert.deepStrictEqual(X.xlCsv(X.xlOut(rows, ",", true).replace(/^﻿/, "")).slice(0, 3), rows);
  assert.deepStrictEqual(X.xlCsv(X.xlOut(rows, "\t"), "\t").slice(0, 3), rows);
  assert.strictEqual(X.xlCol(0) + X.xlCol(25) + X.xlCol(26) + X.xlCol(701) + X.xlCol(702), "AZAAZZAAA");
  // 엑셀 파일 왕복(쓰기 → 읽기) · 특수 글자
  const wr = [["이름", "학교 & <반>"], ["예시 학생", "예시중"]], back = await X.xlRead(X.xlBook(wr, "양식"));
  assert.deepStrictEqual([back[0].name, back[0].rows], ["양식", wr]);
  // 진짜 엑셀이 만든 파일(있으면): 공유 문자열 · 빈 칸 · 압축(deflate)
  const real = process.argv[2]; if (real) { const r = await X.xlRead(new Uint8Array(fs.readFileSync(real))); console.log("읽음", real, JSON.stringify(r[0].rows.slice(0, 3))); }
  console.log("xlsx-lib 시험 통과");
})().catch((e) => { console.error(e); process.exit(1); });
