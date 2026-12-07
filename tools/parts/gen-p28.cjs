// node gen-p28.cjs <out> [height] — C-P28 처음 설정 · 직원 초대 · 로그인 거절 (서버 261208 값 그대로)
const L = require("./parts-lib2.cjs");
const { KS } = require("./kbd.cjs");
const { A, INK, G, BD, LBD, LN, BG, SEL, PH, RING, ERR, ERRB, OK, OKB, WARN, WARNB, INFO, INFOB, GRAY, ic, card, ul, well, st, note, label, errLine, box, field, chip, tag, tbl, btn, textBtn, band, page } = L;

// C-P01 시트에서 로고 · 구글 마크를 그대로 가져옴(같은 모양)
const p01 = L.fs.readFileSync(require("path").join(__dirname, "../../project/C-P01-login-parts.dc.html"), "utf8");
const LOGO = p01.match(/<svg width="217" height="64"[\s\S]*?<\/svg>/)[0];
const GMARK = p01.match(/<svg width="20" height="20" viewBox="0 0 48 48"[\s\S]*?<\/svg>/)[0];

const gbtn = (mode, w) => {
  const s = { rest: [BD, "#FFFFFF", ""], hover: ["#B9B6AE", BG, ""], focus: [BD, "#FFFFFF", `outline:2px solid ${A};outline-offset:2px;`], off: [LN, LN, ""] }[mode || "rest"];
  return `<div style="box-sizing:border-box;${w ? `width:${w}px;` : "width:100%;"}height:48px;border:1px solid ${s[0]};border-radius:8px;background:${s[1]};display:flex;align-items:center;justify-content:center;gap:12px;font-size:15px;font-weight:500;color:${INK};${s[2]}">${GMARK}<span>Google 계정으로 계속하기</span></div>`;
};
// "관리자 전용" — 눈에 덜 띄는 글자 단추(구글 버튼이 유일한 큰 단추)
const adminBtn = (mode) => {
  const o = { rest: ["transparent", G, ""], hover: [BG, INK, ""], focus: ["transparent", G, `outline:2px solid ${A};outline-offset:1px;`] }[mode || "rest"];
  return `<span style="height:32px;box-sizing:border-box;padding:0 10px;border-radius:6px;background:${o[0]};color:${o[1]};${o[2]}font-size:13px;font-weight:500;display:inline-flex;align-items:center;gap:6px;white-space:nowrap">${ic("lock", 14)}관리자 전용</span>`;
};
const hint = `<div style="font-size:12px;color:${G};line-height:1.7;text-align:center">비밀번호는 만들지 않습니다. 계정 보안은 Google이 관리합니다.</div>`;
const REJECT = "이 학원에 초대받지 않은 계정입니다. 원장님께 초대를 요청하세요.";
const alertBox = (t, w) => `<div role="alert" style="box-sizing:border-box;${w ? `width:${w}px;` : ""}padding:10px 12px;border-radius:8px;background:#FBE4E1;color:#9B2C20;font-size:13px;font-weight:500;line-height:1.6">${t}</div>`;
const lcard = (inner, w = 380) => `<div style="box-sizing:border-box;width:${w}px;border:1px solid ${LBD};border-radius:12px;background:#FFFFFF;padding:24px;display:flex;flex-direction:column;gap:14px">${inner}</div>`;

