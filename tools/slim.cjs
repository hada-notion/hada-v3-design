// 앱 글 덜기(대표 261218 '다이어트 2차'): build-app이 docs/app/<id>.html을 쓰기 직전에 부름. 원본(tools · project)은 그대로.
//   1) 끼움 부품 사본 합치기: 같은 부품(aside-embed)이 화면 틀에 여러 번 들어가 있으면(dash-cols 단 · 격자 카드 · 보조창 본체 · 개별 페이지 단)
//      한 벌만 <template id="scp-<이름>">에 두고 자리마다 <sc-part name="<이름>">을 둠 — 엔진(live.cjs expand)이 그 자리에서 펼침. 모든 자리가 같은 이름(em)으로 값을 받음.
//   2) 틀 안 HTML 주석 빼기(엔진은 주석을 그리지 않음).
//   3) <script> 안 JS 주석 빼기: 문자열 · 글자 틀(`…${}…`) · 정규식은 건드리지 않음. 뺀 글이 문법 검사(vm.Script)를 못 넘으면 그 script는 원래 글 그대로 둠.
const vm = require('vm');
const PARTS = ['aside-embed'];

function stripJs(src) {
  let o = '', i = 0, n = src.length, last = '';   // last = 마지막 의미 있는 글자 묶음(정규식 / 나눗셈 가르기)
  const tstack = [];   // 글자 틀 안 ${ 깊이
  let depth = 0;
  const KW = /^(return|typeof|instanceof|in|of|new|delete|void|throw|case|do|else|yield|await)$/;
  const reOk = () => { if (!last) return true; if (/^[\w$]+$/.test(last)) return KW.test(last); return !/[)\]}]$/.test(last); };
  const trimTail = () => { let k = o.length; while (k > 0 && (o[k - 1] === ' ' || o[k - 1] === '\t')) k--; o = o.slice(0, k); };
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === '/' && d === '/') { trimTail(); while (i < n && src[i] !== '\n') i++; if (o === '' || o.endsWith('\n')) i++; continue; }
    if (c === '/' && d === '*') { const e = src.indexOf('*/', i + 2); if (e < 0) return null; const body = src.slice(i, e + 2); trimTail(); i = e + 2;
      if (body.includes('\n')) { if (!(o === '' || o.endsWith('\n'))) o += '\n'; while (src[i] === ' ' || src[i] === '\t') i++; if (src[i] === '\n' && (o === '' || o.endsWith('\n'))) i++; }
      else if (o && !/[\s;{}(,]$/.test(o) && src[i] && !/[\s;})\],]/.test(src[i])) o += ' ';
      else if (src[i] === '\n' && (o === '' || o.endsWith('\n'))) i++;
      continue; }
    if (c === '"' || c === "'") { let j = i + 1; while (j < n && src[j] !== c) { if (src[j] === '\\') j++; if (src[j] === '\n') return null; j++; } o += src.slice(i, j + 1); i = j + 1; last = c; continue; }
    if (c === '`' || (c === '}' && tstack.length && tstack[tstack.length - 1] === depth)) {
      if (c === '}') tstack.pop(); let j = i + 1;
      while (j < n && src[j] !== '`') { if (src[j] === '\\') { j += 2; continue; } if (src[j] === '$' && src[j + 1] === '{') break; j++; }
      if (j >= n) return null;
      if (src[j] === '`') { o += src.slice(i, j + 1); i = j + 1; last = '`'; continue; }
      tstack.push(depth); o += src.slice(i, j + 2); i = j + 2; last = '{'; continue; }
    if (c === '/' && reOk()) { let j = i + 1, cls = false; while (j < n) { const x = src[j]; if (x === '\\') { j += 2; continue; } if (x === '\n') return null; if (cls) { if (x === ']') cls = false; } else if (x === '[') cls = true; else if (x === '/') break; j++; }
      j++; while (j < n && /[a-z]/.test(src[j])) j++; o += src.slice(i, j); i = j; last = 'x'; continue; }
    if (c === '{') depth++; else if (c === '}') depth--;
    if (/[\w$]/.test(c)) { let j = i; while (j < n && /[\w$]/.test(src[j])) j++; last = src.slice(i, j); o += last; i = j; continue; }
    if (!/\s/.test(c)) last = c;
    o += c; i++;
  }
  return o;
}

function slim(html, id) {
  const warn = [];
  // 1) 부품 사본 합치기
  const t0 = html.indexOf('<template id="tpl">'), t1 = html.indexOf('</template><div id="out">');
  if (t0 >= 0 && t1 > t0) {
    let tpl = html.slice(t0, t1), parts = '';
    for (const name of PARTS) {
      const open = new RegExp('<!-- ▼부품:' + name + ' [^>]*-->\\n'), m = tpl.match(open); if (!m) continue;
      const a = m.index + m[0].length, b = tpl.indexOf('\n<!-- ▲부품:' + name + ' -->', a); if (b < 0) continue;
      const body = tpl.slice(a, b), k = tpl.split(body).length - 1;
      if (k < 2) continue;
      tpl = tpl.split(body).join('<sc-part name="' + name + '"></sc-part>');
      parts += '<template id="scp-' + name + '">' + body.replace(/<!--[\s\S]*?-->/g, '') + '</template>';
    }
    // 2) 틀 안 HTML 주석
    tpl = tpl.replace(/<!--[\s\S]*?-->/g, '');
    html = html.slice(0, t0) + tpl + '</template>' + parts + html.slice(t1 + '</template>'.length);
  }
  // 3) JS 주석
  html = html.replace(/(<script>)([\s\S]*?)(<\/script>)/g, (all, a, js, b) => {
    const s = stripJs(js);
    if (s == null) { warn.push('주석 빼기 건너뜀(읽지 못함)'); return all; }
    try { new vm.Script(s); } catch (e) { warn.push('주석 빼기 건너뜀(문법 ' + e.message + ')'); return all; }
    return a + s + b;
  });
  if (warn.length) console.warn('slim ' + id + ': ' + [...new Set(warn)].join(' · '));
  return html;
}
module.exports = { slim, stripJs };
