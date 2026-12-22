// node gen-p30.cjs <out> [height] — C-P30 매뉴얼 읽기 블록 · 문서 목차 · 준비 중
// 원본: 커밋 8634cb6(매뉴얼 큰 메뉴 · 읽기 화면) · 5225964(배포 매뉴얼 복사본 출처 줄). 값은 그 커밋의 tools/parts/md-blocks.js · gen-manual.cjs · gen-manual-vals.js 그대로.
// 글 모양(MDS)은 그 커밋 시점의 사본(fixtures-p30/md-blocks.js)에서 읽어 그린다 — 앱과 같은 부품이라 값을 옮겨 적지 않는다.
const L = require("./parts-lib2.cjs");
const cp = require("child_process"), path = require("path");
const { A, INK, G, BD, LBD, LN, BG, SEL, PH, ERR, ERRB, OK, OKB, WARN, WARNB, INFO, INFOB, ic, card, ul, well, st, note, tbl, page } = L;

// 값 파일 3개는 커밋 8634cb6 시점의 사본(fixtures-p30/) — git 이력이 없는 곳(클라우드 clone)에서도 같은 결과가 나오게 저장소 안에 둔다(261213 대표 승인).
// 사본 3개: md-blocks.js(tools/parts/md-blocks.js) · p21-menu.json(tools/parts/p21-menu.json) · README.md(docs/manual/README.md). 고치지 않는다.
const FX = path.join(__dirname, "fixtures-p30");
const show = (p) => require("fs").readFileSync(path.join(FX, path.basename(p)), "utf8");
const MDm = { exports: {} };
new Function("module", show("tools/parts/md-blocks.js").replace(/^﻿/, ""))(MDm);
const { MDS, mdBlocks, mdToc, mdHtml, mdIndex } = MDm.exports;
const MENU = JSON.parse(show("tools/parts/p21-menu.json"));
const MM = MENU.menu.findIndex(([g]) => g === "매뉴얼");
if (MM < 0) throw new Error("매뉴얼 묶음 없음");
const SUBS = MENU.menu[MM][1];
const README = show("docs/manual/README.md");
const GROUPS = mdIndex(README);

// 아이콘(앱 값 그대로)
const P = L.P;
MENU.rail.forEach((d, i) => { P["rail" + i] = d; });
SUBS.forEach(([, d], i) => { P["sub" + i] = d; });
Object.assign(P, {
  fsoon: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M12 18v-6M9 15h6",
  fload: "M21 12a9 9 0 1 1-6.2-8.6", ferr: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 8v4M12 16h.01",
  fsrc: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6", logout: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
});
const ACC = A;

// ── 글 그리기 도우미
const noId = (h) => h.replace(/ id="md-h\d+"/g, "");
const art = (inner, w) => `<article style="${w ? `width:${w}px;` : ""}flex:1;min-width:0;max-width:760px;display:flex;flex-direction:column;gap:14px">${inner}</article>`;
const frame = (inner, w, o = {}) => `<div style="width:${w}px;box-sizing:border-box;border:1px solid ${LBD};border-radius:10px;background:⟦값:회색-1⟧;overflow:hidden;${o.h ? `height:${o.h}px;` : ""}display:flex;flex-direction:column">${inner}</div>`;
const mdRender = (blocks) => noId(mdHtml(blocks));
const tocList = (blocks) => mdToc(blocks);

// ── 01 읽기 블록 종류 전부
const lines = [
  "# 새 학원 시작하기 (예시 매뉴얼)", "",
  "> 이 글은 모양을 보여 주기 위한 예시입니다.", "> 안내 문구는 **인용 상자**로 나옵니다.", "",
  "## 0. 준비물",
  "- 원장 구글 계정(Gmail) — 로그인에 씁니다.",
  "- 학원 이름 · 관 이름(본관, 2관 …)",
  "  - 관이 하나면 `본관` 하나만 적습니다.",
  "  - 나중에 설정에서 늘릴 수 있습니다.", "",
  "## 1. 처음 설정",
  "1. 로그인 화면 아래 **관리자 전용 · 처음 설정**을 누릅니다.",
  "2. 설정 코드와 학원 이름을 넣고 저장합니다.",
  "   저장하면 이 단추는 더 나오지 않습니다.",
  "3. 다음 명령을 한 줄씩 실행합니다.", "",
  "```", "npx supabase login", "npx supabase link --project-ref <ref>", "```", "",
  "### 칸 규칙",
  "| 칸 | 규칙 | 예 |", "|-|-|-|", "| 학원 이름 | 1~60자 | 하다학원 |", "| 관 이름 | 1~30자, 20개까지 | 본관 |", "",
  "자세한 순서는 [배포 매뉴얼](https://example.com/deploy)을 봅니다. 이 줄은 본문(p)입니다.", "", "---",
].join("\n");
const B1 = mdBlocks(lines);
const sample = frame(`<div style="padding:24px 28px 28px;display:flex">${art(mdRender(B1))}</div>`, 820);

