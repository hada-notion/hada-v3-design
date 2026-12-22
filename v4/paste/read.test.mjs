// 붙여 넣은 글 · 파일 읽기 · 값 다듬기 시험 — .xlsx 는 여기서 바로 만든 작은 파일
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deflateRawSync } from 'node:zlib';
import { fileSheets, textRows } from './read.mjs';
import { serialText, tidy } from './values.mjs';

export function zip(files) {
  const parts = [], cen = []; let off = 0;
  for (const [name, text] of files) { const n = Buffer.from(name), raw = Buffer.from(text), d = deflateRawSync(raw), h = Buffer.alloc(30), c = Buffer.alloc(46);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(8, 8); h.writeUInt32LE(d.length, 18); h.writeUInt32LE(raw.length, 22); h.writeUInt16LE(n.length, 26);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(8, 10); c.writeUInt32LE(d.length, 20); c.writeUInt32LE(raw.length, 24); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(off, 42);
    parts.push(h, n, d); cen.push(c, n); off += 30 + n.length + d.length; }
  const size = cen.reduce((a, b) => a + b.length, 0), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(files.length, 8); e.writeUInt16LE(files.length, 10); e.writeUInt32LE(size, 12); e.writeUInt32LE(off, 16);
  return new Uint8Array(Buffer.concat([...parts, ...cen, e]));
}
const book = (sheet, more = {}) => zip([['xl/workbook.xml', '<workbook xmlns:r="x">' + (more.pr || '') + '<sheets><sheet name="학생 &amp; 반" sheetId="1" r:id="rId1"/></sheets></workbook>'], ['xl/_rels/workbook.xml.rels', '<Relationships><Relationship Id="rId1" Type="t" Target="worksheets/sheet1.xml"/></Relationships>'],
  ['xl/styles.xml', '<styleSheet><numFmts count="1"><numFmt numFmtId="164" formatCode="yyyy&quot;년&quot;m&quot;월&quot;"/><numFmt numFmtId="165" formatCode="#,##0&quot;day&quot;"/></numFmts><cellXfs><xf numFmtId="0"/><xf numFmtId="14"/><xf numFmtId="164"/><xf numFmtId="165"/><xf numFmtId="22"/></cellXfs></styleSheet>'],
  ['xl/sharedStrings.xml', '<sst><si><t>이름</t></si><si><r><t>예시 </t></r><r><t xml:space="preserve">하나 &lt;1&gt;</t></r><rPh sb="0" eb="1"><t>읽는 법</t></rPh></si></sst>'], ['xl/worksheets/sheet1.xml', '<worksheet><cols><col min="1" max="2"/></cols><sheetData>' + sheet + '</sheetData></worksheet>']]);

