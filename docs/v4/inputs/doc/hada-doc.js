/* 공용 편집기 <hada-doc> — 피드 · 보조창 · 개별 페이지 본문에 쓰는 글 편집기(웹 부품, 자기 그림자 DOM).
 * 쓰는 법: <hada-doc value='[블록 JSON]' fields='["학생이름","클래스"]' preview='[{"학생이름":"…"}]' placeholder="…" readonly bare grip icons='[…]'></hada-doc>
 *   값: el.value = 블록 배열(또는 JSON 글) · 블록 = { t: 'p'|'h1'|'h2'|'ul'|'ol'|'todo'|'quote'|'call'|'hr', h: 안쪽 HTML, c?: 체크, k?: 알림 상자 색, i?: 알림 상자 아이콘 } 또는 카드(logic.mjs PUTS — 사진 · 파일 · 링크, card.js 가 그림) · 마크다운은 logic.mjs 의 toMd · fromMd
 *   사건: doc-change(멈춘 뒤 0.6초 — e.detail.value = 블록) · doc-submit(Ctrl+Enter — 저장 · 게시는 자리가 함)
 *   속성(겉): bare = 위 줄(미리 보기 · 저장 표시) 없이 글만(피드 · 보조창) · grip = 좌우 여백 + 줄 왼쪽 손잡이(끌어 옮기기) · readonly = 읽기만
 *   속성(채움 칸): fields = 칸 이름 목록(서버 변수 이름 그대로) · preview = 미리 보기 값(서버가 준 값 한 벌 또는 여러 벌) — 부품은 칩만 그리고 값을 채워 저장하지 않는다
 *   속성(알림 상자): icons = 고를 아이콘 글자 목록(자리가 건넴 — 없으면 아이콘 없이 색만)
 *   el.flush() = 기다리는 바뀜 알림을 지금 · el.clear() = 비우기 · el.focusEnd() = 글 끝에 커서
 *   el.run({ cmd: 'turn' 종류 t · 'mark' · 'link' · 'color' }) = 바깥 도구(tools.js)가 시킴 · 사건 doc-caret { t 커서 자리의 블록, marks 켜진 꾸밈, sel 글자를 골랐는가 }
 * 몸짓: '/' 블록 메뉴 · '{' 채움 칸 · 글자를 고르면 서식 막대(굵게 · 기울임 · 밑줄 · 취소선 · 링크 · 색) · 줄임('# ' · '## ' · '- ' · '1. ' · '[] ' · '> ' · '---')
 *   Esc = 블록 고름(↑↓ · Shift+↑↓ · Enter · Del · Ctrl+D · Ctrl+C/X · Ctrl+A) · Ctrl+Shift+↑↓ 옮기기 · Ctrl+Shift+0~8 블록 종류 · Ctrl+/ 단축키 안내 · 마크다운 붙여넣기 = 블록으로
 * 원본: tools/editor/hada-doc.js · 도면: 서버 저장소 docs/기준/화면/편집기-261219.md */
