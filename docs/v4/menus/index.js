// 메뉴 key → 그 화면의 명세. 목록 메뉴는 서버 구성만으로 열리고(server-list.js), 여기에는 그 메뉴만 가진 부품이 있는 것만 적는다.
//   screenOf(메뉴 구성, 큰 메뉴 이름, SPEC(server/menu-spec.mjs — 다른 메뉴를 끼우고 · ⤢ 로 옮겨 갈 때)) → 명세 또는 null(아직 그릴 수 없는 메뉴 — fields.mjs drawable). 같은 구성이면 같은 명세. cal 이 있으면 캘린더 메뉴(view/cal.js)
import { calViews, drawable, sheets } from "./fields.mjs?v=402010ef";
import { serverList, sheetSet } from "./server-list.js?v=402010ef";
import { studentParts } from "./student-list.js?v=402010ef";

const OWN = { "학생/학생 목록": studentParts }, KEEP = new Map();
export function screenOf(m, group, SPEC) {
  const parts = m && sheets(m, SPEC.at); if (!m || (!parts && !drawable(m) && !calViews(m).length)) return null;
  const others = [...(m.pages || []).map((p) => p.open), (m.go || {}).menu, m.page].filter(Boolean).map(SPEC.at), t = JSON.stringify([m, group, others]), env = { all: SPEC.all, at: SPEC.at, icon: SPEC.icon, own: OWN }, was = KEEP.get(m.key); if (was && was.t === t) return was.spec;
  const spec = Object.assign(parts ? sheetSet(m, parts, env) : drawable(m) ? serverList(m, OWN[m.key], env) : {}, { group }, calViews(m).length ? { cal: { m, at: SPEC.at, now: {} } } : {}); KEEP.set(m.key, { t, spec }); return spec;
}
