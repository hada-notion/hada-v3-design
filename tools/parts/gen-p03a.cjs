// node gen-p03a.cjs <out> [높이] — C-P03a 실제 틀(화면에서 불러 쓰는 틀) 장
// 틀 원본 project/Full.dc.html 한 곳(상단 바 · 사이드 메뉴 · 제목 줄 · 본문 · 보조창 · 채팅)을 **복사하지 않고 읽어** 그린다:
//   · 그림 = Full.dc.html 을 tools/live.cjs 로 펼친 실제 틀(기본 틀 화면)을 작은 창(iframe srcdoc)에 1920×1080 → 절반으로 넣음 — 틀 코드 · 값 · 움직임 전부 원본 그대로
//   · 구역 표 = Full.dc.html 의 ▼틀:<이름> 표지 · 자리 표 = ○자리:<이름> 표지(규칙: 틀은 Full 한 곳에만 있고 엔진 조각은 자리만 둠)
//   · 화면이 틀에 주는 값 = Full.dc.html frPage(v)가 읽는 v.page 모양(그 함수 글에서 읽음)
// 새 tpl 없음 · 앱 바이트 그대로 · 앱에 없는 그림 없음. 옛 손그림 판 = project/Shell.dc.html(보관, 이전 탭 '12-13 실제 부품 전').
const L = require("./gen-real-lib.cjs"), { C, esc, rd, card, well, state, tbl, code, whereCard, shell, TXT, ROOT, path } = L, cp = require("child_process"), os = require("os"), fs = require("fs");
const FULL = rd("project/Full.dc.html");
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "gen-p03a-")), "full.html");
const r = cp.spawnSync(process.execPath, [path.join(ROOT, "tools", "live.cjs"), path.join(ROOT, "project", "Full.dc.html"), tmp], { encoding: "utf8" });
if (r.status !== 0) throw new Error("live.cjs 로 Full.dc.html 을 펼치지 못함: " + (r.stderr || "").slice(0, 200));
const LIVE = fs.readFileSync(tmp, "utf8"); fs.rmSync(path.dirname(tmp), { recursive: true, force: true });
const SC = 0.5, frameBox = (html, w, h) => `<div style="width:${Math.round(w * SC)}px;height:${Math.round(h * SC)}px;flex:none;overflow:hidden;border-radius:10px;border:1px solid ${C("회색-2.2")};position:relative;background:${C("회색-1")}"><iframe title="실제 틀" style="width:${w}px;height:${h}px;border:0;transform:scale(${SC});transform-origin:0 0;position:absolute;left:0;top:0" srcdoc="${html.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/renderVals/g, "render&#86;als")}"></iframe></div>`;
// 구역 · 자리 — 표지를 읽음
const regions = [...FULL.matchAll(/<!-- ▼틀:(\S+) 원본/g)].map((m) => m[1]);
const slots = [...FULL.matchAll(/<!-- ○자리:(\S+) — ([^>]*?) ?-->/g)].map((m) => [m[1], m[2]]);
const parts = [...FULL.matchAll(/data-part="([^"]+)"/g)].map((m) => m[1]);
const area = { 위: "왼쪽 위 학원 칸 · 상단 바(이동 경로) · 사이드 메뉴(메인 메뉴 · 서브 메뉴) · 프로필 단추 · 프로필 메뉴", 타이틀: "화면 머리(제목 · 개수 · 보조 글 · (?) 도움말) — 탭 · 도구 줄은 화면이 채움", 본문: "본문 + 보조창(오른쪽) — 안은 화면이 채움", 채팅: "오른쪽 아래 채팅 단추(안 읽은 점) → 눌러 열리는 떠 있는 채팅 창(폭 360 · 보조창이 열리면 그만큼 비켜남 · 767 이하 숨김) · 관 메뉴 줄" };
// 화면이 틀에 주는 값 v.page — frPage(v) 글에서 읽음
const fp = FULL.match(/frPage\(v\) \{[\s\S]*?\n  frameApply/); if (!fp) throw new Error("Full.dc.html frPage(v)를 못 찾음");
const keys = [...new Set([...fp[0].matchAll(/\b(?:p|a|c)\.(\w+)/g)].map((m) => m[0]))];
const KN = { "p.title": ["글", "학생 목록", "화면 제목 — 없으면 틀의 titleText"], "p.icon": ["아이콘 이름", "users", "제목 옆 Feather 아이콘 — 없으면 틀 titleIcon"], "p.count": ["글|숫자", "128", "제목 옆 개수(없으면 안 보임)"], "p.help": ["{ t, man }", "{ t: '짧은 안내', man: '설정 › 매뉴얼' }", "제목 옆 (?) — 짧은 글 t + 매뉴얼 링크 man(비우면 안 보임)"], "p.refs": ["목록|null", "null", "제목 아래 참조 목록(화면이 줌)"], "p.sub": ["{ label, value }", "{ label: '관 이름', value: '본관' }", "제목 옆 보조 글(비우면 안 보임)"], "p.aside": ["{ on, label, close }", "{ on: true, label: '학생 정보', close: fn }", "보조창 — on = 열림 · label = 접근성 이름 · close = 닫기 콜백"], "p.chat": ["{ row }", "{ row: null }", "채팅 칸에 끼우는 줄(없으면 기본)"], "a.on": ["참/거짓", "true", "보조창 열림"], "a.label": ["글", "보조창", "보조창 이름(기본 '보조창')"], "a.close": ["함수", "() => {}", "닫기 단추가 부르는 콜백"], "c.row": ["객체|null", "null", "채팅 칸 위에 끼우는 줄"] };
const specRows = keys.filter((k) => KN[k]).map((k) => [k.replace(/^[pac]\./, (m) => ({ "p.": "page.", "a.": "page.aside.", "c.": "page.chat." }[m])), ...KN[k]]);
const unknown = keys.filter((k) => !KN[k]); if (unknown.length) throw new Error("frPage 가 새 값을 읽음 — gen-p03a KN 표에 뜻을 더하세요: " + unknown.join(" "));
const secs = [];
secs.push(card("01", "실제 틀 — 학원 칸 · 상단 바 · 사이드 메뉴 · 제목 줄 · 본문 · 보조창 · 채팅", "project/Full.dc.html 을 그대로 펼친 기본 틀(1920×1080, 절반 크기). 모든 화면은 이 틀 위에 자리(타이틀 · 본문 · 보조창)만 채움. 이 그림 안에서 사이드 메뉴 · 보조창 열기/닫기 · 채팅 접기를 눌러 볼 수 있음.",
  well(state("기본 틀", frameBox(LIVE, 1920, 1080), "틀 코드는 Full.dc.html 한 곳 — 엔진 조각에는 구역 시작 · 끝 표시와 자리만 있음(읽을 때 read-core.cjs 가 펼침)"))));
secs.push(card("02", "틀 구역 · 자리 · 부품 이름", "Full.dc.html 표지에서 읽은 목록. 구역(▼틀:이름) = frame-sync 가 엔진 · 표준 화면 틀 복사본으로 옮기는 덩이, 자리(○자리) = 화면이 채우는 곳, data-part = 틀 안 이름 붙은 부품.",
  tbl(["구역", "뜻"], regions.map((n) => [n, area[n] || "(Full.dc.html 표지 — 뜻을 gen-p03a 에 적을 것)"]), [150, 0]) + `<div style="height:8px"></div>` + tbl(["자리", "화면이 채우는 것"], slots, [150, 0]) + `<div style="height:8px"></div>` + tbl(["틀 부품 이름(data-part)", "쓰는 법"], parts.map((n) => [n, { "프로필 단추": "입구 관 선택도 이 덩이를 잘라 씀(build-app PROF)", "프로필 메뉴": "입구도 잘라 씀 — 강사로 보기 덩이는 입구에서 뺌", "관 메뉴 줄": "입구가 '<관> 외관 사진' 줄 꼴로 씀" }[n] || "틀 안 부품(C-P03b~d 장이 더 자세히)"]), [220, 0])));
secs.push(whereCard("03", "C-P03a", "틀 원본은 Full.dc.html 한 곳. 엔진 조각 · 표준 화면은 frame-sync.cjs 가 구역을 복사해 씀(틀을 고칠 때는 Full 만)."));
secs.push(card("04", "입력 값 규격", "화면(메뉴 코드)이 틀에 주는 값 v.page — Full.dc.html frPage(v)가 읽는 이름. 이름 · 형 · 예 · 뜻.", tbl(["이름", "형", "예", "뜻"], specRows, [190, 170, 280, 0])));
const H2 = parseInt(process.argv[3]) || 2200;
fs.writeFileSync(process.argv[2], shell({ htmlTitle: "틀 부품 C-P03a", title: "C-P03a · 틀 부품 - 실제 틀 (화면에서 불러 쓰는 틀)",
  lead: `틀 원본 ${code("project/Full.dc.html")}을 생성기(gen-p03a.cjs)가 읽어 그대로 펼친 장입니다 — 손으로 그린 옛 판(Shell.dc.html)은 부품 보기 '이전' 탭. 틀이 바뀌면 생성기를 다시 돌리면 이 장이 따라옵니다.`, body: secs.join("\n"), H: H2 }));
console.log("ok");
