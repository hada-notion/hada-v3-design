// node gen-p62.cjs <out> [높이] — C-P62 속성 새 종류 넷: 사람 · 전화 · 사진 · 파일 (모듈 기획 1-11 · 1-13 · 1-14, 2-1 mod-prop-types 261214)
// 그림 = 앱 원본 tools/parts/tpl/phone-cell.html · file-cell.html을 복사 없이 읽고, 값은 tools/menus/parts/prop-lib.js(propPhVals · propFileCell · propPersonShow)가 만든 그대로. 예시 데이터만.
// 사람 칸은 따로 마크업 조각이 없음(값 · 모양 규칙만 — 표 칸 그림은 칩 · 아바타 부품) → 규칙 표로 보임.
const fs = require("fs"), path = require("path"), L = require("./parts-f-lib.cjs"), { C, esc, tpl, card, tbl, endCards, valRows, page, VAL } = L;
const A = require("./gen-a-lib.cjs");
global.window = { HADA_FEATHER: eval("(" + fs.readFileSync(path.join(__dirname, "../icons-feather.js"), "utf8").replace(/^[\s\S]*?window\.HADA_FEATHER = /, "").replace(/;\s*$/, "") + ")") };
const E = A.engine(["prop-lib"]);
// 값 이름표(⟦값:이름⟧) → 값: 색 · 간격 · 모서리 · 글자 모두(tpl()은 색만 읽음)
const LOOK = (n) => { if (n === "강조") return VAL.강조.강조; for (const g of ["색", "간격", "모서리", "글자"]) if (VAL[g] && n in VAL[g]) return VAL[g][n]; throw new Error("값 이름 없음: " + n); };
const RV = (t) => t.replace(/⟦값:([^⟧]+)⟧/g, (m, n) => LOOK(n));
const RAW = (n) => RV(fs.readFileSync(path.join(__dirname, "tpl", n + ".html"), "utf8").replace(/\n$/, ""));
const PH = RAW("phone-cell"), FC = RAW("file-cell");
const rename = (t, from, to) => t.replace(new RegExp("\\{\\{" + from + "\\.", "g"), "{{" + to + ".");
const vals = { accent: VAL.강조.강조 };
const box = (inner, cap, w = 300) => `<div style="display:flex;flex-direction:column;gap:8px;width:${w}px"><div style="border:1px solid ${C("회색-3")};border-radius:⟦값:모서리-기본⟧px;background:${C("회색-1")};padding:10px 12px;min-height:34px;display:flex;align-items:center">${inner}</div><span style="font-size:12px;line-height:1.5;color:${C("회색-6")}">${cap}</span></div>`;
const row = (arr) => `<div style="display:flex;flex-wrap:wrap;gap:20px 24px;align-items:flex-start">${arr.join("")}</div>`;
const noop = () => {};

// ── 전화(1-13): 저장 = 숫자만 · 표시 = 하이픈 · 가림 · 문자 단추(바로 안 보내고 확인창)
const phCols = { plain: { name: "전화" }, mask: { name: "전화", mask: true } };
const phEx = [
  ["p0", "기본 — 010-0000-0000 꼴", phCols.plain, "01012345678", { phone: false }, false],
  ["p1", "마우스 올림(폰이면 tel: 링크) — 전화 · 문자 단추", phCols.plain, "01012345678", { phone: true }, true],
  ["p2", "가림 — 가운데 네 자리 별, 권한 있는 사람만 [보기]", phCols.mask, "01012345678", { can: true }, true],
  ["p3", "가림 · 권한 없음 — 단추 없음", phCols.mask, "01012345678", { can: false }, true],
  ["p4", "꼴이 안 맞음 — 저장은 받고 옆에 주황 점(확인 필요)", phCols.plain, "0212345", {}, false],
  ["p5", "10자리(010-000-0000)", phCols.plain, "0101234567", {}, false],
];
phEx.forEach(([p, , c, v, o, act]) => { vals[p] = Object.assign(E.propPhVals(c, v, o), { act }); });
const c01 = card("01", "전화 칸 — 숫자만 저장 · 보일 때 꼴 맞춤", row(phEx.map(([p, cap]) => box(rename(PH, "ph", p), cap))),
  { sub: "마크업 = tools/parts/tpl/phone-cell.html(값 <code>ph</code>) · 값 = <code>propPhVals(칸, 값, { can, seen, phone })</code>(prop-lib.js). 저장은 숫자만 · 하이픈 없이(+82는 0으로), 문자 단추는 바로 보내지 않고 발송 확인 창을 엶. 아이콘 Feather phone · message-square · eye." });

