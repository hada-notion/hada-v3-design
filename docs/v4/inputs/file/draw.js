// 입력기 ⑦ 파일 · 사진 — 그리기 층. 작동 층(logic.mjs)의 그릴 값을 사진 칸(미리보기 + 단추) 또는 놓는 자리 + 파일 줄로 그리고, DOM 일을 이벤트로 넣고, 효과를 처리한다.
//   fileInput(host, o, cb) → { send(ev), value(), view(), el, destroy() }
//   fileCell(o, 값) → 표 칸의 닫힌 모습 · fileSay(o, 값) → 파일 이름들
//     host = 자리가 주는 상자(위치 · 크기는 자리 몫). o = 작동 층 init 에 넘기는 값 그대로 + label(칸 이름) + size '칸'(표 칸 아래에 창으로 뜸)
//     cb(효과) = 자리가 받을 것: upload{files, ids, photo, shrink} · cancelUpload{id} · save{v} · notice{text}(못 고치는 칸의 이유만) · fit{src}(올려 둔 사진을 다시 맞춤 — 자르기 창은 자리가 엶) · 표 칸이면 cancel · next · prev · drop. browse(고르기 창)는 여기서 바로 처리한다
//     이 층은 올리지 않는다 — 자리가 upload 를 받아 올리고 send({type:'progress', id, pct}) · send({type:'uploaded', id, file}) · send({type:'failed', id, text?}) 로 돌려준다(사진은 file.src = 그림 주소)
//   꼴이나 크기가 안 맞아 뺀 파일 · 올리지 못한 파일의 이유는 칸 아래 한 줄(role=alert)로 그린다(자리에 넘기지 않음).
//   못 고치는 칸은 놓는 자리 · 단추 · × 가 없다 — 한 번 누름은 고르기만, 두 번 누름 · Enter · Space · 끌어 놓기는 이유 한 줄(notice), 자물쇠 · 계산 아이콘은 칸을 골랐을 때만 보인다.
// 모양 원본: tools/parts/tpl/file-cell.html(아이콘 + 이름 + 크기 · 올리는 중 막대) · tools/parts/form-tpl.html 사진 줄(미리보기 · 사진 업로드/사진 바꾸기 단추) · tools/menus/parts/field-lib.js filePick(고르기 창) · 서버 저장소 시안 Inputs.dc.html ⑦(놓는 자리 · 파일 줄 · ×)
import { css, style, esc, put, on } from "../../core/dom.js?v=c7252a1a";
import { place } from "../../core/pop.js?v=c7252a1a";
import { icon } from "../../icons/icon.js?v=c7252a1a";
import * as L from "./logic.mjs?v=c7252a1a";

