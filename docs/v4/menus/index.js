// 메뉴 key → 그 화면의 명세. 목록 메뉴는 서버 구성만으로 열리고(server-list.js), 여기에는 그 메뉴만 가진 부품이 있는 것만 적는다.
//   cal.form(메뉴 key) → 그 메뉴의 줄을 더하고 고칠 명세(캘린더의 [추가] · 고치기) 또는 null
//   screenOf(메뉴 구성, 큰 메뉴 이름, SPEC(server/menu-spec.mjs — 다른 메뉴를 끼우고 · ⤢ 로 옮겨 갈 때)) → 명세 또는 null(아직 그릴 수 없는 메뉴 — fields.mjs drawable). 같은 구성이면 같은 명세. cal 이 있으면 캘린더 메뉴(view/cal.js) · cards 가 있으면 요약 화면(view/cards.js) · across 가 있으면 관마다의 숫자(view/across.js) · doc 이 있으면 글 한 장(view/doc.js) · skin 이 있으면 환경 설정(view/skin.js)
import { calViews, drawable, sheets, sums } from "./fields.mjs?v=279de8da";
import { HOME } from "./hues.mjs?v=279de8da";
import { boxes, serverList, sheetSet } from "./server-list.js?v=279de8da";
import { acrossStudents } from "./first-contact.js?v=279de8da";
import { studentParts } from "./student-list.js?v=279de8da";
import { examList } from "./exam-list.js?v=279de8da";
import { keyList } from "./key-list.js?v=279de8da";
import { optionList } from "./option-list.js?v=279de8da";
import { trashList } from "./trash-list.js?v=279de8da";
import { SRV } from "../server/server.js?v=279de8da";

const OWN = { "학생/학생 목록": studentParts, "전체 관/학생": acrossStudents }, KEEP = new Map(), PART = { "휴지통": trashList, "옵션표": optionList, "시험표": examList, "연동": keyList };   /* 보기(slice) 하나로 그리지 않는 메뉴 */
export function screenOf(m, group, SPEC) {
  if (m && m.doc) return { group, key: m.key, doc: { m, call: (op) => SRV.call(op) } };
  if (m && m.part === "환경설정") return { group, key: m.key, skin: { m, call: (op) => SRV.call(op) } };
  const parts = m && sheets(m, SPEC.at); if (!m || (!PART[m.part] && !parts && !drawable(m) && !calViews(m).length && !sums(m))) return null;
  const others = [...(m.pages || []).map((p) => p.open), (m.go || {}).menu, m.page].filter(Boolean).map((k) => SPEC.at(k, true)), t = JSON.stringify([m, group, others, SPEC.twinOf(m.key) || 0, m.weekly && !!SPEC.at(m.weekly.twin)]), env = { all: SPEC.all, at: SPEC.at, icon: SPEC.icon, homeOf: SPEC.homeOf, own: OWN }, was = KEEP.get(m.key); if (was && was.t === t) return was.spec;
  if (PART[m.part]) { const spec = Object.assign(PART[m.part](m, { call: (op) => SRV.call(op) }), { group }); KEEP.set(m.key, { t, spec }); return spec; }
  if (sums(m)) { const spec = { group, key: m.key, cards: { m, listOf: (key) => { const x = SPEC.at(key); return x ? screenOf(x, "", SPEC) : null; }, now: {} } }; KEEP.set(m.key, { t, spec }); return spec; }
  const forms = new Map(), form = (key) => { const x = SPEC.at(key); if (!x || !x.view || !x.fields.length || !x.table) return null; if (!forms.has(x)) forms.set(x, serverList(x, OWN[key], env)); return forms.get(x); };
  const spec = Object.assign(parts ? sheetSet(m, parts, env) : drawable(m) ? serverList(m, OWN[m.key], env) : {}, { group }, calViews(m).length ? { cal: { m, at: SPEC.at, box: boxes(m, env), classIcon: SPEC.icon(HOME["클래스목록"]), form, twin: SPEC.twinOf(m.key), now: {} } } : {}); KEEP.set(m.key, { t, spec }); return spec;
}
