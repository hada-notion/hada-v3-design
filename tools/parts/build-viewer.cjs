// node build-viewer.cjs — 공용 부품 시트를 단독 HTML로 바꾸고 넘겨 보기 페이지(index.html)를 만든다
//   한 벌: 최신 탭(지금 project/ 원본으로 그린 장) + 이전 탭(prev-sets.json에 적은 보관 판 중 지금과 다른 장) · 장마다 번호 복사 · 쓰는 화면(sheet-parts.json + rebuild --where)
const fs = require("fs"), path = require("path"), cp = require("child_process");
const DEV = path.join(__dirname, "../..");
const OUT = path.join(__dirname, "../../docs/parts");
fs.mkdirSync(path.join(OUT, "p"), { recursive: true }); fs.mkdirSync(path.join(OUT, "old"), { recursive: true });
const c = require(DEV + "/project/canvas.json");
let list = Object.keys(c.boards).filter((k) => c.boards[k].page === "common-parts").map((k) => ({ file: k, title: c.boards[k].title, h: c.boards[k].h }));
for (const [f, t] of [["C-P14-student-add-parts.dc.html", "C-P14 · 학생 추가 부품 - 이름·칩·연락처·생년월일·저장"], ["C-P15-live-edit-parts.dc.html", "C-P15 · 동시 편집 부품 - 칸 저장·먼저 고침·방금 바뀜"], ["C-P16-branch-parts.dc.html", "C-P16 · 여러 관 부품 - 수강 상태·다른 관 학생·다른 관 수업"], ["C-P17-lines.dc.html", "C-P17 · 선 위계 - 영역·묶음·행·칸 + 상태 선"], ["C-P19-date-picker-parts.dc.html", "C-P19 · 날짜 고르기 팝오버 - 한 날짜·연도/월·기간·날짜 이동"], ["C-P20-student-add-many-parts.dc.html", "C-P20 · 학생 추가 - 한 명/여러 명(엑셀 업로드)"], ["C-P21-menu-icons-parts.dc.html", "C-P21 · 메뉴 아이콘 - 큰 메뉴 8개·하위 메뉴 34개·강사로 보기"], ["C-P22-target-picker-parts.dc.html", "C-P22 · 대상 고르기 - 기간·묶음·개인 넣고 빼기"], ["C-P23-notify-parts.dc.html", "C-P23 · 알림톡 - 미리보기·발송 확인·결과 줄"], ["C-P24-class-block-parts.dc.html", "C-P24 · 수업 블록 - 계획 vs 실제·일정 출처 칩"], ["C-P25-makeup-move-parts.dc.html", "C-P25 · 보강 배정·이 주만 옮기기"], ["C-P26-table-row-edit-parts.dc.html", "C-P26 · 표 줄 편집 - 줄 끝 휴지통·열 최소 폭·줄 보조창"], ["C-P27-aside-inline-edit-parts.dc.html", "C-P27 · 보조창 칸 바로 수정 - 묶음·스위치·찾기·새 학생 저장"], ["C-P28-setup-invite-parts.dc.html", "C-P28 · 처음 설정·직원 초대·로그인 거절"], ["C-P29-chart-home-cards-parts.dc.html", "C-P29 · 차트 카드·요약 숫자·홈 목록 카드"], ["C-P30-manual-read-parts.dc.html", "C-P30 · 매뉴얼 읽기 블록·문서 목차·준비 중"], ["C-P31-enroll-aside-parts.dc.html", "C-P31 · 등록 보조창 - 고르기·기간·저장·상태 4색"], ["C-P32-enroll-pickers-parts.dc.html", "C-P32 · 학생 고르기·클래스 고르기 팝오버"], ["C-P33-enroll-end-parts.dc.html", "C-P33 · 수강 종료하기 확인 - 마지막 수업 날"], ["C-P34-enroll-move-parts.dc.html", "C-P34 · 다른 반으로 옮기기 - 날짜 하나"], ["C-P35-motion-parts.dc.html", "C-P35 · 움직임 - 길이·세기"], ["C-P36-app-parts.dc.html", "C-P36 · 앱에서 온 부품 - 선택 막대·관 전환·동시 접속·메뉴 편집 등 11"], ["C-P37-table-views-parts.dc.html", "C-P37 · 공용 표 보기 · 캘린더 · 체크 - 카드 표지·그림·목록 다섯 모양·아이콘 고르기·캘린더 네 모양·체크"], ["C-P38-perm-parts.dc.html", "C-P38 · 권한 설정 보기 - 3칸 · 일괄 · 아이콘 칸 · 줄기 · 통로"], ["C-P40-option-parts.dc.html", "C-P40 · 옵션 부품 - 팔레트 11색 · 칩 M/S · 색 창 · 목록 창 · 메타 줄 · 차트 색 짝"], ["C-P41-empty-pop-parts.dc.html", "C-P41 · 빈 상태 · 안내 상자 · 팝오버 - 3단계 · 3종 · 껍데기 · 층 표"], ["C-P42-value-list-parts.dc.html", "C-P42 · 값 목록 줄 - 손잡이 · 색 칩 · 이름 · 체크 · × · 기본값 잠금 · 아래 추가 줄"], ["C-P49-bulk-xlsx-parts.dc.html", "C-P49 · 여러 줄 넣기 · 엑셀/CSV - bulkAdd 단계 창 · xlsx-lib 순수 함수"], ["C-P50-find-add-parts.dc.html", "C-P50 · 찾아 추가하기 - findAdd 단계 창 · 오른쪽 일으키는 것 칸 · 공용 창 5개 현황"], ["C-P51-shared-win-parts.dc.html", "C-P51 · 공용 창 넷 - 상담 잡기 · 수강등록 · 보강 잡기 · 발송 확인"]]) if (!list.some((x) => x.file === f)) list.push({ file: f, title: t, h: 0 });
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
const PREV = require("./prev-sets.json");
const byFile = new Map(items.map((x) => [x.file, x]));
for (const set of PREV.sets) {
  for (const p of set.items) {
    const base = p.file.replace(/\.dc\.html$/, ".html"), old = path.join(OUT, set.dir, base), cur = byFile.get(p.file);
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
const html = fs.readFileSync(path.join(__dirname, "viewer-tpl.html"), "utf8").replace("__ITEMS__", JSON.stringify(items).replace(/</g, "\\u003c")).replace("__META__", JSON.stringify({ all: all.length, engine: engine.length }));
fs.writeFileSync(path.join(OUT, "index.html"), html);
// 옛 주소 docs/parts/old/ → 한 벌 보기의 이전 탭으로
fs.writeFileSync(path.join(OUT, "old/index.html"), '<!doctype html>\n<meta charset="utf-8">\n<title>공용 부품 보기 — 이전</title>\n<script>location.replace("../#old" + (location.hash ? ":" + location.hash.slice(1) : ""));</script>\n<p><a href="../#old">공용 부품 보기 › 이전 탭으로</a></p>\n');
const nn = items.filter((x) => x.tab === "new").length, no = items.length - nn;
console.log("index 최신 " + nn + " · 이전 " + no + " · 쓰는 화면 " + all.length + "개 출처 표");