// 반반 나눔(C-P01 화면 나눔과 같은 두 칸, 줄여 보임)
const feat = (iconName, t, s) => `<div style="display:flex;align-items:center;gap:14px"><span style="width:40px;height:40px;flex:none;border-radius:10px;background:rgba(255,255,255,0.12);display:flex;align-items:center;justify-content:center">${ic(iconName, 20, "#FFFFFF")}</span><div><div style="font-size:15px;font-weight:700">${t}</div><div style="font-size:13px;color:rgba(255,255,255,0.75)">${s}</div></div></div>`;
const left = `<div style="position:relative;overflow:hidden;flex:0 0 50%;box-sizing:border-box;padding:56px 72px;display:flex;flex-direction:column;justify-content:space-between;background:${A};color:#FFFFFF"><span aria-hidden="true" style="position:absolute;right:-180px;bottom:-180px;width:520px;height:520px;box-sizing:border-box;border-radius:50%;border:72px solid rgba(255,255,255,0.06)"></span><div>${LOGO.replace(/width:120px/, "width:120px")}</div><div style="position:relative;display:flex;flex-direction:column;gap:24px"><div style="display:flex;flex-direction:column;gap:16px;max-width:460px"><div style="font-size:40px;font-weight:700;line-height:1.3">학원의 하루를<br>한 화면에서.</div><div style="font-size:16px;line-height:1.6;color:rgba(255,255,255,0.8)">수업 · 출결 · 학부모 안내를 하나로 관리합니다.</div></div><div style="display:flex;flex-direction:column;gap:20px">${feat("check", "출결 · 보강", "등원 확인부터 보강 배정까지 한 번에")}${feat("cal", "수업 · 학습", "클래스별 시간표와 진도 · 학습 기록")}${feat("send", "학부모 안내", "알림톡 · 리포트는 담당자가 확인하고 보냅니다")}</div></div><div style="position:relative;font-size:12px;color:rgba(255,255,255,0.6)">하다랩 · 학원관리</div></div>`;
const split = (rightInner, name, sc = 0.45) => `<div style="display:flex;flex-direction:column;gap:6px">${name ? `<span style="font-size:12px;font-weight:700;color:#2E2D29">${name}</span>` : ""}<div style="width:${Math.round(1920 * sc)}px;height:${Math.round(900 * sc)}px;flex:none;overflow:hidden;border-radius:10px;border:1px solid ${LBD};position:relative;background:#FFFFFF"><div style="width:1920px;height:900px;transform:scale(${sc});transform-origin:0 0;display:flex">${left}<div style="flex:0 0 50%;box-sizing:border-box;background:${BG};display:flex;align-items:center;justify-content:center"><div style="width:380px;display:flex;flex-direction:column;align-items:stretch;gap:28px">${rightInner}</div></div></div></div></div>`;
const welcome = `<div style="display:flex;flex-direction:column;gap:6px;text-align:center"><div style="font-size:22px;font-weight:700">학원 관리를 시작하세요</div><div style="font-size:14px;color:${G}">학원에서 초대받은 Google 계정으로 로그인합니다.</div></div>`;
const loginSide = (o = {}) => welcome + lcard(gbtn() + (o.alert ? alertBox(o.alert) : "") + hint) + (o.admin ? `<div style="display:flex;justify-content:center;margin-top:-8px">${adminBtn()}</div>` : "");

// ── 01 로그인 화면의 "관리자 전용" 자리
const c01 = card("01", "로그인 화면 — \"관리자 전용\" 버튼 자리", "C-S01 로그인 오른쪽 칸. 위 C-P01 로그인 꼴 그대로, 카드 바로 아래에만 더함.",
  "로그인은 구글 버튼 하나. \"관리자 전용\"은 단추가 아니라 카드 밖 아래의 작은 글자 단추 — 원장이 없는 새 서버에서만 보임. 설정이 끝나면 사라짐.",
  well([
    split(loginSide({ admin: true }), "원장 없는 새 서버 — GET 처음 설정이 needed: true"),
    split(loginSide(), "설정이 끝난 서버 — needed: false (단추 없음, C-P01과 같음)"),
  ].join("")) + well([
    st("기본", adminBtn()), st("마우스 올림", adminBtn("hover")), st("키보드 초점", adminBtn("focus")),
    st("누르면", `<span style="font-size:13px;color:${G};line-height:1.7;display:block;width:300px">로그인 카드 자리에 처음 설정 폼(03)이 바뀌어 들어옴. 왼쪽 파랑 칸은 그대로.</span>`),
  ].join("")) + ul([
    "화면이 열릴 때 처음 설정 주소를 한 번 읽음(GET → {ok, needed}). needed가 true일 때만 단추를 그림. 읽기에 실패해도 단추를 숨김(로그인은 그대로 됨).",
    "단추 높이 32, 글 13px 500, 평소 보조색·자물쇠 아이콘 14. 마우스 올림 = 옅은 바탕 + 진한 글자. 초점 = 강조색 윤곽. 카드와 사이 20(나눔 28 안에서 위로 8 당김).",
    "구글 버튼은 카드 안에 하나뿐 — 단추 둘을 나란히 두지 않음. 안내 문구·카드·\"비밀번호는 만들지 않습니다\" 줄은 C-P01 그대로.",
    "900px 아래 좁은 화면: 파랑 칸이 숨고 로고 · 안내 · 카드 · 관리자 전용 순서로 한 줄에 쌓음.",
  ]), true);