const spec = (name, v) => [name, v];
const specRows = [
  spec("제목 1 (#)", "28px · 줄 1.35 · 700 · 글 맨 위 한 번(목차에는 안 나옴)"),
  spec("제목 2 (##)", "20px · 줄 1.4 · 700 · 위 여백 28 + 위 구분선 1px ⟦값:회색-2|글자⟧(안쪽 위 20) · 목차 큰 항목"),
  spec("제목 3 (###)", "16px · 줄 1.5 · 700 · 위 여백 20 · 목차 작은 항목(12 들여쓰기)"),
  spec("본문", "15px · 줄 1.8 · ⟦값:회색-8⟧ · 여백 0(블록 사이는 글 칸 gap 14)"),
  spec("단계 목록 (1. 2.)", "번호 원 24 x 24 · 바탕 ⟦값:강조-연한바탕|글자⟧ · 글 ⟦값:파랑-7.2⟧ 12px 700 · 글 15px 줄 1.75 · 줄 사이 8 · 이어 쓴 줄은 한 칸에 붙음"),
  spec("점 목록 (-)", "점 6 ⟦값:회색-6⟧ · 글 15px · 줄 사이 8 / 한 단 들여쓴 하위: 속 빈 점 5 · 글 14px 줄 1.7 · 사이 4"),
  spec("인용 (>)", "바탕 #F7F7F5 · 왼쪽 띠 3 ⟦값:회색-3|글자⟧ · 안쪽 10 14 · 모서리 8 · 14px 줄 1.75 · 줄마다 한 줄(사이 4)"),
  spec("코드 블록", "바탕 #F7F7F5 · 테두리 ⟦값:회색-2|글자⟧ · 모서리 8 · 안쪽 12 14 · 고정폭 13px 줄 1.7 · 길면 줄바꿈"),
  spec("표", "글 14px · 머리 바탕 #F7F7F5 글 ⟦값:회색-6⟧ 500 · 칸 테두리 #E3E1DC · 안쪽 8 12 · 칸 맨 위 정렬 · 넘치면 가로 스크롤"),
  spec("구분선 (---)", "위아래 8 · 1px #E3E1DC"),
  spec("인라인 코드 (`)", "바탕 ⟦값:회색-2|글자⟧ · 글 ⟦값:빨강-7⟧ · 모서리 4 · 안쪽 1 6 · 본문 글자의 0.88배 · 고정폭"),
  spec("굵게 · 링크", "굵게 700 ⟦값:회색-9⟧ / 링크 ⟦값:파랑-7⟧ 밑줄(3 띄움) · 새 창으로 열림"),
];
const c01 = card("01", "읽기 블록 종류 — 마크다운 → 화면", "앱 매뉴얼 화면(docs/app/man.html)의 글 칸 · 로그인 전 \"배포 매뉴얼\" 읽기 화면. 둘이 같은 부품(tools/parts/md-blocks.js)을 씀.",
  "마크다운 한 파일을 블록으로 나눠 그림: 제목 3단 · 본문 · 단계 번호 원 · 점 목록(하위 한 단) · 인용 상자 · 코드 · 표 · 구분선, 글 안 꾸밈은 인라인 코드 · 굵게 · 링크 셋뿐. 모양은 MDS 한 곳(화면마다 다르게 정하지 않음). 글 칸 최대 폭 760 · 블록 사이 14.",
  `<div style="display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start;margin-top:4px"><div style="display:flex;flex-direction:column;gap:6px">${st("실제 렌더 — 예시 글", sample)}</div><div style="flex:1 1 710px;min-width:0;display:flex;flex-direction:column;gap:12px">${st("블록 → 모양(MDS 값)", tbl(["블록", "모양"], specRows, [150, 560]))}${st("글 안 꾸밈 셋 — 본문 속", `<div style="width:710px;box-sizing:border-box;padding:14px 18px;border:1px solid ${LBD};border-radius:10px;background:⟦값:회색-1⟧">${mdRender(mdBlocks("본문 속 `코드` · **굵게** · [링크](https://example.com) 가 한 줄에 섞여 나옵니다. 그 밖의 꾸밈은 지원하지 않습니다."))}</div>`)}</div></div>` + ul([
    "지원하지 않는 마크다운(이미지 · 두 단 이상 하위 · 체크박스 등)은 그냥 본문으로 나옴. 목록 하위는 두 칸 이상 들여쓴 \"-\" 한 단만.",
    "로그인 전 읽기 화면은 같은 블록을 HTML로 바로 그림(mdHtml) — 틀만 다름: 오른쪽 칸 폭 820 · 안쪽 72 48 64. 글 모양은 위와 같음.",
  ]), true);

