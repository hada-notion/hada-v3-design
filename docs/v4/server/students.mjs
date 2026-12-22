// 같은 학생 찾기 — 목록에 안 보이는 다른 관 학생까지.
//   findStudent(call, 이름, [번호]) → Promise{ ok, why, net, hit 이미 있으면 그 글 또는 "" } — 번호 하나에 물음 한 번(번호가 없으면 묻지 않음)
// 약속 원본: 서버 저장소 docs/화면-창구-연결.md 판 85(findSame)
import { say } from "./rows.mjs?v=356086e4";

export const bare = (s) => String(s || "").replace(/\s+/g, "");   /* 이름 견주기: 빈칸은 보지 않음 */
export async function findStudent(call, name, phones) {
  for (const p of phones) {
    const r = await Promise.resolve(call({ op: "findSame", q: p.replace(/\D/g, "") })).catch(() => ({ ok: false, why: "net" }));
    if (!r || !r.ok) { const why = r && r.why; return { ok: false, why: say(why), net: !r || why === "net" || why === "로그인 정보 없음" || why === "확인하지 못함" }; }
    const x = r.rows.find((q) => bare(q.name) === bare(name)); if (x) return { ok: true, hit: (x.linked === false && (x.branches || []).length ? x.branches.join(", ") + "에 " : "") + "이미 있는 학생(이름 · 번호 같음)" };
  }
  return { ok: true, hit: "" };
}