import { css } from '../../core/dom.js?v=5b053134';
import { icon } from '../../icons/icon.js?v=5b053134';
import './card.js?v=5b053134';
import { HANDS } from './hands.mjs?v=5b053134';
import { isCard, onlyUrl, solid, webOk, TAG, COLORS, HELP, esc, colorOk, linkOk, blockName, shortcut, trigger, menuItems, menuStep, keyCmd, selCmd, selRange, selSet, selGo, selExtend, moveStep, dupSel, afterRemove, turnTo, numbers, enterRule, backToText, todoHit, callHit, dropAt, dropMoves, chipHtml, previewHtml, toMd, pasteParts, parseValue } from './logic.mjs?v=5b053134';
(function () {
  if (typeof customElements === 'undefined' || customElements.get('hada-doc')) return;
  const CSS = css`
  :host{display:block;font-family:inherit;color:var(--회색-9)}
  .bar{display:flex;align-items:center;gap:var(--간격-6);min-height:var(--크기-32);margin-bottom:var(--간격-6);font-size:var(--글자-12);color:var(--회색-6)}
  .bar .sp{flex:1}
  .bar button,.pv select{height:var(--크기-28);padding:0 var(--간격-10);border:var(--선-테두리);border-radius:var(--모서리-4);background:var(--회색-1);font:inherit;font-size:var(--글자-12);color:var(--회색-8);cursor:pointer}
  .bar button[aria-pressed="true"]{background:var(--강조-연함);border-color:var(--강조-중간);color:var(--강조-진함)}
  .saved{min-width:var(--크기-52);text-align:right;color:var(--초록-6)}
  .saved[data-on="1"]{color:var(--편집기-흐린글)}
  .ed{min-height:var(--크기-120);outline:none;font-size:var(--글자-14);line-height:1.7;padding:var(--간격-4) var(--간격-2);word-break:keep-all;overflow-wrap:anywhere}
  .ed>*{margin:0;padding:var(--간격-2) var(--간격-4);border-radius:var(--모서리-4);position:relative}
  .ed>*:hover{background:var(--편집기-올림)}
  .ed h1{font-size:var(--글자-22);font-weight:var(--굵기-700);margin-top:var(--간격-10);line-height:1.4}
  .ed h2{font-size:var(--글자-17);font-weight:var(--굵기-700);margin-top:var(--간격-8);line-height:1.45}
  .ed li{list-style:none;padding-left:var(--간격-24)}
  .ed li[data-t="ul"]::before{content:'';position:absolute;left:var(--간격-11);top:var(--간격-13);width:var(--크기-5);height:var(--크기-5);border-radius:var(--모서리-2);background:var(--회색-8)}
  .ed li[data-t="ol"]::before{content:attr(data-n) '.';position:absolute;left:var(--간격-4);top:var(--간격-2);width:var(--크기-18);text-align:right;color:var(--회색-8)}
  .ed div[data-t="todo"]{padding-left:var(--간격-28)}
  .ed div[data-t="todo"]::before{content:'';position:absolute;left:var(--간격-6);top:var(--간격-7);width:var(--크기-14);height:var(--크기-14);box-sizing:border-box;border:var(--선-1-5) solid var(--편집기-흐린글);border-radius:var(--모서리-4);background:var(--회색-1);cursor:pointer}
  .ed div[data-t="todo"][data-c="1"]::before{background:var(--강조);border-color:var(--강조)}
  .ed div[data-t="todo"][data-c="1"]::after{content:'';position:absolute;left:var(--간격-11);top:var(--간격-9);width:var(--크기-4);height:var(--크기-8);border:solid var(--회색-1);border-width:0 var(--선-굵게) var(--선-굵게) 0;transform:rotate(45deg);pointer-events:none}
  .ed div[data-t="todo"][data-c="1"]{color:var(--편집기-흐린글);text-decoration:line-through}
  .ed blockquote{border-left:var(--선-3) solid var(--회색-8);padding-left:var(--간격-12);margin:var(--간격-4) 0}
  .ed div[data-t="call"]{background:var(--편집기-바탕-회색);border:0;border-radius:var(--모서리-4);padding:var(--간격-10) var(--간격-14) var(--간격-10) var(--간격-42);margin:var(--간격-4) 0}
  .ed div[data-t="call"]::before{content:attr(data-i);position:absolute;left:var(--간격-12);top:var(--간격-9);width:var(--크기-22);height:var(--크기-24);font-size:var(--글자-17);line-height:var(--크기-24);text-align:center;cursor:pointer;border-radius:var(--모서리-4)}
  .ed div[data-t="call"]:not([data-i])::before,.ed div[data-t="call"][data-i=""]::before{content:'';}
  .ed div[data-t="call"][data-i=""]{padding-left:var(--간격-14)}
  :host(:not([readonly])) .ed div[data-t="call"][data-i=""]:hover::before{content:'＋';left:calc(-1 * var(--간격-2));width:var(--크기-16);font-size:var(--글자-12);color:var(--편집기-자리글)}
  .cm{position:fixed;z-index:var(--층-팝오버);width:var(--크기-236);padding:var(--간격-8);background:var(--회색-1);border:var(--선-구분);border-radius:var(--모서리-4);box-shadow:var(--편집기-그림자-상자);font-size:var(--글자-12);color:var(--편집기-메뉴글)}
  .cm .hd{padding:var(--간격-2) var(--간격-4) var(--간격-6);font-weight:var(--굵기-600);color:var(--편집기-흐린글)}
  .cm .row{display:flex;flex-wrap:wrap;gap:var(--간격-4);margin-bottom:var(--간격-8)}
  .cm button{border:0;background:transparent;border-radius:var(--모서리-4);cursor:pointer;font:inherit}
  .cm .ic{width:var(--크기-30);height:var(--크기-30);font-size:var(--글자-17)}.cm .ic:hover,.cm .ic[data-on="1"]{background:var(--회색-2)}
  .cm .no{height:var(--크기-30);padding:0 var(--간격-8);color:var(--편집기-메뉴글)}.cm .no:hover,.cm .no[data-on="1"]{background:var(--회색-2)}
  .cm .sw{width:var(--크기-22);height:var(--크기-22);border-radius:var(--모서리-4);box-shadow:var(--편집기-고리-옅은)}.cm .sw[data-on="1"]{box-shadow:var(--편집기-고리-고름)}
  .ed hr{border:0;border-top:var(--선-구분);margin:var(--간격-12) var(--간격-4);padding:0;height:0}
  .ed a{color:var(--강조)}
  .ed [data-empty]::after{content:attr(data-ph);color:var(--편집기-자리글);pointer-events:none;position:absolute;left:var(--간격-4);top:var(--간격-2)}
  .ed li[data-empty]::after{left:var(--간격-24)}.ed div[data-t="todo"][data-empty]::after{left:var(--간격-28)}.ed div[data-t="call"][data-empty]::after{left:var(--간격-42);top:var(--간격-10)}.ed div[data-t="call"][data-i=""][data-empty]::after{left:var(--간격-14)}
  .fill{display:inline-flex;align-items:center;height:var(--크기-20);padding:0 var(--간격-6);margin:0 var(--간격-1);border-radius:var(--모서리-4);background:var(--편집기-칩-바탕);color:var(--편집기-칩-글);font-size:var(--글자-13);font-weight:var(--굵기-600);vertical-align:var(--간격-1);white-space:nowrap;user-select:all}
  .fill::before{content:'{';opacity:.5;margin-right:var(--간격-1)}.fill::after{content:'}';opacity:.5;margin-left:var(--간격-1)}
  .fv{background:var(--편집기-미리-바탕);border-radius:var(--모서리-3);box-shadow:var(--편집기-미리-고리)}
  .ro .ed>*:not([data-t="call"]):hover{background:transparent}
  .pop{position:fixed;z-index:var(--층-팝오버);background:var(--회색-1);border-radius:var(--모서리-4);box-shadow:var(--그림자-메뉴);padding:var(--간격-4);font-size:var(--글자-13)}
  .menu{width:var(--크기-240);max-height:var(--크기-320);overflow:auto}
  .menu .hd{padding:var(--간격-6) var(--간격-8) var(--간격-4);font-size:var(--글자-11);color:var(--편집기-흐린글)}
  .menu button{display:flex;align-items:center;gap:var(--간격-10);width:100%;padding:var(--간격-6) var(--간격-8);border:0;border-radius:var(--모서리-4);background:transparent;font:inherit;text-align:left;cursor:pointer;color:var(--회색-9)}
  .menu button[data-on="1"]{background:var(--편집기-고름)}
  .menu i{width:var(--크기-28);height:var(--크기-28);flex:none;border:var(--선-구분);border-radius:var(--모서리-4);display:flex;align-items:center;justify-content:center;background:var(--회색-1)}
  .menu small{display:block;color:var(--편집기-흐린글);font-size:var(--글자-12)}
  .menu .no{padding:var(--간격-8);color:var(--편집기-흐린글)}
  .fmt{display:flex;flex-direction:column;padding:var(--간격-3)}
  .fmt .fr{display:flex;align-items:center;gap:var(--간격-2)}
  .fmt .sep{width:var(--크기-1);height:var(--크기-18);background:var(--틀-고리);margin:0 var(--간격-3)}
  .fmt button{width:var(--크기-28);height:var(--크기-28);display:inline-flex;align-items:center;justify-content:center;padding:0;border:0;border-radius:var(--모서리-4);background:transparent;font:inherit;cursor:pointer;color:var(--편집기-막대글)}
  .fmt button svg{display:block}
  .fmt button:hover,.fmt button[data-on="1"]{background:var(--편집기-고름)}
  .fmt .cp{display:none;flex-direction:column;gap:var(--간격-6);padding:var(--간격-8) var(--간격-6) var(--간격-4);border-top:var(--선-구분);margin-top:var(--간격-3)}
  .fmt[data-cp="1"] .cp{display:flex}
  .fmt .cp b{font-size:var(--글자-11);font-weight:var(--굵기-600);color:var(--편집기-흐린글)}
  .fmt .cp .sw{display:flex;gap:var(--간격-4)}
  .fmt .cp .sw button{width:var(--크기-22);height:var(--크기-22);border-radius:var(--모서리-4);box-shadow:var(--고리-안쪽);font-size:var(--글자-12);font-weight:var(--굵기-600);background:var(--회색-1)}
  span[data-bc]{border-radius:var(--모서리-3);padding:0 var(--간격-1)}
  span[data-fc="gray"],.fmt .cp .sw [data-fc="gray"]{color:var(--편집기-글-회색)}
  span[data-bc="gray"],.fmt .cp .sw [data-bc="gray"],.cm .sw[data-k="gray"],.ed div[data-t="call"][data-k="gray"]{background:var(--편집기-바탕-회색)}
  span[data-fc="brown"],.fmt .cp .sw [data-fc="brown"]{color:var(--편집기-글-갈색)}
  span[data-bc="brown"],.fmt .cp .sw [data-bc="brown"],.cm .sw[data-k="brown"],.ed div[data-t="call"][data-k="brown"]{background:var(--편집기-바탕-갈색)}
  span[data-fc="orange"],.fmt .cp .sw [data-fc="orange"]{color:var(--편집기-글-주황)}
  span[data-bc="orange"],.fmt .cp .sw [data-bc="orange"],.cm .sw[data-k="orange"],.ed div[data-t="call"][data-k="orange"]{background:var(--편집기-바탕-주황)}
  span[data-fc="yellow"],.fmt .cp .sw [data-fc="yellow"]{color:var(--편집기-글-노랑)}
  span[data-bc="yellow"],.fmt .cp .sw [data-bc="yellow"],.cm .sw[data-k="yellow"],.ed div[data-t="call"][data-k="yellow"]{background:var(--편집기-바탕-노랑)}
  span[data-fc="green"],.fmt .cp .sw [data-fc="green"]{color:var(--편집기-글-초록)}
  span[data-bc="green"],.fmt .cp .sw [data-bc="green"],.cm .sw[data-k="green"],.ed div[data-t="call"][data-k="green"]{background:var(--편집기-바탕-초록)}
  span[data-fc="blue"],.fmt .cp .sw [data-fc="blue"]{color:var(--편집기-글-파랑)}
  span[data-bc="blue"],.fmt .cp .sw [data-bc="blue"],.cm .sw[data-k="blue"],.ed div[data-t="call"][data-k="blue"]{background:var(--편집기-바탕-파랑)}
  span[data-fc="purple"],.fmt .cp .sw [data-fc="purple"]{color:var(--편집기-글-보라)}
  span[data-bc="purple"],.fmt .cp .sw [data-bc="purple"],.cm .sw[data-k="purple"],.ed div[data-t="call"][data-k="purple"]{background:var(--편집기-바탕-보라)}
  span[data-fc="pink"],.fmt .cp .sw [data-fc="pink"]{color:var(--편집기-글-분홍)}
  span[data-bc="pink"],.fmt .cp .sw [data-bc="pink"],.cm .sw[data-k="pink"],.ed div[data-t="call"][data-k="pink"]{background:var(--편집기-바탕-분홍)}
  span[data-fc="red"],.fmt .cp .sw [data-fc="red"]{color:var(--편집기-글-빨강)}
  span[data-bc="red"],.fmt .cp .sw [data-bc="red"],.cm .sw[data-k="red"],.ed div[data-t="call"][data-k="red"]{background:var(--편집기-바탕-빨강)}
  .cm .sw[data-k=""]{background:var(--편집기-바탕-회색)}
  .pv{display:flex;align-items:center;gap:var(--간격-6)}
  :host([bare]) .bar{display:none}
  :host([bare]) .ed{min-height:var(--크기-24);padding:0}
  :host([bare]) .ed>*{padding-left:0;padding-right:0}
  :host([bare]) .ed>*:not([data-t="call"]):hover{background:transparent}
  :host([bare]) .ed li{padding-left:var(--간격-20)}
  :host([bare]) .ed div[data-t="call"]{padding:var(--간격-10) var(--간격-14) var(--간격-10) var(--간격-42)}
  :host([bare]) .ed div[data-t="call"][data-i=""]{padding-left:var(--간격-14)}
  :host([bare]) .ed li[data-t="ul"]::before{left:var(--간격-7)}
  :host([bare]) .ed li[data-t="ol"]::before{left:0}
  :host([bare]) .ed div[data-t="todo"]{padding-left:var(--간격-24)}
  :host([bare]) .ed div[data-t="todo"]::before{left:var(--간격-1)}
  :host([bare]) .ed div[data-t="todo"][data-c="1"]::after{left:var(--간격-6)}
  :host([bare]) .ed [data-empty]::after{left:0}
  :host([bare]) .ed li[data-empty]::after{left:var(--간격-20)}
  :host([bare]) .ed div[data-t="todo"][data-empty]::after{left:var(--간격-24)}
  :host([bare]) .ed div[data-t="call"][data-empty]::after{left:var(--간격-42);top:var(--간격-10)}:host([bare]) .ed div[data-t="call"][data-i=""][data-empty]::after{left:var(--간격-14)}
  :host([bare]) .ed>:first-child{margin-top:0}
  /* 손잡이: grip 속성이면 좌우 여백, 블록에 올리면 왼쪽에 손잡이 — 끌어서 블록 옮김 */
  .wrap{position:relative}
  :host([grip]) .ed{padding-left:var(--간격-12);padding-right:var(--간격-12)}
  .grip{position:absolute;left:calc(-1 * var(--간격-16));top:0;width:var(--크기-20);height:var(--크기-24);display:none;align-items:center;justify-content:center;border:0;padding:0;border-radius:var(--모서리-4);background:transparent;color:var(--편집기-손잡이);cursor:grab;touch-action:none;z-index:var(--층-겹침-위)}
  .grip:hover{background:var(--회색-2);color:var(--편집기-메뉴글)}
  .grip[data-on="1"]{display:flex}
  .grip:active{cursor:grabbing}
  .dropl{position:absolute;left:var(--간격-12);right:var(--간격-12);height:var(--크기-3);border-radius:var(--모서리-2);background:var(--편집기-놓을자리);display:none;pointer-events:none;z-index:var(--층-겹침-위)}
  .ed>[data-drag="1"]{opacity:.4}
  .wrap:focus{outline:none}
  .ed>[data-bs="1"],.ed>[data-bs="1"]:hover{background:var(--편집기-블록고름) !important}
  .fmt .lk{display:none;align-items:center;gap:var(--간격-4);padding:var(--간격-6) var(--간격-4) var(--간격-2);border-top:var(--선-구분);margin-top:var(--간격-3)}
  .fmt[data-lk="1"] .lk{display:flex}
  .fmt .lk input{flex:1;min-width:0;height:var(--크기-28);padding:0 var(--간격-8);border:var(--선-테두리);border-radius:var(--모서리-4);background:var(--회색-1);font:inherit;font-size:var(--글자-13);color:var(--회색-9);outline:none}
  .fmt .lk input:focus{border-color:var(--강조)}
  .fmt .lk button{width:auto;padding:0 var(--간격-8);font-size:var(--글자-12)}
  .fmt .ca{position:relative;display:block}
  .fmt .ca .bar2{position:absolute;left:0;top:0;color:var(--편집기-글-빨강)}
  .help{width:var(--크기-340);max-height:calc(70vh / var(--hz,1));overflow:auto;padding:var(--간격-4) var(--간격-12) var(--간격-12)}
  .help b{display:block;margin:var(--간격-10) 0 var(--간격-4);font-size:var(--글자-11);font-weight:var(--굵기-600);color:var(--편집기-흐린글)}
  .help div{display:flex;justify-content:space-between;gap:var(--간격-12);padding:var(--간격-3) 0;color:var(--회색-9)}
  .help kbd{font:inherit;font-size:var(--글자-12);color:var(--회색-6);white-space:nowrap}
  `;
  const evOf = (e) => ({ key: e.key, code: e.code, ctrl: e.ctrlKey || e.metaKey, shift: e.shiftKey, alt: e.altKey });
  const newP = () => { const p = document.createElement('p'); p.dataset.t = 'p'; p.innerHTML = '<br>'; return p; };
  /* 안쪽 HTML 거르기: b · i · u · s · a(href http/https/mailto만) · 색 span · 채움 칸 칩만 남김 */
  function clean(node) {
    let out = '';
    node.childNodes.forEach((n) => {
      if (n.nodeType === 3) { out += esc(n.nodeValue); return; }
      if (n.nodeType !== 1) return;
      const tg = n.tagName.toLowerCase();
      if (tg === 'span' && n.classList.contains('fill')) { out += chipHtml(n.dataset.k); return; }
      if (tg === 'br') return;
      if (tg === 'span' && (n.dataset.fc || n.dataset.bc)) { const fc = colorOk(n.dataset.fc) ? n.dataset.fc : '', bc = colorOk(n.dataset.bc) ? n.dataset.bc : '', inner = clean(n); out += fc || bc ? `<span${fc ? ` data-fc="${fc}"` : ''}${bc ? ` data-bc="${bc}"` : ''}>${inner}</span>` : inner; return; }
      const t = { b: 'b', strong: 'b', i: 'i', em: 'i', u: 'u', s: 's', strike: 's', a: 'a' }[tg], inner = clean(n);
      if (!t) { out += inner; return; }
      if (t === 'a') { const h = n.getAttribute('href') || ''; out += linkOk(h) ? `<a href="${esc(h)}" target="_blank" rel="noopener">${inner}</a>` : inner; return; }
      out += `<${t}>${inner}</${t}>`;
    });
    return out;
  }
  const hasFiles = (e) => !!e.dataTransfer && [...e.dataTransfer.types].includes('Files');
  /* 편집기 밖에 놓쳐도 화면이 그 파일로 넘어가지 않게 — 같은 보조창 · 쓰기 상자 안이면 그 편집기에 넣음 */
  const near = (e) => { const z = e.target.closest && e.target.closest('.as,.bw'), d = z && [...z.querySelectorAll('hada-doc:not([readonly])')].find((x) => x.getClientRects().length); return d || null; };
  ['dragover', 'drop'].forEach((k) => window.addEventListener(k, (e) => { if (!hasFiles(e) || e.defaultPrevented || (e.target.matches && e.target.matches('input[type="file"]'))) return; const d = near(e); if (d) { d[k === 'drop' ? 'drop' : 'over'](e); return; } e.preventDefault(); e.dataTransfer.dropEffect = 'none'; }));
  class HadaDoc extends HTMLElement {
    static get observedAttributes() { return ['value', 'readonly', 'fields', 'preview', 'placeholder']; }
    constructor() {
      super(); const R = this.attachShadow({ mode: 'open' });
      R.innerHTML = `<style>${CSS}</style><div class="wrap"><div class="bar"><span class="pv"></span><span class="sp"></span><span class="saved" role="status"></span></div><div class="ed" role="textbox" aria-multiline="true" spellcheck="false"></div><button type="button" class="grip" tabindex="-1" aria-label="블록 옮기기 — 끌어서 놓기" title="끌어서 옮기기">${icon('docGrip', 16, 4.2)}</button><div class="dropl"></div></div>`;
      this.$w = R.querySelector('.wrap'); this.$pv = R.querySelector('.pv'); this.$ed = R.querySelector('.ed'); this.$saved = R.querySelector('.saved'); this.$grip = R.querySelector('.grip'); this.$drop = R.querySelector('.dropl');
      this._v = [{ t: 'p', h: '' }]; this._prev = null; this._pop = null; this._ready = false;
      this.$ed.addEventListener('input', () => this._onInput());
      this.$ed.addEventListener('keydown', (e) => this._onKey(e));
      this.$ed.addEventListener('mousedown', (e) => this._onDown(e));
      this.$ed.addEventListener('paste', (e) => this._onPaste(e));
      this.$ed.addEventListener('dragover', (e) => { if (hasFiles(e)) this.over(e); }); this.$ed.addEventListener('drop', (e) => { if (hasFiles(e)) this.drop(e); }); this.$ed.addEventListener('dragleave', () => this._dropEnd());
      this.$ed.addEventListener('card-off', (e) => { if (this._ok()) { this._bsClear(); this._removeEls([e.target]); } });
      this.$ed.addEventListener('focusout', () => setTimeout(() => this._marks(), 0));
      this.$w.addEventListener('mousemove', (e) => this._gripAt(e)); this.$w.addEventListener('mouseleave', () => { if (!this._drag) this.$grip.dataset.on = '0'; });
      this.$grip.addEventListener('pointerdown', (e) => this._dragStart(e));
      this.$w.tabIndex = -1; this.$w.addEventListener('keydown', (e) => { if (e.composedPath()[0] === this.$w) this._selKey(e); });
      this.$ed.addEventListener('pointerdown', () => { if (this._bs) this._bsClear(); });
      this._sel = () => this._onSel(); this._away = (e) => { if (this._pop && !e.composedPath().includes(this._pop)) this._close(); };
    }
    connectedCallback() { if (!this._ready) { this._ready = true; this._load(this.getAttribute('value')); this._paintBar(); }
      document.addEventListener('selectionchange', this._sel); document.addEventListener('pointerdown', this._away, true); }
    disconnectedCallback() { document.removeEventListener('selectionchange', this._sel); document.removeEventListener('pointerdown', this._away, true); this._close(); }
    attributeChangedCallback(n, o, v) { if (!this._ready || o === v) return; if (n === 'value') { if (v !== this._last) this._load(v); return; } if (n === 'placeholder') { this._marks(); return; } this._paintBar(); if (n === 'readonly' || (n === 'preview' && this._prev)) this._render(); }   /* 안내 글만 바뀌면 다시 그리지 않음(쓰는 중 커서 유지) */
    _json(n, d) { try { return JSON.parse(this.getAttribute(n) || d); } catch (e) { return JSON.parse(d); } }
    get readOnly() { return this.hasAttribute('readonly'); }
    get fields() { return this._json('fields', '[]'); }
    get preview() { const P = this._json('preview', '{}'); return Array.isArray(P) ? P : [P]; }
    get icons() { return this._json('icons', '[]'); }
    get value() { return this._v; }
    set value(v) { this._load(typeof v === 'string' ? v : JSON.stringify(v || [])); }
    _s() { return this.shadowRoot.getSelection ? this.shadowRoot.getSelection() : document.getSelection(); }
    _ok() { return !this.readOnly && !this._prev; }
    _load(s) { this._v = parseValue(s); this._last = JSON.stringify(this._v); this._render(); }
    _paintBar() {
      const F = this.fields, ro = this.readOnly; this.$w.classList.toggle('ro', ro || !!this._prev);
      if (!F.length) { this.$pv.innerHTML = ro ? '<span>읽기 전용</span>' : ''; return; }
      const names = this.preview, on = !!this._prev;
      this.$pv.innerHTML = `<button type="button" data-pv aria-pressed="${on}">${on ? '미리 보기 끄기' : '미리 보기'}</button>` + (on && names.length > 1 ? `<select aria-label="견본 고르기">${names.map((x, i) => `<option value="${i}" ${i === this._pvI ? 'selected' : ''}>${esc(x[F[0]] || '견본 ' + (i + 1))}</option>`).join('')}</select>` : '') + (ro ? '<span>읽기 전용</span>' : '');
      this.$pv.querySelector('[data-pv]').onclick = () => { this._prev = this._prev ? null : 1; this._pvI = this._pvI || 0; this._paintBar(); this._render(); };
      const sl = this.$pv.querySelector('select'); if (sl) sl.onchange = () => { this._pvI = Number(sl.value); this._render(); };
    }
    /* ── 블록 고름: 쓰는 중 Esc = 그 블록 · ↑↓ 다른 블록 · Shift+↑↓ 넓히기 · Ctrl+Shift+↑↓ 옮기기 · Enter 다시 쓰기 · Del 지우기 · Ctrl+D 복제 · Ctrl+A 모두 · Ctrl+C/X 복사 · Ctrl+Shift+0~8 종류 ── */
    _kids() { return [...this.$ed.children]; }
    _bsSet(a, f) { const K = this._kids(), S = selSet(K.length, a, f); if (!S) return; this._bs = S; const { lo, hi } = selRange(S.a, S.f);
      K.forEach((el, i) => { if (i >= lo && i <= hi) el.dataset.bs = '1'; else delete el.dataset.bs; }); const s = this._s(); if (s) s.removeAllRanges(); this.$w.focus({ preventScroll: true }); K[S.f].scrollIntoView({ block: 'nearest' }); }
    _bsClear() { this._bs = null; this._kids().forEach((el) => { delete el.dataset.bs; }); }
    _bsEls() { return this._kids().filter((el) => el.dataset.bs === '1'); }
    _move(lo, hi, d) { const K = this._kids(), st = moveStep(K.length, lo, hi, d); if (!st) return false; if (d < 0) K[st.after].after(K[st.from]); else K[st.before].before(K[st.from]); this._marks(); this._dirty(); return true; }
    _removeEls(els) { els.forEach((el) => el.remove()); if (!this.$ed.children.length) this.$ed.appendChild(newP()); this._marks(); this._dirty(); }
    _turnAll(els, t) { els.forEach((b) => { const to = turnTo(b.dataset.t, t); if (to === b.dataset.t) return; const el = document.createElement(TAG[to]); el.dataset.t = to; el.innerHTML = b.innerHTML || '<br>'; b.replaceWith(el); }); this._marks(); this._dirty(); }
    _selKey(e) {
      if (this._helpEsc(e) || !this._bs || !this._ok()) return; const c = selCmd(evOf(e)); if (!c) return; const K = this._kids(), { a, f } = this._bs, { lo, hi } = selRange(a, f);
      if (c.cmd === 'type') { this._bsClear(); return; }
      e.preventDefault(); e.stopPropagation();
      if (c.cmd === 'clear') this._bsClear();
      else if (c.cmd === 'move') { if (this._move(lo, hi, c.d)) this._bsSet(a + c.d, f + c.d); }
      else if (c.cmd === 'extend') { const S = selExtend(K.length, a, f, c.d); this._bsSet(S.a, S.f); }
      else if (c.cmd === 'go') { const S = selGo(K.length, a, f, c.d); this._bsSet(S.a, S.f); }
      else if (c.cmd === 'edit') { const el = K[f]; this._bsClear(); if (el && !solid(el.dataset.t)) this._caret(el, true); }
      else if (c.cmd === 'remove') { this._removeEls(this._bsEls()); const i = afterRemove(lo); this._bsSet(i, i); }
      else if (c.cmd === 'all') this._bsSet(0, K.length - 1);
      else if (c.cmd === 'dup') { const els = this._bsEls(); let at = els[els.length - 1]; els.forEach((el) => { const x = el.cloneNode(true); delete x.dataset.bs; at.after(x); at = x; }); this._marks(); this._dirty(); const S = dupSel(lo, hi); this._bsSet(S.a, S.f); }
      else if (c.cmd === 'copy' || c.cmd === 'cut') { const els = this._bsEls(); try { navigator.clipboard.writeText(toMd(this._readEls(els))); } catch (x) {} if (c.cmd === 'cut') { this._removeEls(els); const i = afterRemove(lo); this._bsSet(i, i); } }
      else if (c.cmd === 'turn') { this._turnAll(this._bsEls(), c.t); this._bsSet(a, f); }
      else if (c.cmd === 'help') this._help();
    }
    _readEls(els) { const K = this._kids(), all = this._read(true); if (all.length !== K.length) return els.map((el) => ({ t: 'p', h: esc(el.textContent) })); return els.map((el) => all[K.indexOf(el)]).filter(Boolean); }   /* 고른 블록만 블록 값으로(화면은 건드리지 않음) */
    _gripOk() { return this.hasAttribute('grip') && this._ok(); }
    _blockAt(y) { for (const el of this._kids()) { const r = el.getBoundingClientRect(); if (y >= r.top - 2 && y <= r.bottom + 2) return el; } return null; }
    _gripAt(e) { if (this._drag) return; if (!this._gripOk() || (e.composedPath && e.composedPath().includes(this.$grip))) return; const el = this._blockAt(e.clientY); if (!el) { this.$grip.dataset.on = '0'; return; }
      const W = this.$w.getBoundingClientRect(), r = el.getBoundingClientRect(), cs = getComputedStyle(el), lh = Math.min(r.height, parseFloat(cs.lineHeight) || 24); this._gb = el; this.$grip.style.top = (r.top - W.top + Math.max(0, (lh - 24) / 2) + (parseFloat(cs.paddingTop) || 0)) + 'px'; this.$grip.dataset.on = '1'; }
    _dragStart(e) { const el = this._gb; if (!el || !this._gripOk() || !this.$ed.contains(el)) return; e.preventDefault(); this._close(); try { this.$grip.setPointerCapture(e.pointerId); } catch (x) {}
      this._drag = el; el.dataset.drag = '1'; let at = null;
      const mv = (ev) => { const K = this._kids(), R = K.map((x) => x.getBoundingClientRect()); at = dropAt(R.map((r) => r.top + r.height / 2), ev.clientY);
        const y = R[at] ? R[at].top : R[R.length - 1].bottom; this.$drop.style.top = (y - this.$w.getBoundingClientRect().top - 2) + 'px'; this.$drop.style.display = 'block'; };
      const up = () => { this.$grip.removeEventListener('pointermove', mv); this.$grip.removeEventListener('pointerup', up); this.$grip.removeEventListener('pointercancel', up); this.$drop.style.display = 'none'; delete el.dataset.drag; this._drag = null;
        if (at != null) { const K = this._kids(); if (dropMoves(K.indexOf(el), at)) { this.$ed.insertBefore(el, K[at] || null); this._marks(); this._dirty(); } } this.$grip.dataset.on = '0'; };
      this.$grip.addEventListener('pointermove', mv); this.$grip.addEventListener('pointerup', up); this.$grip.addEventListener('pointercancel', up); }
    /* ── 사진 · 파일 · 링크 카드 넣기 ── */
    get busy() { return this._kids().some((el) => el.dataset.wait != null); }
    _puts() { return HANDS.on() && this._ok(); }
    over(e) { e.preventDefault(); if (!this._puts()) { e.dataTransfer.dropEffect = 'none'; return; } e.dataTransfer.dropEffect = 'copy'; const R = this._kids().map((x) => x.getBoundingClientRect()), at = (this._dropAt = dropAt(R.map((r) => r.top + r.height / 2), e.clientY)); this.$drop.style.top = ((R[at] ? R[at].top : R[R.length - 1].bottom) - this.$w.getBoundingClientRect().top - 2) + 'px'; this.$drop.style.display = 'block'; }
    _dropEnd() { this.$drop.style.display = 'none'; }
    drop(e) { e.preventDefault(); this._dropEnd(); if (!this._puts()) return; const F = [...e.dataTransfer.files], K = this._kids(), at = this._dropAt == null ? K.length : this._dropAt; if (F.length) this.files(F, K[at - 1] || null, !at); }
    files(F, after, first) {   /* 고른 차례대로 놓고, 올린 것부터 저장됨 */
      let ref = after; F.forEach((file, i) => { const pic = /^image\//.test(file.type), src = pic ? URL.createObjectURL(file) : '', el = this._cardEl(Object.assign({ t: pic ? 'img' : 'file', n: file.name }, { wait: '' }, src ? { src } : {})); this._place(el, ref, first && !i); ref = el;
        HANDS.up(file).then((r) => { if (!r.ok) { HANDS.say(r.why); this._removeEls([el]); return; } delete el.dataset.wait; el.dataset.f = r.id; el.dataset.n = r.name; if (!el.isConnected) { HANDS.say('글을 닫아 넣지 못했습니다 · ' + file.name); return; } this._dirty(); }); });
      this._after(ref);
    }
    embed(url, after) { const el = this._cardEl({ t: 'embed', u: url, n: '' }); this._place(el, after); this._after(el); this._dirty(); HANDS.link(url).then((r) => { if (!r.ok || !this.$ed.contains(el)) return; if (r.title) el.dataset.n = r.title; if (r.desc) el.dataset.d = r.desc; if (r.image) el.dataset.g = r.image; this._dirty(); }); }
    _cardEl(b) { const el = document.createElement('hada-card'); el.contentEditable = 'false'; el.setAttribute('edit', ''); Object.entries(b).forEach(([k, v]) => { el.dataset[k] = v; }); return el; }
    _place(el, ref, first) { if (first || !ref) this.$ed.prepend(el); else if ((ref.dataset.t || 'p') === 'p' && !ref.textContent.trim() && !ref.querySelector('.fill')) ref.replaceWith(el); else ref.after(el); }
    _after(el) { let p = el.nextElementSibling; if (!p) { p = newP(); el.after(p); } if (!solid(p.dataset.t)) this._caret(p); this._marks(); }   /* 카드 뒤에 이어 쓸 줄 */
    _ask(k, blk) {   /* 사진 · 파일 = 고르는 창 · 링크 카드 = 주소 칸 */
      if (k !== 'embed') { const f = document.createElement('input'); f.type = 'file'; f.multiple = true; if (k === 'img') f.accept = 'image/*'; f.onchange = () => { if (f.files.length) this.files([...f.files], this.$ed.contains(blk) ? blk : this.$ed.lastElementChild); }; f.click(); return; }
      const r = blk.getBoundingClientRect(), P = this._popup('fmt', 'url', 'dialog', '링크 카드'); P.innerHTML = '<div class="lk"><input type="text" aria-label="링크 카드 주소" placeholder="주소 붙여넣기 · Enter"><button type="button">넣기</button></div>'; P.dataset.lk = '1'; P.style.left = Math.max(8, Math.min(r.left, innerWidth - 308)) + 'px'; P.style.top = Math.min(r.bottom + 6, innerHeight - 60) + 'px';
      const inp = P.querySelector('input'), go = () => { const v = inp.value.trim(), u = onlyUrl(/^https?:/i.test(v) ? v : 'https://' + v); if (!u) { HANDS.say('주소를 확인해 주세요'); return; } this._close(); this.embed(u, blk); };
      P.querySelector('button').onclick = go; inp.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); go(); } else if (e.key === 'Escape') { e.preventDefault(); this._close(); this._caret(blk, true); } }; inp.focus();
    }
    _icon0() { const I = this.icons; return I.length ? String(I[0]) : ''; }
    _html(B, vals) {   /* 블록 → 화면 글 */
      const N = numbers(B.map((b) => b.t));
      return B.map((b, i) => { const t = TAG[b.t] ? b.t : 'p', tg = TAG[t]; if (t === 'hr') return '<hr data-t="hr" contenteditable="false">';
        if (isCard(t)) return `<hada-card data-t="${t}" contenteditable="false"${this._ok() ? ' edit' : ''}${['f', 'n', 'u', 'd', 'g'].map((k) => (b[k] ? ` data-${k}="${esc(b[k])}"` : '')).join('')}></hada-card>`;
        const h = vals ? previewHtml(b.h, vals) : b.h || '';
        return `<${tg} data-t="${t}"${t === 'ol' ? ` data-n="${N[i]}"` : ''}${t === 'todo' && b.c ? ' data-c="1"' : ''}${t === 'call' ? ` data-k="${esc(b.k || '')}" data-i="${esc(b.i == null ? this._icon0() : b.i)}"` : ''}>${h || '<br>'}</${tg}>`; }).join('');
    }
    _render() {
      const ro = !this._ok(); this.$ed.contentEditable = ro ? 'false' : 'true';
      this.$ed.innerHTML = this._html(this._v, this._prev ? this.preview[this._pvI || 0] || {} : null); this._marks();
    }
    _marks() {   /* 빈 줄 안내 글 + 번호 다시 매김 */
      const ph = this.getAttribute('placeholder') || "글을 쓰거나 '/'로 블록, '{'로 채움 칸", kids = this._kids(), only = kids.length === 1, N = numbers(kids.map((el) => el.dataset.t || 'p'));
      kids.forEach((el, i) => { const t = el.dataset.t || 'p'; if (t === 'ol') el.dataset.n = N[i];
        const empty = !solid(t) && !el.textContent.trim() && !el.querySelector('.fill,.fv'); if (empty && this._ok() && (only || (el === this._caretBlock() && this.shadowRoot.activeElement === this.$ed) || t !== 'p')) { el.setAttribute('data-empty', ''); el.setAttribute('data-ph', t === 'p' ? ph : blockName(t)); } else el.removeAttribute('data-empty'); });
    }
    _read(all) {   /* 화면 → 블록 */
      const out = [];
      [...this.$ed.childNodes].forEach((el) => {
        if (el.nodeType === 3) { if (el.nodeValue.trim()) out.push({ t: 'p', h: esc(el.nodeValue) }); return; }
        if (el.nodeType !== 1) return; let t = el.dataset.t; if (!TAG[t]) t = { H1: 'h1', H2: 'h2', BLOCKQUOTE: 'quote', HR: 'hr', LI: 'ul' }[el.tagName] || 'p';
        if (t === 'hr') { out.push({ t: 'hr' }); return; }
        if (isCard(t)) { if (el.dataset.wait == null || all) { const b = { t }; ['f', 'n', 'u', 'd', 'g'].forEach((k) => { if (el.dataset[k]) b[k] = el.dataset[k]; }); out.push(b); } return; }
        const b = { t, h: clean(el) }; if (t === 'todo') b.c = el.dataset.c === '1'; if (t === 'call') { b.k = el.dataset.k || ''; b.i = el.dataset.i || ''; } out.push(b);
      });
      return out.length ? out : [{ t: 'p', h: '' }];
    }
    _onInput() {
      const ent = this._ent; this._ent = null; let blk = this._caretBlock();
      if (ent && blk && blk !== ent.blk && blk.previousElementSibling === ent.blk) {   /* Enter 로 생긴 줄: 목록 · 체크만 이어 가고 나머지는 본문 */
        blk.dataset.t = ent.t; blk.removeAttribute('data-c'); if (blk.tagName !== TAG[ent.t].toUpperCase()) { const el = document.createElement(TAG[ent.t]); el.dataset.t = ent.t; el.innerHTML = blk.innerHTML || '<br>'; blk.replaceWith(el); this._caret(el); blk = el; } }
      if (blk && blk.parentNode === this.$ed) {
        this._kids().forEach((el) => { if (!el.dataset.t) el.dataset.t = 'p'; });   /* 브라우저가 만든 div · p 를 우리 블록으로 */
        const md = blk.dataset.t === 'p' ? shortcut(blk.textContent) : null;
        if (md) { blk.textContent = ''; this._turn(blk, md); return; }
        const bc = this._beforeCaret(blk);
        if (trigger(bc, 'block') != null && !this.readOnly) this._openMenu(blk, 'block'); else if (this._pop && this._pop.dataset.kind === 'block') this._close();
        if (trigger(bc, 'fill') != null && this.fields.length) this._openMenu(blk, 'fill'); else if (this._pop && this._pop.dataset.kind === 'fill') this._close();
      }
      this._marks(); this._dirty();
    }
    _emit() { this._t = null; this._v = this._read(); const s = JSON.stringify(this._v); if (s !== this._last) { this._last = s; this.setAttribute('value', s); this.dispatchEvent(new CustomEvent('doc-change', { detail: { value: this._v }, bubbles: true, composed: true })); } }
    /* 기다리는 바뀜 알림을 지금 바로(자리가 저장 · 게시 직전에 부름) */
    flush() { if (this._t) { clearTimeout(this._t); this._emit(); } }
    /* 비우기(게시한 뒤) */
    clear() { clearTimeout(this._t); this._t = null; this._load('[]'); }
    focusEnd() { this._caret(this.$ed.lastElementChild || this.$ed, true); }
    _dirty() { clearTimeout(this._t); this.$saved.textContent = '작성 중…'; this.$saved.dataset.on = '1';
      this._t = setTimeout(() => { this._emit(); this.$saved.textContent = '저장됨'; this.$saved.dataset.on = '0'; }, 600); }
    _caretBlock() { const s = this._s(); if (!s || !s.rangeCount) return null; let n = s.anchorNode; while (n && n.parentNode !== this.$ed) n = n.parentNode; return n && n.nodeType === 1 ? n : null; }
    _beforeCaret(blk) { const s = this._s(); if (!s || !s.rangeCount) return ''; const r = document.createRange(); r.selectNodeContents(blk); r.setEnd(s.anchorNode, s.anchorOffset); return r.toString(); }
    _turn(blk, t) {
      if (t === 'hr') { const hr = document.createElement('hr'); hr.dataset.t = 'hr'; hr.contentEditable = 'false'; blk.replaceWith(hr); const p = newP(); hr.after(p); this._caret(p); this._marks(); this._dirty(); return; }
      const el = document.createElement(TAG[t]); el.dataset.t = t; if (t === 'call') { el.dataset.k = blk.dataset.k || ''; el.dataset.i = blk.dataset.i == null ? this._icon0() : blk.dataset.i; } el.innerHTML = blk.innerHTML || '<br>'; blk.replaceWith(el); this._caret(el, true); this._marks(); this._dirty();
    }
    _caret(el, end) { const s = this._s(), r = document.createRange(); r.selectNodeContents(el); r.collapse(!end || (el.childNodes.length === 1 && el.firstChild.nodeName === 'BR')); s.removeAllRanges(); s.addRange(r); this.$ed.focus(); }   /* 빈 줄(<br> 하나)은 줄 앞에 커서 — 뒤에 두면 한글 조합 첫 낱자가 남음 */
    _cutTrigger(ch) {   /* 커서 앞 '/…' 또는 '{…'를 지움 */
      const s = this._s(); if (!s.rangeCount) return; const n = s.anchorNode, o = s.anchorOffset;
      if (n.nodeType !== 3) return; const i = n.nodeValue.slice(0, o).lastIndexOf(ch); if (i < 0) return; n.nodeValue = n.nodeValue.slice(0, i) + n.nodeValue.slice(o); const r = document.createRange(); r.setStart(n, i); r.collapse(true); s.removeAllRanges(); s.addRange(r);
    }
    _popup(cls, kind, role, label) { this._close(); const P = document.createElement('div'); P.className = 'pop ' + cls; P.dataset.kind = kind; P.setAttribute('role', role); if (label) P.setAttribute('aria-label', label); this.shadowRoot.appendChild(P); this._pop = P; return P; }
    _openMenu(blk, kind) {
      const items = menuItems(kind, trigger(this._beforeCaret(blk), kind) || '', this.fields, this.preview[0], this._puts());
      const P = this._popup('menu', kind, 'listbox');
      P.innerHTML = `<div class="hd">${kind === 'block' ? '블록' : '채움 칸'}</div>` + (items.length ? items.map((x, i) => `<button type="button" role="option" data-i="${i}" data-on="${i === 0 ? 1 : 0}"><i>${icon(x.d, 16)}</i><span>${esc(x.t)}<small>${esc(x.s)}</small></span></button>`).join('') : '<div class="no">맞는 것이 없습니다</div>');
      this._items = items; this._on = 0; this._blk = blk; this._kind = kind;
      const r = this._s().getRangeAt(0).getBoundingClientRect(), b = blk.getBoundingClientRect();
      /* 아래 자리가 모자라면 커서 위로 연다(쓰던 글을 덮지 않게) */
      const top = r.bottom || b.bottom, bot = r.top || b.top, ph = Math.min(330, P.offsetHeight + 4);
      P.style.left = Math.max(8, Math.min((r.left || b.left), innerWidth - 256)) + 'px';
      P.style.top = (top + 6 + ph <= innerHeight || bot - ph - 6 < 0 ? top + 6 : bot - ph - 6) + 'px';
      P.querySelectorAll('button').forEach((x) => { x.onmousedown = (e) => e.preventDefault(); x.onclick = () => this._pick(Number(x.dataset.i)); });
    }
    _pick(i) {
      const x = this._items[i], blk = this._blk, kind = this._kind; if (!x) return; this._close();
      this._cutTrigger(kind === 'block' ? '/' : '{');
      if (x.k === '#fill') { document.execCommand('insertText', false, '{'); this._onInput(); return; }
      if (kind === 'block' && x.k[0] === '#') { this._marks(); this._dirty(); this._ask(x.k.slice(1), blk); return; }
      if (kind === 'fill') { this._insFill(x.k); return; }
      this._turn(blk, x.k);
    }
    _insFill(k) { const s = this._s(); if (!s.rangeCount) return; const r = s.getRangeAt(0), sp = document.createElement('span');
      sp.className = 'fill'; sp.contentEditable = 'false'; sp.dataset.k = k; sp.textContent = k; r.insertNode(sp); const sp2 = document.createTextNode('\u00a0'); sp.after(sp2); const r2 = document.createRange(); r2.setStartAfter(sp2); r2.collapse(true); s.removeAllRanges(); s.addRange(r2); this._marks(); this._dirty(); }
    _close() { if (this._pop) { this._pop.remove(); this._pop = null; } }
    _is(cls) { return !!this._pop && this._pop.classList.contains(cls); }
    _helpEsc(e) { if (e.key !== 'Escape' || !this._is('help')) return false; e.preventDefault(); e.stopPropagation(); this._close(); return true; }
    _onKey(e) {
      this._ent = null;
      if (this._is('menu')) {
        const bs = [...this._pop.querySelectorAll('button')];
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!bs.length) return; this._on = menuStep(this._on, bs.length, e.key === 'ArrowDown' ? 1 : -1); bs.forEach((b, i) => { b.dataset.on = i === this._on ? 1 : 0; }); bs[this._on].scrollIntoView({ block: 'nearest' }); return; }
        if (e.key === 'Enter' || e.key === 'Tab') { if (bs.length) { e.preventDefault(); this._pick(this._on); return; } }
        if (e.key === 'Escape') { e.preventDefault(); this._close(); return; }
      }
      if (e.isComposing || e.keyCode === 229) return;   /* 한글 조합 중 키는 건드리지 않음 */
      if (this._helpEsc(e)) return;
      const c = keyCmd(evOf(e)); if (!c) return; const blk = this._caretBlock(), ok = this._ok(), stop = () => { e.preventDefault(); e.stopPropagation(); };
      if (c.cmd === 'select') { if (ok && blk) { stop(); this._close(); const i = this._kids().indexOf(blk); this._bsSet(i, i); } return; }
      if (c.cmd === 'move') { if (ok && blk) { stop(); const sl = this._s(), r = sl && sl.rangeCount ? sl.getRangeAt(0).cloneRange() : null, i = this._kids().indexOf(blk); this._move(i, i, c.d); if (r) { sl.removeAllRanges(); sl.addRange(r); } } return; }
      if (c.cmd === 'turn') { if (ok && blk) { stop(); this._turn(blk, c.t); } return; }
      if (c.cmd === 'mark') { if (c.mark === 'strikeThrough' && !ok) return; stop(); document.execCommand(c.mark); this._dirty(); return; }
      if (c.cmd === 'lastColor') { if (ok) { stop(); if (this._lastC) this._color(this._lastC[0], this._lastC[1]); } return; }
      if (c.cmd === 'link') { e.preventDefault(); this._link(); return; }
      if (c.cmd === 'dup') { if (ok && blk) { stop(); const x = blk.cloneNode(true); blk.after(x); this._caret(x, true); this._marks(); this._dirty(); } return; }
      if (c.cmd === 'submit') { e.preventDefault(); this.flush(); this.dispatchEvent(new CustomEvent('doc-submit', { detail: { value: this._v }, bubbles: true, composed: true })); return; }
      if (c.cmd === 'all') { if (ok && blk) { stop(); const sl = this._s(); if (sl && !sl.isCollapsed && String(sl) === blk.textContent) { this._bsSet(0, this._kids().length - 1); return; } const r = document.createRange(); r.selectNodeContents(blk); sl.removeAllRanges(); sl.addRange(r); } return; }   /* Ctrl+A = 이 블록 글, 한 번 더 = 모든 블록 */
      if (c.cmd === 'help') { stop(); if (this._is('help')) this._close(); else this._help(); return; }
      if (!blk) return; const t = blk.dataset.t;
      { const u = c.cmd === 'enter' && t === 'p' && this._puts() && onlyUrl(blk.textContent); if (u) { stop(); blk.innerHTML = '<br>'; this.embed(u, blk); return; } }   /* 주소만 적은 줄에서 Enter = 카드 */
      if (c.cmd === 'enter') { const R = enterRule(t, !blk.textContent.trim());
        if (R.exit) { e.preventDefault(); this._turn(blk, 'p'); return; }   /* 빈 목록 줄에서 엔터 = 목록 끝 */
        if (R.split) { e.preventDefault(); const p = newP(), r = this._s().getRangeAt(0); r.setEndAfter(blk.lastChild || blk); const rest = r.extractContents(); if (rest.textContent) { p.innerHTML = ''; p.appendChild(rest); } blk.after(p); if (!blk.textContent) blk.innerHTML = '<br>'; this._caret(p); this._marks(); this._dirty(); return; }
        this._ent = { blk, t: R.next }; return; }   /* 브라우저가 줄을 나눈 뒤(input) 새 줄의 종류를 맞춤 */
      const up = blk.previousElementSibling; if (c.cmd === 'back' && t === 'p' && up && solid(up.dataset.t) && this._s().isCollapsed && !this._beforeCaret(blk)) { stop(); if (!blk.textContent.trim() && blk.nextElementSibling) blk.remove(); const i = this._kids().indexOf(up); this._bsSet(i, i); return; }   /* 카드 바로 아래 줄 머리에서 지우기 = 카드를 고름(한 번 더 = 지움) */
      if (c.cmd === 'back' && backToText(t, this._beforeCaret(blk))) { e.preventDefault(); this._turn(blk, 'p'); this._caret(this._caretBlock() || blk); }   /* 줄 맨 앞 지우기 = 본문으로 */
    }
    _onDown(e) {   /* 체크 칸 누르기 · 알림 상자 아이콘 누르기 */
      if (!this._ok() || !e.target.closest) return; const card = e.target.closest('hada-card'); if (card) { e.preventDefault(); const i = this._kids().indexOf(card); setTimeout(() => { if (card.isConnected) this._bsSet(i, i); }, 0); return; }
      const cb = e.target.closest('div[data-t="call"]'); if (cb) { const r = cb.getBoundingClientRect(); if (callHit(e.clientX - r.left, e.clientY - r.top, cb.dataset.i === '')) { e.preventDefault(); this._callMenu(cb); return; } }
      const el = e.target.closest('div[data-t="todo"]'); if (!el || !todoHit(e.clientX - el.getBoundingClientRect().left)) return; e.preventDefault(); el.dataset.c = el.dataset.c === '1' ? '0' : '1'; this._dirty();
    }
    /* 알림 상자 색 · 아이콘 고르기 — 아이콘 없음도 됨(없으면 왼쪽 끝을 누르면 다시 열림) */
    _callMenu(cb) {
      const IC = this.icons.map(String), k = cb.dataset.k || '', ic = cb.dataset.i || '', P = this._popup('cm', 'call', 'dialog', '알림 상자 꾸미기');
      P.innerHTML = (IC.length ? '<div class="hd">아이콘</div><div class="row">' + IC.map((x) => `<button type="button" class="ic" data-ic="${esc(x)}" data-on="${x === ic ? 1 : 0}" aria-label="${esc(x)}">${esc(x)}</button>`).join('') + `<button type="button" class="no" data-ic="" data-on="${ic === '' ? 1 : 0}">없음</button></div>` : '')
        + '<div class="hd">배경색</div><div class="row">' + [['', '기본']].concat(COLORS.slice(1)).map(([x, n]) => `<button type="button" class="sw" data-k="${x}" data-on="${x === k ? 1 : 0}" title="${n}" aria-label="${n}"></button>`).join('') + '</div>';
      const r = cb.getBoundingClientRect();
      P.style.left = Math.max(8, Math.min(r.left, innerWidth - 248)) + 'px'; P.style.top = (r.top + 34 + 220 < innerHeight ? r.top + 34 : Math.max(8, r.top - 226)) + 'px';
      P.querySelectorAll('button').forEach((b) => { b.onmousedown = (e) => e.preventDefault(); b.onclick = () => { if (b.dataset.ic != null) cb.dataset.i = b.dataset.ic; if (b.dataset.k != null) cb.dataset.k = b.dataset.k; this._close(); this._marks(); this._dirty(); }; });
    }
    _onPaste(e) {   /* 마크다운 글 = 블록으로 · 한 줄 = 커서 자리에 */
      e.preventDefault(); const F = [...e.clipboardData.files], here = this._caretBlock(); if (F.length && this._puts()) { this.files(F, here); return; }
      const t = e.clipboardData.getData('text/plain'), url = onlyUrl(t); if (url && here && this._puts()) { const s = this._s(); if (!s.isCollapsed) { document.execCommand('createLink', false, url); this._dirty(); return; } if (here.dataset.t === 'p' && !here.textContent.trim()) { this.embed(url, here); return; } document.execCommand('insertHTML', false, `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(url)}</a>`); return; }   /* 주소 하나: 빈 줄 = 카드 · 글자를 골랐으면 그 글자에 링크 · 글 가운데면 링크 글 */
      const P = pasteParts(t, this.fields), blk = this._caretBlock();
      if (!P.blocks || !blk) { if (P.inline && /<[a-z]/.test(P.inline)) document.execCommand('insertHTML', false, P.inline); else document.execCommand('insertText', false, t); return; }
      const s = this._s(); if (s.rangeCount && !s.isCollapsed) s.getRangeAt(0).deleteContents();
      blk.insertAdjacentHTML('afterend', this._html(P.blocks)); let last = blk; for (let i = 0; i < P.blocks.length; i++) last = last.nextElementSibling;
      if (!blk.textContent.trim() && !blk.querySelector('.fill')) blk.remove();
      if (solid(last.dataset.t)) { const p = newP(); last.after(p); last = p; } this._caret(last, true); this._marks(); this._dirty();
    }
    /* 링크: 서식 막대 아래에 주소 칸 — Enter 걸기(빈 칸이면 풀기) · Esc 그만 */
    _link() { const s = this._s(); if (!this._ok() || !s || !s.rangeCount || s.isCollapsed || !this.$ed.contains(s.anchorNode)) return; if (!this._is('fmt')) { this._close(); this._onSel(); }
      const P = this._pop, R = s.getRangeAt(0), c = R.commonAncestorContainer, a = (c.nodeType === 1 ? c : c.parentNode).closest('a'), inp = P.querySelector('.lk input'); this._lkR = R.cloneRange(); inp.value = a ? a.getAttribute('href') : ''; P.dataset.lk = '1'; inp.focus(); }
    _linkEnd(set) { const P = this._pop, s = this._s(); if (!P || P.dataset.lk !== '1') return; const v = P.querySelector('.lk input').value.trim(); P.dataset.lk = '0'; this.$ed.focus(); s.removeAllRanges(); s.addRange(this._lkR); if (!set) return;
      if (!v) document.execCommand('unlink'); else document.execCommand('createLink', false, linkOk(v) ? v : 'https://' + v); this._dirty(); }
    _help() { const P = this._popup('help', 'help', 'dialog', '단축키 안내'), W = this.$w.getBoundingClientRect();
      P.innerHTML = HELP.map(([g, rows]) => `<b>${esc(g)}</b>` + rows.map(([n, k]) => `<div><span>${esc(n)}</span><kbd>${esc(k)}</kbd></div>`).join('')).join('');
      P.style.left = Math.max(8, Math.min(W.left, innerWidth - P.offsetWidth - 8)) + 'px'; P.style.top = Math.max(8, Math.min(W.top, innerHeight - P.offsetHeight - 8)) + 'px'; }
    _color(kind, k) { this._lastC = [kind, k];
      const sel = this._s(); if (!sel || !sel.rangeCount || sel.isCollapsed) return;
      const R = sel.getRangeAt(0); if (!this.$ed.contains(R.commonAncestorContainer)) return;
      { const c = R.commonAncestorContainer, el = c.nodeType === 1 ? c : c.parentNode, sp = el && el.closest && el.closest('span[data-fc],span[data-bc]');   /* 색 칸 하나를 통째로 골랐으면 그 칸 색만 바꿈 — 칸 안에 칸이 겹치지 않게 */
        if (sp && this.$ed.contains(sp) && String(R) === sp.textContent) { if (k) sp.dataset[kind] = k; else sp.removeAttribute('data-' + kind);
          const nr = document.createRange(); if (!sp.dataset.fc && !sp.dataset.bc) { const f = sp.firstChild, l = sp.lastChild; while (sp.firstChild) sp.parentNode.insertBefore(sp.firstChild, sp); sp.remove(); if (f && l) { nr.setStartBefore(f); nr.setEndAfter(l); } } else nr.selectNodeContents(sp);
          sel.removeAllRanges(); sel.addRange(nr); this._dirty(); return; } }
      const frag = R.extractContents();
      frag.querySelectorAll('span[data-' + kind + ']').forEach((sp) => { sp.removeAttribute('data-' + kind); if (!sp.dataset.fc && !sp.dataset.bc && !sp.classList.contains('fill')) { while (sp.firstChild) sp.parentNode.insertBefore(sp.firstChild, sp); sp.remove(); } });
      let node = frag; if (k) { const sp = document.createElement('span'); sp.dataset[kind] = k; sp.appendChild(frag); node = sp; }
      const first = node.firstChild, last = node.lastChild; R.insertNode(node);
      const nr = document.createRange(); if (k) nr.selectNodeContents(node); else if (first && last) { nr.setStartBefore(first); nr.setEndAfter(last); } sel.removeAllRanges(); sel.addRange(nr);
      this._dirty();
    }
    /* 바깥 도구(tools.js)가 시키는 일 — 커서가 없으면 글 끝에서 */
    run(c) {
      if (!this._ok()) return; if (c.cmd === 'turn' && this._bs && c.t !== 'hr') { const { a, f } = this._bs; this._turnAll(this._bsEls(), c.t); this._bsSet(a, f); return; }
      if (this._bs) { const el = this._kids()[this._bs.f]; this._bsClear(); if (el && !solid(el.dataset.t)) this._caret(el, true); }
      if (!this._caretBlock()) this.focusEnd(); const blk = this._caretBlock(); if (!blk) return;
      if (c.cmd === 'turn' && c.t === 'hr' && blk.textContent.trim()) { const p = newP(); blk.after(p); this._turn(p, 'hr'); }   /* 쓰던 줄은 두고 아래에 */
      else if (c.cmd === 'put') this._ask(c.k, blk);
      else if (c.cmd === 'turn') this._turn(blk, blk.dataset.t === c.t ? 'p' : c.t);
      else if (c.cmd === 'mark') { document.execCommand(c.mark); this._dirty(); } else if (c.cmd === 'link') this._link(); else if (c.cmd === 'color') this._color(c.kind, c.k); this._tell();
    }
    _tell() { if (!this._ok()) return; const s = this._s(), blk = this._caretBlock(); if (!blk && !this._told) return; const d = { t: blk ? blk.dataset.t || 'p' : '', marks: blk ? ['bold', 'italic', 'underline', 'strikeThrough'].filter((m) => document.queryCommandState(m)) : [], sel: !!blk && !s.isCollapsed }, k = JSON.stringify(d); if (k === this._told) return; this._told = blk ? k : ''; this.dispatchEvent(new CustomEvent('doc-caret', { detail: d })); }
    _onSel() {   /* 글자를 고르면 서식 막대 */
      this._tell();
      if (!this._ok() || (this._pop && this._pop.dataset.lk === '1')) return; const s = this._s();
      const inMe = s && s.rangeCount && this.$ed.contains(s.anchorNode) && !s.isCollapsed;
      if (!inMe) { if (this._is('fmt')) this._close(); return; }
      if (this._pop && !this._is('fmt')) return;
      const r = s.getRangeAt(0).getBoundingClientRect(); if (!this._pop) { const P = this._popup('fmt', 'fmt', 'toolbar', '글자 서식');
        const btn = (c, d, t) => `<button type="button" data-c="${c}" title="${t}" aria-label="${t}">${icon(d, 16)}</button>`;
        const sw = (kind) => '<div class="sw">' + [['', '기본']].concat(COLORS).map(([k, n]) => { const t = (kind === 'fc' ? '글자색 ' : '배경색 ') + n; return `<button type="button" data-${kind}="${k || 'none'}" title="${t}" aria-label="${t}">A</button>`; }).join('') + '</div>';
        P.innerHTML = '<div class="fr">' + btn('bold', 'docBold', '굵게 (Ctrl+B)') + btn('italic', 'docItalic', '기울임 (Ctrl+I)') + btn('underline', 'docUnder', '밑줄 (Ctrl+U)') + btn('strikeThrough', 'docStrike', '취소선') + '<span class="sep"></span>' + btn('link', 'docLink', '링크')
          + `<button type="button" data-c="color" title="글자색 · 배경색" aria-label="글자색 · 배경색" aria-expanded="false"><span class="ca">${icon('docColor', 16)}${icon('docColorBar', 16, 2.5, 'bar2')}</span></button>` + '</div><div class="cp"><b>글자색</b>' + sw('fc') + '<b>배경색</b>' + sw('bc') + '</div><div class="lk"><input type="text" aria-label="링크 주소" placeholder="주소 붙여넣기 · Enter"><button type="button" data-c="linkok">걸기</button></div>';
        P.querySelectorAll('button').forEach((b) => { b.onmousedown = (e) => e.preventDefault(); b.onclick = () => {
          if (b.dataset.fc || b.dataset.bc) { const kind = b.dataset.fc ? 'fc' : 'bc', k = b.dataset[kind]; this._color(kind, k === 'none' ? '' : k); return; }
          if (b.dataset.c === 'color') { const on = P.dataset.cp !== '1'; P.dataset.cp = on ? '1' : '0'; b.setAttribute('aria-expanded', on ? 'true' : 'false'); return; }
          if (b.dataset.c === 'linkok') { this._linkEnd(true); return; }
          if (b.dataset.c === 'link') this._link(); else { document.execCommand(b.dataset.c); this._dirty(); } }; });
        P.querySelector('.lk input').onkeydown = (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); this._linkEnd(true); } else if (e.key === 'Escape') { e.preventDefault(); this._linkEnd(false); } e.stopPropagation(); }; }
      if (this._pop.dataset.cp !== '1') { const pw = (this._pop.querySelector('.fr') || this._pop).offsetWidth + 6 || 220; this._pop.style.left = Math.max(8, Math.min(window.innerWidth - pw - 8, r.left + r.width / 2 - pw / 2)) + 'px'; this._pop.style.top = Math.max(8, r.top - 44) + 'px'; }   /* 색 판이 열려 있는 동안은 자리 고정 — 고른 뒤 막대가 움직이지 않게 */
    }
  }
  customElements.define('hada-doc', HadaDoc);
})();
