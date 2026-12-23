// 우선연락처 고르기의 선택지 — 학생 한 명의 보호자들에서. contactsOf(서버 칸 읽기) → [{ v, t, meta, on 지금 우선, cell 켤 칸 }]
// 규칙: 서버 저장소 docs/결정/화면/학생-표-우선연락처.md
import { cellText } from "../server/rows.mjs?v=3ba95fe4";

/* 우선연락처 = 그 학생의 보호자 가운데 한 사람(대표 261224). 고르는 이름 = 관계 — 같은 관계가 둘이면 지금 우선이 아닌 쪽에 이름이나 번호 끝자리를 붙임 → [{ v, t, on, cell 켤 칸 }] */
export function contactsOf(get) {
  const L = (k) => (get(k) || {}).items || [], rel = L("보호자관계"), tel = L("보호자번호들"), name = L("보호자이름");
  const A = L("보호자우선").map((cell, i) => ({ cell, on: String(cell.v) === "true", r: cellText(rel[i]), n: cellText(name[i]), p: cellText(tel[i]) }));
  return A.map((x, i) => { const twin = !x.on && A.some((y, j) => j !== i && y.r === x.r), v = [x.r, twin || !x.r ? x.n || x.p.slice(-4) || String(i + 1) : ""].filter(Boolean).join(" "); return { v, t: v, meta: [x.n, x.p].filter(Boolean).join(" "), on: x.on, cell: x.cell }; });
}