export const fileCss = css`
.in-f{position:relative;box-sizing:border-box;width:100%;min-width:0;padding:var(--간격-붙임) 0;display:flex;flex-direction:column;gap:var(--간격-8);border-radius:var(--모서리-4);outline:none;color:var(--회색-9)}
.in-f.sz-cell{width:var(--크기-320);padding:var(--간격-기본);background:var(--회색-1);box-shadow:var(--그림자-팝오버);cursor:default;white-space:normal}
.in-f-cell{display:flex;align-items:center;gap:var(--간격-붙임);min-width:0}
.in-f-cell>svg{flex:none;color:var(--회색-6)}
.in-f-cell img.sq{object-fit:contain}
.in-f-cell img{flex:none;width:var(--크기-32);height:var(--크기-32);object-fit:cover;border-radius:var(--모서리-4);display:block}
.in-f.ro:focus-visible{box-shadow:0 0 0 var(--선-1) var(--강조)}
.in-f-pick{display:none}
.in-f-drop{box-sizing:border-box;height:var(--크기-112);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--간격-4);border:var(--선-점선);border-color:var(--ink);border-radius:var(--모서리-4);background:var(--bg);color:var(--회색-6);font-size:var(--글자-13);cursor:pointer;outline:none}
.in-f-drop.over{color:var(--강조)}
.in-f-drop:focus-visible{border:var(--선-선택)}
.in-f-body{min-width:0;display:flex;flex-direction:column;gap:var(--간격-8)}
.in-f-rows{display:flex;flex-direction:column;gap:var(--간격-4)}
.in-f-rows:empty{display:none}
.in-f-row{box-sizing:border-box;min-width:0;height:var(--크기-36);display:flex;align-items:center;gap:var(--간격-8);padding:0 var(--간격-4) 0 var(--간격-10);border-radius:var(--모서리-4);background:var(--바탕-종이);font-size:var(--글자-13);color:var(--ink);white-space:nowrap}
.in-f-row>svg{flex:none;color:var(--회색-6)}
.in-f-n{min-width:0;overflow:hidden;text-overflow:ellipsis}
.in-f-size{flex:none;font-size:var(--글자-12);color:var(--회색-6)}
.in-f-bar{flex:none;width:var(--크기-40);height:var(--크기-3);background:var(--회색-2)}
.in-f-bar i{display:block;height:100%;width:var(--w);background:var(--bg)}
.in-f-x{flex:none;margin:0 0 0 auto;width:var(--크기-28);height:var(--크기-28);padding:0;border:0;border-radius:var(--모서리-4);background:transparent;color:var(--회색-6);display:flex;align-items:center;justify-content:center;cursor:pointer}
.in-f-x:hover{background:var(--회색-2);color:var(--회색-9)}
.in-f-none{min-height:var(--크기-36);display:flex;align-items:center;font-size:var(--글자-13);color:var(--회색-6)}
.in-f-photo{display:flex;flex-wrap:wrap;align-items:center;gap:var(--간격-묶음)}
.in-f-pic{position:relative;flex:none;box-sizing:border-box;width:var(--크기-160);height:var(--크기-90);overflow:hidden;border-radius:var(--모서리-4);background:var(--회색-1);box-shadow:0 0 0 var(--선-1) var(--회색-2);color:var(--회색-4);font-size:var(--글자꼴-본문-크기);display:flex;align-items:center;justify-content:center;outline:none}
.in-f-pic.sq{width:var(--크기-96);height:var(--크기-96)}
.in-f-pic.sq img{object-fit:contain}   /* 로고 · 도장 = 잘리지 않게 다 보임(대표 261223) */
.in-f-pic.rd{width:var(--크기-96);height:var(--크기-96);border-radius:50%}   /* 사람 사진 = 쓰이는 모습 그대로 동그랗게(대표 261225) */
.in-f-cell img.rd{border-radius:50%}
.in-f-pic.can{cursor:pointer}
.in-f-pic.ini{background:var(--회색-2);color:var(--회색-6);font-size:var(--글자-20);font-weight:var(--굵기-600)}
.in-f-pic.over,.in-f-pic:focus-visible{box-shadow:0 0 0 var(--선-1) var(--강조)}
.in-f-pic img{width:100%;height:100%;object-fit:cover;display:block}
.in-f-pic .in-f-bar{position:absolute;left:0;bottom:0;width:100%;background:transparent}
.in-f-btns{display:flex;flex-direction:column;gap:var(--간격-기본)}
.in-f-btn{height:var(--크기-28);margin:0;padding:0 var(--간격-칸여백);border:var(--선-테두리);border-radius:var(--모서리-4);background:var(--회색-1);font-family:inherit;font-size:var(--글자꼴-세부설명-강조-크기);font-weight:var(--글자꼴-세부설명-강조-굵기);color:var(--회색-8);white-space:nowrap;cursor:pointer}
.in-f-btn.del{color:var(--빨강-7)}
.in-f-ro{position:absolute;right:var(--간격-8);top:var(--간격-11);display:none;color:var(--회색-6)}
.in-f:focus .in-f-ro{display:flex}
.in-f-why{font-size:var(--글자꼴-세부설명-크기);font-weight:var(--글자꼴-세부설명-굵기);line-height:var(--글자꼴-세부설명-줄높이);color:var(--빨강-7)}
.in-f-why:empty{display:none}
`;
const ref = (name) => (name === "없음" ? "transparent" : "var(--" + String(name).split(".").join("-") + ")");
const ICON = { "image": "image", "file-text": "doc", "file": "file" };   /* 작동 층의 아이콘 이름 → 아이콘 부품 이름 */
const RO = { "계산": "calc", "자물쇠": "lock" };
const T = { up: "사진 업로드", swap: "사진 바꾸기", fit: "위치 · 크기 조정", del: "사진 지우기", noPic: "사진 없음", noFile: "파일 없음", out: " 빼기", doing: "올리는 중" };
const bar = (x) => '<span class="in-f-bar" role="progressbar" aria-label="' + T.doing + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + x.up + '"><i style="--w:' + x.up + "%;--bg:" + ref(x.bar) + '"></i></span>';