// ── 02 문서 목차 넓은/좁은
const MD2 = ["# 학원 서버 납품 지침 (예시)", "", "본문 첫 줄입니다.", "", "## 0. 준비물", "- 원장 구글 계정", "", "## 1. 서버 생성", "1. 프로젝트를 만듭니다.", "", "### 1-1. 코드 업로드", "- 저장소를 가져옵니다.", "", "## 2. 구글 로그인 앱", "- 앱 이름은 학원 이름.", "", "### 2-1. 앱 게시", "- 상태가 프로덕션 단계인지 봅니다."].join("\n");
const B2 = mdBlocks(MD2), T2 = tocList(B2);
const AT = 3; // 현재 절(눌러서 고른 것) = 1-1이 아니라 세 번째 항목
const tocBtn = (t, i, o) => `<span style="padding:${o.pv}px 0 ${o.pv}px ${t.lv === 3 ? 12 : 0}px;font-size:13px;line-height:1.5;color:${i === AT ? ACC : "⟦값:회색-8|글자⟧"};font-weight:${i === AT ? 700 : 500}">${t.text}</span>`;
const tocRight = `<nav aria-label="이 문서 목차" style="width:220px;flex:none;display:flex;flex-direction:column;gap:2px;padding-left:16px;border-left:1px solid ${LN};box-sizing:border-box"><div style="padding:4px 0 8px;font-size:12px;font-weight:⟦값:굵기-500⟧;color:${G}">이 문서 목차</div>${T2.map((t, i) => tocBtn(t, i, { pv: 5 })).join("")}</nav>`;
const tocTop = `<nav aria-label="이 문서 목차" style="display:flex;flex-direction:column;gap:0;padding:10px 14px;border-radius:⟦값:모서리-기본⟧px;border:1px solid ${LN}"><div style="padding:2px 0 6px;font-size:12px;font-weight:⟦값:굵기-500⟧;color:${G}">목차</div>${T2.map((t, i) => tocBtn(t, i, { pv: 3 })).join("")}</nav>`;
const bodyOf = (blocks) => mdRender(blocks);
const h1 = bodyOf([B2[0]]), rest = bodyOf(B2.slice(1));
const wideFrame = frame(`<div style="display:flex;align-items:flex-start;gap:40px;padding:24px 28px 32px">${art(h1 + rest)}${tocRight}</div>`, 1040);
const narrowFrame = frame(`<div style="display:flex;padding:24px 28px 32px">${art(h1 + tocTop + rest)}</div>`, 600);
const roomRows = [
  ["1920 · 메뉴 펼침 · 채팅 펼침", "1920 - 281 - 340", "1299", "오른쪽 붙박이"],
  ["1440 · 메뉴 펼침 · 채팅 펼침", "1440 - 281 - 340", "819", "글 위 상자"],
  ["1440 · 메뉴 펼침 · 채팅 접음", "1440 - 281 - 64", "1095", "오른쪽 붙박이"],
  ["1280 · 메뉴 접음 · 채팅 접음", "1280 - 81 - 64", "1135", "오른쪽 붙박이"],
  ["어느 폭이든 · 제목(2 · 3단)이 하나 이하", "-", "-", "목차 없음"],
];
const c02 = card("02", "문서 목차 — 넓은 꼴 · 좁은 꼴 · 현재 절", "읽기 화면 글 칸 옆(넓을 때) 또는 글 맨 위(좁을 때). 글의 2단(##) · 3단(###) 제목으로 만듦. 1단(#)은 목차에 안 넣음.",
  "글 칸이 넓으면 오른쪽에 붙박이 220(스크롤해도 안 움직임), 좁으면 제목 바로 아래 상자로 바뀜. 항목을 누르면 그 제목으로 부드럽게 스크롤하고 그 항목만 강조색 · 굵게. 제목이 둘 미만이면 목차를 그리지 않음.",
  `<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start;margin-top:4px">${st("넓은 꼴 — 오른쪽 붙박이 220", wideFrame, 1040)}${st("좁은 꼴 — 제목 아래 상자", narrowFrame, 600)}</div>` +
  `<div style="display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start">${st("어느 꼴이 되나(글 칸 너비 = 창 - 메뉴 - 채팅)", tbl(["창 · 메뉴 · 채팅", "계산", "글 칸", "목차"], roomRows, [260, 190, 70, 130]))}<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:8px">${st("항목 글꼴", `<div style="display:flex;gap:28px;font-size:13px;line-height:1.5"><div style="display:flex;flex-direction:column;gap:2px"><span style="font-size:12px;color:${G}">평소</span><span style="font-weight:⟦값:굵기-500⟧;color:⟦값:회색-8⟧">1. 서버 생성</span><span style="font-weight:⟦값:굵기-500⟧;color:⟦값:회색-8⟧;padding-left:12px">1-1. 코드 업로드</span></div><div style="display:flex;flex-direction:column;gap:2px"><span style="font-size:12px;color:${G}">현재 절(누른 것)</span><span style="font-weight:⟦값:굵기-700⟧;color:${ACC}">1. 서버 생성</span><span style="font-weight:⟦값:굵기-700⟧;color:${ACC};padding-left:12px">1-1. 코드 업로드</span></div></div>`)}</div></div>` + ul([
    "붙박이 기준 = 글 칸이 1060 이상이고 제목이 둘 이상. 그 미만이면 위 상자. 채팅을 펼치거나 메뉴를 펼치면 글 칸이 줄어 자동으로 바뀜.",
    "붙박이: 폭 220 · 왼쪽 선 1px ⟦값:회색-2|글자⟧ · 안쪽 왼쪽 16 · 머리 \"이 문서 목차\"(12px 500 ⟦값:회색-6⟧) · 항목 위아래 5 · 3단 제목은 12 들여씀. 위 상자: 안쪽 10 14 · 모서리 8 · 테두리 1px ⟦값:회색-2|글자⟧ · 머리 \"목차\" · 항목 위아래 3.",
    "현재 절 표시는 눌렀을 때만 바뀜(스크롤 따라 바뀌는 건 아님). 문서를 바꾸면 표시가 지워짐.",
  ]), true);

