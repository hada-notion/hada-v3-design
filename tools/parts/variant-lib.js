// 갈래(variant) 부품(대표 261213 · 메뉴 요청 ⑨) — 같은 화면 틀을 갈래(반 종류 · 과목별 …)마다 조금씩 다르게: 기본 명세 위에 갈래 몫만 덮어 "갈래 적용된 명세"를 돌려줌.
//   순수 함수(엔진 메서드 아님 · 코어 안 건드림) — 화면 SPEC()이 끝에서 한 번 부름:  SPEC() { return this._spec || (this._spec = VARIANT.resolve({ …기본 명세, variant: [ … ] }, 갈래)); }
//   ※ 갈래가 화면 상태(탭 · 고른 값)에 따라 바뀌면 _spec에 담지 말고 부를 때마다:  VARIANT.resolve(기본명세, 갈래)  — 같은 (명세, 갈래)는 같은 결과 물건을 돌려줌(덮은 열 · 탭 물건이 그림마다 새로 안 생김).
// 갈래는 화면(메뉴) 단위 — 같은 블록을 여러 화면이 쓰고, 화면이 이름(조립 domains의 variant 이름)으로 고름: VARIANT.resolve(명세, '교과서')
// 명세 칸 `variant` = 이름으로 담은 객체 { '교과서': { noun?, unit?, view?, newRow?, rowsWhere?, chart?, cols?: { move?, drop? }, tabs?, dash? }, … }  (배열 [{ name, … }]도 받음)
//   when   (선택 · 배열/객체 안) (이름표) => 참/거짓 — 있으면 이름 대신 이 판정(기본은 이름)
//   view   명세 view 칸 덮기(객체 · 바꿀 칸만 / 함수 꼴)   rowsWhere  (줄) => 참 — 보는 줄 거르기(명세 rows()가 함수일 때 그 결과를 거름)
//   noun   이름 낱말(명세 noun 자리 — "+ 반 추가" · "아직 반이 없습니다")      unit  단위(명세 unit — "3명 선택" · "한 명 추가")
//   newRow 새 줄 기본값 — 객체 또는 () => 객체. 기본 hooks.newRow() 결과 위에 칸 단위로 덮음
//   chart  그래프 — 객체(kind · split · unit · x · y 중 바꿀 칸만) 또는 (기본 chart) => chart
//   cols   { drop: [열 이름…] 빼기 · move: [[열, 앞에 올 열]…] 또는 [{ name, before? }…] 옮기기(before 없으면 맨 끝) } — drop을 먼저, move를 뒤에
//   tabs   배열(통째로 바꿈) 또는 (기본 tabs) => tabs   ·   dash  객체(바꿀 칸만 덮음) 또는 (기본 dash) => dash
// 규칙: 기본 명세는 고치지 않음(복사본) · 쓰는 갈래가 없으면 기본 명세 그대로(같은 물건) · 모르는 열 이름은 조용히 넘기지 않고 VARIANT.lint가 알림
(function (root) {
  const plain = (o) => !!o && typeof o === "object" && !Array.isArray(o) && Object.getPrototypeOf(o) === Object.prototype;
  const KEYS = ["name", "when", "noun", "unit", "view", "newRow", "rowsWhere", "chart", "cols", "tabs", "dash"];
  // 갈래 목록 읽기: 이름으로 담은 객체 { '교과서': {…} }(기본) 또는 배열 [{ name, … }]
  const listOf = (spec) => { const x = spec && spec.variant; if (Array.isArray(x)) return x; if (plain(x)) return Object.keys(x).map((k) => Object.assign({ name: k }, x[k])); return null; };
  const cache = typeof WeakMap !== "undefined" ? new WeakMap() : null;

  // 쓰는 갈래 하나 찾기(없으면 null)
  function which(spec, tag) {
    const L = listOf(spec) || [];
    for (const v of L) {
      if (!v) continue;
      let on = false;
      try { on = typeof v.when === "function" ? !!v.when(tag) : (tag != null && v.name === tag); } catch (e) { on = false; }
      if (on) return v;
    }
    return null;
  }

  // 열 빼기 · 옮기기(복사본에)
  function colsOf(base, op) {
    let c = (base || []).slice();
    const drop = (op && op.drop) || [];
    if (drop.length) c = c.filter((x) => !drop.includes(x && x.name));
    ((op && op.move) || []).forEach((m) => {
      if (Array.isArray(m)) m = { name: m[0], before: m[1] };   // [열, 앞에 올 열] 쌍 꼴도 받음
      const i = c.findIndex((x) => x && x.name === m.name);
      if (i < 0) return;
      const [it] = c.splice(i, 1), j = m.before == null ? -1 : c.findIndex((x) => x && x.name === m.before);
      if (j < 0) c.push(it); else c.splice(j, 0, it);
    });
    return c;
  }

  function apply(spec, v) {
    const out = Object.assign({}, spec); delete out.variant;
    if (v.noun != null) out.noun = v.noun;
    if (v.unit != null) out.unit = v.unit;
    if (v.view != null) out.view = typeof v.view === "function" ? v.view(spec.view) : Object.assign({}, spec.view || {}, v.view);
    if (v.rowsWhere) { const rw = v.rowsWhere, rows0 = spec.rows; if (typeof rows0 === "function") out.rows = (...a) => rows0(...a).filter((r) => rw(r)); }
    if (v.newRow != null) {
      const base = spec.hooks && spec.hooks.newRow, ov = v.newRow;
      out.hooks = Object.assign({}, spec.hooks || {}, { newRow: (...a) => Object.assign({}, typeof base === "function" ? base(...a) : {}, typeof ov === "function" ? ov(...a) : ov) });
    }
    if (v.chart != null) out.chart = typeof v.chart === "function" ? v.chart(spec.chart) : Object.assign({}, spec.chart || {}, v.chart);
    if (v.cols) out.cols = colsOf(spec.cols, v.cols);
    if (v.tabs != null) out.tabs = typeof v.tabs === "function" ? v.tabs(spec.tabs) : v.tabs;
    if (v.dash != null) out.dash = typeof v.dash === "function" ? v.dash(spec.dash) : Object.assign({}, spec.dash || {}, v.dash);
    return out;
  }

  // 기본 명세 + 갈래 → 갈래 적용된 명세(같은 (명세, 갈래)는 같은 물건 · 쓰는 갈래가 없으면 variant 칸만 뺀 기본 명세)
  function resolve(spec, tag) {
    const L = listOf(spec); if (!L) return spec;
    const v = which(spec, tag), key = v ? (v.name == null ? "#" + L.indexOf(v) : "n:" + v.name) : "";
    let m = cache && cache.get(spec); if (!m) { m = {}; if (cache) cache.set(spec, m); }
    if (!(key in m)) m[key] = v ? apply(spec, v) : (() => { const o = Object.assign({}, spec); delete o.variant; return o; })();
    return m[key];
  }

  // 점검: 갈래 이름 겹침 · 모르는 칸 · 없는 열 이름 · 겹치는 when → 글 목록(비면 통과). 시험 · 시트가 부름
  function lint(spec) {
    const out = [], L = listOf(spec) || [], names = (spec.cols || []).map((c) => c && c.name), seen = new Set();
    if (spec && spec.variant != null && !listOf(spec)) return ["variant는 이름으로 담은 객체(또는 배열)여야 함"];
    L.forEach((v, i) => {
      const at = "갈래 " + (v && v.name != null ? "'" + v.name + "'" : "#" + i);
      if (!plain(v)) { out.push(at + ": 객체가 아님"); return; }
      if (v.name == null) out.push(at + ": name 없음"); else if (seen.has(v.name)) out.push(at + ": 이름 겹침"); else seen.add(v.name);
      Object.keys(v).filter((k) => !KEYS.includes(k)).forEach((k) => out.push(at + ": 모르는 칸 `" + k + "`"));
      if (v.cols) {
        Object.keys(v.cols).filter((k) => k !== "move" && k !== "drop").forEach((k) => out.push(at + ": cols에 모르는 칸 `" + k + "`"));
        (v.cols.drop || []).forEach((n) => { if (!names.includes(n)) out.push(at + ": cols.drop 열 '" + n + "' 없음"); });
        (v.cols.move || []).map((m) => (Array.isArray(m) ? { name: m[0], before: m[1] } : m)).forEach((m) => { if (!names.includes(m && m.name)) out.push(at + ": cols.move 열 '" + (m && m.name) + "' 없음"); else if (m.before != null && !names.includes(m.before)) out.push(at + ": cols.move before '" + m.before + "' 없음"); });
      }
      if (v.newRow != null && !(plain(v.newRow) || typeof v.newRow === "function")) out.push(at + ": newRow는 객체 또는 함수");
    });
    return out;
  }

  const VARIANT = { resolve, which, lint, KEYS };
  if (typeof module !== "undefined" && module.exports) module.exports = VARIANT; else root.VARIANT = VARIANT;
})(typeof window !== "undefined" ? window : globalThis);
