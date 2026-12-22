// 메뉴 key → 그 화면의 명세. 목록 메뉴는 서버 구성만으로 열리고(server-list.js), 여기에는 그 메뉴만 가진 부품이 있는 것만 적는다.
//   screenOf(메뉴 구성, 큰 메뉴 이름) → 명세 또는 null(아직 그릴 수 없는 메뉴 — fields.mjs drawable). 같은 구성이면 같은 명세
import { drawable } from "./fields.mjs?v=a1a53e4b";
import { serverList } from "./server-list.js?v=a1a53e4b";
import { studentParts } from "./student-list.js?v=a1a53e4b";

const OWN = { "학생/학생 목록": studentParts }, KEEP = new Map();
export function screenOf(m, group) {
  if (!drawable(m)) return null;
  const t = JSON.stringify([m, group]), was = KEEP.get(m.key); if (was && was.t === t) return was.spec;
  const spec = Object.assign(serverList(m, OWN[m.key]), { group }); KEEP.set(m.key, { t, spec }); return spec;
}
