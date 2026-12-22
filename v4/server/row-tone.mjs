// 줄 아이콘 색 이름 — 규칙은 서버가 표마다 준다(tables 답의 icon.색, 창구 연결 문서 판 130). 화면은 읽는 차례만 안다: 먼저 → 목록에서 같은 값 → 끝맞춤 → 회색
//   rowTone(규칙, 값(열) → 그 줄의 값들(글자 배열), 따르는 열, 목록 값들 [{ v, c 색 이름 }]) → 색 이름. 규칙이 없으면(null = 아직 안 정함) 회색
//   tableRules(call) → () => { tone 표마다의 icon.색 { 표: 규칙 }, lists 옵션 목록의 꼴 { 목록: { closed 값을 서버가 정함 } } }. 한 번 받으면 다시 묻지 않고, 못 받았으면 다음에 다시 묻는다
const GRAY = "회색";
export function rowTone(rule, vals, col, opts) {
  if (!rule) return GRAY;
  const first = (rule.먼저 || []).find((f) => vals(f.열).includes(f.값)); if (first) return first.색;
  const v = vals(col)[0] || "", tone = (x) => (opts.find((o) => o.v === x) || {}).c;
  const end = Object.keys(rule.끝맞춤 || {}).find((e) => v.endsWith(e));
  return tone(v) || (end && tone(rule.끝맞춤[end])) || GRAY;
}
export function tableRules(call) {
  let got = null;
  return () => got || (got = call({ op: "tables" }).catch(() => null).then((r) => {
    if (!r || !r.ok) { got = null; return { tone: {}, lists: {} }; }
    return { tone: Object.fromEntries(Object.entries(r.tables).map(([t, x]) => [t, x.icon && x.icon.색])), lists: r.optionLists || {} };
  }));
}
