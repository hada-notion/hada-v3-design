// 메뉴의 본문 부품(part) → 격자 · 교차표 한 장. 모양은 마스터(cal/draw.js 주간 · cross/draw.js 교차표)가, 여기는 어느 열이 어느 자리인지만.
//   GRIDS[part](h) → (줄들, 탭이 거는 값) → 글 또는 ""(그릴 것이 없음). h = { val(줄, 열) 보이는 글, id(줄, 열) 서버가 준 값, names(줄, 열) → [이름] 여럿이 든 칸, tone(열, 값, 색 이름(있으면 이 색)) → [바탕, 글자, 띠], opts(열) → [값], lists(보기 이름) → 읽어 둔 줄 [{ row, cells }], at(줄, 칸), face(열, 값) → 표지 + 이름, makes() 더할 수 있는가, day() 보고 있는 주의 첫날(없으면 날짜 없는 한 주), today() }
//   AXES[part] = 화면에서 바꿔 보는 세로 기준들 [[값, 이름]] — '없음' 날마다 쌓기 · '시간' 시간대 · 열 이름 = 그 값마다 한 줄. 처음 것은 메뉴 구성의 axis(없으면 바꿔 볼 것도 없이 시간대). 그릴 때 셋째 값 { axis, whole 거르지 않았는가, slots 저장한 모양(cal/look.mjs weekLook), group 묶을 열(없으면 ""), took(일정들) 그린 것을 알림 }
//   PICKS[part] = 같이 읽어 둘 보기 · LINK[part] = 고른 칸을 한 번 더 누르면 그 자료로 가는 열
import { HOUR, bundle, clock, weekOf, minutes } from "../cal/logic.mjs?v=a6ba3613";
import { weekday } from "../core/span.mjs?v=a6ba3613";
import { calCss, weekHtml } from "../cal/draw.js?v=a6ba3613";
import { weekTable } from "../cal/week-table.js?v=a6ba3613";
import { weekLook } from "../cal/look.mjs?v=a6ba3613";
import { style } from "../core/dom.js?v=a6ba3613";
import { blank, card, crossCss, crossHtml, mark } from "../cross/draw.js?v=a6ba3613";
const DAYS = ["월", "화", "수", "목", "금", "토", "일"], uniq = (L) => [...new Set(L)];
export const AXES = { "주간시간표": [["없음", "요일별"], ["강사", "강사별"], ["강의실", "강의실별"], ["시간", "시간대"]] };
export const BUNDLES = { "주간시간표": ["강사", "강의실", "시즌", "클래스"] };   /* 묶을 수 있는 열(대표 261224) */
export const PICKS = { "주간시간표": ["직원목록", "클래스목록"], "과목지도": ["코스목록", "단계목록", "과목목록"] }, LINK = { "주간시간표": "클래스", "과목지도": "라이브러리" };
const MON = "2024-01-01", dayName = (d) => DAYS[(weekday(d) + 6) % 7], week0 = (h) => Object.fromEntries(weekOf(h.day() || MON).map((d) => [dayName(d), d])), SLOT = ["요일", "시작", "끝"];   /* 요일만 있는 줄 = 보고 있는 주(날짜로 넘기지 않으면 아무 한 주)에 놓고 그림 */
/* 시간표 한 칸의 이름 · 색: 클래스가 하나면 그 색, 여럿이면 회색(서버 저장소 docs/결정/제품/같은시간-여러클래스-블록.md) */
const block = (h, row) => { const L = h.names(row, "클래스"); return { title: L.join(" · "), tone: h.tone("클래스", L.length > 1 ? "" : L[0], L.length > 1 && "회색") }; };
/* 격자에서 끌기: at(줄) → 그 줄의 자리(옮길 수 없으면 null) · put(자리) → { 열: 값 } · gap 눈금 분 */
export const DRAGS = {
  "주간시간표": (h) => ({ gap: 10, at(row) { const day = week0(h)[h.val(row, "요일")], s = minutes(h.val(row, "시작")); return !day || s == null || !SLOT.every(h.free) ? null : { id: row, from: day, to: day, s, e: minutes(h.val(row, "끝")), ...block(h, row) }; },
    put: (z) => ({ 요일: dayName(z.day || z.from), 시작: clock(z.s), 끝: clock(z.e) }) }),
};
export const GRIDS = {
  /* 시간대: 색 = 클래스, 띠 = 시즌(없으면 클래스) · 겹치면 나란히(서버 저장소 docs/결정/화면/시간표-한-주-캘린더.md) */
  "주간시간표": (h) => (rows, cut, by) => {
    style(calCss);
    const axis = by ? by.axis : "시간", bars = axis === "시간", W = week0(h), from = h.day() || MON, dates = !!h.day(), today = dates ? h.today() : "", free = h.makes() && h.free("요일");
    const E = rows.map((row) => { const day = W[h.val(row, "요일")], s = minutes(h.val(row, "시작")), B = block(h, row), t = B.tone, z = bars && h.val(row, "시즌");
      return !day || s == null ? null : { id: row, grab: bars && SLOT.every(h.free) ? { time: true, stop: true } : null, from: day, to: day, s, e: minutes(h.val(row, "끝")), title: B.title, more: ["강사", "강의실"].map((k) => h.names(row, k).join(", ")).filter(Boolean).join(" · "), tone: [t[0], t[1], z ? h.tone("시즌", z)[2] : t[2]] }; }).filter(Boolean), L = weekLook(by && by.slots, axis), g = by && by.group, join = (Q) => (g ? bundle(Q, (e) => h.val(e.id, g), h.tone("클래스", "", "회색")).map((e) => (e.list ? Object.assign(e, { grab: null }) : e)) : Q);   /* 묶은 블록은 끌지 않음(대표 261224) */
    const days = weekOf(from, L.wd), t = new Date(); if (by) by.took(E);
    if (bars) return weekHtml({ day: from, days, E: join(E), max: 1, plain: true, dates, today, now: t.getHours() * HOUR + t.getMinutes(), L });
    const who = new Map(E.map((e) => [e.id, axis === "없음" ? [] : h.names(e.id, axis)])), has = [...who.values()].flat(), leads = new Set(axis === "강사" ? h.lists("클래스목록").map((x) => h.at(x, "담당id")) : []), all = axis === "없음" ? [] : axis === "강사" ? h.lists("직원목록").filter((x) => leads.has(x.row)).map((x) => h.at(x, "이름")) : h.opts(axis);   /* 줄 = 거름에 맞는 대상 전체 — 강사는 클래스를 맡은 직원만 */
    return weekTable({ name: axis + "별 시간표", corner: axis === "없음" ? "" : axis, days, E, of: (e) => who.get(e.id), names: by.whole ? all : all.filter((v) => has.includes(v)), face: (k) => h.face(axis, k), dates, today, more: true, join, add: (d, k) => (free && (!k || h.free(axis)) ? dayName(d) + "|" + k : "") });
  },
  /* 과목마다 지도 하나: 줄 = 코스 · 열 = 단계 · 칸 = 교재 한 권 */
  "과목지도": (h) => (rows, cut) => {
    style(crossCss);
    const own = h.branch(), free = h.edits && !!cut && !!own;   /* 지도는 관 × 과목마다 하나 — 고치기도 그 하나를 볼 때만 */
    const axis = (view, no) => h.lists(view).filter((x) => (!cut || h.at(x, "과목") === cut) && (!own || h.at(x, "관id") === own)).sort((a, b) => h.at(a, "순서") - h.at(b, "순서")).map((x, i) => ({ k: x.row, t: (no ? i + 1 + ". " : "") + h.at(x, "이름"), s: cut ? "" : h.at(x, "과목") }));
    const ys = axis("코스목록"), xs = axis("단계목록", true), at = new Map(rows.map((row) => [h.id(row, "코스id") + "|" + h.id(row, "단계id"), row])); if (!free && (!ys.length || !xs.length)) return "";
    return crossHtml({ more: free ? { x: "+ 단계", y: "+ 코스" } : null, name: "과목 지도", wide: true, corner: "코스", say: [cut && cut + " 지도", "코스 " + ys.length, "단계 " + xs.length, ys.length && xs.length ? "칸 " + ys.reduce((n, y) => n + xs.filter((x) => at.has(y.k + "|" + x.k)).length, 0) + "/" + ys.length * xs.length + " 채움" : "코스와 단계를 추가하면 칸에 교재를 넣을 수 있습니다"].filter(Boolean).join(" · "), ys, xs, cell: (y, x) => { const row = at.get(y.k + "|" + x.k); return row ? card(row, h.val(row, "라이브러리"), [h.val(row, "전체단원") && h.val(row, "전체단원") + h.val(row, "단위"), "클래스 " + (h.val(row, "클래스수") || 0) + "곳"].filter(Boolean).join(" · ")) : free ? blank(y.k + "|" + x.k, "+ 교재") : ""; } });
  },
  /* 줄 = 학생 · 열 = 수업이 있는 날 · 칸 = 결과 첫 글자(하루 여럿이면 여럿) · 끝 열과 끝 줄 = 결과마다 센 수 */
  "출석부": (h) => (rows) => {
    style(crossCss);
    if (!rows.length) return ""; const C = new Map(), key = (y, x) => y + "|" + x, day = (d) => d.replace(/\D/g, ""), hue = (d) => ["sun", , , , , , "sat"][new Date(+d.slice(0, 4), d.slice(4, 6) - 1, +d.slice(6, 8)).getDay()];
    rows.forEach((row) => { const k = key(h.val(row, "학생"), day(h.val(row, "날짜"))); C.set(k, (C.get(k) || []).concat(row)); });
    const res = uniq(h.opts("결과").concat(rows.map((r) => h.val(r, "결과")))).filter(Boolean), n = (L, v) => L.filter((r) => h.val(r, "결과") === v).length || "", names = uniq(rows.map((r) => h.val(r, "학생"))).sort((a, b) => a.localeCompare(b, "ko")), days = uniq(rows.map((r) => day(h.val(r, "날짜")))).sort();
    return crossHtml({ name: "출석부", corner: "학생", ys: names.map((t) => ({ k: t, t })), xs: days.map((d) => ({ k: d, t: String(+d.slice(6, 8)), s: DAYS[(new Date(+d.slice(0, 4), d.slice(4, 6) - 1, +d.slice(6, 8)).getDay() + 6) % 7], hue: hue(d) ? " " + hue(d) : "" })),
      cell: (y, x) => (C.get(key(y.k, x.k)) || []).map((r) => { const v = h.val(r, "결과"); return mark(v ? v[0] : "–", h.tone("결과", v), [h.val(r, "수업"), v || "아직 없음"].filter(Boolean).join(" · ")); }).join(""),
      ends: res.map((v) => ({ t: v, at: (y) => n(rows.filter((r) => h.val(r, "학생") === y.k), v) })), foot: res.map((v) => ({ t: v, at: (x) => n(rows.filter((r) => day(h.val(r, "날짜")) === x.k), v) })) });
  },
};
