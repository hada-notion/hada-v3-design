// 메뉴 key → 그 화면의 명세. 목록 메뉴는 서버 구성만으로 열리고(server-list.js), 여기에는 그 메뉴만 가진 부품이 있는 것만 적는다.
//   screenOf(메뉴 구성, 큰 메뉴 이름) → 명세 또는 null(아직 그릴 수 없는 꼴 — 날짜 메뉴 · 항목이 빈 메뉴). 같은 구성이면 같은 명세
import { serverList } from "./server-list.js?v=da3b0640";
import { studentParts } from "./student-list.js?v=da3b0640";

const OWN = { "학생/학생 목록": studentParts }, KEEP = new Map();
export function screenOf(m, group) {
  if (!m || m.nav !== "tab" || !m.view || !m.fields.length) return null;
  const t = JSON.stringify([m, group]), was = KEEP.get(m.key); if (was && was.t === t) return was.spec;
  const spec = Object.assign(serverList(m, OWN[m.key]), { group }); KEEP.set(m.key, { t, spec }); return spec;
}
