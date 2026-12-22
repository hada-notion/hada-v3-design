// 학생 새 줄의 서버 말 — 보호자까지 한 묶음으로 만드는 꼴과, 같은 학생 찾기.
//   studentItems(서버 값, { relation, name, phone } 보호자, 관 id) → create 줄 목록(하나라도 틀리면 서버가 모두 되돌림)
//   findStudent(call, 이름, [번호]) → Promise{ ok, why, net, hit 이미 있으면 그 글 또는 "" } — 번호 하나에 물음 한 번(번호가 없으면 묻지 않음). 다른 관 학생도 찾는다(목록에는 안 보임)
// 약속 원본: 서버 저장소 docs/화면-창구-연결.md 5-4(학생 + 보호자 한 묶음 · 우선 연락 하나) · 판 85(findSame). 묶는 꼴 원본 = tools/srv-stu.js nwCommit
import { say } from "./rows.mjs";

const REL = "기타";   /* 관계를 적지 않은 보호자 — 서버가 관계를 꼭 받으므로 원본(nwCommit)과 같이 이 말로 둠(어머니 · 아버지로 짐작하지 않음) */
export function studentItems(values, g, branch) {
  const kid = Object.assign({ branch_id: branch }, values);
  if (!g.name && !g.phone) return [{ t: "students", values: kid }];
  const c = { guardian_id: "$g", relation: g.relation || REL, is_primary: "true" }; if (g.name) c.name = g.name; if (g.phone) c.phone = g.phone;
  return [{ t: "guardians", as: "g", values: { branch_id: branch } }, { t: "guardian_contacts", values: c }, { t: "students", values: Object.assign(kid, { guardian_id: "$g" }) }];
}
export const bare = (s) => String(s || "").replace(/\s+/g, "");   /* 이름 견주기: 빈칸은 보지 않음 */
export async function findStudent(call, name, phones) {
  for (const p of phones) {
    const r = await Promise.resolve(call({ op: "findSame", q: p.replace(/\D/g, "") })).catch(() => ({ ok: false, why: "net" }));
    if (!r || !r.ok) { const why = r && r.why; return { ok: false, why: say(why), net: !r || why === "net" || why === "로그인 정보 없음" || why === "확인하지 못함" }; }
    const x = r.rows.find((q) => bare(q.name) === bare(name)); if (x) return { ok: true, hit: (x.linked === false && (x.branches || []).length ? x.branches.join(", ") + "에 " : "") + "이미 있는 학생(이름 · 번호 같음)" };
  }
  return { ok: true, hit: "" };
}
