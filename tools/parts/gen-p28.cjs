// node gen-p28.cjs <out> [height] — C-P28 처음 설정 · 직원 초대 · 로그인 거절 (서버 261208 값 그대로)
const L = require("./parts-lib2.cjs");
const { KS } = require("./kbd.cjs");
const { A, INK, G, BD, LBD, LN, BG, SEL, PH, RING, ERR, ERRB, OK, OKB, WARN, WARNB, INFO, INFOB, GRAY, ic, card, ul, well, st, note, label, errLine, box, field, chip, tag, tbl, btn, textBtn, band, page } = L;

// C-P01 시트에서 로고 · 구글 마크를 그대로 가져옴(같은 모양)
const p01 = L.fs.readFileSync(require("path").join(__dirname, "../../project/C-P01-login-parts.dc.html"), "utf8");
const LOGO = p01.match(/<svg width="217" height="64"[\s\S]*?<\/svg>/)[0];
const GMARK = p01.match(/<svg width="20" height="20" viewBox="0 0 48 48"[\s\S]*?<\/svg>/)[0];

const gbtn = (mode, w) => {
  const s = { rest: [BD, "⟦값:회색-1|글자⟧", ""], hover: ["⟦값:아이콘-흐림|글자⟧", BG, ""], focus: [BD, "⟦값:회색-1|글자⟧", `outline:2px solid ${A};outline-offset:2px;`], off: [LN, LN, ""] }[mode || "rest"];
  return `<div style="box-sizing:border-box;${w ? `width:${w}px;` : "width:100%;"}height:48px;border:1px solid ${s[0]};border-radius:⟦값:모서리-기본⟧px;background:${s[1]};display:flex;align-items:center;justify-content:center;gap:12px;font-size:15px;font-weight:⟦값:굵기-500⟧;color:${INK};${s[2]}">${GMARK}<span>Google 계정으로 계속하기</span></div>`;
};
// "관리자 전용" — 눈에 덜 띄는 글자 단추(구글 버튼이 유일한 큰 단추)
const adminBtn = (mode) => {
  const o = { rest: ["transparent", G, ""], hover: [BG, INK, ""], focus: ["transparent", G, `outline:2px solid ${A};outline-offset:1px;`] }[mode || "rest"];
  return `<span style="height:32px;box-sizing:border-box;padding:0 10px;border-radius:6px;background:${o[0]};color:${o[1]};${o[2]}font-size:13px;font-weight:⟦값:굵기-500⟧;display:inline-flex;align-items:center;gap:6px;white-space:nowrap">${ic("lock", 14)}관리자 전용 · 처음 설정</span>`;
};
const hint = `<div style="font-size:12px;color:${G};line-height:1.7;text-align:center">비밀번호는 만들지 않습니다. 계정 보안은 Google이 관리합니다.</div>`;
const REJECT = "이 학원에 초대받지 않은 계정입니다. 원장님께 초대를 요청하세요.";
const alertBox = (t, w) => `<div role="alert" style="box-sizing:border-box;${w ? `width:${w}px;` : ""}padding:10px 12px;border-radius:⟦값:모서리-기본⟧px;background:⟦값:빨강-2⟧;color:⟦값:빨강-7⟧;font-size:13px;font-weight:⟦값:굵기-500⟧;line-height:1.6">${t}</div>`;
const lcard = (inner, w = 380) => `<div style="box-sizing:border-box;width:${w}px;border:1px solid ${LBD};border-radius:⟦값:모서리-큰⟧px;background:⟦값:회색-1⟧;padding:24px;display:flex;flex-direction:column;gap:14px">${inner}</div>`;