// ── 03 큰 메뉴 매뉴얼 + 하위 4개
const railLabels = MENU.menu.map(([g]) => g);
const railBtn = (i, on) => `<div style="height:56px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;border-radius:⟦값:모서리-기본⟧px;font-size:12px;font-weight:${on ? 700 : 500};color:${on ? ACC : "⟦값:회색-8|글자⟧"};background:${on ? SEL : "transparent"};white-space:nowrap">${ic("rail" + i, 20, "currentColor", 1.8)}${railLabels[i]}</div>`;
const subBtn = (i, on) => `<div style="height:40px;display:flex;align-items:center;gap:10px;padding:0 12px;border-radius:⟦값:모서리-기본⟧px;font-size:14px;font-weight:${on ? 700 : 500};background:${on ? "#E3E1DC" : "transparent"};white-space:nowrap">${ic("sub" + i, 18, "currentColor", 1.8)}${SUBS[i][0]}</div>`;
const sideMenu = (sel) => `<div style="width:281px;box-sizing:border-box;display:flex;height:560px;border:1px solid ${LBD};border-radius:10px;overflow:hidden;background:⟦값:회색-1⟧"><div style="width:80px;flex:none;box-sizing:border-box;padding:8px 6px;display:flex;flex-direction:column;gap:4px;background:⟦값:회색-1⟧;border-right:1px solid ${LBD}">${railLabels.map((_, i) => railBtn(i, i === MM)).join("")}<div style="flex:1"></div><div style="height:56px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:12px;font-weight:⟦값:굵기-500⟧;color:${G}">${ic("logout", 20, "currentColor", 1.8)}로그아웃</div></div><div style="width:200px;flex:none;box-sizing:border-box;padding:16px 12px 12px;background:${BG};display:flex;flex-direction:column"><div style="padding:4px 12px 10px;font-size:12px;font-weight:⟦값:굵기-500⟧;color:${G}">매뉴얼</div><div style="display:flex;flex-direction:column;gap:4px">${SUBS.map((_, i) => subBtn(i, i === sel)).join("")}</div></div></div>`;
const who = (owner) => `<span style="padding:2px 10px;border-radius:⟦값:모서리-큰⟧px;background:${LN};font-size:13px;color:⟦값:회색-8⟧;white-space:nowrap">${owner ? "원장만" : "원장 · 강사"}</span>`;
const tabEl = (d, on) => `<span style="height:44px;box-sizing:border-box;display:flex;align-items:center;gap:6px;padding:0 12px;border-bottom:2px solid ${on ? ACC : "transparent"};margin-bottom:-1px;color:${on ? INK : G};font-size:14px;font-weight:${on ? 700 : 500};white-space:nowrap">${d.name}${d.file ? "" : `<span style="font-size:12px;color:${G};font-weight:⟦값:굵기-500⟧">준비 중</span>`}</span>`;
const srcBtn = (name) => `<span style="height:32px;box-sizing:border-box;padding:0 12px;border-radius:⟦값:모서리-기본⟧px;border:1px solid ${BD};background:⟦값:회색-1⟧;color:⟦값:회색-8⟧;font-size:13px;font-weight:⟦값:굵기-500⟧;display:flex;align-items:center;gap:6px;white-space:nowrap">${ic("fsrc", 16, "currentColor", 1.8)}원본 ${name}</span>`;
const head = (gi, tab, w) => { const g = GROUPS[gi]; const owner = g.who === "원장"; return `<div style="width:${w}px;box-sizing:border-box;padding:28px 28px 0;display:flex;flex-direction:column;gap:20px;border:1px solid ${LBD};border-bottom:1px solid ${LBD};border-radius:10px 10px 0 0;background:⟦값:회색-1⟧"><div style="display:flex;align-items:center;gap:12px"><span style="width:40px;height:40px;flex:none;border-radius:10px;background:${INFOB};color:${INFO};display:flex;align-items:center;justify-content:center">${ic("sub" + gi, 22, "currentColor", 1.8)}</span><span style="font-size:28px;line-height:1.3;font-weight:⟦값:굵기-700⟧">${g.name}</span>${who(owner)}</div><div style="display:flex;align-items:flex-end;gap:8px"><div style="display:flex;gap:2px;flex:1;min-width:0;overflow:hidden">${g.docs.map((d, i) => tabEl(d, i === tab)).join("")}</div><div style="padding-bottom:6px;flex:none">${g.docs[tab].file ? srcBtn(g.docs[tab].file) : ""}</div></div></div>`; };
const gi = GROUPS.findIndex((g) => g.name === "관리자");
const gTable = tbl(["갈래", "매뉴얼", "파일", "보는 사람"], GROUPS.flatMap((g) => g.docs.map((d) => [g.name, d.name, d.file || "-", g.who])), [130, 160, 110, 100]);
// 03 = 앱에서 그대로 뜬 조각(tools/parts/p30/*.html, 대표 261214 "실제 앱 화면으로"): 앱 docs/app/man.html(예시 데이터)을 1440×900으로 열어 그려진 DOM을 계산된 CSS 그대로 뜸(뜨는 법 = tools/parts/p37-save.cjs 켜고 snap.js의 SNAP). 옛 손그림 03(갈래 4개 · 탭 · 원장만 꼬리표)은 부품 보기 '이전' 탭.
const css30 = new Map();
const S30 = (n) => {
  const h = L.fs.readFileSync(path.join(__dirname, "p30", n + ".html"), "utf8");
  return `<div class="p30" style="display:contents">` + h.replace(/ style="([^"]*)"/g, (m, s2) => { if (!css30.has(s2)) css30.set(s2, "q30-" + css30.size.toString(36)); return ` class="${css30.get(s2)}"`; }) + `</div>`;
};
const c03 = card("03", "큰 메뉴 \"매뉴얼\"과 하위 문서 9개 — 묶음 제목 4개", "사이드 메뉴 8번째 큰 메뉴(설정 바로 위, ? 모양). 누르면 하위 메뉴 = 문서 하나씩. 앱 원본 = p21-menu.json · Manual.dc.html.",
  "하위 메뉴 하나 = 문서 하나(탭 없음). 묶음 제목(처음 쓰기 · 매일 하는 일 · 학부모 안내 · 관리자)은 누르지 않는 작은 회색 글이고 그 아래에 문서가 줄로 섬. 문서를 고르면 글 칸 머리에 문서 이름 · 도움말(?) · 오른쪽 끝 [원본 파일 이름 →]. 관리자 묶음은 방패 아이콘 · 강사로 보면 관리자 묶음이 통째로 빠짐.",
  `<div style="display:flex;gap:24px;align-items:flex-start;margin-top:4px;flex-wrap:wrap">${st("하위 메뉴 — 원장으로 봄(문서 9개)", S30("man-side"))}${st("하위 메뉴 — 강사로 봄(관리자 묶음 빠짐)", S30("man-side-teacher"))}</div><div style="margin-top:16px">${st("글 칸 머리 — 로그인 문서를 고른 모습(오른쪽 끝 원본 단추)", S30("man-head"))}</div>` + ul([
    "묶음 제목 글: 처음 쓰기 = 로그인 · 관 고르기 / 매일 하는 일 = 출결 · 수업 · 보강 / 학부모 안내 = 알림톡 / 관리자 = 직원 초대 · 설정 · 배포 · 업데이트.",
    "옛 설계의 '원장 · 강사' · '원장만' 꼬리표와 머리 탭은 앱에 없음 — 누가 보는지는 메뉴에 보이고 안 보이는 것으로만 갈림(강사에게는 관리자 묶음이 없음).",
    "큰 메뉴 아이콘은 물음표 원, 하위: 로그인 = 들어가기 화살표 · 출결 · 수업 · 보강 = 해 · 알림톡 = 말풍선 · 관리자 문서 = 방패.",
  ]), true);

