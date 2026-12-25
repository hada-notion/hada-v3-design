// 공용 편집기 작동 층 — 화면(DOM) 없이 계산하는 규칙만. 부품(hada-doc.js)과 자리가 같이 부른다.
//   블록 = { t: 'p'|'h1'|'h2'|'ul'|'ol'|'todo'|'quote'|'call'|'hr', h: 안쪽 HTML(b · i · u · s · a · 색 span · 채움 칸 칩), c?: 체크, k?: 알림 상자 색, i?: 알림 상자 아이콘 }
//   도면: 서버 저장소 docs/기준/화면/편집기-261219.md 3장(단축키 · 줄임) · 4장(마크다운) · 7장(채움 칸 = 칩만, 값 넣기는 서버)

// ── 블록 종류: [종류, 이름, 설명, 아이콘 이름(v4/icons/icon.js)] · 종류 → 태그 ──
export const BLOCKS = [
  ['p', '본문', '그냥 글', 'docText'], ['h1', '제목 1', '큰 제목', 'docH1'], ['h2', '제목 2', '중간 제목', 'docH2'],
  ['ul', '글머리 목록', '점으로 나열', 'docDots'], ['ol', '번호 목록', '1 · 2 · 3', 'docNums'], ['todo', '체크 목록', '할 일 · 준비물', 'docTodo'],
  ['quote', '인용', '옮긴 말 · 강조', 'docQuote'], ['call', '알림 상자', '눈에 띄게', 'docCall'], ['hr', '구분선', '가로줄', 'docLine'],
];
/* 카드 — 글이 아니라 덩어리 하나. img · file = { f 파일 id, n 이름 } · embed = { u 주소, n 제목, d 설명, g 그림 주소 } */
export const PUTS = [['img', '사진', '끌어다 놓아도 됩니다', 'image'], ['file', '파일', '끌어다 놓아도 됩니다', 'file'], ['embed', '링크 카드', '유튜브 · 웹 주소', 'docLink']];
const CARDS = PUTS.map((x) => x[0]);
export const isCard = (t) => CARDS.includes(t), solid = (t) => t === 'hr' || isCard(t);   /* solid = 커서가 들어가지 않는 블록 */
export const TAG = { img: 'hada-card', file: 'hada-card', embed: 'hada-card', p: 'p', h1: 'h1', h2: 'h2', ul: 'li', ol: 'li', todo: 'div', quote: 'blockquote', call: 'div', hr: 'hr' };
export const COLORS = [['gray', '회색'], ['brown', '갈색'], ['orange', '주황'], ['yellow', '노랑'], ['green', '초록'], ['blue', '파랑'], ['purple', '보라'], ['pink', '분홍'], ['red', '빨강']];
/* 글자색 · 배경색 모양 — 편집기 밖에서 같은 색을 쓰는 자리(읽기 · 도구 단추) */
export const inkCss = (at) => COLORS.map(([k, n]) => at + '[data-fc="' + k + '"]{color:var(--편집기-글-' + n + ')}' + at + '[data-bc="' + k + '"]{background:var(--편집기-바탕-' + n + ')}').join('\n');
export const colorOk = (k) => COLORS.some((c) => c[0] === k);
export const linkOk = (h) => /^(https?:|mailto:)/i.test(h || '');
export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const webOk = (u) => /^https?:\/\/[^\s"<>]+$/i.test(u || '');
export const onlyUrl = (s) => { const x = String(s || '').trim(); return /^https?:\/\/[^\s"<>/]+\.[^\s"<>]+$/i.test(x) ? x : ''; };   /* 글 전체가 주소 하나인가 */
export const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
export const sizeOf = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + 'MB' : Math.max(1, Math.round((n || 0) / 1024)) + 'KB');
export function ytOf(u) {   /* 유튜브 주소 → { id, at 시작 초 } */
  let x; try { x = new URL(u); } catch (e) { return null; } const h = x.hostname.replace(/^(www|m|music)\./, ''), p = x.pathname.split('/');
  const id = h === 'youtu.be' ? p[1] : /^youtube(-nocookie)?\.com$/.test(h) ? (p[1] === 'watch' ? x.searchParams.get('v') : ['shorts', 'embed', 'live'].includes(p[1]) ? p[2] : '') : ''; if (!/^[\w-]{11}$/.test(id || '')) return null;
  const t = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(x.searchParams.get('t') || x.searchParams.get('start') || ''); return { id, at: t ? (+t[1] || 0) * 3600 + (+t[2] || 0) * 60 + (+t[3] || 0) : 0 };
}
export const blockName = (t) => (BLOCKS.find((x) => x[0] === t) || [, ''])[1];