// ── 02 로그인 거절
const rej = (t) => lcard(gbtn() + alertBox(t) + hint);
const c02 = card("02", "로그인 거절 — 초대받지 않은 계정", "구글 로그인이 끝난 뒤 초대 없는 메일로 돌아왔을 때. 같은 로그인 칸에 알림 한 줄.",
  "직원에게 보이는 앱 문구라 서버 값 그대로: \"" + REJECT + "\" 알림은 버튼 아래(C-P01 오류 알림 꼴 — 바탕 #FBE4E1, 글자 #9B2C20, 13px 500).",
  well([
    split(loginSide({ alert: REJECT }), "거절 화면 (반반 나눔)"),
  ].join("")) + well([
    st("알림만 (332)", alertBox(REJECT, 332)),
    st("카드 안에서", rej(REJECT)),
    st("다시 시도", `<div style="width:380px;display:flex;flex-direction:column;gap:8px"><span style="font-size:13px;line-height:1.7">구글 버튼이 그대로 살아 있어 다른 계정으로 다시 누를 수 있음. 알림은 버튼을 다시 누르면 지워짐.</span></div>`),
  ].join("")) + ul([
    "서버가 막는 곳: 계정 만들기 문(before_user_created). 초대 목록에 없는 메일은 구글 로그인 자체가 끝나지 않아 앱은 이 문구를 보여 주고 로그인 칸으로 돌아옴.",
    "원장 연락 수단은 문구에 넣지 않음(학원마다 다름). \"원장님께\"는 직원이 읽는 문구라 그대로 둠.",
    "알림은 role=alert, 한 줄로 안 맞으면 두 줄까지(\"…계정입니다.\" / \"원장님께 초대를 요청하세요.\").",
    "C-P01 오류 알림 3종 중 \"등록 안 된 계정\" 문구가 서버 문구와 다름 — 이 시트가 새 기준. C-P01은 아직 고치지 않음.",
  ]), true);

// ── 03 처음 설정 폼
const FW = 440, IW = 392;
const frm = (inner, o = {}) => `<div style="box-sizing:border-box;width:${FW}px;border:1px solid ${LBD};border-radius:12px;background:#FFFFFF;padding:24px;display:flex;flex-direction:column;gap:16px">${inner}</div>`;
const ftop = `<div style="display:flex;flex-direction:column;gap:4px"><div style="font-size:18px;font-weight:700">처음 설정</div><div style="font-size:13px;color:${G};line-height:1.6">새 학원 서버의 첫 원장 한 명을 정합니다. 한 번만 할 수 있습니다.</div></div>`;
const back = `<div style="display:flex;align-items:center;gap:4px;font-size:13px;color:${G}">${ic("left", 14)}로그인으로 돌아가기</div>`;
const caret = `<span style="display:inline-block;width:1.5px;height:18px;background:${INK};margin-left:1px"></span>`;
const counter = (a, b, bad) => `<span style="font-size:12px;color:${bad ? ERR : PH};white-space:nowrap">${a}/${b}</span>`;
const bRow = (v, mode, o = {}) => `<div style="display:flex;align-items:center;gap:8px">${box(v, mode, { w: o.w || 352, ph: "관 이름", right: o.right })}<span style="width:32px;height:32px;display:inline-flex;align-items:center;justify-content:center;color:${o.noDel ? LBD : G}">${ic("x", 16)}</span></div>`;
const bList = (rows, n, o = {}) => `<div style="display:flex;flex-direction:column;gap:8px">${label("관 이름 · 필수")}${rows.join("")}<div style="display:flex;align-items:center;gap:8px">${o.full ? btn("+ 관 더하기", "off") : btn("관 더하기", "line", { icon: "plus" })}<span style="font-size:12px;color:${o.full ? ERR : G}">${n}/20개${o.full ? " — 20개까지입니다" : " · 1~30자"}</span></div>${o.err ? errLine(o.err) : ""}</div>`;
const codeBox = (mode, v, extra) => box(v, mode, { w: IW, ph: "납품 때 받은 설정 코드", right: extra });
const eye = `<span style="color:${G};display:flex">${ic("info", 16)}</span>`;
const bannerTop = (t, kind) => band(kind === "ok" ? OKB : ERRB, kind === "ok" ? OK : ERR, kind === "ok" ? "check" : "alert", t);
const form = (o) => frm(back + ftop + (o.banner || "") +
  field("설정 코드", o.code, true, o.codeErr) + (o.codeNote ? "" : "") +
  field("학원 이름", o.name, true, o.nameErr) +
  field("원장 구글 메일", o.mail, true, o.mailErr) +
  o.branches +
  (o.foot || ""));
