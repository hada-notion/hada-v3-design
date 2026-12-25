// 글 안의 카드 하나 — <hada-card data-t="img|file|embed" data-f 파일 id · data-n 이름 · 제목 · data-u 주소 · data-d 설명 · data-g 그림 주소 · small 작게(피드)>. 값이 바뀌면 다시 그림
//   유튜브 = 그 자리에서 재생 · 그 밖의 주소 = 제목 · 설명 · 그림 카드(새 창) · 사진 · 파일은 볼 때마다 짧은 주소를 받음(hands.mjs)
//   data-wait = 올리는 중 · data-src = 올리기 전의 사진 · 지우기는 사건 card-off(편집기가 받음) — edit 속성이 있을 때만 단추
import { css } from '../../core/dom.js?v=0d469f37';
import { icon } from '../../icons/icon.js?v=0d469f37';
import { esc, hostOf, sizeOf, webOk, ytOf } from './logic.mjs?v=0d469f37';
import { HANDS } from './hands.mjs?v=0d469f37';
const CSS = css`
:host{display:block;position:relative;margin:var(--간격-6) 0;font-size:var(--글자-13);line-height:1.5;color:var(--회색-9);user-select:none}
.p{display:block;max-width:100%;max-height:var(--크기-520);border-radius:var(--모서리-4);cursor:default}
.v{position:relative;display:block;width:100%;aspect-ratio:16/9;padding:0;border:0;border-radius:var(--모서리-4);background:var(--회색-9);overflow:hidden;cursor:pointer}
.v :is(img,iframe){position:absolute;inset:0;width:100%;height:100%;border:0;object-fit:cover}
.v i{position:absolute;left:50%;top:50%;display:flex;align-items:center;justify-content:center;width:var(--크기-56);height:var(--크기-56);border-radius:50%;transform:translate(-50%,-50%);background:var(--회색-1);color:var(--회색-9)}
.t{display:block;margin-top:var(--간격-붙임);color:var(--회색-6)}
.t a{color:inherit}
.k{display:flex;align-items:center;gap:var(--간격-칸여백);box-sizing:border-box;width:100%;min-height:var(--크기-56);padding:var(--간격-기본) var(--간격-칸여백);border:var(--선-구분);border-radius:var(--모서리-4);background:var(--회색-1);font:inherit;text-align:left;text-decoration:none;color:inherit;cursor:pointer}
.k:hover{background:var(--바탕-종이)}
.k>svg{flex:none;color:var(--회색-6)}
.k span{flex:1;display:grid;min-width:0}
.k :is(b,small){white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.k b{font-weight:var(--굵기-600)}
.k small{font-size:var(--글자-12);color:var(--회색-6)}
.k img{flex:none;width:var(--크기-96);height:var(--크기-64);border-radius:var(--모서리-4);object-fit:cover}
.off{position:absolute;right:var(--간격-기본);top:var(--간격-기본);display:none;align-items:center;justify-content:center;width:var(--크기-28);height:var(--크기-28);padding:0;border:var(--선-구분);border-radius:var(--모서리-4);background:var(--회색-1);color:var(--회색-7);cursor:pointer}
:host([edit]:hover) .off,:host([data-bs]) .off,.off:focus-visible{display:flex}
:host([data-bs]) :is(.p,.v,.k){box-shadow:var(--편집기-고리-고름)}
:host([small]){margin:0;pointer-events:none}
:host([small]) .p{height:var(--크기-96);object-fit:cover}
:host([small]) .v{width:var(--크기-160);height:var(--크기-96);aspect-ratio:auto}
:host([small]) .v i{width:var(--크기-36);height:var(--크기-36)}
:host([small]) .k{min-height:var(--크기-36);max-width:var(--크기-320);padding:var(--간격-붙임) var(--간격-기본)}
:host([small]) :is(.t,.k img){display:none}
`;
const row = (ic, name, sub, more = '') => icon(ic, 18) + '<span><b>' + esc(name) + '</b><small>' + esc(sub) + '</small></span>' + more;
class HadaCard extends HTMLElement {
  static get observedAttributes() { return ['data-t', 'data-f', 'data-n', 'data-u', 'data-d', 'data-g', 'data-wait']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }).addEventListener('click', (e) => this._hit(e)); }
  connectedCallback() { this.draw(); }
  attributeChangedCallback(k, a, b) { if (this.isConnected && a !== b && !this._soon) { this._soon = true; queueMicrotask(() => { this._soon = false; this.draw(); }); } }
  _put(h) { this.shadowRoot.innerHTML = '<style>' + CSS + '</style>' + h + (this.hasAttribute('edit') ? '<button type="button" class="off" title="빼기" aria-label="빼기">' + icon('x', 14) + '</button>' : ''); const g = this.shadowRoot.querySelector('.k img'); if (g) g.onerror = () => g.remove(); }
  async draw() {
    const { t, f, n = '', u = '', d = '', g = '', wait, src } = this.dataset, my = (this._my = {});
    if (t === 'embed') { const y = ytOf(u); this._put(!webOk(u) ? '' : y ? '<button type="button" class="v" aria-label="' + esc((n || '유튜브 영상') + ' 재생') + '"><img alt="" loading="lazy" src="https://i.ytimg.com/vi/' + y.id + '/hqdefault.jpg"><i>' + icon('play', 24) + '</i></button><span class="t">' + esc(n || '유튜브') + ' · <a href="' + esc(u) + '" target="_blank" rel="noopener">유튜브에서 보기</a></span>'
      : '<a class="k" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + row('docLink', n || hostOf(u), [hostOf(u), d].filter(Boolean).join(' · '), webOk(g) ? '<img alt="" loading="lazy" referrerpolicy="no-referrer" src="' + esc(g) + '">' : '') + '</a>'); return; }
    const pic = t === 'img', bare = (say) => this._put('<div class="k">' + row(pic ? 'image' : 'file', n || (pic ? '사진' : '파일'), say) + '</div>');
    if (wait != null) { if (pic && src) this._put('<img class="p" alt="" src="' + esc(src) + '"><span class="t">올리는 중</span>'); else bare('올리는 중'); return; }
    if (pic && src) return this._put('<img class="p" alt="' + esc(n) + '" src="' + esc(src) + '">');
    if (!this.shadowRoot.childNodes.length) bare('불러오는 중'); const r = f && HANDS.on() ? await HANDS.look(f) : null; if (this._my !== my) return;
    if (!r) bare(pic ? '볼 수 없는 사진입니다' : '볼 수 없는 파일입니다'); else if (pic) { this._put('<img class="p" alt="' + esc(n) + '" src="' + esc(r.url) + '">'); this.shadowRoot.querySelector('.p').onerror = () => bare('볼 수 없는 사진입니다'); }
    else this._put('<button type="button" class="k">' + row('file', n || r.name, sizeOf(r.bytes)) + '</button>');
  }
  _hit(e) {
    if (e.target.closest('.off')) { e.stopPropagation(); this.dispatchEvent(new CustomEvent('card-off', { bubbles: true, composed: true })); return; }
    const v = e.target.closest('.v'), y = v && ytOf(this.dataset.u); if (y) { v.outerHTML = '<div class="v"><iframe title="' + esc(this.dataset.n || '유튜브 영상') + '" src="https://www.youtube-nocookie.com/embed/' + y.id + '?autoplay=1' + (y.at ? '&start=' + y.at : '') + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>'; return; }
    if (e.target.closest('button.k')) HANDS.open(this.dataset.f).then((r) => { if (!r.ok) HANDS.say(r.why); });
  }
}
if (!customElements.get('hada-card')) customElements.define('hada-card', HadaCard);