// 반반 나눔(C-P01 화면 나눔과 같은 두 칸, 줄여 보임)
const feat = (iconName, t, s) => `<div style="display:flex;align-items:center;gap:14px"><span style="width:40px;height:40px;flex:none;border-radius:10px;background:rgba(255,255,255,0.12);display:flex;align-items:center;justify-content:center">${ic(iconName, 20, "⟦값:회색-1|글자⟧")}</span><div><div style="font-size:15px;font-weight:⟦값:굵기-700⟧">${t}</div><div style="font-size:13px;color:⟦값:흰-반투명-75⟧">${s}</div></div></div>`;
const left = `<div style="position:relative;overflow:hidden;flex:0 0 50%;box-sizing:border-box;padding:56px 72px;display:flex;flex-direction:column;justify-content:space-between;background:${A};color:⟦값:회색-1⟧"><span aria-hidden="true" style="position:absolute;right:-180px;bottom:-180px;width:520px;height:520px;box-sizing:border-box;border-radius:50%;border:72px solid ⟦값:흰-반투명-06⟧"></span><div>${LOGO.replace(/width:120px/, "width:120px")}</div><div style="position:relative;display:flex;flex-direction:column;gap:24px"><div style="display:flex;flex-direction:column;gap:16px;max-width:460px"><div style="⟦값:글자꼴-표지⟧;line-height:1.3">학원의 하루를<br>한 화면에서.</div><div style="font-size:16px;line-height:1.6;color:⟦값:흰-반투명-80⟧">수업 · 출결 · 학부모 안내를 하나로 관리합니다.</div></div><div style="display:flex;flex-direction:column;gap:20px">${feat("check", "출결 · 보강", "등원 확인부터 보강 배정까지 한 번에")}${feat("cal", "수업 · 학습", "클래스별 시간표와 진도 · 학습기록")}${feat("send", "학부모 안내", "알림톡 · 리포트는 담당자가 확인하고 보냅니다")}</div></div><div style="position:relative;font-size:12px;color:⟦값:흰-반투명-60⟧">하다랩 · 학원관리</div></div>`;
const split = (rightInner, name, sc = 0.45) => `<div style="display:flex;flex-direction:column;gap:6px">${name ? `<span style="font-size:12px;font-weight:⟦값:굵기-700⟧;color:⟦값:회색-8⟧">${name}</span>` : ""}<div style="width:${Math.round(1920 * sc)}px;height:${Math.round(900 * sc)}px;flex:none;overflow:hidden;border-radius:10px;border:1px solid ${LBD};position:relative;background:⟦값:회색-1⟧"><div style="width:1920px;height:900px;transform:scale(${sc});transform-origin:0 0;display:flex">${left}<div style="flex:0 0 50%;box-sizing:border-box;background:${BG};display:flex;align-items:center;justify-content:center"><div style="width:380px;display:flex;flex-direction:column;align-items:stretch;gap:28px">${rightInner}</div></div></div></div></div>`;
const welcome = `<div style="display:flex;flex-direction:column;gap:6px;text-align:center"><div style="font-size:22px;font-weight:⟦값:굵기-700⟧">학원 관리를 시작하세요</div><div style="font-size:14px;color:${G}">학원에서 초대받은 Google 계정으로 로그인합니다.</div></div>`;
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
  "직원에게 보이는 앱 문구라 서버 값 그대로: \"" + REJECT + "\" 알림은 버튼 아래(C-P01 오류 알림 꼴 — 바탕 ⟦값:빨강-2|글자⟧, 글자 ⟦값:빨강-7⟧, 13px 500).",
  well([
    split(loginSide({ alert: REJECT }), "거절 화면 (반반 나눔)"),
  ].join("")) + well([
    st("알림만 (332)", alertBox(REJECT, 332)),
    st("카드 안에서", rej(REJECT)),
    st("다시 시도", `<div style="width:380px;display:flex;flex-direction:column;gap:8px"><span style="font-size:13px;line-height:1.7">구글 버튼이 그대로 살아 있어 다른 계정으로 다시 누를 수 있음. 알림은 버튼을 다시 누르면 지워짐.</span></div>`),
  ].join("")) + ul([
    "서버가 막는 곳: 계정 생성 문(before_user_created). 초대 목록에 없는 메일은 구글 로그인 자체가 끝나지 않아 앱은 이 문구를 보여 주고 로그인 칸으로 돌아옴.",
    "원장 연락 수단은 문구에 넣지 않음(학원마다 다름). \"원장님께\"는 직원이 읽는 문구라 그대로 둠.",
    "알림은 role=alert, 한 줄로 안 맞으면 두 줄까지(\"…계정입니다.\" / \"원장님께 초대를 요청하세요.\").",
    "C-P01 오류 알림 \"초대받지 않은 계정\"도 이 문구로 맞춤(261208).",
  ]), true);