// ── 04 준비 중 빈 상태
const status = (icon, title, sub, err) => `<div role="status" style="margin:40px auto;max-width:420px;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center"><span style="width:48px;height:48px;border-radius:⟦값:모서리-큰⟧px;background:${err ? "#FBEAE7" : LN};color:${err ? "⟦값:빨강-7|글자⟧" : G};display:flex;align-items:center;justify-content:center">${ic(icon, 24, "currentColor", 1.8)}</span><div style="⟦값:글자꼴-소제목⟧">${title}</div><div style="font-size:13px;color:${G};line-height:1.7">${sub}</div>${err ? `<span style="display:inline-flex;align-items:center;height:36px;padding:0 16px;border-radius:⟦값:모서리-기본⟧px;background:${ACC};color:⟦값:회색-1⟧;font-size:14px;font-weight:⟦값:굵기-700⟧">다시 시도</span>` : ""}</div>`;
const pane = (inner, w, h) => `<div style="width:${w}px;height:${h}px;box-sizing:border-box;border:1px solid ${LBD};border-radius:10px;background:⟦값:회색-1⟧;display:flex;align-items:flex-start;justify-content:center;padding:24px 28px">${inner}</div>`;
const g0 = GROUPS[0];
const soonHead = `<div style="width:560px;box-sizing:border-box;border:1px solid ${LBD};border-radius:10px 10px 0 0;background:⟦값:회색-1⟧;padding:20px 28px 0;display:flex;flex-direction:column;gap:12px"><div style="display:flex;align-items:center;gap:12px"><span style="width:40px;height:40px;flex:none;border-radius:10px;background:${INFOB};color:${INFO};display:flex;align-items:center;justify-content:center">${ic("sub0", 22, "currentColor", 1.8)}</span><span style="font-size:28px;line-height:1.3;font-weight:⟦값:굵기-700⟧">${g0.name}</span>${who(false)}</div><div style="display:flex;gap:2px">${g0.docs.map((d, i) => tabEl(d, i === 0)).join("")}</div></div>`;
const c04 = card("04", "준비 중 · 읽는 중 · 못 읽음 — 빈 상태 카드", "읽기 화면 글 칸 한가운데. 글이 없거나 아직 못 읽었을 때 글 자리를 대신함.",
  "목차 표에서 파일이 \"-\"인 매뉴얼은 \"<이름> 매뉴얼은 준비 중입니다\" 카드. 그 밖의 상태(읽는 중 · 못 읽음)도 같은 카드 꼴 — 아이콘 칸 + 제목 + 보조 글. 카드는 글 칸 가운데, 최대 폭 420, 위아래 여백 40.",
  `<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start;margin-top:4px">${st("준비 중 — 파일 없는 매뉴얼(탭에도 \"준비 중\")", soonHead + `<div style="width:560px;height:184px;box-sizing:border-box;border:1px solid ${LBD};border-top:0;border-radius:0 0 10px 10px;background:⟦값:회색-1⟧;display:flex;align-items:flex-start;justify-content:center;padding:0 28px">${status("fsoon", g0.docs[0].name + " 매뉴얼은 준비 중입니다", "원본 파일이 생기면 이 자리에 그대로 나옵니다.")}</div>`, 560)}` +
  `${st("읽는 중 — 글을 가져오는 동안", pane(status("fload", "직원 초대 매뉴얼을 읽는 중", "잠시만 기다려 주세요."), 330, 300), 330)}${st("못 읽음 — 글 파일", pane(status("ferr", "배포 · 업데이트 매뉴얼을 읽지 못했습니다", "연결을 확인하고 다시 시도해 주세요. 원본: docs/manual/deploy.md", true), 420, 300), 420)}${st("못 읽음 — 목차 표(README.md)", pane(status("ferr", "매뉴얼 목차를 읽지 못했습니다", "연결을 확인하고 다시 시도해 주세요. 원본: docs/manual/README.md", true), 380, 300), 380)}</div>` + ul([
    "아이콘 칸 48 x 48 · 모서리 12 · 바탕 ⟦값:회색-2|글자⟧ · 아이콘 24 ⟦값:회색-6⟧ · 제목 16px 700 · 보조 13px ⟦값:회색-6⟧ 줄 1.7. role=status(스크린리더가 읽어 줌). 목차 · 목차 오른쪽 붙박이는 이 상태에서는 안 그림.",
    "상태 순서(목차 읽는 중 · 글 읽는 중은 \"…를 읽는 중\" + \"잠시만 기다려 주세요.\"): 목차 읽는 중 → 목차 못 읽음 → 이 매뉴얼 파일 없음(준비 중) → 글 읽는 중 → 글 못 읽음 → 글. 앞이 걸리면 뒤는 안 봄.",
    "상태 카드 두 갈래(대표 261208 결정, C-P13과 같은 규칙): \"준비 중 · 불러오는 중\" = 중립 회색(아이콘 칸 48 · 둥글기 12 · ⟦값:회색-2|글자⟧ · ⟦값:회색-6⟧, 제목 16/700, 보조 13 ⟦값:회색-6⟧, 다시 시도 단추 없음). \"못 읽음(오류)\" = 빨강 아이콘 칸(#FBEAE7 / ⟦값:빨강-7⟧) + 주 색 \"다시 시도\" 단추(36 · 14px · 700).",
  ]), true);

