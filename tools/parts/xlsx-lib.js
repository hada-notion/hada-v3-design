  // ○엑셀CSV
  // ── 엑셀 · CSV 읽기/내보내기 한 벌(C-P49 · 대표 261213 "부품 작업 쭉 진행"): 이 파일이 원본(tools/parts/xlsx-lib.js → 마커 구간은 assemble 이 만든 결과) ──
  //   전부 '순수 함수'(this 상태 · 화면 값을 안 읽음) · 외부 라이브러리 없음. .xlsx 읽기 · 쓰기도 브라우저 내장(DecompressionStream)만 — 그래서 엔진 큰 일 아님.
  //   줄 = 글 배열의 배열 rows[y][x]. 붙여넣기/CSV 글 → 줄(xlTable) → 머리 · 몸통(xlGrid) → 칸 맞춤(xlAuto · xlRow) → 줄 → CSV 글(xlOut) · 엑셀 파일(xlBook).
  //   시험: node tools/parts/xlsx-lib-test.cjs (이 파일을 class 안에 넣어 불러 같은 함수를 그대로 부름)
  // CSV 파일 바이트 → 글: UTF-8이 아니면 한글 엑셀 기본(EUC-KR)으로 읽고 맨 앞 BOM은 뗌
  xlText(buf) { let s; try { s = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (e) { s = new TextDecoder('euc-kr').decode(buf); } return s.replace(/^﻿/, ''); }
  // 구분 글자 d(기본 ',')로 나눈 줄 배열 — 큰따옴표 안 줄바꿈 · "" 처리
  xlCsv(s, d) { const D = d || ',', R = []; let row = [], f = '', q = false, qAt = 0; for (let i = 0; i < s.length; i++) { const ch = s[i]; if (q) { if (ch === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; } else if (ch === '"') { q = true; qAt = i; } else if (ch === D) { row.push(f); f = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && s[i + 1] === '\n') i++; row.push(f); R.push(row); row = []; f = ''; } else f += ch; } if (f !== '' || row.length) { row.push(f); R.push(row); }
    if (q) { const line = s.slice(0, qAt).split(/\r\n|\r|\n/).length; Object.defineProperty(R, 'warn', { value: [{ line, msg: '닫히지 않은 따옴표(' + line + '째 줄) — 그 뒤 글이 한 칸으로 읽혔을 수 있어요. 읽기는 그대로 했습니다' }], enumerable: false }); }   /* 경고만(읽기는 그대로): rows.warn = [{ line, msg }] — 열거되지 않는 칸이라 줄 배열 비교 · 복사에 안 섞임 */
    return R; }
  // 붙여넣은 글 · CSV 글 → 줄: 첫 줄에서 탭 · 세미콜론 · 쉼표 중 가장 많은 것으로 나눔(엑셀에서 복사 = 탭)
  xlTable(text) { const s = String(text == null ? '' : text).replace(/^﻿/, ''), first = s.split(/\r?\n/)[0] || '', n = (c) => first.split(c).length - 1, d = n('\t') ? '\t' : (n(';') > n(',') ? ';' : ','); return this.xlCsv(s, d); }
  // 줄 → { head(첫 줄), body(나머지) } — 완전히 빈 줄은 빼고, 몸통은 머리 칸 수에 맞춰 글로 다듬음
  xlGrid(rows) { const str = (c) => String(c == null ? '' : c).trim(), R = (rows || []).filter((r) => r && r.some((c) => str(c) !== '')), head = (R[0] || []).map(str); return { head, body: R.slice(1).map((r) => head.map((_, c) => str(r[c]))) }; }
  xlNz(s) { return String(s || '').replace(/[\s_\-·()]/g, '').toLowerCase(); }
  // 머리(파일의 열 이름) → 칸 맞춤. cols = [{ k, t(보이는 이름), syn?:[비슷한 이름] }], mem = { 정리한 이름: 칸 k } 지난번 맞춤. map[열] = 칸 k · how[열] = 지난번대로 | 자동 | 비슷한 이름
  xlAuto(head, cols, mem) { const M = mem || {}, map = [], how = [], used = {};
    head.forEach((h) => { const z = this.xlNz(h); let k = '', w = '';
      if (z && Object.prototype.hasOwnProperty.call(M, z)) { k = M[z]; w = k ? '지난번대로' : ''; }
      else { const f = cols.find((c) => this.xlNz(c.t) === z || this.xlNz(c.k) === z); if (f) { k = f.k; w = '자동'; } else { const s = cols.find((c) => (c.syn || []).some((x) => this.xlNz(x) === z)); if (s) { k = s.k; w = '비슷한 이름'; } } }
      if (k && (used[k] || !cols.some((c) => c.k === k))) { k = ''; w = ''; } if (k) used[k] = true; map.push(k); how.push(w); });
    return { map, how }; }
  // 몸통 한 줄 → { 칸 k: 글 } (고친 값 edits 우선)
  xlRow(r, map, cols, edits) { const o = {}, E = edits || {}; cols.forEach((c) => { const x = map.indexOf(c.k); o[c.k] = E[c.k] !== undefined ? String(E[c.k]) : (x >= 0 ? String((r || [])[x] == null ? '' : r[x]) : ''); }); return o; }
  // 한 줄 검사 · 다듬기: cols[].req → 비면 '비어 있음' · check[k](값, 줄) → '' | 글(고칠 것 이유) | { v(다듬은 값), note? }. → { n(다듬은 줄), e({k:이유}), note({k:글}) }
  xlCheck(o, cols, check) { const n = {}, e = {}, note = {}, C = check || {}; cols.forEach((c) => { let v = String(o[c.k] == null ? '' : o[c.k]).trim(); const f = C[c.k];
      if (f && v !== '') { const x = f.call(this, v, o); if (typeof x === 'string' && x) e[c.k] = x; else if (x && typeof x === 'object') { if (x.v !== undefined) v = String(x.v); if (x.note) note[c.k] = x.note; } }
      else if (f && v === '' && typeof f.empty === 'function') { const x = f.empty.call(this, o); if (x && typeof x === 'object') { v = String(x.v == null ? '' : x.v); if (x.note) note[c.k] = x.note; } }
      if (c.req && v === '' && !e[c.k]) e[c.k] = '비어 있음'; n[c.k] = v; }); return { n, e, note }; }
  // 줄 → 글 한 덩이(CSV d=',' · 엑셀 붙여넣기 d='\t'). 구분 글자 · 큰따옴표 · 줄바꿈이 든 칸은 따옴표로 감쌈. bom = 한글 엑셀이 UTF-8로 열도록 맨 앞에 BOM
  xlOut(rows, d, bom) { const D = d || ',', q = (c) => { const s = String(c == null ? '' : c); return s.indexOf(D) >= 0 || /["\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }; return (bom ? '﻿' : '') + rows.map((r) => r.map(q).join(D)).join('\r\n') + '\r\n'; }
  // 열 번호 → A · B … AA (엑셀 주소)
  xlCol(i) { let s = ''; for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s; return s; }
  // .xlsx 바이트 → [{ name, rows }] (시트마다 줄). 시트 · 공유 문자열만 읽음(수식 결과 글 · 날짜는 엑셀 일련번호 그대로)
  async xlRead(buf) {
    const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength), dec = new TextDecoder('utf-8'); let eo = -1;
    for (let i = buf.length - 22; i >= Math.max(0, buf.length - 70000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eo = i; break; }
    if (eo < 0) throw new Error('zip');
    const cnt = dv.getUint16(eo + 10, true), ent = {}; let p = dv.getUint32(eo + 16, true);
    for (let k = 0; k < cnt; k++) { if (dv.getUint32(p, true) !== 0x02014b50) break; const nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true); ent[dec.decode(buf.subarray(p + 46, p + 46 + nl)).replace(/^\//, '')] = { meth: dv.getUint16(p + 10, true), csz: dv.getUint32(p + 20, true), lo: dv.getUint32(p + 42, true) }; p += 46 + nl + el + cl; }
    const read = async (nm) => { const e = ent[nm]; if (!e) return ''; const st = e.lo + 30 + dv.getUint16(e.lo + 26, true) + dv.getUint16(e.lo + 28, true), raw = buf.subarray(st, st + e.csz); if (e.meth === 0) return dec.decode(raw); if (e.meth !== 8) throw new Error('meth'); return dec.decode(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); };
    const un = (s) => String(s).replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
    const at = (a, n) => { const m = new RegExp('(?:^|[\\s:])' + n + '="([^"]*)"').exec(a); return m ? un(m[1]) : ''; }, tx = (s) => { let o = ''; s.replace(/<rPh\b[\s\S]*?<\/rPh>/g, '').replace(/<t\b[^>]*>([\s\S]*?)<\/t>/g, (_, t) => { o += un(t); return ''; }); return o; };
    const wb = await read('xl/workbook.xml'), rl = await read('xl/_rels/workbook.xml.rels'), tg = {};
    rl.replace(/<Relationship\b([^>]*?)\/?>/g, (_, a) => { const t = at(a, 'Target'); tg[at(a, 'Id')] = t.charAt(0) === '/' ? t.slice(1) : 'xl/' + t.replace(/^\.\//, ''); return ''; });
    const ssx = await read('xl/sharedStrings.xml'), ss = []; ssx.replace(/<si\b[^>]*>([\s\S]*?)<\/si>/g, (_, b) => { ss.push(tx(b)); return ''; });
    const names = []; wb.replace(/<sheet\b([^>]*?)\/?>/g, (_, a) => { names.push({ name: at(a, 'name') || '시트', id: at(a, 'r:id') || at(a, 'id') }); return ''; });
    const sheets = [];
    for (const sh of names) {
      const path = tg[sh.id]; if (!path || !ent[path]) continue; const d = await read(path), rows = [];
      d.replace(/<row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g, (_, ra, rb) => { const y = (+at(ra, 'r') || rows.length + 1) - 1, line = []; let auto = 0;
        (rb || '').replace(/<c\b([^>]*?)\/>|<c\b([^>]*)>([\s\S]*?)<\/c>/g, (_2, a1, a2, b2) => { const a = a1 != null ? a1 : a2, m = at(a, 'r').match(/^[A-Z]+/); let x = auto; if (m) { x = 0; for (const ch of m[0]) x = x * 26 + ch.charCodeAt(0) - 64; x--; } auto = x + 1;
          if (a1 != null) return ''; const t = at(a, 't'), vm = /<v>([\s\S]*?)<\/v>/.exec(b2 || ''), v0 = vm ? un(vm[1]) : ''; line[x] = t === 's' ? (ss[+v0] || '') : (t === 'inlineStr' ? tx(b2 || '') : v0); return ''; });
        for (let i = 0; i < line.length; i++) if (line[i] == null) line[i] = ''; rows[y] = line; return ''; });
      for (let i = 0; i < rows.length; i++) if (!rows[i]) rows[i] = [];
      sheets.push({ name: sh.name, rows });
    }
    if (!sheets.length) throw new Error('sheet'); return sheets;
  }
  // 파일 글 모음 [[이름, 글]] → 압축 없는 zip 바이트
  xlZip(files) {
    const enc = new TextEncoder(), T = this._crcT || (this._crcT = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })());
    const crc = (b) => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
    const parts = [], cen = []; let off = 0;
    files.forEach(([name, text]) => { const nb = enc.encode(name), db = enc.encode(text), c = crc(db);
      const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(12, 0x21, true); h.setUint32(14, c, true); h.setUint32(18, db.length, true); h.setUint32(22, db.length, true); h.setUint16(26, nb.length, true);
      parts.push(new Uint8Array(h.buffer), nb, db);
      const d = new DataView(new ArrayBuffer(46)); d.setUint32(0, 0x02014b50, true); d.setUint16(4, 20, true); d.setUint16(6, 20, true); d.setUint16(8, 0x0800, true); d.setUint16(14, 0x21, true); d.setUint32(16, c, true); d.setUint32(20, db.length, true); d.setUint32(24, db.length, true); d.setUint16(28, nb.length, true); d.setUint32(42, off, true);
      cen.push(new Uint8Array(d.buffer), nb); off += 30 + nb.length + db.length; });
    const cs = cen.reduce((s, b) => s + b.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
    const all = parts.concat(cen, [new Uint8Array(e.buffer)]), out = new Uint8Array(all.reduce((s, b) => s + b.length, 0)); let o = 0; all.forEach((b) => { out.set(b, o); o += b.length; }); return out;
  }
  // 줄(글) → 엑셀 파일 바이트(시트 하나, 글 칸만)
  xlBook(rows, name) {
    const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', NS = 'http://schemas.openxmlformats.org/', RT = NS + 'officeDocument/2006/relationships/', nc = Math.max(1, ...rows.map((r) => r.length));
    const sheet = X + '<worksheet xmlns="' + NS + 'spreadsheetml/2006/main"><cols><col min="1" max="' + nc + '" width="16" customWidth="1"/></cols><sheetData>' + rows.map((r, y) => '<row r="' + (y + 1) + '">' + r.map((c, x) => '<c r="' + this.xlCol(x) + (y + 1) + '" t="inlineStr"><is><t>' + esc(c) + '</t></is></c>').join('') + '</row>').join('') + '</sheetData></worksheet>';
    return this.xlZip([
      ['[Content_Types].xml', X + '<Types xmlns="' + NS + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'],
      ['_rels/.rels', X + '<Relationships xmlns="' + NS + 'package/2006/relationships"><Relationship Id="rId1" Type="' + RT + 'officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', X + '<workbook xmlns="' + NS + 'spreadsheetml/2006/main" xmlns:r="' + NS + 'officeDocument/2006/relationships"><sheets><sheet name="' + esc(name || '시트1') + '" sheetId="1" r:id="rId1"/></sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', X + '<Relationships xmlns="' + NS + 'package/2006/relationships"><Relationship Id="rId1" Type="' + RT + 'worksheet" Target="worksheets/sheet1.xml"/></Relationships>'],
      ['xl/worksheets/sheet1.xml', sheet]
    ]);
  }
  // 파일 하나 읽기(브라우저 File) → [{ name, rows }]: .csv · .txt = 글, .xlsx = 압축 풀기. 못 읽으면 Error('type' | 'zip' | …)
  async xlFile(f) { const nm = f.name || '파일', ext = (nm.split('.').pop() || '').toLowerCase(), buf = new Uint8Array(await f.arrayBuffer());
    if (ext === 'csv' || ext === 'txt' || ext === 'tsv') { const rows = this.xlTable(this.xlText(buf)); return [{ name: nm, rows, warn: rows.warn || [] }]; }
    if (ext === 'xlsx' && buf[0] === 0x50 && buf[1] === 0x4B) return this.xlRead(buf); throw new Error('type'); }
  // 내려받기(브라우저 전용) — data = 글 또는 바이트
  xlSave(name, data, mime) { if (typeof document === 'undefined') return; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: mime || 'application/octet-stream' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
  // ●엑셀CSV