const saveBtn = (kind, t) => btn(t || "처음 설정 저장", kind || "pri", { h: 48, fs: 15, w: IW });
const f1 = form({
  code: codeBox("focus", "", ""), name: box("", "rest", { w: IW, ph: "예: 새봄학원" }), mail: box("", "rest", { w: IW, ph: "예: owner@example.com" }),
  branches: bList([bRow("", "rest", { noDel: true })], 1), foot: saveBtn("off"),
});
const f2 = form({
  code: codeBox("rest", "<span style='letter-spacing:2px'>••••••••••••••••</span>", eye), name: box("새봄학원", "rest", { w: IW, right: counter(4, 60) }), mail: box("owner@example.com", "focus", { w: IW }),
  branches: bList([bRow("본관", "rest"), bRow("2관", "rest")], 2), foot: saveBtn("pri"),
});
const f3 = form({
  banner: "",
  code: codeBox("err", "<span style='letter-spacing:2px'>••••••••••••••••</span>", eye), codeErr: "설정 코드가 다릅니다. 납품 때 받은 코드를 다시 확인하세요.",
  name: box("", "err", { w: IW, ph: "예: 새봄학원" }), nameErr: "학원 이름을 1~60자로 적어 주세요.",
  mail: box("owner@example", "err", { w: IW }), mailErr: "구글 메일 주소 꼴이 아닙니다. 예: owner@example.com",
  branches: bList([bRow("본관", "rest"), bRow("", "err", { right: counter(0, 30, true) })], 2, { err: "관 이름은 1~30자로 적어 주세요(빈 줄은 지우세요)." }), foot: saveBtn("pri"),
});
const f4 = form({
  code: box("<span style='letter-spacing:2px'>••••••••••••••••</span>", "lock", { w: IW }), name: box("새봄학원", "lock", { w: IW }), mail: box("owner@example.com", "lock", { w: IW }),
  branches: bList([bRow("본관", "lock", { noDel: true }), bRow("2관", "lock", { noDel: true })], 2), foot: btn("저장하는 중", "off", { h: 48, fs: 15, w: IW, icon: "spin" }),
});
const f5 = frm(`<div style="display:flex;flex-direction:column;align-items:center;gap:10px;padding:8px 0 4px;text-align:center"><span style="width:44px;height:44px;border-radius:50%;background:${OKB};color:${OK};display:flex;align-items:center;justify-content:center">${ic("check", 22, OK, 2.4)}</span><div style="font-size:18px;font-weight:700">처음 설정을 마쳤습니다</div><div style="font-size:13px;color:${G};line-height:1.6">새봄학원 · 원장 owner@example.com · 관 2개(본관, 2관)</div></div>` +
  band(INFOB, INFO, "info", "이제 \"관리자 전용\" 단추는 사라집니다. 원장 구글 메일로 로그인하세요.") + gbtn(null, IW));
