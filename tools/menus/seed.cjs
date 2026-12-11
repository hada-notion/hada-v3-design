// 체험(예시) 데이터 조각 모으기 — tools/menus/<메뉴>/seed*.js 를 `// @order N` 순서로 tools/demo-seed.js 틀에 붙여 입구용 글을 만든다. (대표 261211 "메뉴 작업이 끝날 때마다 그 메뉴의 예시 데이터가 쌓여 있게")
// 규칙: 과제 261208-v3공통틀표\결과\예시데이터-규칙-261211.md · 검사: node tools/seed-check.cjs
//
// 조각 쓰는 법
//   1) 자기 메뉴 폴더에 seed.js(여러 단계면 seed-<이름>.js)를 만든다. 첫 줄은 `// @order N` — 쌓는 순서(규칙 1장): 10 옵션 · 20 학교 · 30 직원 · 40 학생 · 45 학생 기록 · 50 교재 · 60 클래스 · 70 등록 ·
//      80 수업(회차 · 출결 · 보강) · 90 진도 · 100 시험성적 · 110 재무(수강료 → 청구서 → 결제 → 비용) · 120 운영 · 130 보고안내 · 140 휴가. 번호 사이는 비워 둔 칸(끼워 넣기 좋게).
//   2) 조각은 함수 몸통 그대로 쓴다(자동으로 자기 함수 안에 들어가 서로 변수가 안 섞임). 쓸 수 있는 도구(틀 = tools/demo-seed.js):
//        LS(localStorage) · scr(화면id, lx) = 화면 저장 · D(n)/Dd(n) = 오늘부터 n일 뒤(2026-12-11 / 2026.12.11) · ymd · dot · mon1(n) · nextDow(요일, 이후 며칠) · SY(학년도) · ph(n) = 010-0000-000n
//        NM(종류, 이름) = 공용 이름 표(tools/seed-names.json)에서 고른 이름 · NM(종류, 이름, 1) = 이 조각이 그 이름을 만듦 · X = 조각끼리 넘기는 상자(X.sd0 처럼 앞 단계가 두고 뒤 단계가 읽음)
//   3) 이름은 새로 짓지 않는다 — 학교 · 직원 · 학생 · 클래스 · 교재 이름은 이름 표(주인 = 기본틀)에서만. 앞 단계가 NM(…, 1)로 만들기 전에 고르면 검사가 오류.
//   4) 조각을 고치면 체험 데이터 판(DEMO_V)이 지문으로 자동 바뀜 → 체험 모드 브라우저가 한 번 다시 채움. 5192 로컬 저장(hada-v3-data 포함)은 체험 모드가 아니면 안 건드림.
//   5) 고친 뒤: node tools/seed-check.cjs (이름 표 · 앞 단계 · 실행 오류) → node tools/build-app.cjs. 메뉴 완료 보고에 "예시 데이터 조각 있음/없음 · 몇 건 · 쓴 앞 단계 이름" 한 줄.
const fs = require("fs"), path = require("path");

const FRAME = path.join(__dirname, "..", "demo-seed.js");

function pieces() {
  const out = [];
  for (const d of fs.readdirSync(__dirname, { withFileTypes: true })) {
    if (!d.isDirectory() || d.name.startsWith("_")) continue;
    for (const f of fs.readdirSync(path.join(__dirname, d.name))) {
      if (!/^seed(-[\w가-힣]+)?\.js$/.test(f)) continue;
      const file = path.join(__dirname, d.name, f), text = fs.readFileSync(file, "utf8");
      const m = text.match(/^\s*\/\/\s*@order\s+(\d+)/);
      if (!m) throw new Error(d.name + "/" + f + ": 첫 줄에 `// @order N` 이 필요합니다");
      out.push({ menu: d.name, file: f, order: Number(m[1]), text });
    }
  }
  out.sort((a, b) => a.order - b.order || (a.menu + a.file < b.menu + b.file ? -1 : 1));
  for (let i = 1; i < out.length; i++) if (out[i].order === out[i - 1].order) throw new Error("같은 @order " + out[i].order + ": " + out[i - 1].menu + "/" + out[i - 1].file + " · " + out[i].menu + "/" + out[i].file + " — 번호를 다르게");
  return out;
}

function hash(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }

// 입구에 넣을 글(<script> 안쪽). DEMO_V = 조각 글 전체의 지문.
function script() {
  const ps = pieces(), frame = fs.readFileSync(FRAME, "utf8");
  const body = ps.map((p) => "    // ── " + p.menu + "/" + p.file + " (order " + p.order + ") ──\n    (function () {\n" + p.text.replace(/\s+$/, "").split("\n").map((l) => (l ? "      " + l : l)).join("\n") + "\n    })();").join("\n\n");
  if (frame.indexOf("/*@@PIECES@@*/") < 0 || frame.indexOf("/*@@DEMO_V@@*/") < 0) throw new Error("tools/demo-seed.js 틀에 /*@@PIECES@@*/ · /*@@DEMO_V@@*/ 자리가 없습니다");
  return frame.replace("/*@@DEMO_V@@*/", () => "demo-" + hash(frame + body)).replace("/*@@PIECES@@*/", () => body);
}

module.exports = { script, pieces };
if (require.main === module) { const s = script(); console.log("조각 " + pieces().length + "개 · " + s.length + "자"); }
