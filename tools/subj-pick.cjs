// 교재 과목 따라가기 — db-specs "lib"의 x. 과목 칸 고르기 목록 = 설정 > 기준 정보의 과목 탭(대표 261208 "교재 과목 고르기를 기준 정보 과목 목록으로")
// 처음 목록은 tools/gen-base.cjs 과목 탭 rows에서 떼어 오고, 브라우저 저장 hada-v3-screen-base(lx: bx 새 줄 · dup 복제 · ed 이름 고침 · del 휴지통)를 얹는다.
// 기준 정보 화면에서 바꾸면 storage 알림으로 다시 그림. 표에 이미 적힌 값(목록에 없는 것 포함)도 함께 둠 — 고른 값을 잃지 않게.
const fs = require("fs"), path = require("path");
module.exports = function () {
  const g = fs.readFileSync(path.join(__dirname, "gen-base.cjs"), "utf8");
  const m = g.match(/\{ label: "과목", at: \[[^\]]*\], rows: (\[\[[\s\S]*?\]\]) \}/);
  if (!m) throw new Error("subj-pick: gen-base.cjs 과목 탭을 못 찾음");
  const base = JSON.parse(m[1]).map((r) => r[0]);
  return `
  subjNames() {
    let X = {}; try { X = ((JSON.parse(localStorage.getItem('hada-v3-screen-base') || '{}') || {}).s || {}).lx || {}; } catch (e) { X = {}; }
    const del = X.del || {}, ED = X.ed || {}, out = [], nm = (n) => ((ED[n] && ED[n].name) || n);
    ${JSON.stringify(base)}.forEach((n) => { out.push(n); (X.dup || []).forEach((d) => { if (d.src === n) out.push(d.name); }); });
    (X.bx || []).forEach((a) => { if (a.status === '과목' && a.name) out.push(a.name); });
    if (!this._sbOn && typeof window !== 'undefined' && window.addEventListener) { this._sbOn = true;
      window.addEventListener('storage', (e) => { if (e.key === 'hada-v3-screen-base') this.setState({ ttRev: (this.state.ttRev || 0) + 1 }); }); }
    return out.filter((n) => !del[n] && !del[nm(n)]).map((n) => String(nm(n)).trim()).filter((t, i, L) => t && L.indexOf(t) === i);
  }
  axOpts(a, r) {
    const X = this.AX(); if ((X.opts || {})[a]) return X.opts[a].slice(); if (a === '상태') return this.TS().slice();
    const have = this.stuData().filter((x) => !r || !this.axSame || this.axSame(x, r)).map((x) => this.attrText(x, a)).filter((t, i, L) => t && L.indexOf(t) === i);
    if (a !== '과목') return have.sort((x, y) => x.localeCompare(y, 'ko'));
    const S = this.subjNames(); return S.concat(have.filter((t) => !S.includes(t)).sort((x, y) => x.localeCompare(y, 'ko')));
  }
`;
};
