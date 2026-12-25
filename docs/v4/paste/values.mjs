// 밖에서 붙여 넣은 글 다듬기 — 한 가지로만 읽히는 것만 받고, 헷갈리는 것은 짐작해 바꾸지 않고 까닭을 돌려준다(그 칸이 빨강). 순수 계산. 칸에 직접 적을 때는 쓰지 않는다(그때는 입력기의 규칙).
//   tidy(열 선언, 글, 지금) → { t 다듬은 글, err 까닭 }
//     날짜(input 날짜): 연도 네 자리가 앞에 있는 꼴만(2012-05-20 · 2012.5.20 · 2012/5/20 · 2012년 5월 20일 · 20120520) → 2012.05.20. 열 선언의 past 가 참이면 오늘 뒤 날짜는 오류
//     날짜시각(kind 날짜시각): 시각까지 적힌 것만(14:30 · 14:30:00 · 오후 2:30) → 2012.05.20 14:30
//     시각(kind 시각) 14:30 · 달(kind 달) 2012.05
//     전화(kind 전화): 앞의 0 이 빠진 휴대폰 번호(1012345678). 다른 번호는 어느 지역인지 모르므로 그대로 두어 꼴 검사에 걸리게
// 규칙: 서버 저장소 docs/결정/화면/붙여넣기-날짜-읽기.md
import { dayErr, monthNorm } from "../inputs/date-board/logic.mjs?v=774a0cb4";

const p2 = (n) => String(n).padStart(2, "0"), DAY = "2012-05-20처럼 적어 주세요", STAMP = "2012-05-20 14:30처럼 적어 주세요", ONLY = { 시각: [clock, "14:30처럼 적어 주세요"], 달: [monthNorm, "2012.05처럼 적어 주세요"] };
const FORMS = [/^(\d{4})([-./]) ?(\d{1,2})\2 ?(\d{1,2})\.?$/, /^(\d{4})()년 ?(\d{1,2})월 ?(\d{1,2})일$/, /^(\d{4})()(\d{2})(\d{2})$/];
const TIME = /^(오전|오후|AM|PM)? ?(\d{1,2}):(\d{2})(?::\d{2})? ?(AM|PM)?$/i;
function clock(text) {
  const m = TIME.exec(text); if (!m || (m[1] && m[4])) return "";
  const half = (m[1] || m[4] || "").toUpperCase(), h = +m[2]; if (half && (h < 1 || h > 12)) return "";
  return p2(half ? (h % 12) + (half === "오후" || half === "PM" ? 12 : 0) : h) + ":" + m[3];
}
function date(c, t, now) {
  const long = c.kind === "날짜시각", bad = { t, err: long ? STAMP : DAY }, k = long ? t.search(/ ?(오전|오후|AM|PM)? ?\d{1,2}:\d{2}/i) : t.length; if (k < 1) return bad;
  const m = FORMS.map((f) => f.exec(t.slice(0, k).trim())).find(Boolean), time = long ? clock(t.slice(k).trim()) : ""; if (!m || (long && !time)) return bad;
  const day = m[1] + "." + p2(m[3]) + "." + p2(m[4]), v = day + (long ? " " + time : ""), none = dayErr(v); if (none) return { t, err: none };
  if (c.past && day > now.getFullYear() + "." + p2(now.getMonth() + 1) + "." + p2(now.getDate())) return { t, err: "오늘보다 뒤의 날짜입니다" };
  return { t: v, err: "" };
}
export function tidy(c, text, now) {
  if (c.input === "긴글") return { t: String(text == null ? "" : text), err: "" };   /* 줄 바꿈 그대로 */
  const t = String(text == null ? "" : text).replace(/[\s\u00a0]+/g, " ").trim();
  if (t === "") return { t, err: "" };
  if (ONLY[c.kind]) { const [read, why] = ONLY[c.kind], v = read(t); return v ? { t: v, err: "" } : { t, err: why }; }
  if (c.input === "날짜") return date(c, t, now || new Date());
  if (c.kind === "전화") { const d = t.replace(/[\s.()-]/g, ""); if (/^10\d{8}$|^1[16789]\d{7,8}$/.test(d)) return { t: "0" + d, err: "" }; if (/^(010|10)\d*$/.test(d) && d.length !== 11) return { t, err: "번호 자릿수가 맞지 않습니다" }; }
  return { t, err: "" };
}
