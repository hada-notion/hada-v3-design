// 추가 창 맨 위에서 구분을 골라 저장할 표를 가름 — 메뉴 구성의 add.kinds. 어느 메뉴인지 모른다(구분 이름 · 표 · 칸이 모두 구성에 있음).
//   kindsOf(K, has(열) 주인 줄에 그 값이 있나) — 구분의 own 열이 주인 줄에 비었으면 그 구분은 없음(보강 출석일 때만 「놓친 기록」) · 남은 구분이 없으면 구분 칸도 없음
//   kindsOf(K = { key 구분 칸, name, first 처음 구분(= 원래 칸들), of { 구분: { t 표, by 주인 칸, noun, crew 함께 고른 사람들을 적을 칸(있으면 그 사람들에게만 — 과제), then { op, arg } 만든 뒤 부를 말, fields } } })
//     → { fields(원래 칸들) → 구분 칸 + 구분마다 보일 칸(다른 구분의 칸은 숨음), pick(적은 값) → { v 저장할 값, kind 그 구분의 선언(처음 구분이면 없음) } }
// 정한 것: 서버 저장소 docs/결정/화면/수업에서-학습기록-적기.md
const SEP = "__";
export function kindsOf(K, has) {
  const OF = Object.fromEntries(Object.entries(K.of).filter(([, Q]) => !Q.own || (has && has(Q.own)))), any = Object.keys(OF).length > 0;
  const gate = (f, n) => Object.assign({}, f, { when: { and: [f.when || {}, { col: K.key, is: [n] }] } });
  return {
    fields: (base) => !any ? base : [{ key: K.key, name: K.name, input: "고르기", opts: [K.first].concat(Object.keys(OF)), start: { is: K.first }, need: true, ...(K.colors ? { colors: K.colors } : {}) /* 색 · 순서를 읽고 고칠 옵션 목록(값은 그대로) */ }]
      .concat(base.map((f) => gate(f, K.first)), Object.entries(OF).flatMap(([n, Q]) => Q.fields.map((f) => gate(Object.assign({}, f, { key: n + SEP + f.key }), n)))),
    pick(v) {
      const n = v[K.key], Q = OF[n], pre = n + SEP;
      if (!Q) { const { [K.key]: a, ...rest } = v; return { v: rest }; }
      return { kind: Q, v: Object.fromEntries(Object.entries(v).filter(([k]) => k.startsWith(pre)).map(([k, x]) => [k.slice(pre.length), x])) };
    },
  };
}
