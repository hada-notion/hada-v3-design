// 정보 줄의 읽기 모드 · 편집 모드 — 보조창과 개별 페이지의 정보 줄은 읽기 모드로 열리고, 「편집」을 눌러야 칸이 열린다(대표 261226).
//   infoModes(box, o) → infoRows 와 같은 것 { mark, cur, refresh, peers, editing, destroy }. o = infoRows 의 o + always(늘 편집 — 막 추가한 줄)
//   읽기 모드: 줄을 눌러도 입력이 열리지 않고 「편집을 눌러 고칩니다」를 알림. 이어진 값은 누르면 그 자료로, 줄의 단추 · 딸린 목록의 추가(가운데 창)는 그대로.
//     바로 고치는 예외(quick): 체크 칸 · 상태 배지(점이 있는 고르기) · 긴 글(메모 · 한마디 · 기록) — 누르면 바로 열리고 바로 저장.
//   편집 모드: 고친 값은 모아 두었다가 「저장」에 한꺼번에 보냄 · 「취소」는 모두 버림. 저장하지 않고 닫으면 버리고 알림.
// 기준: 서버 저장소 docs/결정/화면/읽기-모드와-편집-모드.md
import { css, style } from "../core/dom.js";
import { askCss } from "../core/ask.js";
import { infoRows } from "./rows.js";

export const modesCss = css`
.im{display:flex;flex-direction:column}
.im-b{display:flex;align-items:center;justify-content:flex-end;gap:var(--간격-기본);min-height:var(--크기-28);margin-bottom:var(--간격-붙임)}
.im-b[hidden]{display:none}
.im-n{margin-right:auto;font-size:var(--글자꼴-세부설명-크기);color:var(--회색-6)}
.im-b .ak-b{height:var(--크기-28);padding:0 var(--간격-칸여백)}
`;
export const READ = "편집을 눌러 고칩니다";
/* 읽기 모드에서도 바로 고치는 줄 */
export const quick = (r) => r.input === "체크" || r.input === "긴글" || (Array.isArray(r.opts) && r.opts.some((x) => x && x.dot));

export function infoModes(box, o) {
  if (o.always) return infoRows(box, o);
  style(askCss); style(modesCss);
  box.innerHTML = '<div class="im"><div class="im-b"></div><div class="im-in"></div></div>';
  const bar = box.firstChild.firstChild, inn = box.firstChild.lastChild, draft = new Map();
  const can = o.groups.some((g) => g.rows.some((r) => !r.ro && !quick(r)));
  let on = false, info = null, busy = false, dead = false;
  const same = (a, b) => String(a ?? "") === String(b ?? "");
  function paint() {
    bar.hidden = !can; if (!can) return;
    bar.innerHTML = on ? '<span class="im-n">' + (draft.size ? "바꾼 값 " + draft.size + "개" : "값을 고친 뒤 저장을 누릅니다") + '</span><button type="button" class="ak-b" data-im="cancel">취소</button><button type="button" class="ak-b ok" data-im="save"' + (busy || !draft.size ? " disabled" : "") + ">저장</button>"
      : '<button type="button" class="ak-b" data-im="edit">편집</button>';
  }
  function build(at, hot) {
    const cur = at != null ? at : info ? info.cur() : null; if (info) info.destroy();   /* at = 단추를 누르기 전에 고른 줄(초점을 떼면 고름이 풀리므로 미리 적어 둔 것) */
    const groups = on ? o.groups : o.groups.map((g) => Object.assign({}, g, { rows: g.rows.map((r) => (r.ro || quick(r) ? r : Object.assign({}, r, { ro: READ, edit: null }))) }));
    info = infoRows(inn, Object.assign({}, o, { groups, value: (k) => (draft.has(k) ? draft.get(k) : o.value(k)),
      save: (k, v) => { if (!on) return o.save(k, v); if (same(v, o.value(k))) draft.delete(k); else draft.set(k, v); paint(); } }));
    if (cur != null) info.mark(cur); paint();
    if (hot && cur != null) { const el = inn.querySelector(".if-r.on input,.if-r.on [tabindex]"); if (el) el.focus({ preventScroll: true }); }   /* 그 줄에 초점이 있었으면 그대로(이어서 Enter · 글자로 고침) */
  }
  async function keep(at, hot) {
    if (busy || !draft.size) return; busy = true; paint();
    for (const [k, v] of [...draft]) { await Promise.resolve(o.save(k, v)).catch(() => {}); if (dead) return; }
    draft.clear(); busy = false; on = false; build(at, hot);
  }
  bar.addEventListener("mousedown", (e) => { if (e.target.closest("[data-im]")) e.preventDefault(); });   /* 적던 칸이 먼저 닫히며 값이 모이게 — 초점은 단추가 눌린 뒤에 */
  bar.addEventListener("click", (e) => {
    const b = e.target.closest("[data-im]"); if (!b || dead) return; const at = info.cur(), hot = !!document.activeElement && inn.contains(document.activeElement); if (document.activeElement && inn.contains(document.activeElement)) document.activeElement.blur();
    setTimeout(() => { if (dead) return; const k = b.dataset.im; if (k === "edit") { on = true; build(at, hot); } else if (k === "cancel") { draft.clear(); on = false; build(at, hot); } else keep(at, hot); }, 0);
  });
  build();
  return {
    mark: (key) => info.mark(key), cur: () => info.cur(), refresh: () => info.refresh(), peers: () => info.peers(),
    editing: () => (on && draft.size > 0) || info.editing(),
    destroy() { dead = true; if (on && draft.size && o.notice) o.notice("저장하지 않은 값 " + draft.size + "개를 버렸습니다"); info.destroy(); box.innerHTML = ""; },
  };
}
