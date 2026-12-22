require("./values/inject-hook.cjs");   /* 부품 원본의 ⟦값:이름⟧을 읽을 때 값으로(rebuild 밖에서 혼자 돌아도 안 샘 — 값 층 2단계) */
// node build-viewer.cjs — 공용 부품 시트를 단독 HTML로 바꾸고 넘겨 보기 페이지(index.html)를 만든다
//   한 벌: 최신 탭(지금 project/ 원본으로 그린 장) + 이전 탭(prev-sets.json에 적은 보관 판 중 지금과 다른 장) · 장마다 번호 복사 · 쓰는 화면(sheet-parts.json + rebuild --where)
const fs = require("fs"), path = require("path"), cp = require("child_process");
const DEV = path.join(__dirname, "../..");
const REAL = path.join(__dirname, "../../docs/parts");
// --dry: docs/parts에 쓰지 않고 임시 폴더에 만든 뒤 추적된 파일과 대조(rebuild --check 가드, 2-1-65) — 이전 판 보관 장은 REAL에서 읽음
const DRY = process.argv.includes("--dry"), DEPLOY = process.argv.includes("--deploy");   /* --dry = 작업 트리(docs/parts) 대조(rebuild 뒤 통과) · --dry --deploy = 커밋본(git index) 대조 */
const OUT = DRY ? fs.mkdtempSync(path.join(require("os").tmpdir(), "parts-dry-")) : REAL;
fs.mkdirSync(path.join(OUT, "p"), { recursive: true }); fs.mkdirSync(path.join(OUT, "old"), { recursive: true });
const c = require(DEV + "/project/canvas.json");
let list = Object.keys(c.boards).filter((k) => c.boards[k].page === "common-parts").map((k) => ({ file: k, title: c.boards[k].title, h: c.boards[k].h }));
list = list.filter((x) => x.file !== "CardParts.dc.html");   // C-P07은 손그림 판(CardParts)을 이전 탭으로 보내고 실제 부품 템플릿 장(gen-p07)을 씀(대표 261213)
// 장 목록(project/canvas.json에 없는 장): 한 줄 = 한 장 · 끝 쉼표 유지 · 새 장은 번호 자리에 줄만 더함(가지끼리 한 줄에서 안 겹치게)
const EXTRA_SHEETS = [
 ["C-P07-info-card-parts.dc.html", "C-P07 · 정보 카드 부품 - 카드 머리·숫자·줄 목록·차트·편집·끝 상태 (실제 부품 템플릿)"],
 ["C-P14-student-add-parts.dc.html", "C-P14 · 학생 추가 부품 - 이름·칩·연락처·생년월일·저장"],
 ["C-P15-live-edit-parts.dc.html", "C-P15 · 동시 편집 부품 - 칸 저장·먼저 고침·방금 바뀜"],
 ["C-P16-branch-parts.dc.html", "C-P16 · 여러 관 부품 - 수강 상태·다른 관 학생·다른 관 수업"],
 ["C-P17-lines.dc.html", "C-P17 · 선 위계 - 영역·묶음·행·칸 + 상태 선"],
 ["C-P19-date-picker-parts.dc.html", "C-P19 · 날짜 고르기 팝오버 - 한 날짜·연도/월·기간·날짜 이동"],
 ["C-P20-student-add-many-parts.dc.html", "C-P20 · 학생 추가 - 한 명/여러 명(엑셀 업로드)"],
 ["C-P21-menu-icons-parts.dc.html", "C-P21 · 메뉴 아이콘 - 큰 메뉴 8개·하위 메뉴 34개·강사로 보기"],
 ["C-P22-target-picker-parts.dc.html", "C-P22 · 대상 고르기 - 기간·묶음·개인 넣고 빼기"],
 ["C-P23-notify-parts.dc.html", "C-P23 · 알림톡 - 미리보기·발송 확인·결과 줄"],
 ["C-P24-class-block-parts.dc.html", "C-P24 · 수업 블록 - 계획 vs 실제·일정 출처 칩"],
 ["C-P25-makeup-move-parts.dc.html", "C-P25 · 보강 배정·이 주만 옮기기"],
 ["C-P26-table-row-edit-parts.dc.html", "C-P26 · 표 줄 편집 - 줄 끝 휴지통·열 최소 폭·줄 보조창"],
 ["C-P27-aside-inline-edit-parts.dc.html", "C-P27 · 보조창 칸 바로 수정 - 묶음·스위치·찾기·새 학생 저장"],
 ["C-P28-setup-invite-parts.dc.html", "C-P28 · 처음 설정·직원 초대·로그인 거절"],
 ["C-P29-chart-home-cards-parts.dc.html", "C-P29 · 차트 카드·요약 숫자·홈 목록 카드"],
 ["C-P30-manual-read-parts.dc.html", "C-P30 · 매뉴얼 읽기 블록·문서 목차·준비 중"],
 ["C-P31-enroll-aside-parts.dc.html", "C-P31 · 등록 보조창 - 고르기·기간·저장·상태 4색"],
 ["C-P32-enroll-pickers-parts.dc.html", "C-P32 · 학생 고르기·클래스 고르기 팝오버"],
 ["C-P33-enroll-end-parts.dc.html", "C-P33 · 수강 종료하기 확인 - 마지막 수업 날"],
 ["C-P34-enroll-move-parts.dc.html", "C-P34 · 다른 반으로 옮기기 - 날짜 하나"],
 ["C-P35-motion-parts.dc.html", "C-P35 · 움직임 - 길이·세기"],
 ["C-P36-app-parts.dc.html", "C-P36 · 앱에서 온 부품 - 관 전환·동시 접속·메뉴 편집 등 11"],
 ["C-P37-table-views-parts.dc.html", "C-P37 · 공용 표 보기 · 캘린더 · 체크 - 카드 표지·그림·목록 다섯 모양·아이콘 고르기·캘린더 네 모양·체크"],
 ["C-P38-perm-parts.dc.html", "C-P38 · 권한 설정 보기 - 3칸 · 일괄 · 아이콘 칸 · 줄기 · 통로"],
 ["C-P40-option-parts.dc.html", "C-P40 · 옵션 부품 - 팔레트 11색 · 칩 M/S · 색 창 · 목록 창 · 메타 줄 · 차트 색 짝"],
 ["C-P41-empty-pop-parts.dc.html", "C-P41 · 빈 상태 · 안내 상자 · 팝오버 - 3단계 · 3종 · 껍데기 · 층 표"],
 ["C-P42-value-list-parts.dc.html", "C-P42 · 값 목록 줄 - 손잡이 · 색 칩 · 이름 · 체크 · × · 기본값 잠금 · 아래 추가 줄"],
 ["C-P43-view-pop-parts.dc.html", "C-P43 · 보기 방식 팝오버 - 6묶음 · 세부 · 옵션 자리 (새로 만듦)"],
 ["C-P44-color-pick-parts.dc.html", "C-P44 · 색 고르기 - 옵션 10색 · #코드 · RGB · 학원 색 견본 (새로 만듦)"],
 ["C-P45-embed-confirm-parts.dc.html", "C-P45 · 끼워 보기 · 확인창 확장 - aside.embed · impact · goMenu"],
 ["C-P46-store-derive-parts.dc.html", "C-P46 · 저장 선언 · 상태 규칙 - store · derive · status"],
 ["C-P47-add-opts-range-parts.dc.html", "C-P47 · 추가 · 고침 · 옵션 · 기간 선언 - add · edit · opts · range"],
 ["C-P48-aside-em-rel-parts.dc.html", "C-P48 · 보조창 목록 편집 · 관계 · 문서 - embed.edit · rel · doc"],
 ["C-P49-bulk-xlsx-parts.dc.html", "C-P49 · 여러 줄 넣기 · 엑셀/CSV - bulkAdd 단계 창 · xlsx-lib 순수 함수"],
 ["C-P50-find-add-parts.dc.html", "C-P50 · 찾아 추가하기 - findAdd 단계 창 · 오른쪽 일으키는 것 칸 · 공용 창 5개 현황"],
 ["C-P53-rel-note-parts.dc.html", "C-P53 · 관계 칸 · 덧붙임 메모 - rel · note"],
 ["C-P52-rows-from-parts.dc.html", "C-P52 · 행 합치기 - rowsFrom · 날짜 펼치기 · 붙이기 · 열쇠"],
 ["C-P54-ro-group-parts.dc.html", "C-P54 · 읽기 전용 · 탭 줄 묶음 - readOnly · groupBy"],
 ["C-P55-col-aux-parts.dc.html", "C-P55 · 칸 보조 키 - 값 정리(norm · alias) · 값 막기(posOnly · rule) · 보이는 꼴(fmt) · 파일 칸(upload) (새로 만듦)"],
 ["C-P56-calc-col-parts.dc.html", "C-P56 · 계산 칸 - 평균 · 합계 · 등급 · 백분률(cols[].calc)"],
 ["C-P57-variant-parts.dc.html", "C-P57 · 갈래(variant) - 낱말 · 단위 · 새 줄 기본값 · 그래프 · 열 · 탭 · 대시 덮어쓰기 (새로 만듦)"],
 ["C-P51-shared-win-parts.dc.html", "C-P51 · 공용 창 넷 - 상담 잡기 · 수강등록 · 보강 잡기 · 발송 확인"],
 ["C-P58-view-table-parts.dc.html", "C-P58 · 보기 표 - 타이틀 줄 + 기간 머리 · 보조창 열림/닫힘 · 빈 상태 · 끝남 접힘(키 요청)"],
 ["C-P59-view-card-parts.dc.html", "C-P59 · 보기 카드(묶음 위아래) - 타이틀 줄 + 기간 머리 · 보조창 열림/닫힘 · 빈 상태 · 끝남 접힘(키 요청)"],
 ["C-P60-view-check-parts.dc.html", "C-P60 · 보기 체크 - 타이틀 줄 + 기간 머리 · 보조창 열림/닫힘 · 빈 상태 · 끝남 접힘(키 요청)"],
 ["C-P61-view-matrix-parts.dc.html", "C-P61 · 보기 매트릭스 - 타이틀 줄 + 기간 머리 · 보조창 열림/닫힘 · 빈 상태 · 끝남 접힘(키 요청)"],
 ["C-P62-prop-new-parts.dc.html", "C-P62 · 속성 새 종류 - 사람 · 전화 · 사진 · 파일(칸 종류 12종 → 16종)"],
 ["C-P63-view-cal-parts.dc.html", "C-P63 · 보기 캘린더 - 일 · 주 · 달 · 해 + tray · 보조창 열림/닫힘 · 빈 상태 · 끝남 접힘(키 요청)"],
 ["C-P64-view-feed-parts.dc.html", "C-P64 · 보기 피드 - 목록 · 보조창 열림 · 빈 상태"],
 ["C-P65-view-dash-parts.dc.html", "C-P65 · 보기 대시 카드형 - 카드 격자 · 보조창 열림 · 빈 상태"],
 ["C-P66-slot-grid-parts.dc.html", "C-P66 · 시간 격자 칸 - 칸 상태 다섯 · 날 · 길이 · 키보드 · 선언 (새로 만듦)"],
 ["C-P67-info-card-parts.dc.html", "C-P67 · 정보 카드 부품 - 학생 P · 클래스 L · 직원 E · 교재 A · 보고서 N · 청구 F (목록 > 카드 · 카드로 만들어줘 = 이 장)"]
];
for (const [f, t] of EXTRA_SHEETS) if (!list.some((x) => x.file === f)) list.push({ file: f, title: t, h: 0 });
const key = (t) => { const m = t.match(/^C-P(\w+)/); const id = m ? m[1] : "zz"; return id.replace(/^0A/, "00A").replace(/^0B/, "00B"); };
list.sort((a, b) => key(a.title).localeCompare(key(b.title)));
const items = [];
for (const it of list) {
  const src = path.join(DEV, "project", it.file);
  if (!fs.existsSync(src)) { console.log("없음", it.file); continue; }
  const out = "p/" + it.file.replace(/\.dc\.html$/, ".html");
  const r = cp.spawnSync("node", [path.join(DEV, "tools/live.cjs"), src, path.join(OUT, out)], { encoding: "utf8" });
  if (r.status !== 0) { console.log("실패", it.file, r.stderr.slice(0, 200)); continue; }
  const id = (it.title.match(/^(C-P\w+)/) || [, ""])[1];
  const name = it.title.replace(/^C-P\w+\s*·\s*/, "");
  items.push({ id, name, src: out, file: it.file, tab: "new" });
  console.log("ok", id, it.file);
}
// C-P39 학부모 보고서 부품: docs/report/parts-sheet.html 이 원본(화면과 같은 parts.js를 그대로 그림) — 묶지 않고 그 페이지를 가리킴
items.push({ id: "C-P39", name: "학부모 보고서 부품 - 칩·꼬리표·달력·D-day·차트·단원·기록 줄·간격", src: "../report/parts-sheet.html", file: "parts-sheet.html", tab: "new", ext: 1 });