// ── 05 원본 · 쓰는 곳
const c05 = card("05", "원본 · 쓰는 곳", "저장소 hada-notion/hada-v3-design (261208). 이 시트의 글 모양 값은 커밋 8634cb6의 md-blocks.js에서 직접 읽어 그림.",
  "화면 값은 앱 쪽이 기준. 글 모양을 바꾸려면 md-blocks.js의 MDS 한 곳만 고치면 앱 매뉴얼 화면 · 로그인 전 배포 매뉴얼 읽기에 함께 반영됨.",
  `<div style="margin-top:4px;display:flex;flex-direction:column;gap:16px">${tbl(["커밋", "내용", "파일"], [
    ["8634cb6", "매뉴얼 큰 메뉴(8번째) · 읽기 화면 · 로그인 \"관리자 전용 · 처음 설정\" · 마크다운 부품 하나", "tools/parts/md-blocks.js · tools/gen-manual.cjs · tools/gen-manual-vals.js · tools/parts/p21-menu.json · tools/build-app.cjs · docs/manual/README.md · docs/manual/deploy.md · docs/app/man.html · project/Manual.dc.html · docs/index.html"],
    ["5225964", "배포 매뉴얼 복사본 출처 줄 — 원본이 academy-management-v3 저장소 docs/납품-지침.md로 옮겨짐(본문 같음)", "docs/manual/deploy.md"],
  ], [90, 420, 740])}${tbl(["부품", "쓰는 곳", "비고"], [
    ["글 블록 모양(MDS) · mdBlocks · mdToc · mdHtml · mdIndex", "앱 매뉴얼 화면(Manual.dc.html은 실행 때 글을 읽어 그림) · 로그인 전 배포 매뉴얼 읽기(docs/index.html)", "tools/parts/md-blocks.js 한 파일 — 화면에는 내용을 적지 않음"],
    ["문서 목차(넓은 · 좁은)", "앱 매뉴얼 화면 글 칸", "tools/gen-manual-vals.js manVals() — 글 칸 1060 기준"],
    ["큰 메뉴 매뉴얼 · 하위 문서 9개", "사이드 메뉴 · 상단 메뉴 편집", "tools/parts/p21-menu.json"],
    ["준비 중 · 읽는 중 · 못 읽음 카드", "앱 매뉴얼 화면 글 칸", "gen-manual.cjs 본문 stOn 칸"],
    ["목차 표(갈래 · 매뉴얼 · 파일 · 보는 사람)", "docs/manual/README.md — 앱이 실행 때 읽음", "새 매뉴얼은 파일을 두고 표에 한 줄 더함"],
  ], [300, 380, 520])}</div>` + note("예시 글(새 학원 시작하기 · 하다학원 · example.com)은 모양을 보여 주려고 만든 것. 앱의 실제 매뉴얼은 docs/manual/ 의 파일들."), true);

