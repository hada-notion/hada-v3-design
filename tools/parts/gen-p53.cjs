// node gen-p53.cjs <out> [높이] — C-P53 관계 칸 rel · 덧붙임 메모 note 입력 값 규격 (2-1-59, 대표 261213 "부품에 집중")
// 코드 = `tools/menus/parts/rel-lib.js`(relField · relOf · relSet · relApply · rn*) + 입력칸 `field-lib.js` fieldMake 두 줄 + 공용 `tools/bill-lib.js` billNoteDecl. 새 마크업 없음 — rel은 칩 칸 마크업 그대로.
const L = require("./parts-lib2.cjs");
const { card, note, tbl, page } = L;
const m = (t) => `<span style="font-family:ui-monospace,Consolas,monospace;font-size:11px">${t}</span>`;

const c01 = card("01", "관계 칸 rel — 입력 값 규격", "입력칸 선언 한 줄: <code>{ id:'sib', label:'형제/자매', kind:'rel', rel:{ rows, self, max? }, v:'열쇠,열쇠' }</code>. 확인 창 · 새 줄 폼 · 보조창이 쓰는 입력칸(fieldMake) 한 곳.",
  "손글은 학생 새 줄 폼의 <code>nwSibF</code>(찾기 칸 · 칩 · 후보 목록)와 짝 저장 <code>sibSet</code> 두 곳. 이 부품은 칩 칸의 마크업을 그대로 쓰므로 새 마크업이 없고, 후보를 만들어 주는 <code>relField</code>와 양쪽 짝 저장 <code>relSet</code>이 새로 생긴 몫.",
  tbl(["선언 칸", "뜻 · 값 꼴", "없으면"], [
    [m("kind: 'rel'"), "칩 칸과 같은 모양 · 값 = 열쇠를 쉼표로 이은 글(<code>o.set</code>) — 이름은 칩에, 열쇠는 값에", "필수"],
    [m("rel.rows"), "<code>() =&gt; [{ v:열쇠, t:이름 }]</code> | 배열 — 이을 수 있는 줄 전체", "필수"],
    [m("rel.self"), "내 열쇠 — 후보에서 빠짐(자기 자신을 이을 수 없음)", "나도 후보"],
    [m("rel.max"), "후보 칩 최대 개수(이미 고른 것은 앞에 놓고 나머지로 채움)", "24"],
    [m("v"), "처음 고른 열쇠들. 후보 밖 값은 그대로 칩으로 남음", "빈 글"],
  ], [110, 420, 90]) + `<div style="height:8px"></div>` + note("규칙은 입력칸 한 곳: <code>fieldMake</code>가 <code>relField(q)</code>로 opts를 채운 뒤 칩 칸으로 그린다(칸 종류 목록 <code>… · chip · rel</code>). 후보가 많을수록 <code>max</code>를 넘는 줄은 안 보이므로, 아주 많은 줄은 찾기 칸(<code>nwSibF</code>)을 그대로 쓴다."));

const c02 = card("02", "짝 저장 — 한쪽에 넣으면 양쪽에", "짝 = <code>'a|b'</code> 글 배열(학생 <code>LX.sibP</code>와 같은 꼴). 한 칸의 값이 바뀌면 그 줄의 짝만 통째로 바꾼다.",
  "읽을 때는 짝 배열에서 양쪽으로 찾으므로 상대 줄에도 자동으로 이어져 보임. 저장은 화면 몫(<code>setState({ lx })</code>) — 이 부품은 값 계산만(순수 함수).",
  tbl(["메서드", "하는 일", "손글"], [
    [m("relOf(짝, k)"), "k와 이어진 열쇠들(양쪽 · 중복 없음)", "stu-block sibPairs · rows() 안 sib 계산"],
    [m("relSet(짝, k, 목록)"), "k의 짝을 목록으로 바꾼 새 짝 배열(자기 자신 · 빈 값 뺌)", "stu-block <code>sibSet</code> — 시험에서 같은 입력 → 같은 출력"],
    [m("relApply(lx, 이름, k, 글)"), "lx 복사본의 짝 칸(이름)을 갱신. 글 = 쉼표 열쇠 | 배열", "edCommit의 <code>LX.sibP = this.sibSet(…)</code> 줄"],
    [m("relField(q)"), "fieldMake가 부름 — kind 'rel'이면 opts를 채움, 아니면 그대로", "nwSibF · sibL2(후보 거르기)"],
  ], [150, 280, 190]));