// ── 줄임: 본문 줄 맨 앞에 치면 블록이 바뀜('# ' · '## ' · '- ' · '1. ' · '[] ' · '> ' · '---') ──
const SHORT = [[/^#\s$/, 'h1'], [/^##\s$/, 'h2'], [/^[-*]\s$/, 'ul'], [/^1[.)]\s$/, 'ol'], [/^\[\s?\]\s$/, 'todo'], [/^>\s$/, 'quote'], [/^---$/, 'hr']];
export function shortcut(text) { const x = String(text).replace(/\u00a0/g, ' '), m = SHORT.find(([re]) => re.test(x)); return m ? m[1] : null; }

// ── '/' 블록 메뉴 · '{' 채움 칸 메뉴: 커서 앞 글에서 거를 글자를 찾고, 목록을 거름 ──
export function trigger(before, kind) { if (kind === 'block' && /(^|\s)https?:\S*$/i.test(before)) return null; /* 주소를 치는 중의 / 는 주소의 것 */ const m = (kind === 'block' ? /\/([^\s/]{0,12})$/ : /\{([^{}\s]{0,12})$/).exec(before); return m ? m[1] : null; }
export function menuItems(kind, q, fields, hints, puts) {   /* hints = 채움 칸마다 옆에 보일 값(서버가 준 미리 보기 값) */
  const F = fields || [];
  if (kind === 'block') return BLOCKS.filter((b) => !q || b[1].includes(q) || b[0].includes(q)).map((b) => ({ k: b[0], t: b[1], s: b[2], d: b[3] })).concat((puts ? PUTS : []).filter((b) => !q || b[1].includes(q) || b[2].includes(q) || b[0].includes(q)).map((b) => ({ k: '#' + b[0], t: b[1], s: b[2], d: b[3] })), F.length && (!q || '채움 칸'.includes(q)) ? [{ k: '#fill', t: '채움 칸', s: '학생마다 다른 값', d: 'docBraces' }] : []);
  return F.filter((f) => !q || f.includes(q)).map((f) => ({ k: f, t: f, s: (hints || {})[f] != null ? '견본: ' + hints[f] : '', d: 'docBraces' }));
}
export const menuStep = (on, n, d) => (n ? (on + d + n) % n : 0);

// ── 단축키 → 명령. ev = { key, code, ctrl(Ctrl 또는 ⌘), shift, alt } · 글자 키는 code 로(한글 자판에서도) ──
export function typeKey(ev) { if (!(ev.ctrl && ev.shift) || ev.alt) return null; return { 0: 'p', 1: 'h1', 2: 'h2', 3: 'h2', 4: 'todo', 5: 'ul', 6: 'ol', 7: 'quote', 8: 'call' }[String(ev.code || '').replace(/^(Digit|Numpad)/, '')] || null; }
const arrow = (k) => (k === 'ArrowUp' ? -1 : k === 'ArrowDown' ? 1 : 0);
export function keyCmd(ev) {   /* 쓰는 중 */
  const k = ev.key, C = ev.code || '', m = !!ev.ctrl, sh = !!ev.shift, alt = !!ev.alt, t = typeKey(ev);
  if (k === 'Escape') return { cmd: 'select' };
  if (m && sh && arrow(k)) return { cmd: 'move', d: arrow(k) };
  if (t) return { cmd: 'turn', t };
  if (m && !sh && !alt && ['KeyB', 'KeyI', 'KeyU'].includes(C)) return { cmd: 'mark', mark: { KeyB: 'bold', KeyI: 'italic', KeyU: 'underline' }[C] };
  if (m && sh && C === 'KeyS') return { cmd: 'mark', mark: 'strikeThrough' };
  if (m && sh && C === 'KeyH') return { cmd: 'lastColor' };
  if (m && !sh && C === 'KeyK') return { cmd: 'link' };
  if (m && !sh && C === 'KeyD') return { cmd: 'dup' };
  if (m && k === 'Enter' && !sh && !alt) return { cmd: 'submit' };
  if (m && !sh && C === 'KeyA') return { cmd: 'all' };
  if (m && !sh && !alt && C === 'Slash') return { cmd: 'help' };
  if (k === 'Enter' && !sh) return { cmd: 'enter' };
  if (k === 'Backspace') return { cmd: 'back' };
  return null;
}
export function selCmd(ev) {   /* 블록을 고른 채 */
  const k = ev.key, C = ev.code || '', m = !!ev.ctrl, sh = !!ev.shift, t = typeKey(ev);
  if (k === 'Escape') return { cmd: 'clear' };
  if (arrow(k) && m && sh) return { cmd: 'move', d: arrow(k) };
  if (arrow(k) && sh) return { cmd: 'extend', d: arrow(k) };
  if (arrow(k)) return { cmd: 'go', d: arrow(k) };
  if (k === 'Enter') return { cmd: 'edit' };
  if (k === 'Backspace' || k === 'Delete') return { cmd: 'remove' };
  if (m && C === 'KeyA') return { cmd: 'all' };
  if (m && C === 'KeyD') return { cmd: 'dup' };
  if (m && C === 'KeyC') return { cmd: 'copy' };
  if (m && C === 'KeyX') return { cmd: 'cut' };
  if (m && !sh && !ev.alt && C === 'Slash') return { cmd: 'help' };
  if (t) return { cmd: 'turn', t };
  if (String(k).length === 1 && !m && !ev.alt) return { cmd: 'type' };   /* 글자를 치면 고름만 풂(실수로 지우지 않게) */
  return null;
}

// ── 블록 다루기(자리 계산) — n = 블록 수, 고른 범위 = a(처음) · f(끝, 움직이는 쪽) ──
const clamp = (i, n) => Math.max(0, Math.min(n - 1, i));
export const selRange = (a, f) => ({ lo: Math.min(a, f), hi: Math.max(a, f) });
export function selSet(n, a, f) { return n ? { a: clamp(a, n), f: clamp(f, n) } : null; }
export function selGo(n, a, f, d) { const { lo, hi } = selRange(a, f), i = d < 0 ? lo - 1 : hi + 1; return selSet(n, i, i); }
export function selExtend(n, a, f, d) { return selSet(n, a, f + d); }
// 옮기기: 고른 덩이(lo~hi)를 한 칸 위 · 아래로 = 이웃 블록 하나를 반대쪽으로 넘김. 못 옮기면 null
export function moveStep(n, lo, hi, d) { if (d < 0) return lo > 0 ? { from: lo - 1, after: hi } : null; return hi < n - 1 ? { from: hi + 1, before: lo } : null; }
export function dupSel(lo, hi) { return { a: hi + 1, f: hi + (hi - lo + 1) }; }   /* 복제하면 사본을 고름 */
export const afterRemove = (lo) => Math.max(0, lo - 1);   /* 지운 뒤 고를 블록 */
export const turnTo = (from, to) => (solid(to) || solid(from) ? from : to);   /* 구분선은 종류를 안 바꿈 */
export function numbers(types) { let n = 0; return types.map((t) => (t === 'ol' ? ++n : (n = 0))); }   /* 번호 목록 번호(이어진 줄끼리) */
// Enter: 빈 목록 · 인용 · 알림 줄 = 본문으로(목록 끝) · 제목 = 아래에 본문 · 그 밖 = 목록 종류만 이어 감
export function enterRule(t, empty) { if (['ul', 'ol', 'todo', 'quote', 'call'].includes(t) && empty) return { exit: true }; if (t === 'h1' || t === 'h2') return { split: true }; return { next: ['ul', 'ol', 'todo'].includes(t) ? t : 'p' }; }
export const backToText = (t, before) => t !== 'p' && before === '';   /* 줄 맨 앞 지우기 = 본문으로 */
export const todoHit = (x) => x <= 26;   /* 체크 칸 누름(줄 왼쪽에서 잰 가로 자리) */
export const callHit = (x, y, noIcon) => x < (noIcon ? 14 : 38) && y < 36;   /* 알림 상자 아이콘 자리 누름 */
export function dropAt(mids, y) { for (let i = 0; i < mids.length; i++) if (y < mids[i]) return i; return mids.length; }   /* 끌어 놓을 자리(블록 가운데 높이들) */
export const dropMoves = (from, at) => at !== from && at !== from + 1;

// ── 채움 칸: 글 안의 칩 {이름}. 편집기는 칩만 그리고, 값은 서버가 넣는다 ──
const CHIP = /<span class="fill"[^>]*data-k="([^"]*)"[^>]*>[^<]*<\/span>/g;
export const chipHtml = (k) => '<span class="fill" contenteditable="false" data-k="' + esc(k) + '">' + esc(k) + '</span>';
export function chips(blocks) { const out = []; (blocks || []).forEach((b) => String(b.h || '').replace(CHIP, (m, k) => { if (!out.includes(k)) out.push(k); return m; })); return out; }
export const previewHtml = (h, vals) => String(h || '').replace(CHIP, (m, k) => '<span class="fv">' + esc((vals || {})[k] != null ? vals[k] : '{' + k + '}') + '</span>');   /* 미리 보기: 받은 값으로 칩 자리를 바꿔 그림 */

// ── 마크다운 ↔ 블록(줄 머리: # ## - 1. [] [x] > --- · 굵게 ** · 기울임 · 밑줄 · 취소선 · 색은 꼬리표 그대로 · 칩 = {이름}) ──
const unesc = (s) => String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&nbsp;|\u00a0/g, ' ').replace(/&amp;/g, '&');
const KEEP = /<\/?(?:i|u|s)>|<span data-fc="\w+"(?: data-bc="\w+")?>|<span data-bc="\w+">|<\/span>/g;
export const inMd = (h) => unesc(String(h || '').replace(/<a [^>]*?href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, (m, u, t) => (t ? '[' + t + '](' + u.replace(/\(/g, '%28').replace(/\)/g, '%29') + ')' : '')).replace(CHIP, '{$1}').replace(/<\/?b>/g, '**').replace(KEEP, (m) => '\u0001' + m.slice(1, -1) + '\u0002').replace(/<[^>]+>/g, '')).replace(/\u0001/g, '<').replace(/\u0002/g, '>').replace(/\*\*\*\*/g, '');
export function inHtml(s, fields) {
  let h = esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/&lt;(\/?(?:i|u|s)|\/span|span data-fc=&quot;\w+&quot;(?: data-bc=&quot;\w+&quot;)?|span data-bc=&quot;\w+&quot;)&gt;/g, (m, x) => '<' + x.replace(/&quot;/g, '"') + '>');
  h = h.replace(/\[([^\[\]]+)\]\(((?:https?:|mailto:)[^\s()]+)\)/gi, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  if (fields && fields.length) h = h.replace(/\{([^{}]+)\}/g, (m, k) => (fields.includes(unesc(k)) ? chipHtml(unesc(k)) : m));   /* 자리가 준 칸 이름만 칩으로 */
  return h;
}
/* 카드 줄: 사진 ![이름](file:id) · 파일 [이름](file:id) · 링크 카드 ![제목](주소 "설명 | 그림 주소") — 혼자 있는 줄만 카드 */
const bare = (s) => String(s || '').replace(/[\[\]"\n|]/g, ' ').replace(/\s+/g, ' ').trim(), URLQ = (u) => String(u).replace(/\(/g, '%28').replace(/\)/g, '%29');
const cardMd = (b) => (b.t === 'embed' ? (webOk(b.u) ? '![' + bare(b.n) + '](' + URLQ(b.u) + (b.d || b.g ? ' "' + bare(b.d) + (webOk(b.g) ? ' | ' + URLQ(b.g) : '') + '"' : '') + ')' : '') : b.f ? (b.t === 'img' ? '!' : '') + '[' + bare(b.n) + '](file:' + b.f + ')' : '');
export function cardOf(line) {
  let m; if ((m = /^(!?)\[([^\[\]]*)\]\(file:([0-9a-f-]{36})\)$/i.exec(line))) return { t: m[1] ? 'img' : 'file', f: m[3], n: m[2] };
  if (!(m = /^!\[([^\[\]]*)\]\((https?:[^\s()"<>]+)(?: "([^"]*)")?\)$/i.exec(line))) return null; const [d = '', g = ''] = (m[3] || '').split(' | '), lone = webOk(d) && !g; return Object.assign({ t: 'embed', u: m[2], n: m[1] }, d && !lone ? { d: d.trim() } : {}, webOk(g) ? { g } : {});
}
export function toMd(B) { return (B || []).filter((b) => !isCard(b.t) || cardMd(b)).map((b) => { if (isCard(b.t)) return cardMd(b); const x = inMd(b.h); switch (b.t) { case 'h1': return '# ' + x; case 'h2': return '## ' + x; case 'ul': return '- ' + x; case 'ol': return '1. ' + x; case 'todo': return (b.c ? '[x] ' : '[] ') + x; case 'quote': return '> ' + x; case 'call': return '> [!' + (b.k || '') + '|' + (b.i == null ? '' : b.i) + '] ' + x; case 'hr': return '---'; default: return x; } }).join('\n').replace(/\s+$/, ''); }
export function fromMd(md, fields) {
  const H = (s) => inHtml(s, fields);
  const B = String(md || '').split('\n').map((ln) => { let m; const t = ln.replace(/\s+$/, ''), card = cardOf(t); if (card) return card;
    if (/^---+$/.test(t.trim())) return { t: 'hr' }; if ((m = /^### (.*)$/.exec(t)) || (m = /^## (.*)$/.exec(t))) return { t: 'h2', h: H(m[1]) }; if ((m = /^# (.*)$/.exec(t))) return { t: 'h1', h: H(m[1]) };
    if ((m = /^[-*] (.*)$/.exec(t))) return { t: 'ul', h: H(m[1]) }; if ((m = /^\d+[.)] (.*)$/.exec(t))) return { t: 'ol', h: H(m[1]) }; if ((m = /^\[( |x|X)?\] (.*)$/.exec(t))) return { t: 'todo', h: H(m[2]), c: !!(m[1] && m[1].trim()) };
    if ((m = /^> \[!(\w*)\|([^\]]*)\] ?(.*)$/.exec(t))) return { t: 'call', k: m[1], i: m[2], h: H(m[3]) }; if ((m = /^> (.*)$/.exec(t))) return { t: 'quote', h: H(m[1]) }; return { t: 'p', h: H(t) }; });
  return B.length ? B : [{ t: 'p', h: '' }];
}
/* 꾸밈을 뺀 글 — 표 · 목록 · 캘린더처럼 한 줄로 보이는 자리 */
export const plain = (md) => (md == null || md === '' ? '' : fromMd(md).map((b) => (isCard(b.t) ? b.n || PUTS.find((x) => x[0] === b.t)[1] : null) ?? unesc(String(b.h || '').replace(/<[^>]+>/g, ''))).join('\n'));
// 붙여넣기: 한 줄 본문이면 그 줄 안쪽 글만(커서 자리에), 여러 줄 · 블록 줄이면 블록으로
export function pasteParts(text, fields) { const B = fromMd(String(text || '').replace(/\r\n?/g, '\n').replace(/\n+$/, ''), fields); return B.length === 1 && B[0].t === 'p' ? { inline: B[0].h } : { blocks: B }; }

// ── 값 읽기(자리가 준 글 → 블록) ──
export function parseValue(s) { let v; try { v = typeof s === 'string' && s ? JSON.parse(s) : []; } catch (e) { v = [{ t: 'p', h: esc(s) }]; } return Array.isArray(v) && v.length ? v : [{ t: 'p', h: '' }]; }

// ── 단축키 안내(Ctrl+/) — 부품이 실제로 하는 것만 ──
export const HELP = [
  ['글자', [['굵게 · 기울임 · 밑줄', 'Ctrl+B · I · U'], ['취소선', 'Ctrl+Shift+S'], ['링크', 'Ctrl+K'], ['마지막 색 다시', 'Ctrl+Shift+H']]],
  ['블록 종류', [['본문', 'Ctrl+Shift+0'], ['제목 1 · 제목 2', 'Ctrl+Shift+1 · 2'], ['체크 목록', 'Ctrl+Shift+4'], ['글머리 · 번호 목록', 'Ctrl+Shift+5 · 6'], ['인용 · 알림 상자', 'Ctrl+Shift+7 · 8']]],
  ['블록 다루기', [['이 블록 고르기', 'Esc'], ['고른 채 위 · 아래 블록으로', '↑ ↓'], ['여러 블록 고르기', 'Shift+↑ ↓'], ['다시 쓰기', 'Enter'], ['위 · 아래로 옮기기', 'Ctrl+Shift+↑ ↓'], ['복제', 'Ctrl+D'], ['지우기', 'Del (고른 채)']]],
  ['쓰면서 바뀌는 것', [['제목 1 · 제목 2', '# · ##'], ['글머리 · 번호 · 체크', '- · 1. · []'], ['인용 · 구분선', '> · ---'], ['블록 메뉴', '/'], ['채움 칸', '{']]],
  ['넣기', [['사진 · 파일', '끌어다 놓기 · Ctrl+V'], ['유튜브 · 링크 카드', '빈 줄에 주소 붙이기']]],
  ['그 밖', [['되돌리기 · 다시', 'Ctrl+Z · Ctrl+Y'], ['저장 · 게시', 'Ctrl+Enter'], ['이 안내', 'Ctrl+/']]],
];