const T = require("./sheet-tail.cjs");
const tl = T.tail({ id: "C-P30", no: ["06", "07"], title: "rdVals(spec, accent) — 공용 읽기 화면",
  sources: ["tools/parts/read-methods.js — rdVals(spec, accent) · rdFetch(file, bases) · rdText(file) · rdLib()", "tools/parts/read-tpl.html — 본문 자리 템플릿({{rdList}} · {{rdBlocks}} · {{rdToc}} · 상태 {{rdSt…}})", "tools/parts/md-blocks.js — mdBlocks(text) · mdToc(blocks) · MDS(글 모양)", "tools/parts/read-vals.cjs — 위 파일들을 묶어 매니페스트 methods gen으로 넘김"],
  check: [{ file: "tools/parts/read-methods.js" }],
  note: "쓰는 법: 매니페스트 methods에 { \"gen\": \"parts/read-vals.cjs\" }, 본문 자리에 { \"file\": \"parts/read-tpl.html\" }, state에 rdT: 0 · rdAt: null, renderVals에서 Object.assign(v, this.rdVals(spec, accent)). 아래는 spec(첫 인자)의 값과 accent. 글 모양 값(MDS)은 md-blocks.js 한 곳.",
  vals: [
    ["items", "목록", "[{ group, name, file, path }]", "글 목록. group이 바뀔 때 묶음 제목 한 줄, file = bases에서 읽을 파일(없으면 '준비 중'), path = 못 읽었을 때 안내에 보일 원본 위치"],
    ["cur", "숫자", "0", "고른 글 번호(왼쪽 목록에서 굵게 + 회색 바탕). 범위를 벗어나면 맞춰 줌"],
    ["pick", "함수", "(번호) => ...", "목록에서 글을 눌렀을 때 부르는 쪽 동작. 부품은 목차 위치를 지우고 글 맨 위로 올림"],
    ["bases", "목록", "[\"../manual/\"]", "글 파일을 찾을 곳. 앞에서부터 차례로 시도, 다 못 읽으면 '읽지 못했습니다'"],
    ["what", "글", "\"매뉴얼\"", "상태 글에 쓰는 이름(\"○○을 읽는 중\" · \"○○은 준비 중입니다\"). 조사는 josa가 붙임. 기본 '글'"],
    ["listLabel", "글", "\"매뉴얼 목록\"", "왼쪽 목록 이름. 기본 = what + ' 목록'"],
    ["list", "참거짓", "false", "false면 왼쪽 목록을 숨김. 글이 1개뿐이어도 숨김"],
    ["pre", "묶음", "{ kind, title, sub }", "글보다 먼저 보일 상태(예: 목차 읽는 중). kind = 'load' | 'err' | 'soon'"],
    ["accent", "글", "강조색(색 이름에서 온 값)", "rdVals 둘째 인자 — 목차에서 지금 절의 글자색(강조 묶음 값을 받음)"],
    ["rdT · rdAt", "숫자 · 글", "rdT: 0, rdAt: null", "화면 state: rdT = 글을 새로 읽을 때마다 올라가 다시 그리게 함, rdAt = 지금 고른 목차 절 id"],
    ["file", "글", "\"start.md\"", "rdFetch(file, bases) · rdText(file) 인자. 읽는 중이면 undefined, 못 읽으면 null을 돌려줌"],
  ] });