const f6 = form({
  banner: bannerTop("이미 설정된 서버입니다. 로그인 화면으로 돌아가 구글로 로그인하세요."),
  code: box("<span style='letter-spacing:2px'>••••••••••••••••</span>", "lock", { w: IW }), name: box("새봄학원", "lock", { w: IW }), mail: box("owner@example.com", "lock", { w: IW }),
  branches: bList([bRow("본관", "lock", { noDel: true })], 1), foot: saveBtn("off"),
});
const c03 = card("03", "처음 설정 폼", "로그인 화면에서 \"관리자 전용\"을 누르면 로그인 카드 자리에 들어옴. 설정 코드 · 학원 이름 · 원장 구글 메일 · 관 이름(여러 개).",
  "폼 폭 440(칸 392). 칸 높이 44는 공용 입력칸. 위에서 아래: 돌아가기 · 제목 · 설정 코드 · 학원 이름 · 원장 구글 메일 · 관 이름 줄 · 저장. 오류는 칸 바로 아래에 칸마다(공용 오류 줄).",
  well([
    st("1 빈칸 — 처음", f1, FW), st("2 입력 중 — 저장 가능", f2, FW), st("3 칸마다 오류", f3, FW),
    st("4 보내는 중 — 칸 잠김", f4, FW), st("5 끝", f5, FW), st("6 이미 설정됨 — 폼 위 알림", f6, FW),
  ].join("")) + ul([
    "설정 코드는 가려서 보임(\"••••••\"), 눈 모양 단추로 잠깐 보기. 코드 실제 값은 화면·문서·Git 어디에도 적지 않음 — 납품 때 원장에게만 알려 준 값.",
    "관 이름은 줄 하나씩. 처음엔 한 줄(\"본관\" 같은 예시 글자는 흐린 안내만, 값 아님). [+ 관 더하기]로 줄을 늘림, 20개에서 단추 막힘. 줄 오른쪽 x로 지움(한 줄만 남으면 막음).",
    "저장 단추는 4칸이 모두 맞게 채워졌을 때만 켜짐(1~60자 · 메일 꼴 · 관 1~30자). 서버가 한 번 더 확인하므로 거절되면 아래 오류로 나타남. 설정 코드가 다르면 서버가 1초 늦게 답함 — 보내는 중 화면이 잠깐 더 보임.",
    "끝 화면: 저장 단추 자리에 구글 버튼. 누르면 C-P01 로그인과 같은 흐름. 이 서버 주소의 처음 설정 읽기는 이제 needed: false.",
    "\"이미 설정됨\"은 폼을 못 쓰는 상태 — 칸을 잠그고 위 알림 + 돌아가기만.",
  ]), true);

// ── 04 직원 초대 입력
const IPW = 560;
const panel = (inner, w = IPW) => `<div style="box-sizing:border-box;width:${w}px;border:1px solid ${LBD};border-radius:12px;background:#FFFFFF;overflow:hidden;display:flex;flex-direction:column"><div style="display:flex;align-items:center;gap:8px;padding:14px 20px;border-bottom:1px solid ${LN}"><span style="font-size:16px;font-weight:700;flex:1">직원 초대</span><span style="color:${G};display:flex">${ic("x", 16)}</span></div><div style="padding:16px 20px;display:flex;flex-direction:column;gap:14px">${inner}</div></div>`;
const roleBox = box("강사", "lock", { w: 160, right: `<span style="color:${G};display:flex">${ic("lock", 14)}</span>` });
const brChips = (a, b) => `<div style="display:flex;gap:6px">${chip("본관", a ? "on" : "rest")}${chip("2관", b ? "on" : "rest")}</div>`;
const roleRow = `<div style="display:flex;gap:16px;align-items:flex-start">${field("역할", roleBox, false)}<div style="display:flex;flex-direction:column;gap:6px;flex:1"><span style="font-size:12px;font-weight:500;color:${G}">초대로는 강사만</span><span style="font-size:12px;color:${G};line-height:1.6">원장은 처음 설정에서 정한 한 명뿐입니다.</span></div></div>`;
const inv = (o) => panel(
  field("받을 사람의 구글 메일", o.mail, true, o.mailErr) + roleRow +
  `<div style="display:flex;flex-direction:column;gap:6px">${label("들어갈 관", true)}${o.br}${o.brErr ? errLine(o.brErr) : ""}</div>` +
  (o.banner || "") +
  `<div style="display:flex;align-items:center;justify-content:flex-end;gap:8px">${btn("닫기", "line")}${o.send}</div>`);
