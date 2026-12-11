// 교재 과목 따라가기 — db-specs "lib"의 x. 과목 칸 고르기 목록 = 설정 > 기준 정보의 과목 탭(대표 261208 "교재 과목 고르기를 기준 정보 과목 목록으로")
// 처음 목록은 tools/gen-base.cjs 과목 탭 rows에서 떼어 오고, 브라우저 저장 hada-v3-screen-base(lx: bx 새 줄 · dup 복제 · ed 고침 · del 휴지통)를 얹는다.
// 교과별로 묶어 보임(대표 261208 "과목 고르기에 교과별로 묶어서"): 교과 탭 순서대로, 교과마다 과목 탭 순서. 묶음 머리는 Screens.dc.html optGroup.
// 기준 정보 화면에서 바꾸면 storage 알림으로 다시 그림. 표에 이미 적힌 값(목록에 없는 것)은 끝에 '그 밖'으로 — 고른 값을 잃지 않게.
const fs = require("fs"), path = require("path");
module.exports = function () {
  const g = fs.readFileSync(path.join(__dirname, "..", "..", "gen-base.cjs"), "utf8");
  const rows = (lab) => { const m = g.match(new RegExp('\\{ label: "' + lab + '", at: \\[[^\\]]*\\], rows: (\\[\\[[\\s\\S]*?\\]\\]) \\}')); if (!m) throw new Error("subj-pick: gen-base.cjs " + lab + " 탭을 못 찾음"); return JSON.parse(m[1]); };
  const subj = rows("과목").map((r) => [r[0], r[1]]), kyo = rows("교과").map((r) => r[0]);
  return `
  subjRows() {
    let X = {}; try { X = ((JSON.parse(localStorage.getItem('hada-v3-screen-base') || '{}') || {}).s || {}).lx || {}; } catch (e) { X = {}; }
    const del = X.del || {}, ED = X.ed || {}, L = [];
    const put = (n, k) => { const e = ED[n] || {}, nm = String(e.name || n).trim(), kg = ((e.f || {})['교과'] != null ? e.f['교과'] : k) || ''; if (nm && !del[n] && !del[nm]) L.push([nm, kg]); };
    ${JSON.stringify(subj)}.forEach((r) => { put(r[0], r[1]); (X.dup || []).forEach((d) => { if (d.src === r[0]) put(d.name, r[1]); }); });
    (X.bx || []).forEach((a) => { if (a.status === '과목' && a.name) put(a.name, (a.f || {})['교과']); });
    const K = ${JSON.stringify(kyo)}; (X.bx || []).forEach((a) => { if (a.status === '교과' && a.name && !K.includes(a.name)) K.push(a.name); });
    const ki = (k) => { const i = K.indexOf(k); return i < 0 ? K.length + (k ? 0 : 1) : i; };
    if (!this._sbOn && typeof window !== 'undefined' && window.addEventListener) { this._sbOn = true;
      window.addEventListener('storage', (e) => { if (e.key === 'hada-v3-screen-base') this.setState({ ttRev: (this.state.ttRev || 0) + 1 }); }); }
    return L.filter((r, i) => L.findIndex((y) => y[0] === r[0]) === i).map((r, i) => [r[0], r[1], i]).sort((a, b) => ki(a[1]) - ki(b[1]) || a[2] - b[2]);
  }
  subjNames() { return this.subjRows().map((r) => r[0]); }
  optGroup(a, x) { if (a !== '과목') return ''; const r = this.subjRows().find((y) => y[0] === x); return r ? (r[1] || '교과 없음') : '그 밖'; }
  axOpts(a, r) {
    const X = this.AX(); if ((X.opts || {})[a]) return X.opts[a].slice(); if (a === '상태') return this.TS().slice();
    const have = this.stuData().filter((x) => !r || !this.axSame || this.axSame(x, r)).map((x) => this.attrText(x, a)).filter((t, i, L) => t && L.indexOf(t) === i);
    if (a !== '과목') return have.sort((x, y) => x.localeCompare(y, 'ko'));
    const S = this.subjNames(); return S.concat(have.filter((t) => !S.includes(t)).sort((x, y) => x.localeCompare(y, 'ko')));
  }
`;
};