// 장 번호순(숫자 → 글자: 0A · 03 · 03a · 42 · 46 · 39 가 아니라 0A · 03 · 03a · … · 39 · 42 · 46) — C-P39처럼 따로 끼운 장도 제자리로
{ const nk = (id) => { const m = String(id).match(/^C-P(\d+)([A-Za-z]*)/); return m ? [parseInt(m[1], 10), m[2].toLowerCase()] : [1e9, String(id)]; };
  items.sort((a, b) => { const x = nk(a.id), y = nk(b.id); return x[0] - y[0] || x[1].localeCompare(y[1]); }); }

// ── 이전 판(지우지 않고 보관, 대표 261213 "지우지 말고 이전으로") ──
// 낡음 판정(자동): 보관한 장(docs/parts/<dir>/X.html)을 지금 원본으로 방금 그린 장(docs/parts/p/X.html)과 바이트로 비교 —
//   같으면 최신 장에 "<판>과 같음"만 적고 이전 탭에는 싣지 않음 · 다르면 이전 탭에 싣고 다른 글 한 줄 · 원본이 project/에 없으면 "지금 원본 없음"
const text = (s) => s.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "").split(/<[^>]*>/).map((x) => x.replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim()).filter(Boolean);
const bag = (a) => { const m = new Map(); a.forEach((x) => m.set(x, (m.get(x) || 0) + 1)); return m; };
const only = (A, B) => { const b = bag(B), r = []; A.forEach((x) => { const n = b.get(x) || 0; if (n) b.set(x, n - 1); else r.push(x); }); return r; };
const cut = (s, p) => (p > 12 ? "…" : "") + s.slice(Math.max(0, p - 12), p + 28) + (s.length > p + 28 ? "…" : "");
function diffLine(oldHtml, newHtml) {
  const A = text(oldHtml), B = text(newHtml), gone = only(A, B), added = only(B, A);
  if (!gone.length && !added.length) return "글은 같고 모양(색·치수·배치)만 다름";
  const parts = [];
  if (gone.length && added.length) { const a = gone[0], b = added[0]; let p = 0; while (p < a.length && a[p] === b[p]) p++;
    parts.push("'" + cut(a, p) + "' → '" + cut(b, p) + "'"); }
  else if (gone.length) parts.push("빠짐 '" + cut(gone[0], 0) + "'");
  else parts.push("새로 '" + cut(added[0], 0) + "'");
  const n = Math.max(gone.length, added.length);
  return "지금과 글 " + n + "곳 다름 · 예: " + parts[0];
}
// ── 이전 판 쌓기: node build-viewer.cjs --keep "<판 이름>" (대표 261213) ──
//   지금 project/ 원본으로 방금 그린 장 전부(최신 탭 · 바깥 장 C-P39 뺌)를 docs/parts/old-<날짜+순번>/p/ 에 보관하고 prev-sets.json에 묶음(ver · dir · sha = 지금 HEAD) 추가.
//   같은 판을 두 번 넣지 않음: 기존 묶음 가운데 이번 장과 바이트가 모두 같은 것이 있으면 건너뜀. 장이 바뀌기 전에 한 번 돌리면 이전 탭에 쌓임.
const KI = process.argv.indexOf("--keep");
if (KI > 0) {
  const ver = process.argv[KI + 1];
  if (!ver || ver.startsWith("--")) { console.log('--keep 에는 판 이름이 필요함: --keep "12-14 ○○ 전"'); process.exit(2); }
  const PS0 = JSON.parse(fs.readFileSync(path.join(__dirname, "prev-sets.json"), "utf8")), cur = items.filter((x) => x.tab === "new" && !x.ext);
  const same = PS0.sets.find((st) => st.items.length >= cur.length && cur.every((x) => { const o = path.join(REAL, st.dir, path.basename(x.src)); return fs.existsSync(o) && fs.readFileSync(o).equals(fs.readFileSync(path.join(OUT, x.src))); }));
  if (same) console.log("--keep 건너뜀 — 지금 장이 보관 판 '" + same.ver + "'(" + same.dir + ")과 바이트가 모두 같음");
  else if (PS0.sets.some((st) => st.ver === ver)) { console.log("--keep 판 이름 '" + ver + "'이 이미 있음 — 다른 이름으로"); process.exit(2); }
  else {
    const ymd = new Date().toISOString().slice(2, 10).replace(/-/g, ""); let n = 1; while (fs.existsSync(path.join(REAL, "old-" + ymd + "-" + n))) n++;
    const dir = "old-" + ymd + "-" + n + "/p", sha = cp.spawnSync("git", ["rev-parse", "--short", "HEAD"], { cwd: DEV, encoding: "utf8" }).stdout.trim();
    fs.mkdirSync(path.join(REAL, dir), { recursive: true });
    for (const x of cur) fs.copyFileSync(path.join(OUT, x.src), path.join(REAL, dir, path.basename(x.src)));
    PS0.sets.push({ ver, dir, sha, items: cur.map((x) => ({ id: x.id, name: x.name, file: x.file })) });
    const row = (i) => "    { \"id\": " + JSON.stringify(i.id) + ", \"name\": " + JSON.stringify(i.name) + ", \"file\": " + JSON.stringify(i.file) + " }";
    const out = '{\n "_설명": ' + JSON.stringify(PS0._설명) + ',\n "sets": [\n' + PS0.sets.map((st) => '  {\n   "ver": ' + JSON.stringify(st.ver) + ',\n   "dir": ' + JSON.stringify(st.dir) + ',\n   "sha": ' + JSON.stringify(st.sha) + ',\n   "items": [\n' + st.items.map(row).join(",\n") + "\n   ]\n  }").join(",\n") + "\n ]\n}\n";
    fs.writeFileSync(path.join(__dirname, "prev-sets.json"), out);
    console.log("--keep '" + ver + "' → docs/parts/" + dir + " · 장 " + cur.length + "개 · sha " + sha + " · prev-sets.json 묶음 추가");
  }
}
const PREV = require("./prev-sets.json");
const byFile = new Map(items.map((x) => [x.file, x]));
for (const set of PREV.sets) {
  for (const p of set.items) {
    const base = p.file.replace(/\.dc\.html$/, ".html"), old = path.join(REAL, set.dir, base), cur = byFile.get(p.file);
    if (!fs.existsSync(old)) { console.log("보관 장 없음", set.dir, base); continue; }
    const o = fs.readFileSync(old, "utf8");
    if (cur && fs.readFileSync(path.join(OUT, cur.src), "utf8") === o) { cur.same = set.ver; continue; }
    const note = cur ? diffLine(o, fs.readFileSync(path.join(OUT, cur.src), "utf8")) : "지금 원본 없음 — project/" + p.file + "이 지워짐(이 장은 이전으로만 남음)";
    if (cur) (cur.changed = cur.changed || []).push(set.ver);
    items.push({ id: p.id, name: p.name, src: set.dir + "/" + base, file: p.file, tab: "old", ver: set.ver, note, restore: "git show " + set.sha + ":project/" + p.file });
  }
}

