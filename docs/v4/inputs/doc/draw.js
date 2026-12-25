// 입력기 — 본문(공용 편집기). 긴 글 칸 가운데 구성에 doc 이 있는 것(공지 · 기록장 · 상담 · 메모 · 일정의 기록). 저장 값은 긴 글과 같은 글(마크다운) — 서버 칸은 그대로다.
//   docInput(host, o, cb) → 다른 입력기와 같은 약속 { send, value, view, el, destroy } — 치다가 멈추면 · 벗어나면 저장(save), Ctrl+Enter = enter
//     o = { v 글, ph 자리 글, label, ro 보기만 }
//   docCell(값) → 표 · 목록에 보이는 글(꾸밈 기호를 뺌)
import { css, style } from "../../core/dom.js?v=44f78d7d";
import { fromMd, plain, toMd } from "./logic.mjs?v=44f78d7d";
import "./hada-doc.js?v=44f78d7d";
const docInCss = css`
hada-doc{display:block;min-width:0;cursor:text}
hada-doc[readonly]{cursor:auto}
.if-v>hada-doc{width:100%;padding:var(--간격-기본) var(--간격-묶음);box-sizing:border-box}
`;
export const docCell = (v) => plain(v);
export function docInput(host, o, cb) {
  style(docInCss); const el = document.createElement("hada-doc"), md = () => toMd(el.value).replace(/\s+$/, ""), mine = () => document.activeElement === el; let was = String(o.v == null ? "" : o.v), dead = false;
  el.setAttribute("bare", ""); el.setAttribute("placeholder", o.ph && o.ph !== "비어 있음" ? o.ph : "내용을 입력하세요 · / 로 블록 고르기"); if (o.label) el.setAttribute("aria-label", o.label); if (o.ro) el.setAttribute("readonly", ""); host.append(el); el.value = fromMd(was);
  let base = md(); const save = () => { const v = md(); if (v === base) return; base = was = v; cb({ t: "save", v }); };   /* base = 읽은 글을 편집기가 다시 적은 꼴 — 손대지 않았으면 저장하지 않음 */
  el.addEventListener("doc-change", save); el.addEventListener("focusout", () => el.flush()); el.addEventListener("doc-submit", () => { save(); cb({ t: "enter" }); });
  el.addEventListener("keydown", (e) => { if (!e.ctrlKey && !e.metaKey && !e.altKey) e.stopPropagation(); });   /* 글을 쓰는 키(Enter · 화살표 …)는 여기서만 */
  el.focus = () => { if (!mine()) el.focusEnd(); };
  return { el, value: () => { el.flush(); return was; }, now: () => md(), view: () => ({ mode: mine() ? "edit" : "", clearOn: false }), destroy() { if (!dead) { el.flush(); dead = true; el.remove(); } },
    send(ev) { if (ev.type === "set") { const v = String(ev.v == null ? "" : ev.v); if (v === was || mine()) return; was = v; el.value = fromMd(v); base = md(); } else if (["open", "press", "focus"].includes(ev.type) && !o.ro) el.focus(); } };
}