// ── 03 처음 설정 폼 (앱 8634cb6 docs/index.html의 로그인 틀 안 처음 설정 폼 그대로 — 입력 40 · 관 이름 칩 입력 · 시제품 스위치)
Object.assign(L.P, { book: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8", back: "M19 12H5M12 19l-7-7 7-7" });
const bannerTop = (t, kind) => band(kind === "ok" ? OKB : ERRB, kind === "ok" ? OK : ERR, kind === "ok" ? "check" : "alert", t);
const gtag = `<span style="position:absolute;left:24px;top:20px;padding:3px 10px;border-radius:999px;background:${LN};font-size:12px;font-weight:⟦값:굵기-500⟧;color:⟦값:회색-8⟧">관리자 전용 · 처음 설정</span>`;
const gtitle = `<div style="align-self:stretch;display:flex;flex-direction:column;gap:6px"><div style="font-size:22px;font-weight:⟦값:굵기-700⟧">처음 설정</div><div style="font-size:14px;color:${G};line-height:1.6">원장이 아직 없는 새 서버에서 한 번만 합니다. 학원 이름과 원장 구글 메일을 넣으면, 그 메일로 원장이 로그인할 수 있습니다.</div></div>`;
const gin = (v, o = {}) => `<div style="height:40px;box-sizing:border-box;width:100%;border:1px solid ${o.focus ? A : BD};${o.focus ? `outline:2px solid ${A};outline-offset:-1px;` : ""}border-radius:⟦값:모서리-기본⟧px;padding:0 12px;display:flex;align-items:center;font-size:14px;background:⟦값:회색-1⟧;color:${v ? INK : PH};overflow:hidden;white-space:nowrap">${v || o.ph || ""}${o.focus ? `<span style="display:inline-block;width:1.5px;height:18px;background:${INK};margin-left:1px"></span>` : ""}</div>`;
const ghelp = (t) => `<span style="font-size:12px;color:${G};line-height:1.6">${t}</span>`;
const gfld = (lab, inner, help) => `<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:13px;font-weight:⟦값:굵기-500⟧">${lab}</span>${inner}${help ? ghelp(help) : ""}</div>`;
const gbr = (v, del) => `<span style="display:flex;align-items:center;height:32px;box-sizing:border-box;border:1px solid ${BD};border-radius:⟦값:모서리-기본⟧px;background:⟦값:회색-1⟧;overflow:hidden"><span style="width:96px;box-sizing:border-box;padding:0 4px 0 10px;font-size:13px;white-space:nowrap;overflow:hidden">${v}</span>${del ? `<span style="width:28px;height:30px;display:flex;align-items:center;justify-content:center;color:${G};font-size:16px">×</span>` : ""}</span>`;
const gadd = `<span style="height:32px;box-sizing:border-box;padding:0 10px;border:1px dashed ${BD};border-radius:⟦값:모서리-기본⟧px;background:⟦값:회색-1⟧;font-size:13px;color:${G};display:inline-flex;align-items:center">+ 관 추가</span>`;
const gbrs = (names) => gfld("관 이름", `<div style="display:flex;flex-wrap:wrap;gap:8px">${names.map((n) => gbr(n, names.length > 1)).join("")}${gadd}</div>`, "관이 하나면 그대로 두면 됩니다. 나중에 설정에서 늘릴 수 있습니다.");
const gerr = (t) => `<div role="alert" style="padding:10px 12px;border-radius:⟦값:모서리-기본⟧px;background:${ERRB};color:${ERR};font-size:13px;font-weight:⟦값:굵기-500⟧;line-height:1.6">${t}</div>`;
const gpri = (t, busy) => `<div style="height:44px;border-radius:⟦값:모서리-기본⟧px;background:${A};color:⟦값:회색-1⟧;font-size:15px;font-weight:⟦값:굵기-500⟧;display:flex;align-items:center;justify-content:center;${busy ? "opacity:.6;" : ""}">${t}</div>`;
const glink = (icon, t) => `<span style="display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 10px;font-size:13px;font-weight:⟦값:굵기-500⟧;color:${G}">${ic(icon, 16)}${t}</span>`;
const gproto = (on) => `<div style="align-self:center;display:flex;align-items:center;gap:8px;padding:4px 6px 4px 10px;border-radius:999px;background:${LN};font-size:12px;color:⟦값:회색-8⟧"><span>시제품 · 원장이 없는 새 서버</span><span style="width:36px;height:20px;flex:none;border-radius:999px;position:relative;background:${on ? A : BD}"><span style="position:absolute;top:2px;left:${on ? 18 : 2}px;width:16px;height:16px;border-radius:50%;background:⟦값:회색-1⟧;box-shadow:0 1px 2px ⟦값:그림자-회색9-25⟧"></span></span></div>`;
const gcard = (inner) => `<div style="box-sizing:border-box;width:100%;border:1px solid ${LBD};border-radius:⟦값:모서리-큰⟧px;background:⟦값:회색-1⟧;padding:24px;display:flex;flex-direction:column;gap:14px">${inner}</div>`;
const DOTS = "<span style='letter-spacing:2px'>••••••••••••••••</span>";
const CODEHELP = "서버를 올린 사람이 원장에게만 알려 준 코드(16자 이상).";
const gform = (o) => `<div style="position:relative;width:560px;box-sizing:border-box;background:${BG};border:1px solid ${LBD};border-radius:⟦값:모서리-큰⟧px;padding:64px 60px 28px;display:flex;flex-direction:column;align-items:center;gap:20px">${gtag}${gtitle}` +
  (o.done
    ? gcard(`<div role="status" style="padding:12px 14px;border-radius:⟦값:모서리-기본⟧px;background:${OKB};color:${OK};font-size:13px;font-weight:⟦값:굵기-500⟧;line-height:1.7">설정했습니다 — 하다학원 · 원장 owner@example.com · 관 본관, 2관</div><div style="font-size:13px;color:⟦값:회색-8⟧;line-height:1.7">이제 원장이 그 구글 메일로 로그인합니다. 직원은 로그인 뒤 설정 › 권한에서 초대합니다. 이 서버의 관리자 전용 버튼은 더 나오지 않습니다.</div>${gpri("로그인 화면으로")}`)
    : gcard(gfld("설정 코드", gin(o.code, { focus: o.codeFocus }), CODEHELP) + gfld("학원 이름", gin(o.name, { ph: "하다학원" })) + gfld("원장 구글 메일", gin(o.owner, { ph: "owner@example.com" }), "원장이 로그인할 구글 계정(Gmail). 원장은 한 명입니다.") + gbrs(o.brs) + (o.err ? gerr(o.err) : "") + gpri(o.busy ? "저장하는 중…" : "저장", o.busy))) +
  `<div style="align-self:stretch;display:flex;align-items:center;justify-content:space-between">${o.done ? "<span></span>" : glink("back", "로그인으로")}${glink("book", "배포 매뉴얼")}</div>${gproto(!o.done)}</div>`;
const f1 = gform({ code: "", codeFocus: true, name: "", owner: "", brs: ["본관"] });
const f2 = gform({ code: DOTS, name: "하다학원", owner: "owner@example.com", brs: ["본관", "2관"] });
const f3 = gform({ code: DOTS, name: "하다학원", owner: "owner@example.com", brs: ["본관", "2관"], err: "설정 코드가 맞지 않습니다. 서버를 올린 사람에게 받은 코드를 그대로 넣어 주세요(대소문자 구분)." });
const f4 = gform({ code: DOTS, name: "하다학원", owner: "owner@example.com", brs: ["본관", "2관"], busy: true });
const f5 = gform({ done: true });
const f6 = gform({ code: DOTS, name: "하다학원", owner: "owner@example.com", brs: ["본관"], err: "이 서버는 이미 설정되어 있습니다. 원장 계정으로 로그인하세요." });
const c03 = card("03", "처음 설정 폼", "로그인 화면에서 \"관리자 전용 · 처음 설정\"을 누르면 로그인 틀(반반 나눔의 오른쪽 칸) 안에 들어옴. 앱 원본 = 커밋 8634cb6 docs/index.html. 아래는 오른쪽 칸만 잘라 보임.",
  "폼 폭 440 · 카드 안 입력칸 높이 40(공용 입력칸 44가 아님). 위에서 아래: 제목 · 설명 · [설정 코드 · 학원 이름 · 원장 구글 메일 · 관 이름 칩 · 오류 한 줄 · 저장] 카드 · 로그인으로 / 배포 매뉴얼 · 시제품 스위치. 오류는 칸마다가 아니라 저장 단추 위 붉은 알림 한 줄.",
  well([
    st("1 처음 — 설정 코드에 초점", f1, 560), st("2 입력 중 — 관 둘", f2, 560), st("3 서버가 돌려준 이유 — 알림 한 줄", f3, 560),
    st("4 보내는 중 — 단추만 흐려짐", f4, 560), st("5 끝 — 초록 알림", f5, 560), st("6 이미 설정됨", f6, 560),
  ].join("")) + well([
    st("관 이름 칩", `<div style="display:flex;flex-wrap:wrap;gap:8px;width:420px">${gbr("본관", true)}${gbr("2관", true)}${gbr("3관", true)}${gadd}</div>`, 440),
    st("시제품 스위치 켬 · 끔", `<div style="display:flex;flex-direction:column;gap:8px">${gproto(true)}${gproto(false)}</div>`, 260),
    st("스위치가 하는 일", `<span style="font-size:13px;line-height:1.7;width:420px;display:block">진짜 앱엔 없는 시제품 전용 칸. 켬 = 서버가 \"원장 없음(needed: true)\"이라고 답한 것으로 봄 → 로그인 화면에 \"관리자 전용 · 처음 설정\"이 보이고 폼이 저장됨. 끔 = 이미 설정된 서버(needed: false) → 그 단추가 사라짐. 폼으로 설정을 마치면 스위치도 자동으로 꺼짐.</span>`, 440),
  ].join("")) + ul([
    "설정 코드는 가려서 보임(password 칸). 눈 모양 단추 없음. 도움말은 \"서버를 올린 사람이 원장에게만 알려 준 코드(16자 이상).\" — 시제품은 그 뒤에 예시 코드 한 줄이 붙지만 이 시트엔 적지 않음(진짜 앱엔 안 붙음). 코드 실제 값은 화면 · 문서 · Git 어디에도 적지 않음.",
    "관 이름은 칩 하나 = 입력 하나(칩 안에서 바로 적음, 너비 96). 처음엔 \"본관\" 한 칩(실제 값, 지울 수 없게 × 없음). 칩이 둘 이상이면 각 칩 오른쪽에 ×. [+ 관 추가]는 점선 단추, 누르면 빈 칩이 생기고 바로 입력 초점. 서버 규칙 = 관 이름 1~30자(칩은 글자 수 제한 30), 20개까지, 서로 겹치면 안 됨. 앱은 20개가 넘어도 단추를 막지 않고 저장할 때 서버 문구로 거절함.",
    "저장 단추는 처음부터 켜져 있음(비어 있어도 누를 수 있음) — 칸 검사는 서버(시제품은 서버 setup.mjs와 같은 순서: 이미 설정됨 → 설정 코드 → 학원 이름 1~60자 → 원장 메일 꼴 → 관 이름)가 하고 거절 이유를 알림 한 줄로 돌려줌. 보내는 동안엔 단추만 \"저장하는 중…\"으로 흐려지고 칸은 잠기지 않음. 설정 코드가 다르면 서버가 1초 늦게 답함.",
    "거절 문구(앱): 설정 코드가 맞지 않습니다… / 학원 이름을 넣어 주세요(60자까지). / 원장 구글 메일을 확인해 주세요. 예: owner@example.com / 관 이름은 1~30자로, 비우지 말고 넣어 주세요. / 관 이름이 비었거나 겹칩니다. / 이 서버는 이미 설정되어 있습니다. 원장 계정으로 로그인하세요.",
    "끝 화면: 폼 카드 자리에 초록 알림(설정한 이름 · 원장 메일 · 관) + 안내 + [로그인 화면으로]. 구글 버튼은 이 화면에 없음(누르면 로그인 화면). 아래 줄의 \"로그인으로\"도 끝에서는 사라짐.",
    "배포 매뉴얼 단추는 같은 틀 안에서 deploy.md를 읽기 화면으로 보여 줌(앱 매뉴얼 메뉴와 같은 파일, 읽기 모양은 C-P30).",
  ]), true);

// ── 04 직원 초대 입력
const IPW = 560;
const panel = (inner, w = IPW) => `<div style="box-sizing:border-box;width:${w}px;border:1px solid ${LBD};border-radius:⟦값:모서리-큰⟧px;background:⟦값:회색-1⟧;overflow:hidden;display:flex;flex-direction:column"><div style="display:flex;align-items:center;gap:8px;padding:14px 20px;border-bottom:1px solid ${LN}"><span style="⟦값:글자꼴-소제목⟧;flex:1">직원 초대</span><span style="color:${G};display:flex">${ic("x", 16)}</span></div><div style="padding:16px 20px;display:flex;flex-direction:column;gap:14px">${inner}</div></div>`;
const roleBox = box("강사", "lock", { w: 160, right: `<span style="color:${G};display:flex">${ic("lock", 14)}</span>` });
const brChips = (a, b) => `<div style="display:flex;gap:6px">${chip("본관", a ? "on" : "rest")}${chip("2관", b ? "on" : "rest")}</div>`;
const roleRow = `<div style="display:flex;gap:16px;align-items:flex-start">${field("역할", roleBox, false)}<div style="display:flex;flex-direction:column;gap:6px;flex:1"><span style="font-size:12px;font-weight:⟦값:굵기-500⟧;color:${G}">초대로는 강사만</span><span style="font-size:12px;color:${G};line-height:1.6">원장은 처음 설정에서 정한 한 명뿐입니다.</span></div></div>`;
const inv = (o) => panel(
  field("받을 사람의 구글 메일", o.mail, true, o.mailErr) + roleRow +
  `<div style="display:flex;flex-direction:column;gap:6px">${label("들어갈 관", true)}${o.br}${o.brErr ? errLine(o.brErr) : ""}</div>` +
  (o.banner || "") +
  `<div style="display:flex;align-items:center;justify-content:flex-end;gap:8px">${btn("닫기", "line")}${o.send}</div>`);
const m = (v, mode) => box(v, mode, { w: 520, ph: "예: teacher@example.com" });
const i1 = inv({ mail: m("", "focus"), br: brChips(false, false), send: btn("초대 발송", "off") });
const i2 = inv({ mail: m("seoyeon@example.com", "focus"), br: brChips(true, false), send: btn("초대 발송", "pri") });
const i3 = inv({ mail: m("seoyeon@example", "err"), mailErr: "메일 주소 꼴이 아닙니다.", br: brChips(true, true), send: btn("초대 발송", "pri") });
const i4 = inv({ mail: m("seoyeon@example.com", "lock"), br: brChips(true, false), send: btn("보내는 중", "off", { icon: "spin" }) });
const i5 = inv({ mail: m("", "rest"), br: brChips(true, false), banner: bannerTop("seoyeon@example.com에 초대 메일을 보냈습니다. 본관 강사로 받습니다.", "ok"), send: btn("초대 발송", "off") });
const i6 = inv({ mail: m("seoyeon@example.com", "err"), br: brChips(true, false), banner: bannerTop("초대는 만들었지만 메일을 보내지 못했습니다. 목록에서 재발송을 눌러 보세요."), send: btn("초대 발송", "pri") });
const rejRow = (reason, where, shown) => [reason, where, shown];
const c04 = card("04", "직원 초대 — 입력과 거절", "직원 화면 보조창. 원장만 열 수 있음(다른 역할은 단추가 없음).",
  "받을 메일 + 역할(강사 고정, 잠금 칸) + 들어갈 관(칩, 하나 이상). 원장은 초대로 줄 수 없어 역할 고르기가 없음. 보내면 서버가 대기 초대 줄을 만들고 메일을 보냄.",
  well([
    st("1 빈칸", i1, IPW), st("2 입력 중", i2, IPW), st("3 메일 꼴 오류", i3, IPW),
    st("4 보내는 중", i4, IPW), st("5 끝 — 메일 발송 완료", i5, IPW), st("6 줄은 만들었고 메일은 못 보냄", i6, IPW),
  ].join("")) +
  `<div style="margin-top:4px;font-size:13px;font-weight:⟦값:굵기-700⟧">서버가 거절하는 이유 4가지 → 보여 줄 줄</div>` +
  tbl(["서버 거절(why)", "어디에 보임", "화면 문구"], [
    ["초대로 줄 수 없는 역할", "보조창 위 알림", "원장은 초대로 줄 수 없습니다. 강사로만 초대할 수 있습니다."],
    ["이미 초대 대기 중", "메일 칸 아래", "이미 초대를 보낸 메일입니다. 아래 목록에서 다시 보내거나 취소하세요."],
    ["이미 직원", "메일 칸 아래", "이미 이 학원 직원입니다."],
    ["메일 꼴", "메일 칸 아래", "메일 주소 꼴이 아닙니다."],
  ], [190, 160, 430]) + ul([
    "\"초대로 줄 수 없는 역할\"은 화면이 역할을 강사로 고정하므로 보통 안 나옴 — 서버가 막는 마지막 문이라 문구만 정해 둠.",
    "초대 메일은 구글 로그인 앱의 이름(학원 이름)으로 감. 받은 사람이 같은 구글 메일로 로그인하면 바로 강사로 들어옴(accept).",
    "서버가 돌려주는 메일 결과: 보냄 / \"메일 발송 연결 없음\" / \"메일을 보내지 못함\". 둘째 · 셋째는 6번처럼 줄은 있고 메일만 못 간 경우.",
  ]), true);

// ── 05 초대 목록
const sdot = { 대기: dot2(WARN, "대기"), 수락: dot2(OK, "수락"), 취소됨: dot2(PH, "취소됨") };
function dot2(c, t) { return L.dot(c, t, 70); }
const brT = (t) => tag(t, GRAY, "⟦값:회색-2|글자⟧");
const lrow = (mail, br, state, when, acts, o = {}) => `<div style="display:flex;align-items:center;gap:12px;padding:0 16px;height:48px;box-sizing:border-box;border-top:1px solid ${LN};${o.hv ? "background:#F1F4FB;" : ""}${o.dim ? "opacity:.6;" : ""}"><span style="width:250px;flex:none;font-size:13px;font-weight:⟦값:굵기-500⟧;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${mail}</span><span style="width:56px;flex:none">${tag("강사", INFO, INFOB)}</span><span style="width:110px;flex:none;display:flex;gap:4px">${br.map(brT).join("")}</span><span style="width:80px;flex:none">${sdot[state]}</span><span style="width:96px;flex:none;font-size:12px;color:${G}">${when}</span><span style="flex:1;display:flex;justify-content:flex-end;gap:4px">${acts}</span></div>`;
const act = (resend, cancel, o = {}) => (resend ? btn("재발송", o.busy ? "off" : "line", { icon: o.busy ? "spin" : "repeat" }) : "") + (cancel ? btn("취소", "line") : "");
const lhead = `<div style="display:flex;align-items:center;gap:12px;padding:0 16px;height:36px;box-sizing:border-box;background:${BG};font-size:12px;color:${G}"><span style="width:250px;flex:none">구글 메일</span><span style="width:56px;flex:none">역할</span><span style="width:110px;flex:none">관</span><span style="width:80px;flex:none">상태</span><span style="width:96px;flex:none">보낸 날</span><span style="flex:1;text-align:right">동작</span></div>`;
const listBox = (rows, w = 1000) => `<div style="box-sizing:border-box;width:${w}px;border:1px solid ${LBD};border-radius:⟦값:모서리-큰⟧px;background:⟦값:회색-1⟧;overflow:hidden"><div style="display:flex;align-items:center;gap:8px;padding:12px 16px"><span style="font-size:15px;font-weight:⟦값:굵기-700⟧;flex:1">초대 목록</span>${btn("직원 초대", "pri", { icon: "plus" })}</div>${lhead}${rows}</div>`;
const lAll = listBox(
  lrow("seoyeon@example.com", ["본관"], "대기", "12월 8일", act(true, true)) +
  lrow("minjun@example.com", ["본관", "2관"], "대기", "12월 7일", act(true, true), { hv: true }) +
  lrow("teacher3@example.com", ["2관"], "수락", "12월 5일", "", { dim: true }) +
  lrow("teacher4@example.com", ["본관"], "취소됨", "12월 3일", "", { dim: true }));
const lBusy = listBox(lrow("seoyeon@example.com", ["본관"], "대기", "12월 8일", act(true, true, { busy: true })) + lrow("minjun@example.com", ["본관", "2관"], "대기", "12월 7일", act(true, true)));
const lEmpty = `<div style="box-sizing:border-box;width:1000px;border:1px solid ${LBD};border-radius:⟦값:모서리-큰⟧px;background:⟦값:회색-1⟧;overflow:hidden"><div style="display:flex;align-items:center;gap:8px;padding:12px 16px"><span style="font-size:15px;font-weight:⟦값:굵기-700⟧;flex:1">초대 목록</span>${btn("직원 초대", "pri", { icon: "plus" })}</div><div style="border-top:1px solid ${LN};padding:28px 16px;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center">${ic("users", 20, G)}<span style="font-size:13px;font-weight:⟦값:굵기-500⟧">대기 중인 초대가 없습니다</span><span style="font-size:12px;color:${G}">[직원 초대]로 강사를 초대하세요.</span></div></div>`;
const toastCancel = L.toast("seoyeon@example.com 초대를 취소했습니다.", "되돌릴 수 없음", "⟦값:회색-9|글자⟧", "#F4B2AA");
const dBtn = (t, kind) => `<span style="height:36px;box-sizing:border-box;padding:0 16px;border-radius:⟦값:모서리-기본⟧px;display:inline-flex;align-items:center;font-size:14px;white-space:nowrap;${kind === "danger" ? "background:⟦값:빨강-7⟧;color:⟦값:회색-1⟧;font-weight:⟦값:굵기-700⟧" : "border:⟦값:선-테두리⟧;background:⟦값:회색-1⟧;color:⟦값:회색-9⟧;font-weight:⟦값:굵기-500⟧"}">${t}</span>`;
const confirmCancel = `<div role="alertdialog" style="width:420px;max-width:100%;box-sizing:border-box;background:⟦값:회색-1⟧;border-radius:⟦값:모서리-큰⟧px;box-shadow:0 24px 64px rgba(31,30,27,.24);padding:24px;display:flex;flex-direction:column;gap:12px;position:relative;z-index:⟦값:층-팝오버⟧"><div style="font-size:18px;font-weight:⟦값:굵기-700⟧">초대를 취소하시겠습니까?</div><div style="font-size:14px;color:${G};line-height:1.6">seoyeon@example.com이 구글로 로그인해도 들어오지 못합니다. 필요하면 다시 초대할 수 있습니다.</div><div style="display:flex;justify-content:flex-end;gap:8px">${dBtn("그대로 두기")}${dBtn("초대 취소", "danger")}</div></div>`;
const c05 = card("05", "직원 초대 목록 — 상태 · 재발송 · 취소", "직원 화면 안 [초대 목록]. 원장만 봄.",
  "한 줄 = 메일 · 역할(강사) · 관 · 상태 · 보낸 날 · 동작. 대기 줄에만 [재발송] · [취소]. 수락 · 취소됨 줄은 단추 없이 옅게(60%).",
  well([st("여러 상태", lAll, 1000), st("다시 보내는 중 — 그 줄만 단추가 돈다", lBusy, 1000), st("대기 없음", lEmpty, 1000)].join(""), true) + well([
    st("상태 꼬리표", `<div style="display:flex;gap:16px">${sdot.대기}${sdot.수락}${sdot.취소됨}</div>`),
    st("[취소] 누르면 — 확인창(한 모양: 폭 420 · 여백 24 · 위험은 빨강 ⟦값:빨강-7⟧, 주황 없음)", confirmCancel),
    st("재발송 끝 — 알림", L.toast("seoyeon@example.com에 초대 메일을 다시 보냈습니다.")),
    st("재발송 실패", L.toast("메일을 보내지 못했습니다. 잠시 뒤 다시 눌러 보세요.", "", ERR)),
  ].join("")) + ul([
    "대기 = 주황 점, 수락 = 초록 점, 취소됨 = 회색 점(글자 12px 500, 점 7). 점만으로 알리지 않고 늘 글자를 같이 씀.",
    "[재발송]은 메일 링크가 만료됐을 때. 누르면 같은 메일로 새 링크를 보냄(초대 줄은 그대로, 보낸 날도 그대로). 보내는 동안 그 줄 단추만 막힘.",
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
    ["처음 설정 발송", "POST {code, name, owner, branches[]} → {ok}", "폼(03). 저장하는 중… · 끝"],
    ["이유 · 설정 코드", "설정 코드가 다름", "저장 단추 위 알림 한 줄(03-3)"],
    ["이유 · 이미 설정됨", "이미 설정됨", "폼 위 알림 + 돌아가기(03-6)"],
    ["이유 · 학원 이름", "학원 이름(1~60자)", "저장 단추 위 알림 한 줄"],
    ["이유 · 원장 메일", "원장 구글 메일 꼴", "저장 단추 위 알림 한 줄"],
    ["이유 · 관 이름", "관 이름(1~30자, 20개까지)", "저장 단추 위 알림 한 줄(앱은 20개에서 단추를 막지 않음)"],
    ["서버 안내 이유", "서버에 설정 코드가 없음 — 납품 지침 2단계", "폼 위 알림(납품 담당자용 문구, 원장은 보통 안 봄)"],
    ["역할", "첫 원장 한 명. 초대 역할은 원장 · 실장 · 강사 · 조교(서버 invite_staff 판 55 — 관리자는 원장 · 관리자까지, 그 밖의 사람은 자기 관에서 실장 · 강사 · 조교만). 학원 하나에 관 여러 개", "역할 칸 = 고르기(04), 목록은 내가 줄 수 있는 역할(my_grant). 관은 칩"],
    ["초대 · 발송", "invite {email, role, branches, staff?} → {ok, mailed}", "초대 보조창(04). 직원 줄 연결(staff)은 07"],
    ["이유 · 초대", "초대로 줄 수 없는 역할 / 이미 초대 대기 중 / 이미 직원 / 메일 꼴", "04 아래 표"],
    ["초대 목록", "invites → 대기 중인 초대(메일 · 역할 · 관 · 보낸 날)", "목록(05)"],
    ["재발송 · 취소", "resend {id} · revoke {id}", "줄 단추(05). 없는 초대면 \"없는 초대\""],
    ["메일 결과", "mailed · mail_why(메일 발송 연결 없음 / 메일을 보내지 못함)", "04-6 알림"],
  ], [150, 350, 300]) + ul([
    "예시 값만: 하다학원 · 본관 · 2관 · example.com 메일. 설정 코드는 어디에도 적지 않음(\"••••••\").",
    "매뉴얼 메뉴 · 읽기 화면은 다른 세션 몫이라 이 시트에 없음.",
  ]), true);

// ── 07 직원 줄 연결(앱 set.html 직원 초대 — 점검 D5)
const lkChip = (t, on) => `<span style="height:32px;box-sizing:border-box;padding:0 12px;border-radius:⟦값:모서리-기본⟧px;font-size:13px;font-weight:⟦값:굵기-500⟧;display:inline-flex;align-items:center;white-space:nowrap;border:1px solid ${on ? A : BD};background:${on ? SEL : "⟦값:회색-1|글자⟧"};color:${on ? A : "⟦값:회색-8|글자⟧"}">${t}</span>`;
const lkBox = (chipsHtml) => `<div style="width:${IPW}px;box-sizing:border-box;display:flex;flex-direction:column;gap:6px;padding:16px;border:1px solid ${BD};border-radius:⟦값:모서리-큰⟧px;background:⟦값:회색-1⟧"><span style="font-size:13px;font-weight:⟦값:굵기-500⟧">연결할 직원 줄</span><div style="display:flex;gap:8px;flex-wrap:wrap">${chipsHtml}</div><span style="font-size:12px;color:${G}">미리 만들어 둔 직원 줄을 고르면, 이 메일로 처음 들어올 때 그 설정 그대로 씁니다.</span></div>`;
const c07 = card("07", "직원 줄 연결 — 초대 보조창의 칩 줄", "직원 초대 보조창(04) 안, \"볼 수 있는 관\" 아래 · 오류 알림 위. 앱 설정 > 직원의 초대 칸.", "칩 한 줄에서 하나만 고름: 로그인 없이 미리 만들어 둔 직원 줄들(\"이름 (로그인 없음)\") + 맨 끝 \"새 직원 줄\". 처음 값은 \"새 직원 줄\"(앱 set 값, 점검 261208 D5, 서버 invite의 staff?).",
  well([
    st("처음 — 새 직원 줄", lkBox(lkChip("정하은 (로그인 없음)", false) + lkChip("새 직원 줄", true)), IPW),
    st("미리 만든 줄을 고름", lkBox(lkChip("정하은 (로그인 없음)", true) + lkChip("새 직원 줄", false)), IPW),
    st("미리 만든 줄이 없을 때", lkBox(lkChip("새 직원 줄", true)), IPW),
  ].join("")) + ul([
    "칩 32px · 모서리 8px · 13px 500, 고른 칩 = 파랑 테두리 + 연한 파랑 바탕(" + SEL + ") + 파랑 글자, 안 고른 칩 = " + BD + " 테두리 + 흰 바탕. 칩이 길면 다음 줄로 넘어감, 간격 8px. 줄 제목 13px 500, 도움말 12px 회색.",
    "[초대 발송] 뒤: 새 직원 줄이면 메일 앞부분이 이름이 된 줄이 \"초대 대기\"로 생기고, 미리 만든 줄이면 그 줄이 초대 대기로 바뀌며 로그인 없음 목록에서 빠짐. 초대를 취소하면 그 줄은 다시 로그인 없음으로 돌아옴.",
    "서버 invite {email, role, branches, staff?}의 staff가 이 칩의 값(06 대조표). 앱의 같은 칸은 docs/app/set.html 직원 초대 칸.",
  ]), true);

// ── 04 직원 초대 창 = 앱에서 그대로 뜬 조각(tools/parts/p28/p28-*.html, 대표 261214 "실제 화면 그대로"): 설정 › 권한 [직원 초대](docs/app/permstd.html). 뜨는 법 = tools/parts/p28-capture.cjs. 옛 손그림 04(강사 고정 역할 · 칩) · 07(직원 줄 연결 칩 줄)은 부품 보기 '이전' 탭.
const css28 = new Map();
const S28 = (n) => {
  const h = L.fs.readFileSync(require("path").join(__dirname, "p28", "p28-" + n + ".html"), "utf8");
  return `<div class="p28" style="display:contents">` + h.replace(/ style="([^"]*)"/g, (m, s2) => { if (!css28.has(s2)) css28.set(s2, "q28-" + css28.size.toString(36)); return ` class="${css28.get(s2)}"`; }) + `</div>`;
};
const r04 = card("04", "직원 초대 — 실제 화면(메일 · 관 · 역할 · 연결할 직원 줄)", "설정 › 권한 오른쪽 위 [직원 초대](서버 모드에서는 관리자 · 원장만, 다른 역할은 안내).",
  "가운데에 뜨는 확인 창. 메일 · 볼 수 있는 관 · 역할 · 연결할 직원 줄을 고르고 [초대 발송]. 역할 목록은 그 관에서 내가 줄 수 있는 역할(예시 = 실장 · 강사 · 조교), 연결할 직원 줄은 미리 만들어 둔 줄(로그인 없음) 또는 '새 직원 줄'. 메일 꼴이 아니면 [초대 발송]이 흐리고 아래에 '메일 주소를 확인해 주세요.'.",
  well([
    st("처음 — 메일 비어 있음(발송 막힘 · 아래 안내)", S28("inv-empty")),
    st("메일을 치는 중 — 꼴이 아직 안 맞음", S28("inv-bad")),
    st("메일 꼴이 맞음 — [초대 발송]이 켜짐", S28("inv-ready")),
  ].join(""), true) + ul([
    "앱이 지금 그리는 모습 그대로(예시 데이터). 역할이 '강사 고정'이 아니라 고르는 칸이고, 안내 글 '미리 만들어 둔 직원 줄을 고르면 이 메일로 처음 들어올 때 그 줄과 이어집니다'가 창 안에 있음.",
    "근거: tools/menus/settings/perm-extra.cjs(pmInvDecl). 보내면 서버 op invite(email · role · branches · staff). 옛 손그림(강사 고정 · 관 칩 · 잠금 칸 · 보내는 중 · 배너)은 부품 보기 '이전' 탭.",
  ]), true);
const T = require("./sheet-tail.cjs");
const tl = T.tail({ id: "C-P28", no: ["08", "09"], title: "서버 길(academy-setup · 초대) 보내고 받는 값",
  sources: ["tools/server.js — setupNeeded() · setup(body) (academy-setup 읽기 · 보내기)", "tools/build-app.cjs — 관리자 전용 · 처음 설정 폼(SU: code · name · owner · brs · err · busy · SUERR 거절 문구)", "tools/menus/settings/perm-extra.cjs — 직원 초대(op invite · invites · resend · revoke) · pmSay · pmMailSay"],
  check: [{ file: "tools/server.js" }, { file: "tools/build-app.cjs" }, { file: "tools/menus/settings/perm-extra.cjs" }],
  note: "화면은 서버가 정한 이름 · 값 그대로 보내고 받음(서버 이름 · 값은 바꾸지 않음 — 기준 = 서버 저장소 academy-management-v3). 설정 코드 값은 어디에도 적지 않음. 아래 이름은 앱이 실제 보내고 읽는 것.",
  notAvail: ["로그인 거절 알림(\"이 학원에 초대받지 않은 계정입니다…\")은 서버(계정 생성 문)가 정한 글 — 앱 쪽 받는 함수 없음, 이 시트 02가 기준"],
  vals: [
    ["needed", "참거짓", "true", "처음 설정 읽기(GET academy-setup → { ok, needed }) 결과. true일 때만 로그인에 '관리자 전용' 단추. 읽기 실패면 단추를 숨김"],
    ["code", "글", "\"••••••\"", "처음 설정 보내기(POST)의 설정 코드(가려서 입력). 서버가 맞는지 확인 — 값은 적지 않음"],
    ["name", "글", "\"하다학원\"", "처음 설정: 학원 이름(1~60자)"],
    ["owner", "글", "\"owner@example.com\"", "처음 설정: 원장 구글 메일(앱이 소문자로 바꿔 보냄)"],
    ["branches", "목록", "[\"본관\", \"2관\"]", "처음 설정: 관 이름 목록(1~30자 · 20개까지). 앱 폼 안의 이름은 brs, 처음엔 [\"본관\"] 한 칩"],
    ["op", "글", "\"invite\" | \"invites\" | \"resend\" | \"revoke\" | \"staff\"", "직원 연결 서버 길 이름. invites = 대기 초대 목록 읽기"],
    ["email", "글", "\"teacher@example.com\"", "초대: 받을 사람의 구글 메일"],
    ["role", "글", "\"강사\"", "초대: 역할. 원장 · 실장 · 강사 · 조교를 받음(서버 invite_staff 판 55). 관리자는 원장 · 관리자까지, 관리자가 아닌 사람은 자기 관에서 실장 · 강사 · 조교만. 고를 목록 = myAccess grant(my_grant())"],
    ["branches", "목록", "[관 id]", "초대: 들어갈 관 id 목록(앱은 고른 관 하나를 담음)"],
    ["staff", "글", "직원 줄 id", "초대: 연결할 로그인 없는 직원 줄(선택). 없으면 새 직원"],
    ["id", "글", "초대 id", "재발송 { op: resend, id } · 취소 { op: revoke, id }의 초대 하나"],
    ["ok", "참거짓", "true", "서버 답 공통 — false면 why 문구를 보임"],
    ["why", "글", "\"이미 초대 대기 중\"", "서버가 거절한 이유(pmSay가 사용자 글로 바꿈: 메일 꼴 · 이미 직원 · 이미 초대 대기 중 · 초대로 줄 수 없는 역할 · 없는 초대 …)"],
    ["mailed", "참거짓", "true", "초대 답: 메일이 갔는지. false면 mail_why(메일 발송 연결 없음 · 메일을 보내지 못함)를 알림에 덧붙임"],
    ["mail_why", "글", "\"메일 발송 연결 없음\"", "메일이 안 간 이유(줄은 만들어졌음)"],
  ] });
let out28 = page("C-P28 · 처음 설정 · 직원 초대 · 로그인 거절", "C-P28 · 처음 설정 · 직원 초대 · 로그인 거절", "서버가 정한 값(261208)을 그대로 쓰는 화면 부품. 로그인은 구글 버튼 하나, 처음 설정은 원장 없는 새 서버에서만. 초대 창(04)은 앱 실제 화면, 서버 값 대조표(06)는 서버 판 55 기준(초대 역할은 원장 · 실장 · 강사 · 조교, 261214 서버 답). 로그인 꼴은 C-P01, 입력칸·칩·알림은 공용 부품. 예시 데이터만 사용.", [c01, c02, c03, r04, c05, c06, tl].join("\n"), process.argv[3] || 6000);
const RESET28 = ":where(.p28) :where(button,input,select,textarea){border:0;font:inherit;color:inherit;text-align:inherit;letter-spacing:inherit;text-transform:inherit;text-indent:inherit;word-spacing:inherit;text-shadow:inherit;white-space:nowrap}";
out28 = out28.replace("</style>\n</helmet>", RESET28 + "\n" + [...css28].map(([s2, c]) => `.${c}{${s2.replace(/&quot;/g, '"').replace(/&amp;/g, "&")}}`).join("\n") + "\n</style>\n</helmet>");
L.fs.writeFileSync(process.argv[2], out28);
console.log("ok");