// ── 쓰는 화면(rebuild --where = build-std --origin 출처 표) ──
const MAN = path.join(DEV, "tools/std/manifest"), uses = {}, engine = [], all = [];
for (const f of fs.readdirSync(MAN).filter((f) => f.endsWith(".json")).sort()) {
  const id = f.replace(/\.json$/, ""), r = cp.spawnSync(process.execPath, [path.join(DEV, "tools/std/build-std.cjs"), "--origin", id], { encoding: "utf8" });
  if (r.status !== 0) { console.log("출처 표 실패", id); continue; }
  all.push(id);
  for (const l of r.stdout.split("\n")) { const m = l.match(/^\s*\d+줄\s+\d+자\s+(.+?)\s*$/); if (!m) continue;
    const k = m[1].replace(/^(블록|부품|틀 원본) /, "").replace(/\s*\[.*\]$/, "");
    if (k === "core/01-markup.txt" && !engine.includes(id)) engine.push(id);
    (uses[k] = uses[k] || new Set()).add(id); }
}
const SP = require("./sheet-parts.json");
for (const it of items) {
  const keys = SP[it.id] || [], ids = new Set(), notes = [];
  for (const k of keys) {
    if (k === "*전부") all.forEach((x) => ids.add(x));
    else if (k === "*엔진") engine.forEach((x) => ids.add(x));
    else if (k.startsWith("=")) notes.push(k.slice(1));
    else if (uses[k]) uses[k].forEach((x) => ids.add(x));
    else notes.push(k + " — 출처 표에 없음");
  }
  const list = all.filter((x) => ids.has(x));
  it.uses = { parts: keys.filter((k) => !k.startsWith("=")), list, notes, scope: list.length === all.length ? "전부" : list.length && list.every((x) => engine.includes(x)) && list.length === engine.length ? "엔진" : "" };
}
// ── 실제 화면과 맞음 / 다름(대표 261214 — 그림이 실제 화면과 달라 오해가 생김): real-check.json = 장 번호 → { 판정 맞음|다름|앱에 없음, 다름(무엇이 다른지), 열기(docs/ 기준 실제 주소 ?srv=0), 날짜 }. 그림은 안 고치고 표시만
{ let RC = {}; try { RC = JSON.parse(fs.readFileSync(path.join(__dirname, "real-check.json"), "utf8")); } catch (e) {}
  for (const it of items) if (it.tab === "new" && RC[it.id]) it.real = RC[it.id]; }