const c03 = card("03", "덧붙임 메모 note — 입력 값 규격", "줄은 고정 기록이어도 <b>이 칸만</b> 따로 저장해 고치는 메모. 선언 <code>N</code> 한 벌 + 메서드 <code>rn*</code>.",
  "청구 메모는 이 부품의 <code>rn*</code>을 <code>billNoteDecl()</code> 선언으로 부름(청구 id 열쇠 · 역할 판정 · 되돌리기 표지 — 옛 손글 <code>bn*</code>은 지움, 저장 열쇠 hada-v3-bn 그대로). 같은 일을 어느 줄에든 선언만으로 — 줄 id를 돌려주는 함수만 화면이 넘김. 쓰는 곳 선언은 명세 맨 위 <code>note</code>(<code>this.rnN()</code>) 또는 공용 lib(<code>billNoteDecl()</code> — tools/bill-lib.js).",
  tbl(["선언 칸", "뜻 · 값 꼴", "없으면"], [
    [m("key"), "저장 열쇠(글) — 값 <code>{ v:1, M:{ 줄 id: 글 } }</code> (청구 메모 = <code>hada-v3-bn</code>)", "필수"],
    [m("noun"), "알림 · 거절 글에 들어가는 이름 (예 '청구 메모')", "필수"],
    [m("ph"), "빈 칸 안내 글(값 자리 = 동작 자리, 규칙 '＋ …')", "＋ 메모"],
    [m("deny"), "<code>{ all:[역할…], read?, edit?, trash?:[역할…] }</code> — 그 역할은 못 함. <b>all</b> = 모든 동작(안 보임), 'trash'만 막으면 고침은 되고 비우기는 안 됨", "모두 가능"],
    [m("msg"), "<code>{ none, ro }</code> — 줄 id가 없을 때 · 읽기만 할 때 이유 글", "기본 글"],
  ], [110, 420, 90]) + `<div style="height:8px"></div>` + tbl(["메서드", "하는 일"], [
    [m("rnGet(N, id) · rnWrite(N, id, 글)"), "읽기 · 쓰기(빈 글 = 지움)"],
    [m("rnSave(N, id, 글, 전)"), "공백 정리 · 같은 글이면 안 함 · 권한 거절 글(없으면 null) · 알림 + 되돌리기 표지 <code>lx.rnUndo{ k, id, prev, n }</code>"],
    [m("rnUndoChk(N)"), "알림 [되돌리기] · Ctrl+Z가 lx를 돌리면 메모를 앞 값으로 (rnGet · rnMap이 알아서 부름)"],
    [m("rnCan(N, 동작)"), "역할로 read · edit · trash 판정"],
    [m("rnCell(N, id, 읽기만) · rnEdX(N, id, 읽기만)"), "표 · 보조창 글 (비면 안내 글 · 읽기만이면 빈칸) · 고정 기록 예외 칸 판정(true | 이유 글)"],
    [m("rnColX(N, 줄→id, 줄→읽기만?)"), "명세 칸에 그대로 붙이는 <code>{ get, ph, edX, asShow }</code> 한 벌 (청구 plColX와 같은 꼴)"],
  ], [200, 420]));

