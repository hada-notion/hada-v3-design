// node gen-p57.cjs <out> [높이] — C-P57 갈래(variant) 부품: 같은 화면 틀을 갈래(반 종류 · 과목별)마다 조금씩 다르게 (메뉴 요청 ⑨)
// 그림 = 부품 함수 tools/parts/variant-lib.js(VARIANT.resolve · lint)가 풀어 준 명세를 그대로 그림 — 표 · 추가 단추 · 선택 줄 글은 풀린 명세(noun · unit · cols · newRow · chart · tabs · dash)에서 읽음
const L = require("./parts-lib2.cjs"), V = require("./variant-lib.js");
const { card, ul, well, st, note, tbl, tag, btn, A, G, INK, BG, LBD, BD, page } = L;

// 기본 명세(예시 데이터) + 갈래 둘
const cols = ["이름", "과목", "담당 강사", "교재", "정원", "재원", "수강료(월)"].map((n) => ({ name: n }));
const rowsAll = [["기초 수학반", "수학", "강사 A", "교재 1", "10", "8", "320,000"], ["심화 수학반", "수학", "강사 B", "교재 2", "8", "8", "380,000"], ["회화 영어반", "영어", "강사 C", "교재 3", "12", "9", "300,000"]];
const base = { noun: "반", unit: "개", cols, tabs: [{ label: "운영 중" }, { label: "개강 예정" }, { label: "종강" }],
  chart: { kind: "bar", x: "과목", y: "재원", unit: "명" }, dash: { kpi: ["재원생", "정원 대비", "수강료"], grid: 3 },
  hooks: { newRow: () => ({ 상태: "개강 예정", 정원: 10, 수강료: 300000 }) },
  variant: {
    특강: { noun: "특강", unit: "명", newRow: { 정원: 6, 수강료: 150000 }, chart: { kind: "line", y: "정원" },
      cols: { drop: ["교재"], move: [["정원", "담당 강사"]] }, tabs: [{ label: "모집 중" }, { label: "진행 중" }, { label: "마감" }], dash: { kpi: ["신청자", "정원 대비"], grid: 2 } },
    영어: { tabs: (b) => b.concat({ label: "보충" }), dash: (b) => Object.assign({}, b, { grid: 2 }) },
  } };
const R = { 기본: V.resolve(base, null), 특강: V.resolve(base, "특강"), 영어: V.resolve(base, "영어") };
if (V.lint(base).length) throw new Error("갈래 명세 점검 실패: " + V.lint(base).join(" / "));

// 풀린 명세로 그린 작은 표 화면
const idx = (sp) => sp.cols.map((c) => cols.findIndex((x) => x.name === c.name));
const cell = (t, w, o = {}) => `<div style="width:${w}px;flex:none;box-sizing:border-box;padding:7px 10px;font-size:12px;color:${o.hd ? G : INK};${o.hd ? "font-weight:500;" : ""}white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t}</div>`;
const mini = (sp, label) => {
  const ix = idx(sp), w = Math.floor(456 / sp.cols.length);
  const tabs = sp.tabs.map((t, i) => `<span style="font-size:12px;font-weight:${i ? 500 : 700};color:${i ? G : A};padding:6px 10px;border-bottom:2px solid ${i ? "transparent" : A}">${t.label}</span>`).join("");
  const head = `<div style="display:flex;background:${BG}">${sp.cols.map((c) => cell(c.name, w, { hd: 1 })).join("")}</div>`;
  const body = rowsAll.slice(0, 2).map((r) => `<div style="display:flex;border-top:1px solid ${LBD}">${ix.map((i) => cell(r[i], w)).join("")}</div>`).join("");
  return st(label, `<div style="width:480px;box-sizing:border-box;border:1px solid ${LBD};border-radius:12px;background:⟦값:회색-1⟧;overflow:hidden"><div style="display:flex;align-items:center;gap:4px;padding:6px 12px 0;border-bottom:1px solid ${LBD}">${tabs}<span style="margin-left:auto;padding-bottom:6px">${btn("+ " + sp.noun + " 추가", "pri", { h: 26 })}</span></div><div style="padding:0 12px 6px">${head}${body}</div><div style="padding:6px 12px 10px;font-size:12px;color:${G}">2${sp.unit} 선택 · 새 ${sp.noun} 기본값 ${Object.entries(sp.hooks.newRow()).map(([k, v]) => k + " " + v).join(" · ")}</div></div>`);
};
const chip = (t, on) => `<span style="display:inline-flex;align-items:center;height:24px;padding:0 8px;border-radius:6px;font-size:12px;font-weight:600;background:${on ? A : BG};color:${on ? "⟦값:회색-1|글자⟧" : INK};white-space:nowrap">${t}</span>`;
const chipRow = (names, mark) => `<div style="display:flex;flex-wrap:wrap;gap:6px">${names.map((n) => chip(n, mark && mark.includes(n))).join("")}</div>`;