// ── 부르는 이름(용어집): terms.json = 장 번호 → 화면에서 쓰는 우리말 이름들. 장 머리 한 줄로 붙임(원본 한 곳, C-P00 목록도 같은 파일)
{ let TM = {}; try { TM = JSON.parse(fs.readFileSync(path.join(__dirname, "terms.json"), "utf8")); } catch (e) {}
  for (const it of items) { const k = it.id; if (it.tab === "new" && Array.isArray(TM[k])) it.terms = TM[k]; } }
// ── 시안 탭(대표 261213 "최신 · 이전 · 시안"): ① 낱장 = drafts.json 한 줄 → docs/parts/s/<파일> ② 폴더 = drafts/<id>/index.html(+ 쓰는 그림) + meta.json → docs/parts/s/<id>/ (지우지 않음, 상태 표지만)
// 폴더 이름 규칙: P-<날짜>-common-<이름> (공통·값) · P-<날짜>-flowNN-<이름> (업무 흐름, NN 순) · P-<날짜>-menu-<이름> (메뉴·페이지). S-<날짜>-… 폴더 = 공통·값. meta.json = {name,status 확정|초안|참고,by,date,note,order(선택: 묶음 안 앞뒤, 작을수록 앞 · 기본 50)}
// 옮길 때 각 시안 맨 위에 '← 부품 페이지 · 시안' 띠를 끼움(원본 파일은 안 고침). 부품 보기 안(iframe)에서는 숨김.
{
  const DD = path.join(__dirname, "drafts"), DL = JSON.parse(fs.readFileSync(path.join(DD, "drafts.json"), "utf8")).items || [];
  const GRP = { c: "공통 · 값", f: "업무 흐름", m: "메뉴 · 페이지" }, STA = { 채택: "확정", 시안: "초안", "안 씀": "참고" };
  const band = (id, depth) => '<div class="hb-band" style="font:13px/1.4 -apple-system,\'Malgun Gothic\',sans-serif;padding:8px 14px;background:⟦값:파랑-2⟧;border-bottom:1px solid #C9D1EA"><a href="' + "../".repeat(depth) + '#draft:' + encodeURIComponent(id) + '" target="_top" style="color:⟦값:파랑-7⟧;text-decoration:none;font-weight:⟦값:굵기-700⟧">← 부품 페이지 · 시안</a></div><script>if(window.parent!==window)document.querySelector(".hb-band").style.display="none"</script>';
  const wrap = (html, id, depth) => html.replace(/<body[^>]*>/, (m) => m + band(id, depth));
  const rows = [];
  fs.mkdirSync(path.join(OUT, "s"), { recursive: true });
  for (const d of DL) { const f = path.join(DD, d.file); if (!fs.existsSync(f)) { console.log("시안 파일 없음", d.file); continue; }
    const dp = d.file.split("/").length;
    if (d.file.includes("/")) { const sub = path.dirname(d.file); fs.mkdirSync(path.join(OUT, "s", sub), { recursive: true }); for (const g of fs.readdirSync(path.join(DD, sub)).filter((x) => /\.(html|png)$/.test(x))) fs.copyFileSync(path.join(DD, sub, g), path.join(OUT, "s", sub, g)); }   /* 폴더 시안(그림 딸림): html · png만 옮김 */
    fs.writeFileSync(path.join(OUT, "s", d.file), wrap(fs.readFileSync(f, "utf8"), d.id, dp));
    const st = STA[d.status] || d.status;
    rows.push({ g: "c", k: 50, n: 0, o: String(d.date), it: { id: d.id, lid: String(d.date || "").slice(5), name: d.name, src: "s/" + d.file, file: d.file, tab: "draft", grp: GRP.c, sub: st + " · " + d.date + " · " + d.by, status: st, date: d.date, by: d.by, note: d.note || "", path: "tools/parts/drafts/" + d.file } }); }
  for (const e of fs.readdirSync(DD, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const m = e.name.match(/^([PS])-(\d{6})-(common|flow(\d\d)|menu)-/); if (!m) { console.log("시안 폴더 이름 규칙 아님(건너뜀):", e.name); continue; }
    const dir = path.join(DD, e.name); if (!fs.existsSync(path.join(dir, "index.html"))) { console.log("시안 폴더에 index.html 없음", e.name); continue; }
    let meta = {}; try { meta = JSON.parse(fs.readFileSync(path.join(dir, "meta.json"), "utf8")); } catch (x) {}
    const g = m[3][0] === "f" ? "f" : m[3][0] === "m" ? "m" : "c", no = m[4] || "", date = meta.date || "20" + m[2].slice(0, 2) + "-" + m[2].slice(2, 4) + "-" + m[2].slice(4), st = STA[meta.status] || meta.status || "초안", by = meta.by || "기획";
    const out = path.join(OUT, "s", e.name); fs.rmSync(out, { recursive: true, force: true });
    (function cp(a, b) { fs.mkdirSync(b, { recursive: true }); for (const x of fs.readdirSync(a, { withFileTypes: true })) { const A = path.join(a, x.name), B = path.join(b, x.name); if (x.isDirectory()) cp(A, B); else if (x.name === "meta.json") continue; else if (A === path.join(dir, "index.html")) fs.writeFileSync(B, wrap(fs.readFileSync(A, "utf8"), e.name, 2)); else fs.copyFileSync(A, B); } })(dir, out);
    const title = (fs.readFileSync(path.join(dir, "index.html"), "utf8").match(/<title>([^<]*)/) || [])[1];
    rows.push({ g, k: meta.order == null ? 50 : meta.order, n: no, o: e.name, it: { id: e.name, lid: no || date.slice(5), name: meta.name || title || e.name, src: "s/" + e.name + "/index.html", file: e.name + "/", tab: "draft", grp: GRP[g], sub: st + " · " + date + " · " + by, status: st, date, by, note: meta.note || "", path: "tools/parts/drafts/" + e.name + "/" } });
  }
  const ORD = { c: 0, f: 1, m: 2 };
  rows.sort((a, b) => ORD[a.g] - ORD[b.g] || a.k - b.k || String(a.n).localeCompare(String(b.n)) || String(a.o).localeCompare(String(b.o)));
  for (const r of rows) items.push(r.it);
}
// ── 값 탭(값 층 1단계 ④): 조사·초안을 그릴 때마다 다시 셈 → docs/parts/values.html 한 장, 탭 칸은 그 장의 구역
{
  const { draft } = require("./values/draft.cjs"), { groups } = draft(), TPL = fs.readFileSync(path.join(__dirname, "viewer-tpl.html"), "utf8");
  const root = (TPL.match(/:root\{[^}]*\}/) || [""])[0];   /* 부품 보기와 같은 색 이름(원본 한 곳 = viewer-tpl) */
  let routes = null; try { routes = JSON.parse(fs.readFileSync(path.join(__dirname, "values/routes.json"), "utf8")); } catch (e) {}
  let connect = null; try { connect = JSON.parse(fs.readFileSync(path.join(__dirname, "values/connect.json"), "utf8")); } catch (e) {}
  const VD = { groups, routes, connect, skins: require("./values/skins.cjs").skins(), badges: require("./values/badge-survey.cjs").run() };   /* 스킨 후보 · 검수도 그릴 때마다 다시(옵션 색 = 엔진 OPTPAL0) */
  fs.writeFileSync(path.join(OUT, "values.html"), fs.readFileSync(path.join(__dirname, "values/values-tpl.html"), "utf8").replace("/*__ROOT__*/", root).replace("/*__SKINLIB__*/", () => fs.readFileSync(path.join(__dirname, "values/skin-lib.js"), "utf8")).replace("__VALS__", JSON.stringify(VD).replace(/</g, "\\u003c")));
  const J = groups._기준.조사, DEC = "tools/parts/values/decide.txt — 줄 끝 ? 를 쓸/버림으로(나노로 고침)";
  items.push({ id: "V-개요", name: "값 개요 - 영역별 곳 수", src: "values.html#개요", file: "values.html", tab: "val", sub: "손으로 쓴 원본 전수 조사", about: "지금 코드(시트 뺌)에 쓰인 색·글자·굵기·간격·모서리 값을 영역별로 셈 — node tools/parts/values/survey.cjs", decide: DEC });
  items.push({ id: "V-스킨", name: "스킨 - 학원 강조 묶음 고르기 · 후보 시안", src: "values.html#스킨", file: "values.html", tab: "val", sub: "하다 + 옵션 " + VD.skins.후보.length + "색 + RGB 고르기 · 이전 " + VD.skins.이전.length, about: "강조 · 연한 바탕 · 누름 · 그 위 글자를 한 묶음으로 — 고르면 단추 · 선택 · 링크 견본이 한 번에 바뀜. 후보 node tools/parts/values/skins.cjs · 계산 skin-lib.js", decide: "하다 파랑 ⟦값:파랑-7⟧ ↔ 옵션 파랑 ⟦값:파랑-7.2⟧(ΔE 2.8) 겹침은 decide.txt에서 대표가 정함" });
  for (const k of ["색", "글자", "굵기", "간격", "모서리"]) items.push({ id: "V-" + k, name: k + " - 이름 · 견본 · 쓰는 곳 · 묶음 후보", src: "values.html#" + encodeURIComponent(k), file: "values.html", tab: "val", sub: "서로 다른 값 " + J[k] + " → 이름 " + groups[k].length, about: "기둥(많이 쓰는 값)에 임시 이름 · 같은 뜻 다른 값은 묶음 후보 · 가까운 기둥 없는 값은 쓸까/버릴까 — 초안 tools/parts/values/values.json", decide: DEC });
  items.push({ id: "V-칩배지", name: "칩 · 배지 - 셋 중 어디로(남은 손그림 곳)", src: "values.html#칩배지", file: "values.html", tab: "val", sub: "대표 261213 3가지 · 영역별 곳 수", about: "알약 · 둥근 점 · 꼬리표 · 칩 손그림을 영역별로 셈 → ① 옵션 칩 · ② 상태 표시 · ③ 꼬리표. node tools/parts/values/badge-survey.cjs", decide: "다른 영역 곳은 각 영역 세션 몫(영향)" });
  items.push({ id: "V-넣는길", name: "값을 화면에 넣는 길 - 대표 261213 섞은 안 · 시험 · 연결 확인", src: "values.html#넣는길", file: "values.html", tab: "val", sub: "대표 261213 섞은 안(조립 때 글자 + 강조 묶음만 변수)", about: "node tools/parts/values/try-routes.cjs — A = 임시 폴더에서 rebuild 전체 바이트 비교 · B = 전부 CSS 변수 · C = 강조 묶음만 변수, 실행 중 스킨 바꿈 확인", decide: "값 이름·묶음이 정해진 뒤 2단계(자기 영역 hex → 이름표)" });
}
const html = fs.readFileSync(path.join(__dirname, "viewer-tpl.html"), "utf8").replace("__ITEMS__", JSON.stringify(items).replace(/</g, "\\u003c")).replace("__META__", JSON.stringify({ all: all.length, engine: engine.length }));
fs.writeFileSync(path.join(OUT, "index.html"), html);
// 옛 주소 docs/parts/old/ → 한 벌 보기의 이전 탭으로
fs.writeFileSync(path.join(OUT, "old/index.html"), '<!doctype html>\n<meta charset="utf-8">\n<title>공용 부품 보기 — 이전</title>\n<script>location.replace("../#old" + (location.hash ? ":" + location.hash.slice(1) : ""));</script>\n<p><a href="../#old">공용 부품 보기 › 이전 탭으로</a></p>\n');
const nn = items.filter((x) => x.tab === "new").length, no = items.filter((x) => x.tab === "old").length, nd = items.filter((x) => x.tab === "draft").length;
console.log("index 최신 " + nn + " · 이전 " + no + " · 시안 " + nd + " · 값 " + items.filter((x) => x.tab === "val").length + " · 쓰는 화면 " + all.length + "개 출처 표");

