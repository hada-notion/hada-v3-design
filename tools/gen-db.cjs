// node tools/gen-db.cjs [id ...] — DB 표 화면들(tools/db-specs.cjs)을 학생 표(Screens.dc.html) 엔진으로 한꺼번에 만든다
// 표 엔진(검색·필터·정렬·묶음·숨기기·열 순서/너비·표/카드·인쇄·선택·복제·휴지통)은 학생 표 그대로, 데이터·탭·말만 바꾼다.
// 학생 표가 바뀌면 다시 돌리면 따라간다. 새 DB = db-specs.cjs에 한 덩어리 + build-app은 저절로(DB_SCREENS).
// 과제 261207-v3디자인캔버스 · 대표 261208 "일단 만들수 있는 DB들의 표는 다 만들자"
const fs = require("fs"), path = require("path");
const P = path.join(__dirname, "../project/");
const SPECS = require("./db-specs.cjs");
const only = process.argv.slice(2);
const SRC = fs.readFileSync(P + "Screens.dc.html", "utf8");
const asideGen = require("./aside-gen.cjs");

// 줄의 상태 = 탭 하나. 상태 색은 탭 순서대로(초록·파랑·주황·회색·보라)
const VALS = (sp) => `  // ── ${sp.title} 덮어쓰기 (tools/gen-db.cjs · db-specs.cjs "${sp.id}") ──
  SP() { return ${JSON.stringify(sp)}; }
  TS() { return this.SP().tabs; }
  TL() { const T = this.SP().tabs; return T.map((t, i) => [t, i]).concat([['전체', T.length]]); }
  TLabel(i) { return (this.TL()[i] || [''])[0]; }
  AT() { return this.SP().cols.concat(['상태']); }
  stC() { const C = ['#1E6B3A', '#2349A3', '#8A4A0B', '#6B6962', '#5B3499'], o = {}; this.SP().tabs.forEach((t, i) => { o[t] = C[i % C.length]; }); return o; }
  stuEx() { return []; }
  stuData0() { const S = this.SP(); return S.rows.map((r) => ({ name: r[0], status: r[1], school: '', grade: '', reg: '', att: '', enr: [], ex: [], regCount: 0, f: Object.fromEntries(S.cols.map((c, j) => [c, r[j + 2]])) })); }
  stuData() {
    const X = this.state.lx || {}, del = X.del || {}, D = this.stuData0();
    (X.dup || []).forEach((d) => { const i = D.findIndex((r) => r.name === d.src); if (i >= 0) D.splice(i + 1, 0, Object.assign({}, D[i], { name: d.name, f: Object.assign({}, D[i].f) })); });
    (X.bx || []).forEach((a) => D.push(Object.assign({ school: '', grade: '', reg: '', att: '', enr: [], ex: [], regCount: 0 }, a, { f: Object.assign({}, a.f) })));
    return D.filter((r) => !del[r.name]);
  }
  attrText(r, a) { if (!r) return ''; if (a === '이름' || a === this.SP().tn) return r.name; if (a === '상태') return r.status; const x = (r.f || {})[a]; return x == null ? '' : String(x); }
  isNum(a) { return (this.SP().num || []).includes(a); }
  fType(a) { const S = this.SP(); if (this.isNum(a)) return 'num'; if ((S.date || []).includes(a)) return 'date'; return (S.sel || []).concat(['상태']).includes(a) ? 'sel' : 'text'; }
  nwPh() { return '새 ' + this.SP().noun; }
  amOpen(on) { if (on) this.addNew(); else this.setState({ am: false }); }
  addNew() {
    const S = this.state, SP = this.SP(), T = SP.tabs, LX = JSON.parse(JSON.stringify(S.lx || {})), D = this.stuData();
    const tab = (S.stab || 0) < T.length ? T[S.stab || 0] : T[0];
    LX.bx = LX.bx || []; let k = 1, nm = '새 ' + SP.noun; const used = new Set(D.map((r) => r.name).concat(D.map((r) => r.k0 || ''), LX.bx.map((x) => x.name), Object.keys(LX.ed || {})));   // 이름을 바꾼 줄의 원래 이름(열쇠)도 피함 — 같으면 바꾼 이름이 새 줄에도 붙음
    while (used.has(nm)) { k++; nm = '새 ' + SP.noun + ' ' + k; }
    LX.bx.push({ name: nm, status: tab, f: {} });
    this.setState({ lx: LX, am: false }); this.notice("'" + nm + "' 줄을 생성했습니다", S.lx || {});
  }
  menuItems(r) { const go = (act) => (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.libAct(act, [r.name]); };
    return [{ label: '복제', sub: '', d: 'M9 9h11v11H9zM5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1', pick: go('dup') },
      { label: '삭제', sub: '휴지통으로', sep: true, d: 'M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6', pick: go('del') }].map((m) => Object.assign({ sep: false, ink: '#1F1E1B' }, m)); }
  renderVals() {
    const v = this.renderValsS();
    v.asideDisp = 'none'; v.addTipOn = false;
    if (Array.isArray(v.barActs)) v.barActs = v.barActs.filter((a) => a.label !== '메시지 발송');
    return v;
  }
`;