const c01 = card("01", "같은 화면, 갈래마다 조금씩 — 낱말 · 단위 · 열 · 탭 · 새 줄 기본값", "한 화면 틀(반 표)에 갈래를 두면, 쓰는 갈래의 몫만 기본 위에 덮어 그려짐. 위 = 기본, 아래 = '특강' 갈래.",
  "'특강' 갈래: 낱말 '특강' · 단위 '명' · 교재 열 빼기 · 정원 열을 담당 강사 앞으로 · 탭 이름 · 새 줄 기본값(정원 · 수강료). 안 덮은 곳(과목 · 이름 · 보조창 …)은 기본 그대로.",
  well(mini(R.기본, "기본 갈래") + mini(R.특강, "특강 갈래"), 1), 1);

const c02 = card("02", "열 빼기 · 옮기기", "cols.drop = 뺄 열 이름 · cols.move = [[열, 앞에 올 열]] 그 열 앞으로(앞 열 없으면 맨 끝).",
  "빼기를 먼저, 옮기기를 나중에. 옮긴 열은 복사가 아니라 같은 열(칸 편집 · 정렬 · 거르기가 그대로 이어짐).",
  well(st("기본 열", chipRow(R.기본.cols.map((c) => c.name))) + st("특강 갈래 — 교재 빼기 · 정원 앞으로", chipRow(R.특강.cols.map((c) => c.name), ["정원"])), 1));

const c03 = card("03", "새 줄 기본값 · 그래프 · 탭 · 대시", "넣을 칸만 적음. 객체는 칸 단위로 덮고, 함수 꼴은 기본 값을 받아 고쳐 돌려줌.",
  "newRow = 기본 새 줄 값 위에 덮음 · chart = kind · split · unit · x · y 중 바꿀 칸만 · tabs = 배열이면 통째로 바꿈 · dash = 바꿀 칸만(배열 칸은 통째).",
  tbl(["칸", "기본", "특강 갈래", "영어 갈래"], [
    ["newRow", JSON.stringify(R.기본.hooks.newRow()).replace(/"/g, ""), JSON.stringify(R.특강.hooks.newRow()).replace(/"/g, ""), "(기본 그대로)"],
    ["chart", `${R.기본.chart.kind} · y ${R.기본.chart.y}`, `${R.특강.chart.kind} · y ${R.특강.chart.y}`, "(기본 그대로)"],
    ["tabs", R.기본.tabs.map((t) => t.label).join(" · "), R.특강.tabs.map((t) => t.label).join(" · "), R.영어.tabs.map((t) => t.label).join(" · ")],
    ["dash", `카드 ${R.기본.dash.kpi.length} · 격자 ${R.기본.dash.grid}`, `카드 ${R.특강.dash.kpi.length} · 격자 ${R.특강.dash.grid}`, `카드 ${R.영어.dash.kpi.length} · 격자 ${R.영어.dash.grid}`],
  ], [90, 230, 230, 200]), 1);

const c04 = card("04", "부품 입력 약속", "부품 = tools/parts/variant-lib.js VARIANT.resolve(명세, 갈래 이름). 화면은 SPEC() 끝에서 한 번 부름 — 엔진(코어) 안은 안 건드림.",
  "쓰는 갈래가 없으면 기본 명세 그대로. 같은 (명세, 갈래)는 같은 물건을 돌려줘서 매 그림마다 새로 안 만들어짐.",
  tbl(["칸(variant[])", "뜻"], [
    ["variant{ 이름: {…} }", "갈래는 화면(메뉴) 단위 — 조립이 이름을 넘기면 그 갈래만 덮음. 배열 [{ name, … }] · 선택 칸 when(이름표 판정)도 받음"],
    ["view · rowsWhere", "view = 명세 view 칸 덮기(바꿀 칸만) · rowsWhere(줄) => 참 = 보는 줄 거르기"],
    ["noun · unit", "이름 낱말('+ 특강 추가' · '아직 특강이 없습니다') · 단위('3명 선택' · '한 명 추가')"],
    ["newRow", "새 줄 기본값 — 객체 또는 () => 객체(기본 값 위에 칸 단위로 덮음)"],
    ["chart", "그래프 — 객체(바꿀 칸만) 또는 (기본) => 그래프"],
    ["cols", "{ drop: [열 이름…], move: [[열, 앞에 올 열]…] }"],
    ["tabs · dash", "탭 = 배열(통째) 또는 (기본) => 탭 · 대시 = 객체(바꿀 칸만) 또는 (기본) => 대시"],
    ["VARIANT.lint(명세)", "겹친 이름 · 모르는 칸 · 없는 열 이름을 글 목록으로(비면 통과)"],
  ], [190, 560]) + `<div style="height:10px"></div>` + ul(["화면 연결 = 명세에 `variant:{ 이름: {…} }` 한 칸을 더하고 SPEC() 끝에서 resolve를 부름(갈래가 탭 · 고른 값에 따라 바뀌면 _spec에 담지 말고 부를 때마다)", "시험 = tools/parts/variant-check.cjs(부품 단독 + 실제 화면 명세에 갈래를 메모리로 끼워 대조)"]), 1);

require("fs").writeFileSync(process.argv[2], page("C-P57 · 갈래", "C-P57 · 갈래(variant) - 같은 화면 틀을 갈래마다 조금씩 다르게", "낱말 · 단위 · 새 줄 기본값 · 그래프 · 열 빼기/옮기기 · 탭 · 대시를 갈래별로 덮어쓰는 공용 부품.", [c01, c02, c03, c04].join(""), process.argv[3] ? Number(process.argv[3]) : undefined));
console.log("ok");
