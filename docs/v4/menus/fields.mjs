// 서버가 준 메뉴 구성 → 열 선언 · 정보 묶음 · 탭(계산만 — 그리기 · 창구 없음).
//   columns(m, o) → { 보기의 열: 열 선언 } 서버 차례대로. o = { opts(목록, 열) → 옵션 칸에 얹을 { opts, edit }, pick(보기, 열) → 줄 고르기 칸에 얹을 { opts, to, id … }, more { 열: 얹을 값 } 화면이 가진 것(붙여 넣기 이름 · 부품) }
//   groups(m, 자리, subs) → { groups, hide } 정보 줄의 묶음과 거기 두지 않는 열. 자리 = panel(보조창) | page(개별 페이지) · subs { 부품 이름: 딸린 목록 선언 }
//   cuts(m) → [{ key, label, col, is }] 목록의 탭(열 값으로 나눔) · pages(m) → [{ key, label }] 개별 페이지의 탭 가운데 지금 그릴 수 있는 것
//   모르는 입력기 · 종류 · 부품 이름이면 그것만 빼고 나머지는 그대로 만든다
// 약속 원본: 서버 저장소 docs/화면-창구-연결.md 판 145
import { KINDS } from "../inputs/text/logic.mjs?v=da3b0640";
import { seen } from "../server/menu-spec.mjs?v=da3b0640";

const AUTO = /^자동으로/;   /* 읽기만 하는 까닭 글 — 저절로 정해지는 값은 자물쇠 대신 계산 표지 */
const STAMP_W = 180;   /* 날짜 + 시각이 다 보이는 폭 */
/* 입력기 이름 → 그 입력기에 넘길 값(없음 = 모르는 종류) */
const INPUT = {
  "글": (f) => (!f.kind || KINDS.includes(f.kind) ? { kind: f.kind, unit: f.unit } : null),
  "긴글": () => ({}), "색": () => ({}), "체크": () => ({ as: "bool" }),
  "날짜": (f) => (!f.kind || f.kind === "날짜" ? { kind: "날짜", as: "day" } : f.kind === "날짜시각" ? { kind: f.kind, as: "stamp", w: STAMP_W } : null),
  "고르기": (f, o) => (f.list ? o.opts(f.list, f.key) : f.pick ? o.pick(f.pick, f.key, !!f.many) : null),
};
const PASS = ["c", "at", "max", "lock"];
export function columns(m, o) {
  const out = {}, more = o.more || {};
  seen(m.fields).forEach((f) => {
    const own = INPUT[f.input] && INPUT[f.input](f, o); if (!own) return;
    const c = Object.assign({ label: f.name, input: f.input }, f.many ? { multi: true, as: "list" } : {}, own);
    PASS.forEach((k) => { if (f[k] != null) c[k] = f[k]; });
    if (f.ro) { c.ro = f.ro; delete c.edit; if (AUTO.test(f.ro)) c.roKind = "자동"; }
    if (f.off) c.hidden = true;
    if (f.key === m.title) { c.lead = true; c.pinned = true; }
    out[f.key] = Object.assign(c, more[f.key]);
  });
  return out;
}
const here = (place) => (x) => !x.place || x.place === place;
export function groups(m, place, subs) {
  const F = seen(m.fields).filter(here(place)), S = seen(m.sections).filter(here(place));
  const G = S.map((s) => ({ title: s.name, cols: F.filter((f) => f.section === s.key).sort((a, b) => (a.seq || 0) - (b.seq || 0)).map((f) => f.key), subs: (s.part || []).map((p) => subs[p]).filter(Boolean) }));
  const on = new Set(G.flatMap((g) => g.cols));
  return { groups: G, hide: (m.fields || []).map((f) => f.key).filter((k) => !on.has(k)) };
}
export const cuts = (m) => seen(m.tabs).filter((t) => t.col && (t.is || []).length).map((t) => ({ key: t.key, label: t.name, col: t.col, is: t.is }));
/* 정보 말고 다른 탭은 그 목록을 만드는 차례에 붙음 */
const PAGE = ["page:정보"];
export const pages = (m) => seen(m.pages).filter((p) => PAGE.includes(p.key)).map((p) => ({ key: p.key, label: p.name }));
