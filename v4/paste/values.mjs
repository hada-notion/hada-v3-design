// 엑셀에서 온 글 다듬기 — 뜻이 하나뿐인 것만 바꾸고, 헷갈리는 것은 바꾸지 않고 까닭을 돌려준다(확인 단계에서 빨강). 순수 계산.
//   tidy(열 선언, 글) → { t 입력기 꼴 검사에 넘길 글, err 까닭 }
//     날짜(input 날짜 · kind 날짜 · 날짜시각): 엑셀 일련번호 · 2012-3-4 · 12.03.04 · 120304 · 2012년 3월 4일 · 오전/오후 시각. 열 선언의 past 가 참이면 오늘 뒤 날짜는 오류
//     전화(kind 전화): 앞의 0 이 빠진 휴대폰 번호(1012345678). 다른 번호는 어느 지역인지 모르므로 그대로 두어 꼴 검사에 걸리게
//     고르기 · 체크: 열 선언의 words [[같은 말 …] …] — 목록에 없는 말이면 같은 묶음 안에서 목록에 있는 말로
//   serialText(일련번호) → 날짜 글(시각이 있으면 뒤에)
// 원본: tools/menus/students/stu-block.js bkNorm(일련번호 · 앞 0 · 남녀 말) — 두 자리 연도 · 헷갈리는 여섯 자리 · 빗금 날짜 가르기는 새로 만듦
const p2 = (n) => String(n).padStart(2, "0"), DAY = 864e5;
const YEAR4 = "연도를 네 자리로 적어 주세요 (예: 2012.03.04)";
const SERIAL = [29221, 73050];   /* 날짜로 보는 다섯 자리 일련번호: 1980년 ~ 2099년 */
export function serialText(n) {
  const d = new Date(Date.UTC(1899, 11, 30) + Math.round(n * 86400) * 1000), h = d.getUTCHours(), m = d.getUTCMinutes();
  return d.getUTCFullYear() + "." + p2(d.getUTCMonth() + 1) + "." + p2(d.getUTCDate()) + (h || m ? " " + p2(h) + ":" + p2(m) : "");
}
/* 시각 글: 오전 · 오후 · AM · PM 을 24시간으로, 초는 뗌 */
const clock = (s) => s.replace(/(오전|오후|AM|PM)?\s*(\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?\s*(AM|PM)?/i, (all, a, h, m, b) => { const half = (a || b || "").toUpperCase(), pm = half === "오후" || half === "PM"; if (half && (+h < 1 || +h > 12)) return all; return " " + p2(half ? (+h % 12) + (pm ? 12 : 0) : +h) + ":" + m; });
function date(c, t, now) {
  let s = t.replace(/\s*\([일월화수목금토]\)|\s*[일월화수목금토]요일/, "").replace(/(\d)\s*년\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일/, "$1.$2.$3"), m;
  s = clock(s).replace(/^(\d.*?)T(?=\s*\d)/, "$1 ").replace(/\s+/g, " ").trim();
  const yy = (y) => String(+y <= now.getFullYear() % 100 ? 2000 + +y : 1900 + +y);   /* 두 자리 연도: 올해까지는 2000년대, 그 뒤는 1900년대 */
  if (/^\d{5}(\.\d+)?$/.test(s)) { if (+s < SERIAL[0] || +s > SERIAL[1]) return { t, err: YEAR4 }; s = serialText(+s); }
  else if ((m = /^(\d{2})(\d{2})(\d{2})$/.exec(s))) { if (/^(19|20)\d\d(0[1-9]|1[0-2])$/.test(s)) return { t, err: YEAR4 }; s = yy(m[1]) + "." + m[2] + "." + m[3]; }   /* 201206 = 2012년 6월인지 20년 12월 6일인지 모름 */
  else if ((m = /^(\d{2})(\s*[.-]\s*)(\d{1,2})\s*[.-]\s*(\d{1,2})\.?( \d.*)?$/.exec(s))) s = yy(m[1]) + "." + m[3] + "." + m[4] + (m[5] || "");
  else if (/^\d{1,2}\s*[./-]/.test(s) || /^\d{1,4}$/.test(s) || /^\d{7}$/.test(s)) return { t, err: YEAR4 };
  const y = /^\d{4}/.exec(s); if (y && (+y[0] < 1900 || +y[0] > 2100)) return { t, err: YEAR4 };
  if (c.past && (m = /^(\d{4})\D?(\d{1,2})\D?(\d{1,2})/.exec(s)) && new Date(+m[1], m[2] - 1, +m[3]) > now) return { t, err: "오늘보다 뒤의 날짜입니다" };
  return { t: s, err: "" };
}
export function tidy(c, text, now) {
  let t = String(text == null ? "" : text).replace(/\u00a0/g, " "); if (c.input !== "긴글") t = t.replace(/\s*\n\s*/g, " "); t = t.trim();
  if (t === "") return { t, err: "" };
  if (c.input === "날짜") return date(c, t, now || new Date());
  if (c.kind === "전화") { const d = t.replace(/[\s.()-]/g, ""); if (/^10\d{8}$|^1[16789]\d{7,8}$/.test(d)) return { t: "0" + d, err: "" }; if (/^(010|10)\d*$/.test(d) && d.length !== 11) return { t, err: "번호 자릿수가 맞지 않습니다" }; }
  if (c.words) { const L = (typeof c.opts === "function" ? c.opts() : c.opts || []).map((x) => String(x && typeof x === "object" ? x.v : x)); if (!L.includes(t)) { const g = c.words.find((w) => w.includes(t.toLowerCase())), hit = g ? L.filter((v) => g.includes(v.toLowerCase())) : []; if (hit.length === 1) return { t: hit[0], err: "" }; } }
  return { t, err: "" };
}