let out30 = page("C-P30 · 매뉴얼 읽기 블록 · 문서 목차 · 준비 중", "C-P30 · 매뉴얼 읽기 블록 · 문서 목차 · 준비 중", "앱 매뉴얼 메뉴(커밋 8634cb6 · 5225964)의 읽기 화면 조각. 글 모양은 마크다운 부품 한 곳(MDS)에서 오고, 글 칸이 넓으면 목차는 오른쪽에 붙박이, 좁으면 글 위 상자. 내용이 없는 매뉴얼은 \"준비 중\" 카드. 예시 데이터만 사용.", [c01, c02, c03, c04, c05, tl].join("\n"), process.argv[3] || 4000);
const RESET30 = ":where(.p30) :where(button,input,select,textarea){border:0;font:inherit;color:inherit;text-align:inherit;letter-spacing:inherit;text-transform:inherit;text-indent:inherit;word-spacing:inherit;text-shadow:inherit;white-space:nowrap}";
out30 = out30.replace("</style>\n</helmet>", RESET30 + "\n" + [...css30].map(([s2, c]) => `.${c}{${s2.replace(/&quot;/g, '"').replace(/&amp;/g, "&")}}`).join("\n") + "\n</style>\n</helmet>");
L.fs.writeFileSync(process.argv[2], out30);
console.log("ok");