test('붙여 넣은 글: 탭 · 줄 · 따옴표로 묶은 칸 · 맨 끝 빈 줄', () => {
  assert.deepEqual(textRows('가\t나\r\n다\t\r\n'), [['가', '나'], ['다', '']]); assert.deepEqual(textRows('"한 줄\n두 줄"\t"따옴 ""표"""\n끝'), [['한 줄\n두 줄', '따옴 "표"'], ['끝']]);
  assert.deepEqual(textRows('"열린 채\t나'), [['"열린 채', '나']]); assert.deepEqual(textRows(''), []); assert.deepEqual(textRows('가\n\n나'), [['가'], [''], ['나']]); assert.deepEqual(textRows('값\t'), [['값', '']]);
});
test('.csv: UTF-8(앞 표시) · EUC-KR · 쉼표가 든 칸 · 쌍반점', async () => {
  const f = async (b) => (await fileSheets('a.csv', new Uint8Array(b)))[0].rows;
  assert.deepEqual(await f(Buffer.from('\ufeff이름,주소\n예시,"하다시, 1길"')), [['이름', '주소'], ['예시', '하다시, 1길']]); assert.deepEqual(await f([0xb0, 0xa1, 0x2c, 0xb3, 0xaa]), [['가', '나']]); assert.deepEqual(await f(Buffer.from('a;b\n1,5;2')), [['a', 'b'], ['1,5', '2']]);
});
test('.xlsx: 공유 글 · 바로 적은 글 · 수 · 건너뛴 칸과 줄 · 날짜로 꾸민 칸은 날짜 글 · 큰 수', async () => {
  const S = await fileSheets('a.xlsx', book('<row r="1"><c r="A1" t="s"><v>0</v></c><c r="C1" t="inlineStr"><is><t>학교</t></is></c></row><row r="3"><c r="A3" t="s"><v>1</v></c><c r="B3" s="1"><v>40972</v></c><c r="C3" s="2"/><c r="D3" s="3"><v>41000</v></c><c r="E3" s="4"><v>40972.5625</v></c><c r="F3"><v>1.012345678E9</v></c><c r="G3" s="2"><v>40972</v></c></row>'));
  assert.equal(S[0].name, '학생 & 반'); assert.deepEqual(S[0].rows, [['이름', '', '학교'], [], ['예시 하나 <1>', '2012.03.04', '', '41000', '2012.03.04 13:30', '1012345678', '2012.03.04']]);
  assert.equal((await fileSheets('a.xlsx', book('<row r="1"><c r="A1" s="1"><v>39510</v></c></row>', { pr: '<workbookPr date1904="1"/>' })))[0].rows[0][0], '2012.03.04');
  await assert.rejects(fileSheets('a.xlsx', new Uint8Array(40)));
});
const D = { input: '날짜', kind: '날짜', past: true }, W = { input: '날짜', kind: '날짜시각' }, NOW = new Date(2026, 11, 22);
test('날짜 다듬기: 뜻이 하나인 꼴은 바꾸고 헷갈리면 까닭', () => {
  const to = (t, c = D) => tidy(c, t, NOW).t, no = (t, c = D) => assert.ok(tidy(c, t, NOW).err, t);
  assert.equal(serialText(40972), '2012.03.04'); assert.equal(to('40972'), '2012.03.04'); assert.equal(to('12.03.04'), '2012.03.04'); assert.equal(to('99-3-4'), '1999.3.4'); assert.equal(to('120304'), '2012.03.04'); assert.equal(to('2012년 3월 4일'), '2012.3.4'); assert.equal(to('2012-3-4 (일)'), '2012-3-4');
  assert.equal(to('2026-12-01 오후 3:05', W), '2026-12-01 15:05'); assert.equal(to('2026-12-01 12:05:30 AM', W), '2026-12-01 00:05'); assert.equal(to('2026-12-01T09:30:00', W), '2026-12-01 09:30'); assert.equal(to('46357.5', W), '2026.12.01 12:00');
  ['201206', '3/4/2012', '03/04/12', '2012', '20120', '3.4', '1012.03.04', '2027.01.01'].forEach((t) => no(t)); assert.equal(tidy(W, '2027.01.01', NOW).err, ''); assert.equal(tidy(D, '언젠가', NOW).t, '언젠가');
});
test('전화 다듬기: 앞 0 이 빠진 휴대폰만 · 자릿수가 틀린 휴대폰 = 까닭 · 지역 번호는 그대로', () => {
  const P = { kind: '전화' }, z = ['10', '0000', '0001'].join(''); assert.equal(tidy(P, z).t, '0' + z); assert.equal(tidy(P, '10-0000-0001').t, '0' + z); assert.ok(tidy(P, '10-000-0001').err); assert.ok(tidy(P, '010-000-0001').err); assert.equal(tidy(P, '010-0000-0001').t, '010-0000-0001'); assert.equal(tidy(P, '212345678').t, '212345678');
});
test('같은 말: 목록에 있는 쪽 말로 · 모르는 말은 그대로 · 칸 속 줄 바꿈은 빈칸으로', () => {
  const G = { input: '고르기', opts: () => [{ v: '남' }, { v: '여' }], words: [['남', '남자', 'm'], ['여', '여자', 'f']] }; assert.equal(tidy(G, '여자').t, '여'); assert.equal(tidy(G, 'M').t, '남'); assert.equal(tidy(G, '모름').t, '모름'); assert.equal(tidy({ input: '글' }, ' 하다시\n1길\u00a0').t, '하다시 1길');
});
