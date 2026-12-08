// node gen-table-add.cjs — TableParts(C-P04)에 "09 추가 버튼" 카드를 넣거나 바꾼다(<!--add-btn--> 표시 사이)
const L = require("./parts-lib.cjs");
const { A, INK, G, BD, LBD, LN, BG, SEL, PH, ic, card, ul, well, st, note, toast } = L;
const path = require("path");
const F = path.join(__dirname, "../../project/TableParts.dc.html");
const OR = "#FDEBD9", ORI = "#8A4A0B";

const plusBtn = (o = {}) => `<span style="height:36px;box-sizing:border-box;padding:0 14px;border-radius:8px;background:${o.off ? "#2F4FA8" : A};${o.off ? "opacity:.45;" : ""}${o.hover ? "box-shadow:0 0 0 3px #DCE5F8;" : ""}color:#FFFFFF;font-size:13px;font-weight:700;display:inline-flex;align-items:center;white-space:nowrap;flex:none">+ 학생 추가</span>`;
const icoBtn = (d) => `<span style="width:30px;height:30px;display:flex;align-items:center;justify-content:center;color:#2E2D29;flex:none">${ic(d, 16)}</span>`;
const tip = (t, right = 0) => `<div style="position:absolute;top:44px;right:${right}px;z-index:100;background:#2E2D29;color:#FFFFFF;font-size:12px;line-height:1.5;padding:6px 10px;border-radius:6px;white-space:nowrap">${t}</div>`;
const TABS = ["재원생 4", "신규문의 1", "수강 예정 1", "등록 보류 1", "퇴원 1", "학생 현황", "전체 8"];
// 작은 화면: 경로 줄 · 탭 줄 + 도구 줄
const mini = (tab, o = {}) => {
  const crumbLast = tab.replace(/ \d+$/, "");
  const crumb = `<div style="display:flex;align-items:center;gap:6px;font-size:13px;padding:10px 14px;border-bottom:1px solid ${LBD}"><span style="color:${G}">학생</span><span style="color:${PH}">›</span><span style="font-weight:700;padding:2px 6px;border-radius:4px;${o.flash ? `background:${SEL};color:${A}` : ""}">${crumbLast}</span>${o.flash ? `<span style="font-size:11px;color:${A}">1초 옅은 파랑</span>` : ""}</div>`;
  const tabs = TABS.slice(0, 3).concat(["…"]).map((t) => {
    const on = t === tab;
    return `<span style="padding:8px 2px;font-size:12px;white-space:nowrap;${on ? `font-weight:700;color:${INK};box-shadow:0 -2px 0 ${INK} inset` : `color:${G}`}">${t}</span>`;
  }).join("");
  const tools = `<div style="display:flex;align-items:center;gap:2px;position:relative">${icoBtn("search")}${icoBtn("off")}${icoBtn("user")}${plusBtn(o)}${o.tip ? tip(o.tip) : ""}</div>`;
  return `<div style="width:520px;box-sizing:border-box;background:#FFFFFF;border:1px solid ${LBD};border-radius:10px;overflow:visible">${crumb}<div style="display:flex;align-items:center;gap:12px;padding:6px 14px 0;border-bottom:1px solid ${LN}">${tabs}<span style="flex:1"></span>${tools}</div>${o.body || `<div style="height:${o.h || 44}px"></div>`}</div>`;
};
const aside = `<div style="display:flex;justify-content:flex-end;padding:10px 14px"><div style="width:200px;box-sizing:border-box;border:1px solid ${LBD};border-radius:8px;padding:10px 12px;display:flex;flex-direction:column;gap:4px;box-shadow:0 4px 14px rgba(31,30,27,.08)"><span style="font-size:15px;font-weight:700;color:${PH};border-bottom:2px solid ${A}">새 학생</span><span style="font-size:11px;color:${G}">상태 · 신규문의</span></div></div>`;
const tbl = (hd, rows, ws) => `<div style="background:#FFFFFF;border:1px solid ${LBD};border-radius:10px;overflow:hidden;display:inline-flex;flex-direction:column"><div style="display:flex;background:${BG}">${hd.map((h, i) => `<div style="width:${ws[i]}px;box-sizing:border-box;padding:8px 12px;font-size:12px;font-weight:500;color:${G}">${h}</div>`).join("")}</div>${rows.map((r) => `<div style="display:flex;align-items:center;border-top:1px solid ${LN}">${r.map((c, i) => `<div style="width:${ws[i]}px;flex:none;box-sizing:border-box;padding:8px 12px;font-size:13px;line-height:1.5">${c}</div>`).join("")}</div>`).join("")}</div>`;
const offCase = (why, t) => `<div style="display:flex;flex-direction:column;gap:6px;position:relative;padding-bottom:40px;min-width:220px"><span style="font-size:12px;font-weight:700;color:#2E2D29">${why}</span><div style="display:flex">${plusBtn({ off: true })}</div><div style="position:absolute;top:66px;left:0;z-index:100;background:#2E2D29;color:#FFFFFF;font-size:12px;padding:6px 10px;border-radius:6px;white-space:nowrap">${t}</div></div>`;