// ── 사진 · 파일(1-14)
const stu = { name: "이름 A" };
const fcEx = [
  ["f0", "사진 있음 — 작은 정사각(모서리-작은)", { name: "사진", type: "img" }, "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32'><rect width='32' height='32' fill='%23D8D5CE'/></svg>", stu, {}],
  ["f1", "사진 없음 — 이름 첫 글자", { name: "사진", type: "img" }, "", stu, {}],
  ["f2", "사람 사진 — 둥근 모서리(모서리-둥근)", { name: "사진", type: "img" }, "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32'><rect width='32' height='32' fill='%23D8D5CE'/></svg>", stu, { person: true }],
  ["f3", "읽기 실패 — 그림 아이콘 + 안내", { name: "사진", type: "img" }, "x.png", stu, { broken: true }],
  ["f4", "읽는 중 — 빈 바탕", { name: "사진", type: "img" }, "x.png", stu, { loading: true }],
  ["f5", "파일 한 개 — 아이콘 + 이름 + 크기", { name: "파일", file: true }, [{ n: "안내문.pdf", s: 245760 }], stu, {}],
  ["f6", "파일 여럿 — 'n개'", { name: "파일", file: true, many: true }, [{ n: "안내문.pdf", s: 245760 }, { n: "명단.xlsx", s: 20480 }, { n: "사진.png", s: 1572864 }], stu, {}],
  ["f7", "올리는 중 — 진행 막대(0~100)", { name: "파일", file: true }, [{ n: "시간표.hwp", s: 51200 }], stu, { up: 60 }],
  ["f8", "파일 없음 — 칸 비움", { name: "파일", file: true }, [], stu, {}],
];
fcEx.forEach(([p, , c, v, r, o]) => { const x = E.propFileCell(c, v, r, o); if (x.rd) x.rd = RV(x.rd); vals[p] = Object.assign(x, { go: noop, dov: noop, dlv: noop, dro: noop }); });
const c02 = card("02", "사진 · 파일 칸 — 한 모듈, 이름표 둘", row(fcEx.map(([p, cap]) => box(rename(FC, "fc", p), cap, 220))),
  { sub: "마크업 = tools/parts/tpl/file-cell.html(값 <code>fc</code>) · 값 = <code>propFileCell(칸, 값, 줄, { broken, loading, person, up })</code>. 사진 = 그림 주소 글(없으면 비어) · 파일 = <code>{ n 이름, s 바이트 }</code> 목록 또는 이름 글. 올리기 = <code>propUpload</code>(고르기 창 → 거름 → 사진은 폭 800 · 1MB 안으로 줄임, 네모는 가운데를 잘라 96) · 파일은 20MB 안. 아이콘 Feather image · file-text · file." });

