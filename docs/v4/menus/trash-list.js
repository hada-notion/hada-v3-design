// 설정 › 휴지통 — 여러 표에서 지운 줄을 한 표로 보고 복원 · 영구 삭제하는 명세(server-list.js 와 같은 꼴). 보기(slice)가 아니라 창구의 trashList 를 읽는다.
//   trashList(m 메뉴 구성, { call 창구 }) → 명세. 줄 열쇠 = 'del:표/id'(같은 id 가 다른 표에 있어도 섞이지 않게)
//   같이 지운 줄(batch)은 직접 지운 줄(top) 하나로 접고 '같이 지운 것'에 몇 개인지 적음 — 복원하면 같이 돌아온다
//   지금 할 수 있는가(부모가 휴지통에 있음 · 원장만 …)는 서버가 정하고, 화면은 거절된 까닭만 알림
// 약속 원본: 서버 저장소 docs/화면-창구-연결.md 5-8(같이 휴지통 · 복원 · 영구 삭제 · 휴지통 목록)
import { CODEC, say } from "../server/rows.mjs?v=558ed5f5";

const RO = "휴지통에서는 고칠 수 없습니다 · 복원한 뒤 고쳐 주세요", TONE = ["강조-연함", "강조-진함"];
const COLS = [["title", "이름", "글", { lead: true, pinned: true }], ["label", "종류", "고르기"], ["with", "같이 지운 것", "글"], ["at", "지운 때", "날짜", { kind: "날짜" }], ["left", "남은 날", "글", { unit: "일", align: "right" }]];
export function trashList(m, { call }) {
  let M = new Map();
  const send = (op, rows) => call({ op, items: rows.map((row) => ({ t: M.get(row).t, id: M.get(row).id })) }).catch(() => null).then((r) => (r && r.ok ? { ok: true, items: [], n: rows.length } : { ok: false, why: say(r ? r.why : "net") }));
  async function load() {
    const r = await call({ op: "trashList" }).catch(() => null); if (!r || !r.ok) return { ok: false, why: say(r ? r.why : "net") };
    const under = new Map(); r.rows.filter((x) => x.batch && x.top === false).forEach((x) => { const U = under.get(x.batch) || new Map(); U.set(x.label, (U.get(x.label) || 0) + 1); under.set(x.batch, U); });
    M = new Map(r.rows.filter((x) => !(x.batch && x.top === false)).map((x) => ["del:" + x.t + "/" + x.id, { t: x.t, id: x.id, title: x.title.trim() || "이름 없음", label: x.label, with: [...(under.get(x.batch) || [])].map(([k, n]) => k + " " + n).join(" · "), at: CODEC.stamp.as(x.at), left: String(x.left) }]));
    const kinds = [...new Set([...M.values()].map((x) => x.label))].map((v) => ({ v, t: v }));
    return { ok: true, rows: [...M.keys()], cols: COLS.map(([key, label, input, x]) => Object.assign({ key, label, input, ro: RO }, x, input === "고르기" && { opts: kinds })) };
  }
  const text = (row, k) => (M.has(row) ? M.get(row)[k] : ""), info = { groups: [{ title: "", cols: COLS.map((c) => c[0]), subs: [] }], hide: [], acts: {} };
  const job = (key, label, icon, op, done, x) => Object.assign({ key, label, icon, done, many: true, more: true, fits: () => true, run: (rows) => send(op, rows) }, x);
  return {
    key: m.key, title: m.name, icon: m.icon, tone: m.tone || TONE, noun: "지운 자료", load, text, value: text, save: () => Promise.resolve({ ok: true }), views: ["표"], sort: m.sort, empty: m.empty, unit: "개",
    help: m.help || "지운 자료는 30일 동안 여기에 있다가 저절로 영구 삭제됩니다. 줄을 우클릭하면 복원하거나 바로 영구 삭제할 수 있습니다. 같이 지운 것은 함께 복원됩니다.",
    jobs: [job("back", "복원", "undo", "restore", "복원했습니다"), job("purge", "영구 삭제", "x", "purge", "영구 삭제했습니다", { danger: true, run: (rows, sure) => (sure ? send("purge", rows) : Promise.resolve({ ask: { title: "영구 삭제", sub: "되돌릴 수 없습니다", lines: rows.slice(0, 5).map((row) => text(row, "title") + (text(row, "with") ? " · 같이 지운 " + text(row, "with") : "")).concat(rows.length > 5 ? "외 " + (rows.length - 5) + "개" : []), ok: "영구 삭제" } })) })],
    tabs: [{ key: "list", label: m.name, icon: "table" }], rowTitle: (row) => text(row, "title"), rowSub: (row) => text(row, "label"), rowIcon: () => ({ icon: m.icon, tone: m.tone || TONE }), expand: () => false, aside: info, item: Object.assign({ tabs: [] }, info),
  };
}
