// 강조 묶음 값 읽기 한 곳(값 3층, 대표 261213): 묶음 열쇠 → 뜻 이름 → ① 색 이름 → hex. 강조 묶음은 hex를 따로 갖지 않음 —
//   색.파랑-7 같은 ① 한 곳만 고치면 틀 머리 변수(skin-css) · 스킨 기본(skins.cjs) · 이름표 변수(inject-hook)가 같이 바뀐다.
//   accent(V) → { 강조, 연한바탕, 누름, 위글자, 진함, 중간, 연함 } (대문자 #RRGGBB). V = values.json 내용.
const KEY2MEANING = { 강조: "강조", 연한바탕: "강조-연한바탕", 누름: "강조-누름", 위글자: "강조-위글자", 진함: "강조-진함", 중간: "강조-중간", 연함: "강조-연함" };
function accent(V) {
  const out = {};
  for (const [k, m] of Object.entries(KEY2MEANING)) {
    const ref = (V.뜻 || {})[m], hex = ref && (V.색 || {})[ref];
    if (!/^#[0-9A-F]{6}$/i.test(hex || "")) throw new Error("값 표: 뜻." + m + " → 색." + ref + " 가 #RRGGBB가 아님");
    out[k] = hex.toUpperCase();
  }
  return out;
}
module.exports = { accent, KEY2MEANING };