const body = well([
  st("1 재원생 탭 — 누르면 먼저 한 명 / 여러 명 메뉴(C-P20 01)", mini("재원생 4", { hover: true, tip: "한 명 추가 · 여러 명 추가(엑셀)", h: 70 })),
  st("2 한 명 추가를 고른 뒤 — 신규문의 탭으로 옮겨 감 · 보조창 열림", mini("신규문의 1", { flash: true, body: aside })),
  st("3 같은 때 — 토스트", `<div style="display:flex;flex-direction:column;gap:8px">${toast("신규문의 탭으로 옮겨 추가합니다", "재원생 탭으로 돌아가기").replace("width:340px", "width:420px")}${note("보조창을 닫은 뒤에도 5초(되돌리기 같은 단추가 있는 토스트는 5초) 동안 남아, 원래 탭으로 한 번에 돌아갈 수 있음")}</div>`),
].join("")) + well([
  st("탭마다 버튼이 하는 일 (학생 화면)", tbl(["탭", "+ 학생 추가를 누르면", "왜"], [
    ["신규문의 · 전체", "메뉴 → 한 명: 그 자리에서 보조창", "새 학생은 늘 신규문의로 시작, 전체에도 보임"],
    ["재원생 · 수강 예정 · 등록 보류 · 퇴원", "메뉴 → 한 명: 신규문의 탭으로 옮겨 보조창", "문의를 거쳐 상태가 바뀌어 들어오는 탭"],
    ["학생 현황 (차트)", "메뉴 → 한 명: 신규문의 탭으로 옮겨 보조창", "차트에는 줄을 더할 곳이 없음"],
    ["모든 탭", "메뉴 → 여러 명: 엑셀 올리기 창, 끝나면 전체 탭", "상태가 섞여 들어오므로 전체(C-P20)"],
    ["처음 도입 · 기존 재원생 옮겨 넣기", "전체 탭에서 추가 → 상태 칩 \"재원\"", "기본값만 신규문의, 상태는 보조창에서 바꿈"],
  ], [260, 230, 340])),
  st("비활성 — 지금만 못 할 때 (회색 .45 + 마우스 올리면 이유)", `<div style="display:flex;gap:24px;flex-wrap:wrap">${offCase("권한 없음", "관리자만 추가할 수 있습니다")}${offCase("마감", "12월은 마감되어 추가할 수 없습니다")}${offCase("연결 끊김", "연결되면 추가할 수 있습니다")}</div>`),
].join(""), true);

const c09 = card("09", "추가 버튼 — 모든 탭 같은 자리, 추가할 곳으로 옮겨 감", "모든 표 화면의 도구 줄 맨 오른쪽(\"+ 학생 추가\" 등).",
  "버튼은 <b>모든 탭에 같은 자리 · 같은 글자</b>로 둔다(탭을 바꿔도 도구 아이콘이 움직이지 않게). 누르면 먼저 <b>한 명 / 여러 명 메뉴</b>(C-P20). 한 명을 고르면, 추가할 수 있는 탭에서는 그 자리에서 보조창, 아닌 탭에서는 <b>추가할 수 있는 탭으로 옮겨 가서</b> 보조창. 옮겨 갔다는 것은 경로 줄 · 탭 밑줄 · 토스트로 알림.",
  body + ul([
    "경로 줄: 마지막 칸 = 지금 탭(\"학생 › 재원생\" → \"학생 › 신규문의\"). 탭을 그냥 눌러 옮길 때도 같음. 바뀐 칸은 1초 옅은 파랑(#E8EDF8) 바탕 후 사라짐. 큰 제목(\"학생\")은 화면 이름이라 그대로.",
    "탭 밑줄은 재원생 → 신규문의로 0.2초 미끄러짐. 탭 옮기기는 메뉴에서 한 명을 고른 뒤에만 — 메뉴만 열고 닫으면 탭은 그대로. 단축키 N은 메뉴를 건너뛰고 한 명 추가.",
    "비활성은 \"지금만 못 함\"(권한 · 마감 · 연결 끊김)일 때만. 옮겨 갈 곳조차 없는 화면(지난 기록 보기 등)만 버튼을 뺀다 — 이때는 다른 화면이라 아이콘 위치가 달라도 됨.",
    "새 줄은 늘 지금 보이는 탭(신규문의)에 생기므로, 필터·탭에 안 맞아 흐리게 남는 경우는 탭 때문에는 생기지 않음(필터 때문일 때만 C-P14 09).",
  ]), true);

let s = L.fs.readFileSync(F, "utf8");
const M1 = "<!--add-btn-->", M2 = "<!--/add-btn-->";
const block = M1 + c09 + M2;
if (s.includes(M1)) s = s.replace(new RegExp(M1 + "[\\s\\S]*?" + M2), block);
else {
  const end = "</section></div>\n</div>\n</x-dc>";
  if (!s.includes(end)) throw new Error("끝 자리 못 찾음");
  s = s.replace(end, "</section>" + block + "</div>\n</div>\n</x-dc>");
}
s = s.replace(/"\$preview":\{"width":1920,"height":\d+\}/, `"$preview":{"width":1920,"height":${process.argv[2] || 3000}}`);
L.fs.writeFileSync(F, s);
console.log("ok");