/* 표 칸의 닫힌 모습: 사진 = 작은 그림 · 파일 = 아이콘 + 첫 파일 이름 + '외 몇 개'(빈 칸은 비워 둠). fileSay = 파일 이름들(찾기 · 복사가 봄) */
export function fileCell(o, v) {
  style(fileCss); const w = L.view(L.init(Object.assign({}, o, { v }))), r = w.rows[0]; if (!r) return "";
  return '<span class="in-f-cell">' + (w.photo ? '<img' + (w.pic.round ? ' class="rd"' : w.pic.square ? ' class="sq"' : "") + ' src="' + esc(r.src) + '" alt="' + esc(w.pic.alt) + '">' : icon(ICON[r.icon], 16, 2) + '<span class="in-f-n">' + esc(r.t) + "</span>" + (w.rows.length > 1 ? '<span class="in-f-size">외 ' + (w.rows.length - 1) + "개</span>" : "")) + "</span>";
}
export const fileSay = (o, v) => (o.kind === "사진" ? "" : L.files(v).map((f) => f.n).join(", "));

export function fileInput(host, o, cb) {
  style(fileCss);
  o = o || {};
  const cell = o.size === "칸";
  let s = L.init(o), val = o.v == null ? "" : o.v, why = "", dead = false;
  const el = document.createElement("div"), pick = document.createElement("input"), body = document.createElement("div"), whyEl = document.createElement("div");
  pick.type = "file"; pick.className = "in-f-pick"; pick.tabIndex = -1;
  body.className = s.photo ? "in-f-photo" : "in-f-body"; whyEl.className = "in-f-why"; whyEl.setAttribute("role", "alert");
  el.append(pick, body, whyEl); host.appendChild(el);

  function photoHtml(v) {
    const p = v.pic, up = v.rows.find((x) => x.upOn), top = v.rows.find((x) => !x.upOn && x.src), can = !v.readOnly;
    const act = p.has ? T.swap : T.up, name = (o.label ? o.label + " " : "") + act;
    return '<div class="in-f-pic' + (p.round ? " rd" : p.square ? " sq" : "") + (can ? " can" : "") + (!p.has && p.ini ? " ini" : "") + (v.drop.over ? " over" : "") + '"' + (can ? ' data-act="open" role="button" tabindex="0" aria-label="' + esc(name) + '"' : "") + (p.busy ? ' aria-busy="true"' : "") + ">"
      + (p.has ? '<img src="' + esc(p.src) + '" alt="' + esc(p.alt) + '">' : "<span>" + esc(p.ini || T.noPic) + "</span>") + (up ? bar(up) : "") + "</div>"
      + (can ? '<div class="in-f-btns"><button type="button" class="in-f-btn" data-act="open">' + act + "</button>" + (top && (p.round || p.square) ? '<button type="button" class="in-f-btn" data-act="fit">' + T.fit + "</button>" : "") + (top ? '<button type="button" class="in-f-btn del" data-act="remove" data-id="' + esc(top.id) + '">' + T.del + "</button>" : "") + "</div>" : "");
  }
  function fileHtml(v) {
    const can = !v.readOnly;
    return (can ? '<div class="in-f-drop' + (v.drop.over ? " over" : "") + '" data-act="open" role="button" tabindex="0" style="--bg:' + ref(v.drop.bg) + ";--ink:" + ref(v.drop.line) + '">' + icon("upload", 22, 2) + "<span>" + esc(v.drop.text) + "</span></div>" : "")
      + '<div class="in-f-rows">' + v.rows.map((x) => '<div class="in-f-row" style="--ink:' + ref(x.ink) + '">' + icon(ICON[x.icon], 16, 2) + '<span class="in-f-n" title="' + esc(x.t) + '">' + esc(x.t) + "</span>"
        + (x.size ? '<span class="in-f-size">' + esc(x.size) + "</span>" : "") + (x.upOn ? bar(x) : "")
        + (can ? '<button type="button" class="in-f-x" data-act="remove" data-id="' + esc(x.id) + '" aria-label="' + esc(x.t + T.out) + '" title="' + esc(x.t + T.out) + '">' + icon("x", 14, 2) + "</button>" : "") + "</div>").join("") + "</div>"
      + (!can && v.empty ? '<div class="in-f-none">' + T.noFile + "</div>" : "");
  }
  function paint() {
    const v = L.view(s);
    el.className = "in-f" + (cell ? " sz-cell" : "") + (v.readOnly ? " ro" : "");
    if (v.readOnly) { el.tabIndex = 0; el.setAttribute("aria-readonly", "true"); if (o.label) el.setAttribute("aria-label", o.label); }
    const html = (s.photo ? photoHtml(v) : fileHtml(v)) + (v.icon ? '<span class="in-f-ro" title="' + esc(v.iconTitle) + '">' + icon(RO[v.icon], 14) + "</span>" : "");
    if (body.innerHTML !== html) {   /* 다시 그려도 초점은 같은 일을 하는 자리에 둔다 */
      const a = document.activeElement, act = a && body.contains(a) ? a.getAttribute("data-act") : null;
      put(body, html);
      if (act) { const b = body.querySelector('[data-act="' + act + '"]') || body.querySelector("button[data-act]") || body.querySelector("[data-act]"); if (b) b.focus({ preventScroll: true }); }
    }
    whyEl.textContent = why;
    if (cell) place(host, el);
  }
  /* 자리가 넣는 press · open = 초점만(고르기 창은 놓는 자리를 누르거나 Enter) · focus · blur = 초점 없이 고른 꼴만 · 걷힌 뒤에도 올리던 파일은 끝까지 받아 저장을 알림 */
  let mark = false;
  const first = () => el.querySelector("[tabindex='0'],button") || el;
  function send(ev) { if (!ev || (dead && !["progress", "uploaded", "failed"].includes(ev.type))) return; if (ev.type === "focus" || ev.type === "blur") mark = ev.type === "focus"; else if (ev.type === "press" || ev.type === "open") first().focus({ preventScroll: true }); else step(ev); }
  function step(ev) {
    if (ev.type === "set") val = ev.v == null ? "" : ev.v;
    const r = L.on(s, ev); s = r.s;
    const note = r.fx.find((f) => f.t === "notice");
    if (!s.ro) { if (note) why = note.text; else if (["drop", "choose", "paste", "remove", "uploaded"].includes(ev.type)) why = ""; }
    if (!dead) paint();
    for (const f of r.fx) {
      if (f.t === "browse") { pick.accept = Array.isArray(f.accept) ? f.accept.map((t) => "." + t).join(",") : (f.accept || ""); pick.multiple = !!f.multiple; pick.value = ""; pick.click(); continue; }
      if (f.t === "notice" && !s.ro) continue;
      if (f.t === "save") val = f.v;
      if (cb) cb(f);
    }
  }
  on(body, "click", "data-act", { open: () => step({ type: "open" }), fit: () => cb({ t: "fit", src: val }), remove: (t) => step({ type: "remove", id: t.getAttribute("data-id") }) });
  const H = {
    click: (e) => { if (cell) e.stopPropagation(); if (s.ro && e.detail > 1) step({ type: "open" }); },
    keydown: (e) => {
      if (cell && (e.key === "Escape" || e.key === "Tab")) {   /* 표 칸의 창: Esc = 닫기 · 처음 · 끝에서 Tab = 옆 칸 */
        const A = [...el.querySelectorAll("[tabindex='0'],button")], edge = e.key === "Escape" ? "cancel" : e.target === A[e.shiftKey ? 0 : A.length - 1] ? (e.shiftKey ? "prev" : "next") : "";
        if (edge) { e.preventDefault(); e.stopPropagation(); cb({ t: edge }); } return;
      }
      if (e.key !== "Enter" && e.key !== " ") return;
      const t = e.target;
      if (t !== el && !(t.getAttribute && t.getAttribute("role") === "button")) return;   /* 진짜 단추(사진 단추 · ×)는 제 누름으로 */
      e.preventDefault(); step({ type: "key", key: e.key, composing: !!e.isComposing });
    },
    dragover: (e) => { e.preventDefault(); send({ type: "dragover" }); },
    dragleave: (e) => { if (!el.contains(e.relatedTarget)) send({ type: "dragleave" }); },
    drop: (e) => { e.preventDefault(); send({ type: "drop", files: Array.from((e.dataTransfer && e.dataTransfer.files) || []) }); },
    paste: (e) => { const F = Array.from((e.clipboardData && e.clipboardData.files) || []); if (!F.length) return; e.preventDefault(); send({ type: "paste", files: F }); },
  };
  H.focusout = () => { mark = false; };
  Object.keys(H).forEach((k) => el.addEventListener(k, H[k]));
  const chosen = () => send({ type: "choose", files: Array.from(pick.files || []) });
  pick.addEventListener("change", chosen);
  const away = (e) => { if (!host.contains(e.target) && !e.target.closest(".ak")) cb({ t: "drop" }); }; if (cell) document.addEventListener("pointerdown", away, true);
  paint();

  return {
    get el() { return first(); }, send, value: () => val, view: () => Object.assign(L.view(s), { mode: mark || el.contains(document.activeElement) ? "sel" : "" }),
    destroy() { if (dead) return; dead = true; Object.keys(H).forEach((k) => el.removeEventListener(k, H[k])); pick.removeEventListener("change", chosen); document.removeEventListener("pointerdown", away, true); el.remove(); },
  };
}