const m = (v, mode) => box(v, mode, { w: 520, ph: "예: teacher@example.com" });
const i1 = inv({ mail: m("", "focus"), br: brChips(false, false), send: btn("초대 보내기", "off") });
const i2 = inv({ mail: m("seoyeon@example.com", "focus"), br: brChips(true, false), send: btn("초대 보내기", "pri") });
const i3 = inv({ mail: m("seoyeon@example", "err"), mailErr: "메일 주소 꼴이 아닙니다.", br: brChips(true, true), send: btn("초대 보내기", "pri") });
const i4 = inv({ mail: m("seoyeon@example.com", "lock"), br: brChips(true, false), send: btn("보내는 중", "off", { icon: "spin" }) });
const i5 = inv({ mail: m("", "rest"), br: brChips(true, false), banner: bannerTop("seoyeon@example.com에 초대 메일을 보냈습니다. 본관 강사로 받습니다.", "ok"), send: btn("초대 보내기", "off") });
const i6 = inv({ mail: m("seoyeon@example.com", "err"), br: brChips(true, false), banner: bannerTop("초대는 만들었지만 메일을 보내지 못했습니다. 목록에서 다시 보내기를 눌러 보세요."), send: btn("초대 보내기", "pri") });
const rejRow = (reason, where, shown) => [reason, where, shown];
const c04 = card("04", "직원 초대 — 입력과 거절", "직원 화면 보조창. 원장만 열 수 있음(다른 역할은 단추가 없음).",
  "받을 메일 + 역할(강사 고정, 잠금 칸) + 들어갈 관(칩, 하나 이상). 원장은 초대로 줄 수 없어 역할 고르기가 없음. 보내면 서버가 대기 초대 줄을 만들고 메일을 보냄.",
  well([
    st("1 빈칸", i1, IPW), st("2 입력 중", i2, IPW), st("3 메일 꼴 오류", i3, IPW),
    st("4 보내는 중", i4, IPW), st("5 끝 — 메일 보냄", i5, IPW), st("6 줄은 만들었고 메일은 못 보냄", i6, IPW),
  ].join("")) +
  `<div style="margin-top:4px;font-size:13px;font-weight:700">서버가 거절하는 이유 4가지 → 보여 줄 줄</div>` +
  tbl(["서버 거절(why)", "어디에 보임", "화면 문구"], [
    ["초대로 줄 수 없는 역할", "보조창 위 알림", "원장은 초대로 줄 수 없습니다. 강사로만 초대할 수 있습니다."],
    ["이미 초대 대기 중", "메일 칸 아래", "이미 초대를 보낸 메일입니다. 아래 목록에서 다시 보내거나 취소하세요."],
    ["이미 직원", "메일 칸 아래", "이미 이 학원 직원입니다."],
    ["메일 꼴", "메일 칸 아래", "메일 주소 꼴이 아닙니다."],
  ], [190, 160, 430]) + ul([
    "\"초대로 줄 수 없는 역할\"은 화면이 역할을 강사로 고정하므로 보통 안 나옴 — 서버가 막는 마지막 문이라 문구만 정해 둠.",
    "초대 메일은 구글 로그인 앱의 이름(학원 이름)으로 감. 받은 사람이 같은 구글 메일로 로그인하면 바로 강사로 들어옴(accept).",
    "서버가 돌려주는 메일 결과: 보냄 / \"메일 보내기 연결 없음\" / \"메일을 보내지 못함\". 둘째 · 셋째는 6번처럼 줄은 있고 메일만 못 간 경우.",
  ]), true);

// ── 05 초대 목록
const sdot = { 대기: dot2(WARN, "대기"), 수락: dot2(OK, "수락"), 취소됨: dot2(PH, "취소됨") };
function dot2(c, t) { return L.dot(c, t, 70); }
const brT = (t) => tag(t, GRAY, "#EFEEEB");
const lrow = (mail, br, state, when, acts, o = {}) => `<div style="display:flex;align-items:center;gap:12px;padding:0 16px;height:48px;box-sizing:border-box;border-top:1px solid ${LN};${o.hv ? "background:#F1F4FB;" : ""}${o.dim ? "opacity:.6;" : ""}"><span style="width:250px;flex:none;font-size:13px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${mail}</span><span style="width:56px;flex:none">${tag("강사", INFO, INFOB)}</span><span style="width:110px;flex:none;display:flex;gap:4px">${br.map(brT).join("")}</span><span style="width:80px;flex:none">${sdot[state]}</span><span style="width:96px;flex:none;font-size:12px;color:${G}">${when}</span><span style="flex:1;display:flex;justify-content:flex-end;gap:4px">${acts}</span></div>`;
const act = (resend, cancel, o = {}) => (resend ? btn("다시 보내기", o.busy ? "off" : "line", { icon: o.busy ? "spin" : "repeat" }) : "") + (cancel ? btn("취소", "line") : "");
const lhead = `<div style="display:flex;align-items:center;gap:12px;padding:0 16px;height:36px;box-sizing:border-box;background:${BG};font-size:12px;color:${G}"><span style="width:250px;flex:none">구글 메일</span><span style="width:56px;flex:none">역할</span><span style="width:110px;flex:none">관</span><span style="width:80px;flex:none">상태</span><span style="width:96px;flex:none">보낸 날</span><span style="flex:1;text-align:right">동작</span></div>`;
const listBox = (rows, w = 1000) => `<div style="box-sizing:border-box;width:${w}px;border:1px solid ${LBD};border-radius:12px;background:#FFFFFF;overflow:hidden"><div style="display:flex;align-items:center;gap:8px;padding:12px 16px"><span style="font-size:15px;font-weight:700;flex:1">초대 목록</span>${btn("직원 초대", "pri", { icon: "plus" })}</div>${lhead}${rows}</div>`;
const lAll = listBox(
  lrow("seoyeon@example.com", ["본관"], "대기", "12월 8일", act(true, true)) +
  lrow("minjun@example.com", ["본관", "2관"], "대기", "12월 7일", act(true, true), { hv: true }) +
  lrow("teacher3@example.com", ["2관"], "수락", "12월 5일", "", { dim: true }) +
  lrow("teacher4@example.com", ["본관"], "취소됨", "12월 3일", "", { dim: true }));