for (const sp of SPECS) { if (sp.std) continue;   // 표준 페이지(틀 + 공용 표 + 명세, 손으로 만듦)는 생성하지 않음
  if (only.length && !only.includes(sp.id)) continue;
  let s = SRC;
  const must = (a, b, all) => { if (!s.includes(a)) throw new Error(sp.id + ": 학생 표가 바뀌어 못 찾음: " + a.slice(0, 80)); s = all ? s.split(a).join(b) : s.replace(a, b); };
  const N = sp.tabs.length, U = sp.unit, eun = /[가-힣]/.test(sp.noun.slice(-1)) && (sp.noun.charCodeAt(sp.noun.length - 1) - 0xac00) % 28 ? "이" : "가";
  must("this.frameInit(3, 2); }", `this.frameInit(${sp.m[0]}, ${sp.m[1]}); }`);
  must("['재원생', '신규문의', '수강 예정', '수강 보류', '퇴원', '학생 현황', '전체'][stab]", "this.TLabel(stab)");
  must("['재원생', '신규문의', '수강 예정', '수강 보류', '퇴원', '학생 현황', '전체'][S.stab || 0]", "this.TLabel(S.stab || 0)");
  // 탭 자리 번호: 학생 표 5 = 차트 · 6 = 전체 → 차트 없이 N = 전체
  s = s.split("stab === 6").join("stab === " + N).split("stab: 6").join("stab: " + N);
  s = s.replace(/(stab \|\| 0\) [!=]== )5/g, "$1-1").split("stab === 5").join("stab === -1").split("cur !== 5").join("cur !== -1");
  // 제목 열 이름
  must("id === -1 ? '이름'", `id === -1 ? '${sp.tn}'`, true);
  must("['이름'].concat(AT)", `['${sp.tn}'].concat(AT)`, true);
  // 화면 말
  must("+ 학생 추가", `+ ${sp.noun} 추가`, true);
  must("'새 학생'", `'새 ${sp.noun}'`, true);
  must("아직 학생이 없습니다", `아직 ${sp.noun}${eun} 없습니다`, true);
  must("조건에 맞는 학생이 없습니다", `조건에 맞는 ${sp.noun}${eun} 없습니다`, true);
  must(" 탭에 학생이 없습니다. 첫 학생을 추가해 시작하세요.", ` 탭이 비어 있습니다. [${sp.noun} 추가]로 첫 줄을 생성하세요.`, true);
  s = s.split("'명'").join(`'${U}'`).split("'명 선택'").join(`'${U} 선택'`).split("'명 · 열 '").join(`'${U} · 열 '`).split("명 사본을").join(`${U} 사본을`).split("명을 모두 인쇄합니다").join(`${U}을 모두 인쇄합니다`);
  s = s.split("명 메시지 발송 · 실제로 발송하지 않습니다").join(`${U} 선택됨`);
  must("  renderVals() { const v = this.renderVals0();", "  renderValsS() { const v = this.renderVals0();");
  const end = s.lastIndexOf("\n}\n</script>");
  if (end < 0) throw new Error(sp.id + ": class 끝을 못 찾음");
  // 줄 보조창(학생 보조창 규칙, tools/aside-gen.cjs) — 자동 칸·도움말은 db-specs의 ro·help
  // 화면별 덧붙임(sp.x = tools 안 파일들) — 예: 시간표 = 공용 시간표 저장(tt-store.js·tt-db-vals.js, 클래스 화면과 같이 씀)
  // sp.inj = 출결 공용 글(tools/att-inj.cjs: 학생 예시 등록 · 클래스 · 공용 시간표) — 수업 표가 출결과 같은 수업 목록을 씀
  // 학생 · 관련 학생 칸이 있는 표 = 학생 따라가기(tools/stu-pick.js: 고르기 목록이 학생 표를 따름) — attStu가 출결 공용 글에 있어 inj도 함께
  const stuX = sp.cols.some((c) => c === "학생" || c === "관련 학생");
  const XV = (sp.inj || stuX ? "\n" + require("./att-inj.cjs")(P) : "") + (stuX ? "\n" + fs.readFileSync(path.join(__dirname, "stu-pick.js"), "utf8") : "") +(sp.x || []).map((f) => "\n" + (f.endsWith(".cjs") ? require("./" + f)(P) : fs.readFileSync(path.join(__dirname, f), "utf8"))).join("");   // .cjs = 빌드 때 글을 생성하는 함수(예: mkup-inj.cjs = 출결 보강 계산)
  const [s2, OV] = asideGen(s.slice(0, end), VALS(sp) + XV, { ro: sp.ro || {}, help: sp.help || {}, stWhy: sp.stWhy || '' });
  s = s2 + "\n" + OV + s.slice(end);
  s = s.replace(/<title>[^<]*<\/title>/, `<title>${sp.title}</title>`);
  fs.writeFileSync(P + sp.file, s);
  console.log("ok", sp.id, sp.file, s.length);
}
