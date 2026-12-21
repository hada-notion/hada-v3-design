// 교재 과목 따라가기 — db-specs "lib"의 x. 과목 칸 고르기 목록 = 설정 › 옵션의 과목(대표 261213 "교재·프로그램에서 사용자가 고르는 것은 과목 하나")
// 목록 = 옵션 저장 hada-v3-opt(opt['과목'] 줄 순서 · 사용 여부; 옛 키 '영역'·'영역'는 '영역'으로 이어 읽음)의 '사용 중인 과목만'. 저장이 없으면 옵션 처음 값(settings/opt-spec.cjs rowsBy)을 빌드 때 넣어 둔 것을 씀.
// 과목 → 영역 → 구분 자동 읽기: optSubjInfo(과목) = { cat: 영역, div: 교과 · 비교과 } (과목 줄에 영역(p)가 저장돼 있으면 그것, 없으면 옵션 처음 값의 소속). 사용자가 직접 고르지 않는 읽기 값.
// 영역별로 묶어 보임(영역 순서대로, 영역마다 과목 순서). 묶음 머리는 Screens.dc.html optGroup. 표에 이미 적힌 값(목록에 없는 것)은 끝에 '그 밖' — 고른 값을 잃지 않게.
const fs = require("fs"), path = require("path");
module.exports = function () {
  // 옵션 처음 값 — 설정 옵션 명세에서 읽음(한 곳): 과목 [이름, 영역, 순서, 사용 | 사용 중지] · 영역 [이름, 색, 구분, 순서, 사용]
  let rb = {}; try { rb = require('../settings/opt-spec.cjs')((x) => x).rowsBy || {}; } catch (e) { rb = {}; }
  const subj = (rb['과목'] || []).map((r) => [r[0], r[1], r[3] === '사용' ? 1 : 0]), cats = (rb['영역'] || []).map((r) => [r[0], r[2]]);
  return `
  subjOpt() {
    let st = null; try { st = JSON.parse(localStorage.getItem('hada-v3-opt') || 'null'); } catch (e) { st = null; }
    const O = (st && st.opt) || {}, SB = ${JSON.stringify(subj)}, CT = ${JSON.stringify(cats)}, par = {}; SB.forEach((r) => { par[r[0]] = r[1]; });
    const sv = Array.isArray(O['과목']) ? O['과목'] : null, cv = Array.isArray(O['영역']) ? O['영역'] : (Array.isArray(O['영역']) ? O['영역'] : (Array.isArray(O['영역']) ? O['영역'] : (Array.isArray(O['분류']) ? O['분류'] : (Array.isArray(O['교과']) ? O['교과'] : null))));
    const S = sv ? sv.filter((x) => x && String(x.n || '').trim()).map((x) => [String(x.n), String(x.p || par[x.n] || ''), x.on === false ? 0 : 1]) : SB;
    const dv = {}; CT.forEach((r) => { dv[r[0]] = r[1]; }); (cv || []).forEach((x) => { if (x && x.p) dv[x.n] = x.p; });
    const K = cv ? cv.map((x) => String(x.n)) : CT.map((r) => r[0]);
    return { S, dv, K };
  }
  subjRows() {
    const o = this.subjOpt(), ki = (k) => { const i = o.K.indexOf(k); return i < 0 ? o.K.length + (k ? 0 : 1) : i; };
    if (!this._sbOn && typeof window !== 'undefined' && window.addEventListener) { this._sbOn = true;
      window.addEventListener('storage', (e) => { if (e.key === 'hada-v3-opt') this.setState({ ttRev: (this.state.ttRev || 0) + 1 }); }); }
    return o.S.filter((r) => r[2]).map((r, i) => [r[0], r[1], i]).sort((a, b) => ki(a[1]) - ki(b[1]) || a[2] - b[2]);
  }
  optSubjInfo(n) { const o = this.subjOpt(), r = o.S.find((x) => x[0] === n); return r ? { cat: r[1] || '', div: o.dv[r[1]] || '' } : null; }
  subjNames() { return this.subjRows().map((r) => r[0]); }
  optGroup(a, x) { if (a !== '과목') return ''; const r = this.subjRows().find((y) => y[0] === x); return r ? (r[1] || '영역 없음') : '그 밖'; }
  axOpts(a, r) {
    const X = this.AX(); if ((X.opts || {})[a]) return X.opts[a].slice(); if (a === '상태') return this.TS().slice();
    const have = this.stuData().filter((x) => !r || !this.axSame || this.axSame(x, r)).map((x) => this.attrText(x, a)).filter((t, i, L) => t && L.indexOf(t) === i);
    { const c = (this.COLS() || []).find((x) => x.name === a), T = c && !Array.isArray(c.opt) && this.propOptList ? this.propOptList(c, a) : ''; if (T) { const L = this.optNames(T); return L.concat(have.filter((t) => !L.includes(t))); } }   /* 옵션 목록이 있는 칸 = 옵션 목록 그대로(값 · 순서 한 곳, 대표 261220 '문의 경로 개수가 안 맞아') — 목록에 없는 옛 값만 뒤에 */
    if (a !== '과목') return have.sort((x, y) => x.localeCompare(y, 'ko'));
    const S = this.subjNames(); return S.concat(have.filter((t) => !S.includes(t)).sort((x, y) => x.localeCompare(y, 'ko')));
  }
`;
};