const lBusy = listBox(lrow("seoyeon@example.com", ["본관"], "대기", "12월 8일", act(true, true, { busy: true })) + lrow("minjun@example.com", ["본관", "2관"], "대기", "12월 7일", act(true, true)));
const lEmpty = `<div style="box-sizing:border-box;width:1000px;border:1px solid ${LBD};border-radius:12px;background:#FFFFFF;overflow:hidden"><div style="display:flex;align-items:center;gap:8px;padding:12px 16px"><span style="font-size:15px;font-weight:700;flex:1">초대 목록</span>${btn("직원 초대", "pri", { icon: "plus" })}</div><div style="border-top:1px solid ${LN};padding:28px 16px;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center">${ic("users", 20, G)}<span style="font-size:13px;font-weight:500">대기 중인 초대가 없습니다</span><span style="font-size:12px;color:${G}">[직원 초대]로 강사를 초대하세요.</span></div></div>`;
const toastCancel = L.toast("seoyeon@example.com 초대를 취소했습니다.", "되돌릴 수 없음", "#2E2D29", "#F4B2AA");
const confirmCancel = L.pop(`<div style="font-size:14px;font-weight:700">초대를 취소할까요?</div><div style="font-size:13px;color:${G};line-height:1.6">seoyeon@example.com이 구글로 로그인해도 들어오지 못합니다. 필요하면 다시 초대할 수 있습니다.</div><div style="display:flex;justify-content:flex-end;gap:8px">${btn("그대로 두기", "line")}${btn("초대 취소", "warn")}</div>`, 340);
const c05 = card("05", "직원 초대 목록 — 상태 · 다시 보내기 · 취소", "직원 화면 안 [초대 목록]. 원장만 봄.",
  "한 줄 = 메일 · 역할(강사) · 관 · 상태 · 보낸 날 · 동작. 대기 줄에만 [다시 보내기] · [취소]. 수락 · 취소됨 줄은 단추 없이 옅게(60%).",
  well([st("여러 상태", lAll, 1000), st("다시 보내는 중 — 그 줄만 단추가 돈다", lBusy, 1000), st("대기 없음", lEmpty, 1000)].join(""), true) + well([
    st("상태 꼬리표", `<div style="display:flex;gap:16px">${sdot.대기}${sdot.수락}${sdot.취소됨}</div>`),
    st("[취소] 누르면 — 확인 팝오버(z 100)", confirmCancel),
    st("다시 보내기 끝 — 알림", L.toast("seoyeon@example.com에 초대 메일을 다시 보냈습니다.")),
    st("다시 보내기 실패", L.toast("메일을 보내지 못했습니다. 잠시 뒤 다시 눌러 보세요.", "", ERR)),
  ].join("")) + ul([
    "대기 = 주황 점, 수락 = 초록 점, 취소됨 = 회색 점(글자 12px 500, 점 7). 점만으로 알리지 않고 늘 글자를 같이 씀.",
    "[다시 보내기]는 메일 링크가 만료됐을 때. 누르면 같은 메일로 새 링크를 보냄(초대 줄은 그대로, 보낸 날도 그대로). 보내는 동안 그 줄 단추만 막힘.",
    "[취소]는 되돌릴 수 있게 확인 한 번 — 취소해도 같은 메일을 다시 초대할 수 있으므로 \"영구 삭제\"가 아님. 취소된 줄은 목록에서 옅어졌다가 새로 읽으면 빠짐.",
    "서버의 초대 목록(op: invites)은 대기 중인 것만 돌려줌. 수락 · 취소됨 줄은 방금 바뀐 줄을 화면이 잠깐 남길 때만 보임 — 지난 초대까지 보이려면 서버에 목록 조건을 더해야 함(미정).",
  ]), true);

