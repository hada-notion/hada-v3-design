// 같은 학생 찾기 — 목록에 안 보이는 다른 관 학생까지.
//   findStudents(call, [{ name, phones [번호] }]) → Promise[{ ok, why, net, hit 이미 있으면 그 글 또는 "" }] 받은 차례 — 번호를 모아 한 번에 물음(100개까지씩, 번호가 하나도 없으면 묻지 않음)
// 약속 원본: 서버 저장소 docs/화면-창구-연결.md 판 85 · 133(findSame)
import { say } from "./rows.mjs?v=bfe001a9";

export const bare = (s) => String(s || "").replace(/\s+/g, "");   /* 이름 견주기: 빈칸은 보지 않음 */
const MAX = 100, LEAST = 4, digits = (p) => p.replace(/\D/g, "");   /* 한 번에 묻는 수 · 묻는 번호의 가장 적은 숫자 수(모자란 것이 섞이면 서버가 통째로 거절) */
export async function findStudents(call, list) {
  const qs = [...new Set(list.flatMap((x) => x.phones.map(digits)))].filter((q) => q.length >= LEAST), at = new Map(), parts = [];
  for (let i = 0; i < qs.length; i += MAX) parts.push(qs.slice(i, i + MAX));
  const R = await Promise.all(parts.map((p) => Promise.resolve(call({ op: "findSame", qs: p })).catch(() => null))), no = R.findIndex((r) => !r || !r.ok);
  if (no >= 0) { const why = R[no] && R[no].why; return list.map(() => ({ ok: false, why: say(why), net: !R[no] || why === "net" || why === "로그인 정보 없음" || why === "확인하지 못함" })); }
  R.forEach((r) => r.found.forEach((f) => at.set(f.q, f.rows)));
  return list.map((x) => { const f = x.phones.flatMap((p) => at.get(digits(p)) || []).find((q) => bare(q.name) === bare(x.name)); return { ok: true, hit: !f ? "" : (f.linked === false && (f.branches || []).length ? f.branches.join(", ") + "에 " : "") + "이미 있는 학생(이름 · 번호 같음)" }; });
}
