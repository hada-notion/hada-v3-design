// 틀 조각(261214 대표 "틀 구역을 부품 파일로"): 기본 틀 Full.dc.html 의 마크업 구역을 조각 파일로 떼어 이름으로 부름.
//   원본 = tools/parts/frame/<이름>.html (조각 하나 = 파일 하나): 학원칸 · 상단바(+ 프로필 메뉴) · 사이드(메인 · 서브 메뉴) · 머리(타이틀) · 본문(main) · 보조창(aside) · 채팅.
//   Full.dc.html 에는 표지 사이에 그대로 복사됨 — 거기서 고치지 않는다(조각 파일을 고치고 이 도구 → rebuild).
//   표지: <!-- ▼틀조각:<이름> 원본 tools/parts/frame/<이름>.html · tools/frame-parts.cjs가 복사 — 여기서 고치지 말 것 --> … <!-- ▲틀조각:<이름> -->
//   뼈대(바탕 격자 div · 본문+보조창 감싸개 · 떠 있는 알림 층 · css · 메뉴 값 · 틀 코드)는 Full.dc.html 에 그대로 둠. 그 뒤 길은 전과 같음: Full → frame-sync(표준 화면) · read-core(엔진 조립).
//   조각 안 ○자리 ~ ●자리(타이틀 · 본문 · 보조창)는 화면 몫 — Full 에는 견본 글이 들어 있고 화면 쪽 복사(frame-sync)가 자리 안을 지킴.
//   쓰는 법: node tools/frame-parts.cjs (복사) · --check (다르거나 표지 · 파일이 짝이 안 맞으면 종료 1).
const fs = require("fs"), path = require("path");
const F = path.join(__dirname, "..", "project", "Full.dc.html"), D = path.join(__dirname, "parts", "frame");
const check = process.argv.includes("--check");
const NOTE = (n) => "원본 tools/parts/frame/" + n + ".html · tools/frame-parts.cjs가 복사 — 여기서 고치지 말 것";
let s = fs.readFileSync(F, "utf8"), n = 0, bad = 0;
const files = fs.readdirSync(D).filter((x) => x.endsWith(".html")).sort();
for (const f of files) {
  const name = f.replace(/\.html$/, ""), body = fs.readFileSync(path.join(D, f), "utf8").replace(/\n$/, "");
  const open = "<!-- ▼틀조각:" + name + " " + NOTE(name) + " -->", close = "<!-- ▲틀조각:" + name + " -->";
  const a = s.indexOf(open), b = s.indexOf(close);
  if (a < 0 || b < a || s.indexOf(open, a + 1) >= 0) { console.error("✗ 표지 없음(또는 둘):", name); bad++; continue; }
  const next = s.slice(0, a + open.length) + "\n" + body + "\n" + s.slice(b);
  if (next !== s) { s = next; n++; console.log(check ? "✗ 다름 " + name : "복사함 " + name); } else if (!check) console.log("같음 " + name);
}
// 표지만 있고 조각 파일이 없는 것
for (const m of s.matchAll(/<!-- ▼틀조각:(\S+) /g)) if (!files.includes(m[1] + ".html")) { console.error("✗ 조각 파일 없음:", m[1]); bad++; }
if (check) { if (n || bad) { console.error("✗ 틀 조각이 Full.dc.html 복사본과 다름 — node tools/frame-parts.cjs"); process.exit(1); } console.log("같음 틀 조각 " + files.length + "개"); process.exit(0); }
if (n) fs.writeFileSync(F, s);
process.exit(bad ? 1 : 0);