if (DRY) {   // 만든 것(OUT) = 작업 트리 docs/parts(기본) 또는 커밋된 것(git index, --deploy)? 없음/다름을 한 줄씩, 하나라도 있으면 종료 1
  const gen = []; (function walk(d, rel) { for (const f of fs.readdirSync(d, { withFileTypes: true })) f.isDirectory() ? walk(path.join(d, f.name), rel + f.name + "/") : gen.push(rel + f.name); })(OUT, "");
  const tracked = DEPLOY ? new Set(cp.execFileSync("git", ["ls-files", "-z", "docs/parts"], { cwd: DEV, encoding: "utf8", maxBuffer: 1 << 26 }).split("\0").filter(Boolean).map((x) => x.slice("docs/parts/".length))) : null;
  const miss = [], diff = [], where = DEPLOY ? "커밋본" : "작업 트리";
  for (const f of gen.sort()) {
    if (DEPLOY) {
      if (!tracked.has(f)) { miss.push(f); continue; }
      const r = cp.spawnSync("git", ["show", ":docs/parts/" + f], { cwd: DEV, maxBuffer: 1 << 28 });
      if (r.status !== 0 || !r.stdout.equals(fs.readFileSync(path.join(OUT, f)))) diff.push(f);
    } else {
      const w = path.join(REAL, f);
      if (!fs.existsSync(w)) { miss.push(f); continue; }
      if (!fs.readFileSync(w).equals(fs.readFileSync(path.join(OUT, f)))) diff.push(f);
    }
  }
  fs.rmSync(OUT, { recursive: true, force: true });
  const sheet = (f) => { const it = items.find((x) => x.src === f); return it ? " (장 " + it.id + ")" : ""; };
  miss.forEach((f) => console.log("  빠짐(" + (DEPLOY ? "추적 안 됨" : "작업 트리에 없음") + "): docs/parts/" + f + sheet(f)));
  diff.forEach((f) => console.log("  다름(" + where + "이 낡음): docs/parts/" + f + sheet(f)));
  if (miss.length || diff.length) { console.log("  → node tools/rebuild.cjs" + (DEPLOY ? " 돌리고 docs/parts 넣기(git add docs/parts)" : " 다시 돌리기")); process.exit(1); }
  console.log("부품표 생성물 " + gen.length + "개 모두 " + where + "과 같음");
}