// ── 06 서버 값 대조표
const c06 = card("06", "서버 값 대조표", "서버 저장소 hada-notion/academy-management-v3 (261208). 화면은 이 표의 왼쪽 값 그대로 보내고 받는다.",
  "문구는 서버가 정한 그대로(왼쪽). 오른쪽은 화면이 사용자에게 보여 줄 말(위 카드의 제안).",
  tbl(["길", "서버 값 · 거절 이유", "화면에서"], [
    ["로그인", "구글 버튼 하나. 초대받은 메일만 계정이 생김", "버튼 하나(01 · 02). 비밀번호 로그인 없음"],
    ["로그인 거절", "이 학원에 초대받지 않은 계정입니다. 원장님께 초대를 요청하세요.", "로그인 칸 알림 그대로(02)"],
    ["처음 설정 읽기", "GET academy-setup → {ok, needed}", "needed가 true일 때만 \"관리자 전용\"(01)"],
    ["처음 설정 보내기", "POST {code, name, owner, branches[]} → {ok}", "폼(03). 보내는 중 · 끝"],
    ["이유 · 설정 코드", "설정 코드가 다름", "설정 코드 칸 아래 오류"],
    ["이유 · 이미 설정됨", "이미 설정됨", "폼 위 알림 + 돌아가기(03-6)"],
    ["이유 · 학원 이름", "학원 이름(1~60자)", "학원 이름 칸 아래 오류"],
    ["이유 · 원장 메일", "원장 구글 메일 꼴", "원장 구글 메일 칸 아래 오류"],
    ["이유 · 관 이름", "관 이름(1~30자, 20개까지)", "관 이름 줄 아래 오류 · 20개에서 + 막힘"],
    ["서버 안내 이유", "서버에 설정 코드가 없음 — 납품 지침 2단계", "폼 위 알림(납품 담당자용 문구, 원장은 보통 안 봄)"],
    ["역할", "첫 원장 한 명. 초대로는 강사만. 학원 하나에 관 여러 개", "역할 칸 강사 고정(04). 관은 칩"],
    ["초대 · 보내기", "invite {email, role, branches, staff?} → {ok, mailed}", "초대 보조창(04). 직원 줄 연결(staff)은 이 시트에 없음"],
    ["이유 · 초대", "초대로 줄 수 없는 역할 / 이미 초대 대기 중 / 이미 직원 / 메일 꼴", "04 아래 표"],
    ["초대 목록", "invites → 대기 중인 초대(메일 · 역할 · 관 · 보낸 날)", "목록(05)"],
    ["다시 보내기 · 취소", "resend {id} · revoke {id}", "줄 단추(05). 없는 초대면 \"없는 초대\""],
    ["메일 결과", "mailed · mail_why(메일 보내기 연결 없음 / 메일을 보내지 못함)", "04-6 알림"],
  ], [150, 350, 300]) + ul([
    "예시 값만: 새봄학원 · 본관 · 2관 · example.com 메일. 설정 코드는 어디에도 적지 않음(\"••••••\").",
    "매뉴얼 메뉴 · 읽기 화면은 다른 세션 몫이라 이 시트에 없음.",
  ]), true);

L.fs.writeFileSync(process.argv[2], page("C-P28 · 처음 설정 · 직원 초대 · 로그인 거절", "C-P28 · 처음 설정 · 직원 초대 · 로그인 거절", "서버가 정한 값(261208)을 그대로 쓰는 화면 부품. 로그인은 구글 버튼 하나, 처음 설정은 원장 없는 새 서버에서만, 초대로는 강사만. 로그인 꼴은 C-P01, 입력칸·칩·알림은 공용 부품. 예시 데이터만 사용.", [c01, c02, c03, c04, c05, c06].join("\n"), process.argv[3] || 6000));
console.log("ok");
