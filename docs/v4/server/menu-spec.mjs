// 메뉴 구성 받는 곳 — 창구 op menuSpec 한 번으로 메뉴 · 탭 · 묶음 · 항목을 받아 둔다. 마지막에 받은 구성은 기기에 두고 먼저 쓴다(들어올 때 기다리지 않게).
//   menuSpec(call, disk, all) → { all 검토용인가, menus() 지금 쓰는 구성 — 보이는 것만 [{ key, name, icon, menus [하위] }], across() 전체 관일 때의 구성(같은 꼴 — 큰 메뉴 하나), at(key, off) → 하위 메뉴 또는 없음(off 가 true 면 아직 안 여는 메뉴도 — 개별 페이지의 켜 둔 탭), homeOf(보기) → 그 자료가 사는 메뉴 key, icon(key) → 그 메뉴의 아이콘(아직 안 여는 메뉴도 — 이어진 값의 표지), read() → Promise{ ok, why, fresh 쓰는 것과 다른 구성이 왔는가 }, take() 받아 둔 새 구성으로 바꿈 → 바뀐 메뉴 key 들 }
//     call = 창구 부르기 · disk = { getItem, setItem }(localStorage 꼴 — 없거나 막혀 있으면 기억하지 않음)
//   보이는 메뉴 = ready 이고 hide 가 아닌 것(all = ready 가 아닌 것도 — 만드는 동안의 기본). 하나도 없는 큰 메뉴는 뺌. 차례는 서버가 준 그대로
//   read 는 쓰는 구성이 없으면 바로 쓰고, 있으면 받아만 둔다 — 언제 바꿀지는 부르는 쪽이 정함(적는 중인 화면을 갈아엎지 않게)
// 약속 원본: 서버 저장소 docs/화면-창구-연결.md 판 145 · 163(전체 관)
const KEY = "hada-v4-menu";
export const seen = (L) => (L || []).filter((x) => !x.hide);   /* hide = 안 보임 — 메뉴 · 탭 · 묶음 · 항목 모두 같은 뜻 */
export function menuSpec(call, disk, all) {
  const live = (menus) => seen(menus).map((g) => Object.assign({}, g, { menus: seen(g.menus).filter((m) => all || m.ready) })).filter((g) => g.menus.length);
  let raw = "", now = [], wide = [], next = "", icons = {}, raws = new Map();
  const use = (t) => { const { menus: L, across } = JSON.parse(t); if (!Array.isArray(L)) throw new Error("꼴"); now = live(L); wide = across ? [Object.assign({}, across, { menus: seen(across.menus) })] : []; raws = new Map(L.flatMap((g) => (g.menus || []).map((m) => [m.key, m]))); icons = Object.fromEntries(L.concat(wide).flatMap((g) => (g.menus || []).map((m) => [m.key, m.icon]))); raw = t; };
  const every = () => now.concat(wide), flat = () => new Map(every().flatMap((g) => g.menus.map((m) => [m.key, JSON.stringify(m)])));
  try { use(disk.getItem(KEY)); } catch (e) { raw = ""; now = wide = []; }
  return {
    all: !!all, menus: () => now, across: () => wide, icon: (key) => icons[key] || "", at: (key, off) => every().flatMap((g) => g.menus).find((m) => m.key === key) || (off === true ? raws.get(key) : undefined),
    twinOf: (key) => now.flatMap((g) => g.menus).find((m) => m.weekly && m.weekly.twin === key),   /* 제목 스위치의 짝(weekly.twin)을 거꾸로 */
    homeOf: (view) => (now.flatMap((g) => g.menus).filter((m) => m.view === view).sort((a, b) => !!a.where - !!b.where)[0] || {}).key || "",   /* 그 보기의 자료가 사는 메뉴 */
    async read() {
      const r = (await Promise.resolve(call({ op: "menuSpec" })).catch(() => null)) || { ok: false, why: "net" }; if (!r.ok || !Array.isArray(r.menus)) return { ok: false, why: r.why };
      const t = JSON.stringify({ menus: r.menus, across: r.across }); try { disk.setItem(KEY, t); } catch (e) { /* 기억 못 해도 지금은 씀 */ }
      if (!raw) use(t); else next = t === raw ? "" : t;
      return { ok: true, fresh: !!next };
    },
    take() { if (!next) return []; const was = flat(); use(next); next = ""; const is = flat(); return [...new Set([...was.keys(), ...is.keys()])].filter((k) => was.get(k) !== is.get(k)); },
  };
}