// ── 사람(1-11): 마크업 없음 — 값 · 모양 규칙을 함수 결과로 보임
const nc = (t) => t.replace(/<\/?code>/g, "");
const pj = (x) => esc(JSON.stringify(x));
const personEx = [
  ["직원 한 명", { name: "사람", link: "직원" }, "강사 A", { staff: [{ name: "강사 A" }] }],
  ["직원 여럿(셋까지 겹침 · 나머지 +n)", { name: "사람", link: "직원", many: true }, "강사 A, 강사 B, 강사 C, 강사 D, 강사 E", {}],
  ["그만둔 직원 — 꼬리 '퇴사'", { name: "사람", link: "직원" }, "강사 A", { staff: [{ name: "강사 A", left_on: "2026-11-30" }] }],
  ["학생 — 이름 + 학교 · 학년(짧게는 이름만)", { name: "학생", link: "학생" }, "이름 A", {}],
  ["그만둔 학생 — 꼬리 '퇴원'", { name: "학생", link: "학생" }, "이름 A", { gone: ["이름 A"] }],
];
const c03 = card("03", "사람 칸 — 직원 · 학생을 가리키는 칸(마크업 조각 없음, 값 · 모양 규칙)", tbl(["상황", "칸 선언", "propPersonShow 결과(items 이름 · 꼬리 · 그만둠 · +n)"], personEx.map(([t, c, v, o]) => { const s = E.propPersonShow(c, v, null, o); return [t, pj(c), esc(s.items.map((i) => i.name + (i.tail ? "(" + i.tail + ")" : "") + (i.gone ? " 그만둠" : "")).join(" · ") + (s.moreT ? " " + s.moreT : "") + (s.k === "직원" ? " — 앞에 아바타" : " — 이름만 앞"))]; }), [230, 260, 0]) +
  `<div style="height:4px"></div>` + tbl(["규칙", "내용"], [
    ["대상 종류", "<code>link: '직원' | '학생'</code> — 선언 <code>사람(학생)</code>이면 학생 · 옛 꼴은 학생 칸 이름으로 읽음(<code>propPersonKind</code>)"],
    ["필터", "이다 · 아님 · 나 · 비어 있음 — <code>propPersonOps</code> · <code>propPersonHit(op, 값, 찾는 이름, 나, 여럿)</code>"],
    ["정렬", "이름 가나다(여럿은 첫 사람), 빈 값은 맨 뒤 — <code>propPersonCmp</code>"],
    ["켜지는 보기", "사람(직원) 칸 + 날짜 · 기간 칸이 함께 있으면 캘린더 겹침 후보 — <code>propPersonCalWho</code>"],
    ["좁은 화면", "숨김 순위 — 사람 2 · 학생 칸 1(1이 끝까지 남음) — <code>propPersonRank</code>"],
    ["그만둠", "직원 = 서버 <code>staff.left_on</code>(날짜 있으면 그만둠) · 학생 퇴원은 부르는 쪽이 이름 목록으로 알려 줌 — <code>propPersonGone</code>"],
  ].map(([a, b]) => [a, nc(b)]), [150, 0]), { sub: "서버 값 꼴은 그대로(이름 글 또는 쉼표로 이은 이름들) — 열쇠로 저장은 서버가 열쇠를 줄 때 부르는 쪽 몫. 색 · 아바타 그림은 칩 · 아바타 부품(C-P40 · C-P24)을 그대로 씀." });

// ── 선언 한 줄 → 칸 꼴(propDeclNew)
const decl = [["사람(직원 · 자동 · 여럿)", "link '직원' · staff · ro · many"], ["전화(가림)", "mask · ph '예: 010-0000-0000'"], ["사진(네모)", "square · accept 'image/*'"], ["파일(pdf · 여럿)", "accept ['pdf'] · many"]];
const c04 = card("04", "선언 → 칸 꼴 — 새 종류 4개의 옵션", tbl(["선언 prop", "만들어지는 칸 꼴", "옵션 · 칸 한계"], decl.map(([a, b]) => [esc(a), esc(b), ""]).map((r, i) => [r[0], r[1], ["옵션 직원 · 학생 · 자동 · 여럿", "옵션 가림", "옵션 네모 · 서버 그림 통 1MB · 폭 800", "옵션 확장자 목록 · 여럿 · 서버 20MB"][i]]), [200, 300, 0]),
  { sub: "<code>propOf(칸)</code>는 12종 + 새 4종 이름을 돌려 줌. 이미 적힌 값은 덮지 않음(<code>propDeclNew</code>)." });