const c04 = card("04", "키 표 — 이미 됨 · 부품에 더함 · 엔진 큰 일", "요청 원문 ⑬ · ⑯ 키를 앱 코드와 대조한 결과.",
  "⑯은 '저장(store)을 넓히는 쪽'을 추천받았으나 store(2-1-35)가 아직 main에 없음(origin/store-derive) — 그래서 같은 이름 규칙(undoKey · 역할 가림)을 따르는 별개 선언 <code>note</code>로 더함. store 병합 뒤 <code>store.note</code>로 합쳐도 메서드는 그대로.",
  tbl(["키", "판정", "근거"], [
    [m("kind:'rel' (칩 칸 + 후보)"), "더함", "필드 종류 목록에 rel 추가 — 칩 칸 마크업 재사용(새 마크업 0)"],
    [m("rel.rows · self · max"), "더함", "stu-block sibL2 · nwSibF가 자기 학생 · 이미 고른 학생 · 60명 제한을 손으로 거름"],
    [m("짝 저장 relSet · relApply"), "더함", "stu-block <code>sibSet</code> · 짝 읽기 — 같은 입력 같은 출력(시험)"],
    [m("찾기 칸(검색 · 목록 · 방향키)"), "이미 됨", "core 06-js <code>sibKey</code> · stu-block <code>nwSibF</code>의 돋보기 칸 — 새 줄 폼 전용 마크업(02-markup dNwF)이라 그대로 둠"],
    [m("학생 줄 sib 읽기(rows)"), "이미 됨", "stu-block rows() 안 짝 → 이름 — 메뉴 몫(옮기기 = 학생 메뉴 세션)"],
    [m("note.key · noun · ph · deny · msg"), "더함", "옛 청구 메모 손글(bnGet · bnWrite · bnSave · bnCell · bnEdX · bnCan · bnUndoChk)을 일반화 — 지금은 rn*(rnGet · rnWrite · rnSave · rnCell · rnEdX · rnCan · rnUndoChk)만 있음"],
    [m("되돌리기 표지 rnUndo"), "더함", "bnUndo와 같은 꼴 · 열쇠(k)를 함께 실어 메모 저장이 둘 이상이어도 안 섞임"],
    [m("서버 bill_notes 저장"), "엔진 큰 일", "bill_notes 별도 줄 vs bills 칸은 서버 세션과 정할 일 — 이 부품은 브라우저 저장까지"],
    [m("상대 줄 자동 갱신(서버 짝 테이블)"), "엔진 큰 일", "서버에 형제 짝 이름 · 값이 확정되면 relApply 결과를 서버 쓰기로 — srv 쓰기는 store와 같은 이유로 이번에 안 함"],
  ], [190, 90, 340]));

const c05 = card("05", "쓰는 곳 · 명세 예", "손글이 같은 일을 하는 곳(옮기기는 각 메뉴 몫 — 이 장은 부품까지).",
  "명세 예 3줄:<br>① <code>{ id:'sib', label:'형제/자매', kind:'rel', v: 열쇠들, rel:{ self: 내열쇠, rows: () =&gt; this.stuData().map(x =&gt; ({ v: this.rowKey(x), t: x.name })) } }</code> ② <code>ok: (vals) =&gt; { this.setState({ lx: this.relApply(this.state.lx, 'sibP', 내열쇠, vals.sib) }); }</code> ③ <code>note: this.billNoteDecl()</code> + 칸 <code>Object.assign({ name:'청구 메모' }, this.rnColX(this.billNoteDecl(), (r) =&gt; r.bid, (r) =&gt; r.status === '완납'))</code>",
  tbl(["메뉴", "지금", "옮길 때"], [
    ["학생 › 새 학생 · 정보 탭", "stu-block <code>sibSet</code> · <code>sibPairs</code> · <code>nwSibTog</code>", "저장 두 줄(342 · 789)을 <code>relApply(LX, 'sibP', e.key, e.sib)</code>로 — 찾기 칸 마크업은 그대로"],
    ["재무 › 청구서 · 수강료", "bill-extra <code>plColX</code> · <code>plEdX</code> (옛 <code>bn*</code>은 rn*로 바뀜)", "<code>billNoteDecl()</code> 한 벌 + <code>rnColX</code> — 두 화면이 같은 열쇠 hada-v3-bn을 읽고 씀(시험: 같은 저장)"],
    ["다른 메뉴 줄 메모(예: 상담 · 결석 사유)", "화면마다 따로", "<code>N = { key, noun }</code> 선언만으로 같은 동작"],
  ], [160, 230, 230]));

L.fs.writeFileSync(process.argv[2], page("C-P53 · 관계 칸 · 덧붙임 메모", "C-P53 · 관계 칸 · 덧붙임 메모", "형제 짝 칸(rel)과 줄에 딸린 메모 칸(note)을 선언 한 벌로 — 입력 값 규격과 쓰는 곳.", [c01, c02, c03, c04, c05].join(""), +process.argv[3] || undefined));
console.log("ok");