const MEAN = {
  ph: "전화 칸 값 묶음(propPhVals + act)", "ph.on": "값이 있음", "ph.t": "보일 글(010-1234-5678 · 가림이면 010-****-5678)", "ph.warn": "꼴이 안 맞음 — 주황 점", "ph.warnT": "'확인 필요'", "ph.act": "올림 · 선택일 때 단추 보임",
  "ph.canSee": "[보기] 단추(권한 + 가림)", "ph.seeT": "'보기'", "ph.seeGo": "가림 풀기(함수)", "ph.telOn": "전화 단추", "ph.telT": "'전화'", "ph.telGo": "tel: 걸기(함수)", "ph.smsOn": "문자 단추", "ph.smsT": "'문자'", "ph.smsGo": "발송 확인 창 열기(함수)",
  fc: "사진 · 파일 칸 값 묶음(propFileCell)", "fc.on": "그릴 값이 있음", "fc.dov": "끌어 올림(함수)", "fc.dlv": "끌어 나감(함수)", "fc.dro": "끌어 놓음(함수)", "fc.photo": "사진이면 참", "fc.rd": "사진 모서리(px)", "fc.loading": "읽는 중", "fc.has": "그림 있음", "fc.src": "그림 주소", "fc.alt": "대체 글", "fc.big": "'크게 보기'", "fc.go": "크게 보기(함수)",
  "fc.broken": "읽기 실패", "fc.brokenT": "실패 안내 글", "fc.iniOn": "첫 글자 보임", "fc.ini": "이름 첫 글자", "fc.upOn": "올리는 중", "fc.up": "진행(0~100)", "fc.fileOn": "파일 줄 보임", "fc.icd": "아이콘 path", "fc.t": "파일 이름 · 'n개'", "fc.sizeOn": "크기 보임", "fc.size": "12KB · 1.4MB",
};
const rows = [["propPhVals(칸, 값, 옵션)", "함수", "{ on, t, warn, masked, canSee, telOn, smsOn … }", "전화 칸 → phone-cell 값"], ["propFileCell(칸, 값, 줄, 옵션)", "함수", "{ photo, has, src, fileOn, t, size, icd, rd … }", "사진 · 파일 칸 → file-cell 값"], ["propPersonShow(칸, 값, 줄, 옵션)", "함수", "{ items[{name, pre, tail, gone}], more, moreT }", "사람 칸 모양(마크업 없음)"], ["propUpload(칸, done)", "함수", "done([{ n, s, src|file }])", "고르기 창 → 거름 → 줄임"]];
const H = parseInt(process.argv[3]) || 3400;
const USE = { id: "C-P62", no: ["05", "06"], sources: ["tools/menus/parts/prop-lib.js(속성 모듈 ① — 사람 1-11 · 전화 1-13 · 사진/파일 1-14)", "tools/parts/tpl/phone-cell.html · file-cell.html(새 tpl · 값 이름은 파일 머리 글)", "tools/menus/parts/field-lib.js(올리기 고르기 filePick · fileDrop)"], notAvail: ["화면 연결 — 어느 메뉴 명세도 아직 <code>prop:</code> 선언을 안 씀(모듈 쪽 완료 · 메뉴 연결 전)", "사람 칸 마크업 조각 — 값 · 규칙만, 그림은 칩 · 아바타 부품"].map((s) => s.replace(/<[^>]+>/g, "")), vals: rows, valsNote: "표 칸을 그릴 때 부르는 함수. 템플릿이 받는 값 이름은 각 tpl 파일 머리 글에 있음(전화 <code>ph</code> · 사진/파일 <code>fc</code>)." };
void valRows; void MEAN;
fs.writeFileSync(process.argv[2], page({ title: "속성 새 종류 — 사람 · 전화 · 사진 · 파일", head: "C-P62 · 속성 새 종류 — 사람 · 전화 · 사진 · 파일", lead: "속성 모듈 ①이 12종에서 16종이 됨(대표 261214). 전화 · 사진/파일은 앱 원본 마크업 조각(phone-cell · file-cell)을 생성기(gen-p62.cjs)가 읽어 그렸고, 값은 prop-lib.js 함수가 만든 그대로입니다. 사람은 마크업 없이 값 · 모양 규칙.", body: [c01, c02, c03, c04].concat(endCards(USE)).join("\n"), vals, H }));
console.log("ok");
