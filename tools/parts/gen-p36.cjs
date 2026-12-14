// node gen-p36.cjs <out> [height] — C-P36 앱에서 온 부품(앱에만 있던 것을 값 그대로 옮김, 대표 261208)
const L = require("./parts-lib2.cjs");
const { A, INK, G, BD, LBD, LN, BG, SEL, PH, RING, ERR, OK, OKB, WARN, WARNB, INFO, INFOB, card, ul, well, st, note, tbl, page } = L;

// 아이콘 — 앱 원본의 path 값 그대로
const svg = (d, s = 16, w = 1.8, c = "currentColor") => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="${d}"></path></svg>`;
const D = {
  print: "M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z",
  send: "M22 2 11 13M22 2l-7 20-4-9-9-4z",
  bin: "M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6",
  x: "M18 6 6 18M6 6l12 12",
  check: "M20 6 9 17l-5-5",
  plus: "M12 5v14M5 12h14",
  tbl: "M3 5h18v14H3zM3 10h18M9 5v14",
  chart: "M18 20V10M12 20V4M6 20v-6",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
  bld: "M3 21h18M5 21V7l7-4 7 4v14M9 9h.01M9 13h.01M9 17h.01M15 9h.01M15 13h.01M15 17h.01",
  list: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
  chev2: "m7 15 5 5 5-5M7 9l5-5 5 5",
  dbm: "M4 2L20 2A2 2 0 0 1 22 4L22 8A2 2 0 0 1 20 10L4 10A2 2 0 0 1 2 8L2 4A2 2 0 0 1 4 2zM4 14L20 14A2 2 0 0 1 22 16L22 20A2 2 0 0 1 20 22L4 22A2 2 0 0 1 2 20L2 16A2 2 0 0 1 4 14zM6 6L6.01 6M6 18L6.01 18",
};
const POPSH = "0 8px 28px rgba(31,30,27,0.16),0 0 0 1px #E3E1DC";
const leaf = `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21V11" stroke="#3E7B4F" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M12 12C12 7 8 4 3 4c0 5 4 8 9 8z" fill="#6DB07F"/><path d="M12 10c0-4 3-7 8-7 0 4-3 7-8 7z" fill="#F2A65A"/></svg>`;
const PAL = [["⟦값:파랑-1|글자⟧", "⟦값:파랑-7.2|글자⟧"], ["⟦값:초록-2|글자⟧", "⟦값:초록-6|글자⟧"], ["⟦값:주황-2|글자⟧", "⟦값:주황-7|글자⟧"], ["⟦값:보라-2|글자⟧", "⟦값:보라-7|글자⟧"], ["⟦값:청록-2|글자⟧", "⟦값:청록-7|글자⟧"]];
const stage = (w, h, inner, bg = "#FFFFFF") => `<div style="width:${w}px;height:${h}px;box-sizing:border-box;position:relative;overflow:hidden;border:1px solid ${LBD};border-radius:10px;background:${bg}">${inner}</div>`;
const toast = (txt, undo) => `<div role="status" style="display:inline-flex;align-items:center;gap:10px;height:40px;box-sizing:border-box;padding:0 6px 0 16px;border-radius:8px;background:⟦값:회색-9⟧;color:#FFFFFF;font-size:13px;white-space:nowrap"><span style="padding-right:10px">${txt}</span>${undo ? `<span style="height:28px;padding:0 10px;border-radius:6px;background:rgba(255,255,255,0.12);color:#FFFFFF;font-weight:700;font-size:13px;display:inline-flex;align-items:center">되돌리기</span>` : ""}</div>`;

// ---------- 01 선택 막대 (점검 B15) ----------
const barBtn = (d, t, hov) => `<span style="height:32px;padding:0 10px;display:flex;align-items:center;gap:6px;border-radius:6px;background:${hov ? "#EFEEEB" : "transparent"};font-size:13px;color:⟦값:회색-8⟧">${svg(d, 16, 1.8)}${t}</span>`;
const selBar = (n, hov) => `<div role="toolbar" aria-label="선택한 학생 동작" style="display:flex;align-items:center;gap:2px;height:44px;box-sizing:border-box;padding:0 6px 0 16px;border-radius:10px;background:#FFFFFF;box-shadow:0 8px 28px rgba(31,30,27,0.16),0 0 0 1px #E3E1DC;white-space:nowrap"><span style="font-size:13px;font-weight:700;color:${A};padding-right:12px;margin-right:4px;border-right:1px solid #E3E1DC;line-height:24px">${n}명 선택</span>${barBtn(D.print, "인쇄", hov === 0)}${barBtn(D.send, "메시지 발송", hov === 1)}${barBtn(D.bin, "휴지통", hov === 2)}<span style="width:1px;height:20px;background:#E3E1DC;margin:0 4px"></span><span style="width:32px;height:32px;border-radius:6px;display:flex;align-items:center;justify-content:center;color:⟦값:회색-6⟧;background:${hov === 3 ? "#EFEEEB" : "transparent"}">${svg(D.x, 16, 2)}</span></div>`;
const faintRows = (n) => Array.from({ length: n }, (_, i) => `<div style="height:36px;display:flex;align-items:center;gap:10px;padding:0 14px;border-top:1px solid ${LN};font-size:13px;color:${PH}"><span style="width:16px;height:16px;border-radius:4px;background:${i < 2 ? A : "#FFFFFF"};border:1.5px solid ${i < 2 ? A : BD};box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center">${i < 2 ? svg(D.check, 12, 3, "#FFFFFF") : ""}</span>예시 학생 ${i + 1}</div>`).join("");
const barStage = (n, hov, withToast) => stage(500, withToast ? 190 : 130, `<div style="position:absolute;left:0;right:0;top:0">${faintRows(withToast ? 4 : 2)}</div>${withToast ? `<div style="position:absolute;left:0;right:0;bottom:84px;display:flex;justify-content:center">${toast("예시 학생 1명을 휴지통으로 보냈습니다", true)}</div>` : ""}<div style="position:absolute;left:0;right:0;bottom:24px;display:flex;justify-content:center">${selBar(n, hov)}</div>`);
const c01 = card("01", "선택 막대", "학생 표(재원생 · 신규문의 · 수강 예정 · 등록 보류 · 퇴원 · 전체 탭)에서 줄 맨 앞 체크 칸을 하나 이상 켰을 때. 표 아래 가운데.",
  "체크한 줄이 있으면 뜨고 없으면 사라짐. 글은 \"n명 선택\" + 인쇄 · 메시지 발송 · 휴지통, 맨 끝 X로 선택 해제(Esc도 같음).",
  well([
    st("2명 선택", barStage(2)),
    st("단추에 마우스를 올림 — 바탕 #EFEEEB", barStage(2, 1)),
    st("알림이 함께 뜰 때 — 알림이 막대 위로 올라감", barStage(1, undefined, true)),
  ].join(""), true) + ul([
    "막대: 높이 44 · 모서리 10 · 바탕 #FFFFFF · 그림자 0 8px 28px rgba(31,30,27,0.16) + 1px #E3E1DC · 표 영역 아래에서 24px 띄워 가운데(왼쪽 50% · 겹침 8). 안쪽 왼쪽 16 · 오른쪽 6 · 단추 사이 2.",
    "\"n명 선택\": 13px · 700 · 주 색 " + A + " · 오른쪽에 1px #E3E1DC 선(안쪽 12 · 바깥 4). 단추: 높이 32 · 안쪽 좌우 10 · 모서리 6 · 아이콘 16(선 1.8) + 글 13px ⟦값:회색-8⟧ · 올리면 #EFEEEB.",
    "단추 세 개 = 인쇄(인쇄 미리보기 열기) · 메시지 발송(예시 알림만, 앱에서는 실제 발송 없음) · 휴지통(체크한 줄 모두, 되돌리기 알림). 선 1×20 뒤 X 단추 32×32(모서리 6 · 아이콘 16 · 선 2 · 글 ⟦값:회색-6⟧, 이름표 \"선택 해제\").",
    "막대가 떠 있는 동안 표 아래 여백이 24 → 84로 늘고, 알림(되돌리기)도 바닥에서 84 위로 올라가 막대를 가리지 않음. 가로 폭은 내용 폭(글에 따라 달라짐, 점검 기록 398).",
    "근거: project/Screens.dc.html 327-336(막대 틀) · 730-733(글 \"n명 선택\" · 단추 목록) · 2520-2521(알림 위치 84). 찾은 글자 \"명 선택\".",
  ]));

// ---------- 02 관 전환 팝오버 (A17) ----------
const brRow = (o) => `<div style="position:relative;padding-left:${o.pl || 0}px">${o.sub ? `<span style="position:absolute;left:23px;top:0;height:${o.vh};width:1px;background:#D3D1CA"></span><span style="position:absolute;left:23px;top:24px;width:10px;height:1px;background:#D3D1CA"></span>` : ""}<div style="width:100%;box-sizing:border-box;height:48px;display:flex;align-items:center;gap:10px;padding:0 10px;border-radius:8px;background:${o.on ? "#E8EDF8" : "transparent"};color:⟦값:회색-9⟧"><span style="width:28px;height:28px;flex:none;box-sizing:border-box;border-radius:8px;background:${o.cbg};color:${o.cink};box-shadow:${o.ring || "none"};display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700">${o.logo ? leaf : o.ini}</span><span style="flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.3"><span style="font-size:14px;font-weight:${o.on ? 700 : 500}">${o.name}</span><span style="font-size:12px;color:⟦값:회색-6⟧">${o.meta}</span></span>${o.on ? svg(D.check, 18, 2.5, A) : ""}</div></div>`;
const menuItem = (d, t, sub, color, w) => `<div style="height:44px;display:flex;align-items:center;gap:10px;padding:0 10px;border-radius:8px;font-size:14px;font-weight:500;color:${color || "⟦값:회색-9|글자⟧"}">${svg(d, 18, w || 1.8)}${t}${sub ? `<span style="flex:1"></span><span style="font-size:12px;color:⟦값:회색-6⟧;font-weight:400">${sub}</span>` : ""}</div>`;
const sep = `<div style="height:1px;background:#EFEEEB;margin:6px 4px"></div>`;
const switcherTrigger = `<div style="position:absolute;left:0;top:0;width:281px;height:60px;box-sizing:border-box;display:flex;align-items:center;gap:10px;padding:0 24px;background:#FFFFFF;border-right:1px solid #E3E1DC;border-bottom:1px solid #E3E1DC"><span style="width:32px;height:32px;flex:none;box-sizing:border-box;border-radius:8px;background:#FFFFFF;box-shadow:inset 0 0 0 1px #E3E1DC;display:flex;align-items:center;justify-content:center"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21V11" stroke="#3E7B4F" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M12 12C12 7 8 4 3 4c0 5 4 8 9 8z" fill="#6DB07F"/><path d="M12 10c0-4 3-7 8-7 0 4-3 7-8 7z" fill="#F2A65A"/></svg></span><span style="flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.25"><span style="font-size:14px;font-weight:700;white-space:nowrap">하다학원</span><span style="font-size:12px;color:⟦값:회색-6⟧">본관</span></span>${svg(D.chev2, 16, 2, "⟦값:회색-6|글자⟧")}</div>`;
const swMenu = (curIdx) => `<div role="menu" aria-label="학원·관 전환" style="position:absolute;left:12px;top:60px;width:340px;box-sizing:border-box;background:#FFFFFF;border-radius:12px;box-shadow:${POPSH};padding:8px;display:flex;flex-direction:column;gap:2px"><div style="padding:8px 10px 6px;font-size:12px;font-weight:500;color:⟦값:회색-6⟧">하다학원 · 관 2개</div>${brRow({ name: "전체 관", meta: "본관 + 2관 합계", ini: "하", cbg: "#FFFFFF", cink: "#FFFFFF", logo: true, ring: "inset 0 0 0 1px #E3E1DC", pl: 0, on: curIdx === -1 })}${brRow({ name: "본관", meta: "", ini: "본", cbg: PAL[0][0], cink: PAL[0][1], sub: true, pl: 36, vh: "100%", on: curIdx === 0 })}${brRow({ name: "2관", meta: "", ini: "2", cbg: PAL[1][0], cink: PAL[1][1], sub: true, pl: 36, vh: "24px", on: curIdx === 1 })}<div style="height:44px;display:flex;align-items:center;gap:10px;padding:0 10px;border-radius:8px;font-size:14px;font-weight:500;color:${A}">${svg(D.plus, 18, 2)}관 추가</div>${sep}${menuItem(D.gear, (curIdx === 1 ? "2관" : "본관") + " 설정", "이름 · 로고 · 주소")}${sep}${menuItem(D.bld, "학원 정보", "학원명 · 대표 로고")}${menuItem(D.list, "관 순서 · 숨김 관리")}</div>`;
const c02 = card("02", "관 전환 팝오버", "틀 왼쪽 위 \"하다학원 / 본관\" 단추를 눌렀을 때. 단추 아래에 열림.",
  "전체 관 + 관 목록(고르면 전환, 현재 관은 바탕 + 체크) · \"관 추가\" · 현재 관 설정 · 학원 정보 · 관 순서 · 숨김 관리. 바깥을 누르면 닫힘.",
  well([
    st("현재 관 = 본관", stage(500, 440, switcherTrigger + swMenu(0), BG)),
    st("전체 관 고름", stage(500, 440, switcherTrigger + swMenu(-1), BG)),
  ].join(""), true) + ul([
    "폭 340 · 안쪽 8 · 모서리 12 · 그림자 0 8px 28px rgba(31,30,27,0.16) + 1px #E3E1DC · 줄 사이 2 · 틀 왼쪽에서 12, 위에서 60(틀 머리 높이) · 겹침 100. 머리 글 \"하다학원 · 관 n개\" 12px · 500 · ⟦값:회색-6⟧(안쪽 8 10 6).",
    "관 줄: 높이 48 · 안쪽 좌우 10 · 모서리 8 · 이니셜 칸 28×28 · 모서리 8 · 13px · 700(관마다 반 색 팔레트 5색 돌려 씀: " + PAL.map((p) => p[0] + "/" + p[1]).join(" · ") + ") · 이름 14px(현재 관 700 · 그 밖 500) + 아래 보조 줄 12px ⟦값:회색-6⟧ · 현재 관 바탕 #E8EDF8 + 오른쪽 체크 18(선 2.5, 주 색).",
    "\"전체 관\" 줄은 학원 로고(잎 그림, 칸 바탕 흰색 + 안쪽 1px #E3E1DC) · 보조 줄 \"<관 이름들> 합계\". 관 줄은 왼쪽 36 들여 쓰고 세로선 1px #D3D1CA(left 23)에 가지선 10px(top 24)로 \"전체 관\" 아래에 달림. 마지막 관은 세로선이 24px에서 완료.",
    "아래 단추: 높이 44 · 14px · 500 · 아이콘 18. \"관 추가\"만 주 색 글, 나머지 ⟦값:회색-9⟧ · 보조 글 12px · 400 · 구분선 1px #EFEEEB(위아래 6 · 좌우 4). \"<현재 관> 설정\" 오른쪽 \"이름 · 로고 · 주소\", \"학원 정보\" 오른쪽 \"학원명 · 대표 로고\", \"관 순서 · 숨김 관리\".",
    "관이 하나뿐이면 관 이름 줄 대신 학원명만, 메뉴에는 \"관 추가\"만 남음(앱 안 도움말 5번). 단추: 틀 왼쪽 위 \"하다학원\" 14px · 700 + 현재 관 12px ⟦값:회색-6⟧ + 위아래 화살표 16(로고 32).",
    "근거: project/Screens.dc.html 47-52(단추) · 585-603(팝오버 틀) · 1083-1111(관 목록 · 팔레트 · 전환) · 1123-1125(도움말 글). 찾은 글자 \"관 추가\" · \"관 순서 · 숨김 관리\".",
  ]));

// ---------- 03 관 추가 모달 (A18) ----------
const modalDlg = `<div role="dialog" aria-label="관 추가" style="width:440px;box-sizing:border-box;background:#FFFFFF;border-radius:12px;box-shadow:${POPSH};padding:24px;display:flex;flex-direction:column;gap:16px"><div style="font-size:16px;font-weight:700">관 추가</div><div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:13px;font-weight:500">관 이름</span><div style="height:44px;box-sizing:border-box;border:1px solid #CFCCC5;border-radius:8px;padding:0 12px;display:flex;align-items:center;font-size:14px;color:${PH}">예: 3관</div></div><div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:13px;font-weight:500">로고 (선택)</span><div style="display:flex;align-items:center;gap:12px"><span style="width:44px;height:44px;border-radius:⟦값:모서리-원⟧px;border:1px dashed #CFCCC5;display:flex;align-items:center;justify-content:center;color:⟦값:회색-6⟧;font-size:20px">+</span><span style="font-size:12px;color:⟦값:회색-6⟧;line-height:1.5">없으면 학원 로고를 그대로 쓰고,<br>관 이름의 첫 글자가 표시됩니다.</span></div></div><div style="display:flex;align-items:center;gap:10px;font-size:14px;min-height:44px"><span style="width:18px;height:18px;border-radius:4px;background:${A};display:inline-flex;align-items:center;justify-content:center;flex:none">${svg(D.check, 13, 3.2, "#FFFFFF")}</span>현재 관(본관)의 설정을 복사해서 시작</div><div style="display:flex;justify-content:flex-end;gap:8px"><span style="height:44px;padding:0 20px;border:1px solid #CFCCC5;border-radius:8px;background:#FFFFFF;font-size:14px;font-weight:500;display:inline-flex;align-items:center">취소</span><span style="height:44px;padding:0 20px;border-radius:8px;background:${A};color:#FFFFFF;font-size:14px;font-weight:500;display:inline-flex;align-items:center">추가</span></div></div>`;
const c03 = card("03", "관 추가 모달", "관 전환 팝오버(02)의 \"관 추가\"를 눌렀을 때. 화면 가운데.",
  "관 이름(비우면 \"n관\"으로 자동) · 로고(선택) · 현재 관 설정 복사(처음부터 켜짐). [추가]를 누르면 새 관으로 바로 전환, [취소]는 팝오버로 돌아감.",
  well(st("모달", stage(500, 440, `<div style="position:absolute;inset:0;background:rgba(31,30,27,0.32);display:flex;align-items:center;justify-content:center"><div style="transform:scale(.97)">${modalDlg}</div></div>`, BG)), true) + ul([
    "덮개: 틀 전체를 덮음 · 바탕 rgba(31,30,27,0.32) · 겹침 4. 모달: 폭 440 · 안쪽 24 · 모서리 12 · 그림자 0 8px 28px rgba(31,30,27,0.16) + 1px #E3E1DC · 칸 사이 16. (그림은 칸에 맞추려 97%로 줄임)",
    "제목 16px · 700. 라벨 13px · 500 · 라벨과 칸 사이 6. 이름 칸: 높이 44 · 모서리 8 · 테두리 1px #CFCCC5 · 안쪽 12 · 글 14px · 자리표시 \"예: 3관\".",
    "로고 칸: 44×44 · 모서리 8 · 점선 1px #CFCCC5 · \"+\" 20px ⟦값:회색-6⟧ · 옆 설명 12px · 줄 간격 1.5 · \"없으면 학원 로고를 그대로 쓰고, / 관 이름의 첫 글자가 표시됩니다.\"",
    "복사 줄: 높이 44 이상 · 14px · 체크 상자 18(켜짐) · \"현재 관(<이름>)의 설정을 복사해서 시작\". 단추 두 개 오른쪽 정렬 · 사이 8 · 높이 44 · 안쪽 좌우 20 · 모서리 8 · 14px · 500 · [취소] 테두리 #CFCCC5 흰 바탕, [추가] 주 색 바탕 흰 글.",
    "추가하면 새 관 줄이 \"새 관 · 학생 0명\" 보조 줄로 목록 끝에 생기고 그 관으로 전환됨.",
    "근거: project/Screens.dc.html 605-621(모달 틀) · 1101-1109(startAdd · cancelAdd · confirmAdd). 찾은 글자 \"관 추가\" · \"현재 관(\" · \"로고 (선택)\".",
  ]));

// ---------- 04 동시 접속 팝오버 (A19) ----------
const avatar = (ini, i, ml) => `<span style="position:relative;width:32px;height:32px;box-sizing:border-box;border-radius:50%;border:2px solid #FFFFFF;margin-left:${ml}px;background:${PAL[i % 5][0]};color:${PAL[i % 5][1]};display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700">${ini}<span style="position:absolute;right:-2px;bottom:-2px;width:10px;height:10px;box-sizing:border-box;border-radius:50%;background:⟦값:초록-6⟧;border:2px solid #FFFFFF"></span></span>`;
const people = [["정하은", "원장", "학생 · 표"], ["한지호", "강사", "수업 · 출결"], ["오세린", "강사", "홈"], ["문도윤", "강사", "일정"], ["서가온", "강사", "학생 · 표"]];
const presBtn = (on, n) => `<span style="height:44px;display:inline-flex;align-items:center;gap:10px;padding:0 10px;border-radius:8px;background:${on ? "#EFEEEB" : "transparent"}"><span style="display:flex;align-items:center">${people.slice(0, n).map((p, i) => avatar(p[0][0], i, i ? -8 : 0)).join("")}</span><span style="font-size:13px;color:⟦값:회색-8⟧;white-space:nowrap">${n}명 작업 중</span></span>`;
const presPop = `<div role="dialog" aria-label="지금 작업 중인 사람" style="position:absolute;right:20px;top:60px;width:320px;box-sizing:border-box;background:#FFFFFF;border-radius:12px;box-shadow:${POPSH};padding:8px"><div style="padding:8px 10px 6px;font-size:12px;font-weight:500;color:⟦값:회색-6⟧">지금 작업 중 · 5명</div>${people.map((p, i) => `<div style="min-height:52px;display:flex;align-items:center;gap:10px;padding:6px 10px;border-radius:8px"><span style="position:relative;width:32px;height:32px;flex:none;border-radius:50%;background:${PAL[i % 5][0]};color:${PAL[i % 5][1]};display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700">${p[0][0]}<span style="position:absolute;right:-2px;bottom:-2px;width:10px;height:10px;box-sizing:border-box;border-radius:50%;background:⟦값:초록-6⟧;border:2px solid #FFFFFF"></span></span><span style="flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.35"><span style="font-size:14px;font-weight:500">${p[0]}</span><span style="font-size:12px;color:⟦값:회색-6⟧">${p[1]} · ${p[2]}</span></span></div>`).join("")}<div style="padding:8px 10px 4px;font-size:12px;color:⟦값:회색-6⟧;line-height:1.5">같은 화면을 보는 사람은 이름을 눌러 바로 채팅을 열 수 있습니다.</div></div>`;
const c04 = card("04", "동시 접속 팝오버", "틀 상단 바 오른쪽 \"n명 작업 중\" 단추(검색 · 알림 옆)를 눌렀을 때.",
  "지금 같이 들어와 있는 사람을 이름 · 역할 · 보고 있는 화면으로 보여 줌. 닫기 = 바깥 누르기. 사람 이름을 누르면 채팅이 열린다는 안내 글이 아래에 붙음.",
  well([
    st("닫힘 — 아바타 + \"n명 작업 중\"", stage(500, 70, `<div style="position:absolute;right:20px;top:8px">${presBtn(false, 3)}</div>`, "#FFFFFF")),
    st("열림 — 단추 바탕 #EFEEEB + 팝오버", stage(500, 400, `<div style="position:absolute;left:0;right:0;top:0;height:60px;border-bottom:1px solid #E3E1DC;background:#FFFFFF"></div><div style="position:absolute;right:20px;top:8px">${presBtn(true, 5)}</div>${presPop}`, BG)),
  ].join(""), true) + ul([
    "단추: 높이 44 · 안쪽 좌우 10 · 모서리 8 · 아바타와 글 사이 10 · 글 13px ⟦값:회색-8⟧ \"n명 작업 중\"(이름표 \"지금 작업 중인 사람 n명 보기\"). 아바타 32×32 · 흰 테두리 2px · 글 12px · 700 · 오른쪽 아래 접속 점 10×10(⟦값:초록-6⟧ · 흰 테두리 2) · 겹침은 줄마다 margin-left 값.",
    "팝오버: 폭 320 · 안쪽 8 · 모서리 12 · 그림자 0 8px 28px rgba(31,30,27,0.16) + 1px #E3E1DC · 틀 오른쪽에서 20 · 위에서 60 · 겹침 100. 머리 \"지금 작업 중 · n명\" 12px · 500 · ⟦값:회색-6⟧.",
    "사람 줄: 최소 높이 52 · 안쪽 6 10 · 모서리 8 · 간격 10 · 아바타 32(접속 점 포함) · 이름 14px · 500 + 아래 \"<역할> · <보는 화면>\" 12px ⟦값:회색-6⟧ · 줄 간격 1.35. 맨 아래 안내 12px ⟦값:회색-6⟧ · 줄 간격 1.5(안쪽 8 10 4).",
    "앱에서 못 찾음(값): 사람 목록(이름 · 역할 · 화면 · 아바타 색 · 겹침 값)은 앱 코드에서 빈 목록(people: [])이고 숫자도 0 — 접속자 값이 코드에 없음. 그림의 이름 · 색 · 겹침 -8은 예시 값(색은 02의 관 팔레트를 빌림).",
    "점검 기록의 결함(행 이름 · 역할이 비어 \" · \"만 보이고 5명 중 3행만 나옴)은 이 빈 목록 때문 — 앱에 접속자 값을 넣는 일이 따로 필요.",
    "근거: project/Screens.dc.html 61-63(단추) · 570-583(팝오버 틀) · 666-670 · 866(people: [] · peopleCount 0). 찾은 글자 \"작업 중\".",
  ]));

// ---------- 05 탭 "… n개 더" (A21) ----------
const tabItem = (label, on, bar) => `<span style="height:44px;box-sizing:border-box;display:inline-flex;align-items:center;gap:6px;padding:0 12px;border-bottom:2px solid ${bar ? A : "transparent"};color:${on ? "⟦값:회색-9|글자⟧" : "⟦값:회색-6|글자⟧"};font-size:14px;font-weight:${on ? 700 : 500};margin-bottom:-1px;white-space:nowrap">${svg(D.tbl, 16, 2)}${label}</span>`;
const moreBtn = (n) => `<span style="height:44px;box-sizing:border-box;padding:0 10px;display:inline-flex;align-items:center;color:⟦값:회색-6⟧;font-size:14px;white-space:nowrap">… ${n}개 더</span>`;
const moreItem = (d, t, hov) => `<div style="height:36px;display:flex;align-items:center;gap:8px;padding:0 10px;border-radius:6px;background:${hov ? "#F1F4FB" : "transparent"};font-size:14px;color:⟦값:회색-8⟧;white-space:nowrap">${svg(d, 16, 2, "⟦값:회색-6|글자⟧")}${t}</div>`;
const tabRow = (open) => `<div style="position:relative;display:flex;align-items:flex-end;gap:2px;padding:0 12px;border-bottom:1px solid #E3E1DC;background:#FFFFFF">${tabItem("재원생 12", true, true)}${tabItem("신규문의 3")}${tabItem("수강 예정 2")}<span style="position:relative;display:flex;align-self:stretch;flex:none">${moreBtn(4)}${open ? `<div role="menu" aria-label="다른 탭" style="position:absolute;left:0;top:calc(100% + 4px);z-index:100;min-width:180px;box-sizing:border-box;padding:4px;border-radius:10px;background:#FFFFFF;box-shadow:${POPSH};display:flex;flex-direction:column">${moreItem(D.tbl, "등록 보류 2", false)}${moreItem(D.tbl, "퇴원 3", true)}${moreItem(D.chart, "학생 현황", false)}${moreItem(D.tbl, "전체 17", false)}</div>` : ""}</span></div>`;
const c05 = card("05", "탭 \"… n개 더\" 메뉴", "학생 표 화면 머리의 탭 줄(재원생 · 신규문의 · 수강 예정 · 등록 보류 · 퇴원 · 학생 현황 · 전체)이 도구 줄과 한 줄에 다 안 들어갈 때.",
  "오른쪽 끝 탭부터 \"… n개 더\" 단추 하나로 접힘(지금 보는 탭은 늘 보임). 누르면 접힌 탭이 메뉴로 나오고, 고르면 그 탭으로 이동 + 메뉴 닫힘.",
  well([
    st("접힘 — \"… 4개 더\"", stage(500, 70, tabRow(false), BG)),
    st("열림 — 접힌 탭 목록(마우스 올린 줄 #F1F4FB)", stage(500, 250, tabRow(true), BG)),
  ].join(""), true) + ul([
    "\"… n개 더\" 단추: 높이 44 · 안쪽 좌우 10 · 14px · 글 ⟦값:회색-6⟧ · 바탕 없음(aria-haspopup menu · 열리면 aria-expanded). 탭 줄 안 지금 탭 오른쪽에 붙음.",
    "메뉴: 최소 폭 180 · 안쪽 4 · 모서리 10 · 그림자 0 8px 28px rgba(31,30,27,0.16) + 1px #E3E1DC · 단추 아래 4 · 왼쪽 맞춤 · 겹침 100. 줄: 높이 36 · 안쪽 좌우 10 · 간격 8 · 모서리 6 · 14px ⟦값:회색-8⟧ · 아이콘 16(선 2 · ⟦값:회색-6⟧) · 올리면 #F1F4FB.",
    "아이콘: 표 보기 탭 = 표 아이콘, 카드 보기로 바꾼 탭 = 카드 아이콘, \"학생 현황\" = 막대 그래프. 글: 탭 이름 + 학생 수(\"등록 보류 2\"), \"학생 현황\"만 수 없음. 그림의 수는 예시.",
    "접히는 기준: 탭 폭을 한 번 재어 두고, 모두 합친 폭이 줄 폭을 넘으면 지금 탭 + 앞에서부터 들어가는 만큼만 보이고 나머지는 접음(단추 자리 96 확보). 줄 폭이 바뀌면 다시 계산. 바깥을 누르면 닫힘.",
    "근거: project/Screens.dc.html 140(단추 · 메뉴 틀) · 1313-1327(tabsFit · tmTog) · 2452-2455(탭 목록 · 아이콘 · tmItems). 찾은 글자 \"개 더\".",
  ]));

// ---------- 06 추가 버튼 호버 안내 (B16) ----------
const addBtn = (label, o = {}) => `<span style="position:relative;display:flex"><span style="height:36px;padding:0 14px;border-radius:8px;background:${A};color:#FFFFFF;font-size:13px;font-weight:500;display:flex;align-items:center;white-space:nowrap;opacity:${o.busy ? 0.55 : 1}">${label}</span>${o.tip ? `<span role="tooltip" style="position:absolute;right:0;top:calc(100% + 6px);z-index:100;padding:6px 10px;border-radius:6px;background:⟦값:회색-9⟧;color:#FFFFFF;font-size:12px;white-space:nowrap">신규문의 탭에서 추가합니다</span>` : ""}</span>`;
const c06 = card("06", "추가 버튼 호버 안내", "학생 표 머리 도구 줄의 \"+ 학생 추가\" 단추(재원생 · 수강 예정 · 등록 보류 · 퇴원 · 학생 현황 탭).",
  "새 학생은 신규문의 탭에서만 만들 수 있음. 그 밖의 탭에서는 단추에 마우스를 올리거나 키보드로 닿으면 검정 말풍선으로 \"신규문의 탭에서 추가합니다\" 안내.",
  well([
    st("재원생 탭 — 마우스 올림", stage(500, 90, `<div style="position:absolute;right:20px;top:12px">${addBtn("+ 학생 추가", { tip: true })}</div>`, BG)),
    st("신규문의 탭 · 전체 탭 — 안내 없음", stage(500, 70, `<div style="position:absolute;right:20px;top:12px">${addBtn("+ 학생 추가")}</div>`, BG)),
    st("새 줄을 만드는 중 — 단추가 흐려지고 글이 바뀜", stage(500, 70, `<div style="position:absolute;right:20px;top:12px">${addBtn("학생 추가 중", { busy: true })}</div>`, BG)),
  ].join(""), true) + ul([
    "말풍선: 바탕 ⟦값:회색-9⟧ · 글 흰색 12px · 안쪽 6 10 · 모서리 6 · 줄바꿈 없음 · 단추 아래 6, 오른쪽 끝 맞춤 · 겹침 100 · 마우스를 받지 않음. 나타남 = opacity 0 → 1, 0.12초(마우스 올림 · 키보드 포커스).",
    "단추: 높이 36 · 안쪽 좌우 14 · 모서리 8 · 주 색 바탕 흰 글 13px · 500 · 줄 맨 끝 도구 오른쪽(왼쪽 6 띄움).",
    "안내가 뜨는 탭 = 재원생 · 수강 예정 · 등록 보류 · 퇴원 · 학생 현황(탭 번호 0 · 2 · 3 · 4 · 5). 신규문의(1)와 전체(6)에서는 안 뜸. 단추 메뉴(학생 추가 목록)가 열려 있으면 안내도 닫힘. 단추를 누르면 신규문의 탭으로 옮겨 가며 \"신규문의 탭으로 옮겨 추가합니다\" 알림.",
    "추가 중(새 줄을 저장 · 취소하기 전): 단추 opacity 0.55 · 포인터 기본 · 글 \"학생 추가 중\" · 마우스 말풍선 대신 브라우저 안내(title) \"먼저 오른쪽 아래 [저장]이나 [취소]를 누르세요\".",
    "근거: project/Screens.dc.html 143(단추 · 말풍선 틀) · 40(.addtip 보임 규칙) · 1550-1552(글 · 추가 중) · 2457(안내 뜨는 탭). 찾은 글자 \"탭에서 추가합니다\".",
  ]));

// ---------- 07 직원 줄 연결 칩 (D5) ----------
const lkChip = (t, on) => `<span style="height:32px;box-sizing:border-box;padding:0 12px;border-radius:8px;font-size:13px;font-weight:500;white-space:nowrap;display:inline-flex;align-items:center;border:1px solid ${on ? A : "#CFCCC5"};background:${on ? "#E8EDF8" : "#FFFFFF"};color:${on ? A : "⟦값:회색-8|글자⟧"}">${t}</span>`;
const lkField = (chips) => `<div style="width:500px;box-sizing:border-box;display:flex;flex-direction:column;gap:6px"><span style="font-size:13px;font-weight:500">연결할 직원 줄</span><div role="group" aria-label="연결할 직원 줄" style="display:flex;gap:8px;flex-wrap:wrap">${chips.join("")}</div><span style="font-size:12px;color:⟦값:회색-6⟧">미리 만들어 둔 직원 줄을 고르면, 이 메일로 처음 들어올 때 그 설정 그대로 씁니다.</span></div>`;
const c07 = card("07", "직원 줄 연결 칩", "설정 > 권한 탭 > [직원 초대] 창의 \"연결할 직원 줄\" 칸(역할 · 볼 수 있는 관 칸 아래).",
  "초대할 때 미리 만들어 둔(로그인 없는) 직원 줄을 하나 고르거나 \"새 직원 줄\"로 새로 만듦. 칩 하나만 고름. 처음엔 \"새 직원 줄\"이 골라져 있음.",
  well([
    st("로그인 없는 직원 줄이 있을 때 — 처음 상태", lkField([lkChip("정하은 (로그인 없음)", false), lkChip("한지호 (로그인 없음)", false), lkChip("새 직원 줄", true)])),
    st("직원 줄 하나를 고름", lkField([lkChip("정하은 (로그인 없음)", true), lkChip("한지호 (로그인 없음)", false), lkChip("새 직원 줄", false)])),
    st("연결할 줄이 없을 때 — 칩 하나", lkField([lkChip("새 직원 줄", true)])),
  ].join(""), true) + ul([
    "칩: 높이 32 · 안쪽 좌우 12 · 모서리 8 · 글 13px · 500 · 줄바꿈 없음 · 칩 사이 8(넘치면 다음 줄 flex-wrap). 안 고른 칩 = 테두리 1px #CFCCC5 · 흰 바탕 · 글 ⟦값:회색-8⟧. 고른 칩 = 테두리 주 색 " + A + " · 바탕 #E8EDF8 · 글 주 색(aria-pressed).",
    "칩 글: 로그인 없는 직원 줄 = \"<이름> (로그인 없음)\" + 마지막에 \"새 직원 줄\". 서버에 연결된 직원 줄 목록이 없는 화면은 \"새 직원 줄\" 칩 하나. 이름은 예시.",
    "라벨 13px · 500 · 라벨과 칩 줄 사이 6 · 아래 안내 12px ⟦값:회색-6⟧ \"미리 만들어 둔 직원 줄을 고르면, 이 메일로 처음 들어올 때 그 설정 그대로 씁니다.\" 같은 창의 \"볼 수 있는 관\" 칸(같은 칩 값)과 한 꼴.",
    "초대를 보내면 고른 직원 줄은 초대 대기로 옮겨지고 \"연결할 줄\" 목록에서 빠짐. 초대를 취소하면 다시 \"(로그인 없음)\"으로 돌아옴.",
    "근거: project/Settings.dc.html 155(칸 틀) · 563-569(칩 값 · 서버 연결 화면, 칩 \"새 직원 줄\") · 598-601(\"<이름> (로그인 없음)\" 칩) · 610 · 616. 찾은 글자 \"로그인 없음\" · \"새 직원 줄\".",
  ]));

// ---------- 08 학생 보조창 머리 연락처 줄 (B23) ----------
const asHead = (phone) => `<div style="width:440px;box-sizing:border-box;border:1px solid ${LBD};border-radius:12px;background:#FFFFFF;padding:20px 24px 16px;display:flex;flex-direction:column;gap:12px"><div style="display:flex;align-items:flex-start;gap:12px"><div style="flex:1;min-width:0"><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span style="font-size:20px;font-weight:700;line-height:1.4">김서연</span><span style="display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 8px;border-radius:12px;background:⟦값:초록-2⟧;font-size:12px;font-weight:700;color:⟦값:초록-6⟧"><span style="width:7px;height:7px;border-radius:50%;background:⟦값:초록-6⟧"></span>재원</span></div><div style="font-size:13px;color:⟦값:회색-6⟧">새봄중학교 · 중2</div></div><span style="width:44px;height:44px;flex:none;border-radius:8px;display:flex;align-items:center;justify-content:center;color:⟦값:회색-6⟧">${svg(D.x, 20, 2)}</span></div><div style="display:flex;gap:8px;flex-wrap:wrap"><span style="font-size:13px;color:⟦값:회색-6⟧">연락처 ${phone}</span></div></div>`;
const c08 = card("08", "학생 보조창 머리 연락처 줄", "학생 보조창(서랍) 맨 위, 이름 · 상태 꼬리표 · 학교 학년 줄 바로 아래.",
  "이름 아래 한 줄에 학생 연락처를 \"연락처 <번호>\"로 보여 줌. 번호가 없으면 \"-\". 탭(정보 · 기록 · 등록 · 알림톡)은 이 줄 아래.",
  well([
    st("번호가 있을 때", asHead("010-0000-0001 (예시)")),
    st("번호가 없을 때", asHead("-")),
  ].join(""), true) + ul([
    "연락처 줄: 글 13px · ⟦값:회색-6⟧ · 줄 안 간격 8 · 넘치면 줄바꿈. 머리 칸: 안쪽 위 20 · 좌우 24 · 칸 사이 12(이름 줄 → 학교 학년 줄 → 연락처 줄). 이름 20px · 700 · 줄 간격 1.4 · 학교 학년 줄 13px ⟦값:회색-6⟧ · 닫기 X 44×44 · 아이콘 20.",
    "값 = 학생 정보 \"학생 연락처\" 칸(없으면 \"-\"). 새 학생을 추가하는 중인 보조창에서는 이 줄이 안 보임(머리 \"이름\" 칸이 대신 열림).",
    "앱에서 못 찾음: 시안의 \"(예시)\" 글자는 앱 코드에 없음 — 앱 코드는 \"연락처 \" + 학생 연락처 값만 그림. \"(예시)\"는 예시 데이터 학생의 번호에 붙인 글로, 값 쪽에서 오는 것으로 보임(점검 B23).",
    "근거: project/Screens.dc.html 357(줄 틀) · 747(phone 값, 없으면 \"-\") · 351-356(머리 칸). 찾은 글자 \"연락처 \".",
  ]));

// ---------- 09 홈 숫자 카드 (C22) ----------
const numCard = (label, val, unit, sub, o = {}) => `<div style="border:1px solid #E3E1DC;border-radius:12px;background:#FFFFFF;box-sizing:border-box;padding:12px 20px;display:flex;flex-direction:column;gap:4px;min-width:0"><div style="font-size:13px;line-height:18px;color:⟦값:회색-6⟧">${label}</div><div style="display:flex;align-items:flex-end;height:52px"><div style="font-size:${o.fs}px;font-weight:700;line-height:1;color:${o.ink || "⟦값:회색-9|글자⟧"};white-space:nowrap">${val}<span style="font-size:${o.us}px;font-weight:500;color:⟦값:회색-6⟧;margin-left:2px">${unit}</span></div></div><div style="line-height:16px;width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><span style="font-size:12px;font-weight:500;color:⟦값:회색-6⟧">${sub}</span></div></div>`;
const homeRow = (v) => `<div style="width:1200px;display:grid;grid-template-columns:1.3fr 1fr 1fr 1fr;gap:16px;padding:16px;background:#F7F7F5;border-radius:10px;box-sizing:content-box">${numCard("재원생", v[0], "명", "신규문의 3 · 수강 예정 2", { fs: 48, us: 18 })}${numCard("예정 수업", v[1], "회", "휴강 1회", { fs: 32, us: 14 })}${numCard("보강 배정 전", v[2], "건", "배정됨 2건", { fs: 32, us: 14, ink: v[2] === "0" ? "⟦값:회색-9|글자⟧" : "⟦값:주황-7|글자⟧" })}${numCard("미납 수강료", v[3], "만원", v[3] === "0" ? "0건 · " : "2건 · 김서연, 이도윤", { fs: 32, us: 14, ink: "⟦값:빨강-7|글자⟧" })}</div>`;
const c09 = card("09", "홈 숫자 카드", "홈 화면 맨 위 한 줄(재원생 · 예정 수업 · 보강 배정 전 · 미납 수강료). 같은 크기 규칙이 재무 요약 줄(매출 · 비용 · 이익 · 미수금)에도 쓰임.",
  "누르면 그 숫자의 화면(학생 · 수업 · 보강 · 수강료)으로 이동. 첫 카드만 크게(숫자 48 · 단위 18), 나머지는 32 · 14. 주의가 필요한 숫자만 상태 색(보강 주황 · 미납 빨강).",
  well([
    st("홈 첫 줄 — 카드 4장", homeRow(["12", "9", "2", "35"])),
  ].join(""), true) + ul([
    "카드: 모서리 12 · 테두리 1px #E3E1DC · 바탕 #FFFFFF · 안쪽 12 20 · 칸 사이 4 · 4장 가로 1.3fr 1fr 1fr 1fr · 사이 16(홈 폭 최대 1200 · 바탕 #F7F7F5). 이름표 \"<이름> <숫자><단위> — <이동 화면>\".",
    "글: 이름 13px · 줄 18 · ⟦값:회색-6⟧. 숫자 칸 높이 52(아래 맞춤) · 숫자 700 · 줄 간격 1 · 첫 카드 48px, 나머지 32px · 단위 500 · 첫 카드 18px, 나머지 14px · 단위 색 ⟦값:회색-6⟧ · 숫자와 단위 사이 2. 보조 줄 12px · 500 · ⟦값:회색-6⟧ · 줄 16 · 넘치면 …로 자름.",
    "상태 색(숫자): 기본 ⟦값:회색-9⟧ · 보강 배정 전 ⟦값:주황-7⟧(주황) · 미납 수강료 ⟦값:빨강-7⟧(빨강). 단위 \"명\" \"회\" \"건\" \"만원\". 예시 수 · 이름은 그림용 값.",
    "앱 코드 값은 첫 카드 48/18 · 나머지 32/14(점검 기록의 \"숫자 28/700 · 단위 14\"는 앱 코드에서 못 찾음). 재무 요약 줄(매출 · 비용 · 이익 · 미수금)도 첫 카드 48/18 · 나머지 32/14, 단위 \"만원\" 고정 · 이익 ⟦값:초록-6⟧ · 미수금(있으면) ⟦값:빨강-7⟧.",
    "근거: project/Dash.dc.html 143(카드 틀) · 545-551(값 · 크기 fs/us · 상태 색) · 218 · 591-595(재무 요약 줄). 28/700 값은 앱에서 못 찾음.",
  ]), true);

// ---------- 10 메뉴 편집 화면 (A20) ----------
const sw = (on) => `<span style="width:36px;height:20px;flex:none;border-radius:999px;position:relative;background:${on ? A : "#CFCCC5"};display:inline-block"><span style="position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#FFFFFF;box-shadow:0 1px 2px rgba(31,30,27,0.25);transform:translateX(${on ? 16 : 0}px)"></span></span>`;
const miBtn = (t) => `<span style="height:28px;box-sizing:border-box;padding:0 10px;border:1px solid #CFCCC5;border-radius:6px;background:#FFFFFF;color:⟦값:회색-8⟧;font-size:12px;font-weight:500;display:inline-flex;align-items:center;white-space:nowrap">${t}</span>`;
const miCell = (inner) => `<div style="padding:10px 16px;min-width:0;display:flex;align-items:center;gap:6px;overflow:hidden">${inner}</div>`;
const miRow = (g, n, hide) => `<div style="display:grid;grid-template-columns:96px 1fr 72px 160px;align-items:center;border-top:1px solid #EFEEEB;min-height:44px;background:${hide ? "#F7F7F5" : "#FFFFFF"}">${miCell(`<span style="font-weight:700;color:⟦값:회색-6⟧;white-space:nowrap">${g}</span>`)}${miCell(`<span style="font-weight:500;color:${hide ? "⟦값:회색-6|글자⟧" : "⟦값:회색-9|글자⟧"};white-space:nowrap">${n}</span>`)}${miCell(sw(hide))}${miCell(miBtn("위로") + miBtn("아래로"))}</div>`;
const mTab = (t, on) => `<span style="height:44px;box-sizing:border-box;display:inline-flex;align-items:center;padding:0 12px;border-bottom:2px solid ${on ? A : "transparent"};color:${on ? "⟦값:회색-9|글자⟧" : "⟦값:회색-6|글자⟧"};font-size:14px;font-weight:${on ? 700 : 500};margin-bottom:-1px;white-space:nowrap">${t}</span>`;
const helpTip = `<div role="tooltip" style="position:absolute;left:-8px;top:calc(100% + 4px);z-index:40;width:260px;padding:10px 12px;border-radius:8px;background:⟦값:회색-9⟧;color:#FFFFFF;font-size:12px;font-weight:400;line-height:1.55;box-shadow:0 6px 18px rgba(0,0,0,.18);white-space:normal;text-align:left">숨김을 켜면 그 하위 메뉴가 사이드 메뉴에서 빠집니다. [학원 기본으로 저장]은 전체 관리자만 누를 수 있습니다.</div>`;
const helpBtn = (tip) => `<span style="position:relative;display:inline-flex;vertical-align:middle"><span style="width:24px;height:24px;display:inline-flex;align-items:center;justify-content:center;color:⟦값:회색-4⟧"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"></circle><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6"></path><circle cx="12" cy="17" r=".6" fill="currentColor"></circle></svg></span>${tip ? helpTip : ""}</span>`;
const menuEdit = (tip) => `<div style="width:900px;box-sizing:border-box;border:1px solid ${LBD};border-radius:12px;background:#FFFFFF;overflow:visible"><div style="box-sizing:border-box;padding:28px 28px 0;display:flex;flex-direction:column;gap:20px;border-bottom:1px solid #E3E1DC"><div style="display:flex;align-items:center;gap:12px"><span style="width:40px;height:40px;flex:none;border-radius:10px;background:⟦값:파랑-1⟧;color:⟦값:파랑-7.2⟧;display:flex;align-items:center;justify-content:center">${svg(D.dbm, 22, 1.8)}</span><span style="font-size:28px;line-height:1.3;font-weight:700">DB 관리</span>${helpBtn(tip)}<span style="padding:2px 10px;border-radius:12px;background:#EFEEEB;font-size:13px;color:⟦값:회색-8⟧">원장만</span></div><div style="display:flex;align-items:flex-end;gap:8px"><div style="display:flex;gap:2px;flex:1;min-width:0">${mTab("표 한눈에")}${mTab("메뉴 편집", true)}${mTab("변경 기록")}${mTab("휴지통")}</div><div style="display:flex;align-items:center;gap:8px;padding-bottom:6px;flex:none"><span style="height:32px;box-sizing:border-box;padding:0 12px;border:1px solid #CFCCC5;border-radius:8px;background:#FFFFFF;color:⟦값:회색-8⟧;font-size:13px;font-weight:500;display:inline-flex;align-items:center;white-space:nowrap">학원 기본으로 저장</span></div></div></div><div style="padding:16px 28px 24px"><div style="border-top:1px solid #E3E1DC;font-size:14px;width:fit-content;min-width:720px"><div style="display:grid;grid-template-columns:96px 1fr 72px 160px;background:#F7F7F5"><div style="padding:10px 16px;font-size:13px;font-weight:500;color:⟦값:회색-6⟧">묶음</div><div style="padding:10px 16px;font-size:13px;font-weight:500;color:⟦값:회색-6⟧">하위 메뉴</div><div style="padding:10px 16px;font-size:13px;font-weight:500;color:⟦값:회색-6⟧">숨김</div><div style="padding:10px 16px;font-size:13px;font-weight:500;color:⟦값:회색-6⟧">순서</div></div>${miRow("운영", "홈", false)}${miRow("", "일정", false)}${miRow("", "기록장", true)}${miRow("", "자료실", false)}${miRow("학생", "학생", false)}${miRow("", "등록", false)}</div></div></div>`;
const c10 = card("10", "메뉴 편집 화면", "설정 > DB 관리 > \"메뉴 편집\" 탭(원장만).",
  "사이드 메뉴의 묶음 · 하위 메뉴를 한 표에서 보고, 하위 메뉴를 숨기거나(스위치) 같은 묶음 안에서 위로 · 아래로 옮김. 지금 메뉴를 학원 기본으로 쓰려면 머리 오른쪽 [학원 기본으로 저장].",
  well([
    st("메뉴 편집 탭 — 기록장을 숨김", menuEdit(false)),
    st("제목 옆 (?) 에 마우스를 올림 — 안내 글", `<div style="width:900px;height:170px;position:relative;overflow:hidden">${menuEdit(true)}</div>`),
  ].join(""), true) + ul([
    "머리: 제목 28px · 700(앞에 40×40 · 모서리 10 · 바탕 ⟦값:파랑-1⟧ · 아이콘 22 · 색 ⟦값:파랑-7.2⟧) · (?) 24 · 오른쪽 \"원장만\" 꼬리표(안쪽 2 10 · 모서리 12 · 바탕 #EFEEEB · 13px ⟦값:회색-8⟧). 머리 아래 선 1px #E3E1DC · 안쪽 28 28 0 · 칸 사이 20.",
    "탭 줄: 탭 높이 44 · 14px · 안쪽 좌우 12 · 지금 탭 700 ⟦값:회색-9⟧ + 아래 줄 2px 주 색, 나머지 500 ⟦값:회색-6⟧(표 한눈에 · 변경 기록 · 휴지통에는 개수 n이 붙음). 오른쪽 [학원 기본으로 저장]: 높이 32 · 안쪽 좌우 12 · 모서리 8 · 테두리 1px #CFCCC5 · 13px · 500(아래 6 띄움).",
    "표: 열 = 묶음 96 · 하위 메뉴 1.4fr · 숨김 72 · 순서 160. 열 머리 바탕 #F7F7F5 · 13px · 500 · ⟦값:회색-6⟧ · 안쪽 10 16. 줄: 최소 높이 44 · 위 선 1px #EFEEEB · 14px. 묶음 이름은 묶음의 첫 줄에만(700 ⟦값:회색-6⟧), 하위 메뉴 이름 500.",
    "숨김 스위치 36×20 · 켜면 주 색 바탕 + 둥근 손잡이 16 오른쪽으로 16, 끄면 #CFCCC5. 숨긴 줄은 바탕 #F7F7F5 + 이름 ⟦값:회색-6⟧. 순서 단추 [위로] [아래로]: 높이 28 · 안쪽 좌우 10 · 모서리 6 · 테두리 1px #CFCCC5 · 12px · 500 · 이름표 \"<메뉴> 위로\"(묶음 안 맨 위 \"위로\" · 맨 아래 \"아래로\"는 눌러도 변화 없음).",
    "묶음: 운영(홈 · 일정 · 할 일 · 기록장 · 자료실) · 학생 · 수업 · 학습 · 재무 · 직원 · 설정 · 매뉴얼. 안내(도움말 (?)): \"숨김을 켜면 그 하위 메뉴가 사이드 메뉴에서 빠집니다. [학원 기본으로 저장]은 전체 관리자만 누를 수 있습니다.\"(폭 260 · 바탕 ⟦값:회색-9⟧ · 12px · 줄 간격 1.55 · 모서리 8).",
    "[학원 기본으로 저장]을 누르면 알림 \"지금 메뉴를 학원 기본으로 저장했습니다\". 강사에게는 이 화면 자체가 \"원장만\"이라 안 열림.",
    "근거: project/Settings.dc.html 125-176(머리 · 탭 · 표 틀) · 422(MENU 묶음) · 493-507(탭 · 스위치 · 단추 · 표 값) · 488(DB 관리 아이콘) · 633-647(메뉴 편집 탭 값). 찾은 글자 \"학원 기본으로 저장\" · \"원장만\".",
  ]), true);

// ---------- 11 인쇄 카드 격자 (B30) ----------
const GC = { 중1: ["⟦값:초록-2|글자⟧", "⟦값:초록-6|글자⟧"], 중2: ["⟦값:파랑-1|글자⟧", "⟦값:파랑-7.2|글자⟧"], 중3: ["⟦값:보라-2|글자⟧", "⟦값:보라-7|글자⟧"], 고1: ["⟦값:청록-2|글자⟧", "⟦값:청록-7|글자⟧"], 초6: ["⟦값:주황-2|글자⟧", "⟦값:주황-7|글자⟧"] };
const pc = (name, school, grade, cover, l1, l2) => { const g = GC[grade]; return `<div style="min-width:0;display:flex;flex-direction:column;gap:4px"><div style="height:30px;box-sizing:border-box;border-radius:5px;background:${cover ? g[0] : "#FFFFFF"};border:${cover ? "0" : "1px solid #CFCCC5"};padding:0 6px;display:flex;align-items:center;gap:5px;overflow:hidden"><span style="width:18px;height:18px;flex:none;border-radius:50%;background:${cover ? g[1] : "⟦값:회색-4|글자⟧"};color:#FFFFFF;font-size:9px;font-weight:700;display:flex;align-items:center;justify-content:center">${name[0]}</span><span style="font-size:8px;color:${cover ? g[1] : "⟦값:회색-6|글자⟧"};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${school}</span></div><span style="font-size:9px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${name}</span>${l1 ? `<span style="font-size:8px;color:⟦값:회색-6⟧;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${l1}</span><span style="font-size:8px;color:⟦값:회색-6⟧;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${l2}</span>` : ""}</div>`; };
const KIDS = [["김서연", "새봄중학교", "중2"], ["이도윤", "새봄중학교", "중1"], ["박하준", "가온중학교", "중3"], ["최서아", "가온고등학교", "고1"], ["정민재", "하늘초등학교", "초6"], ["강지우", "새봄중학교", "중2"], ["윤하은", "가온중학교", "중3"], ["임시우", "하늘초등학교", "초6"], ["한예린", "새봄중학교", "중1"], ["오준서", "가온고등학교", "고1"], ["서아인", "가온중학교", "중2"], ["배태윤", "새봄중학교", "중3"]];
const printSheet = (cover, lines) => `<div style="width:760px;height:330px;box-sizing:border-box;background:#FFFFFF;box-shadow:0 2px 12px rgba(31,30,27,0.18);padding:28px 32px;display:flex;flex-direction:column;gap:12px;overflow:hidden;position:relative"><div style="display:flex;align-items:baseline;gap:8px;font-size:10px;color:⟦값:회색-6⟧;border-bottom:1px solid #CFCCC5;padding-bottom:8px"><span style="font-weight:700;color:⟦값:회색-9⟧">하다학원 본관</span><span style="flex:1"></span><span>2026.12.07</span></div><div style="display:flex;align-items:baseline;gap:8px"><span style="font-size:15px;font-weight:700">학생 목록</span><span style="font-size:11px;color:⟦값:회색-6⟧">지금 보이는 12명 · 재원생</span></div><div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px 10px">${KIDS.map((k, i) => pc(k[0], k[1], k[2], cover, lines ? ["2012.03.1" + (i % 10), "문의일 2026.11." + String(10 + i)][0] : "", lines ? "문의일 2026.11." + String(10 + i) : "")).join("")}</div></div>`;
const prCb = (t, on) => `<div style="display:flex;align-items:center;gap:10px;padding:2px 0;font-size:14px;color:⟦값:회색-9⟧"><span style="width:20px;height:20px;flex:none;box-sizing:border-box;border-radius:5px;border:1.5px solid ${on ? A : "⟦값:회색-4|글자⟧"};background:${on ? A : "#FFFFFF"};display:flex;align-items:center;justify-content:center">${on ? svg("M5 12l5 5 9-10", 13, 3.2, "#FFFFFF") : ""}</span><span style="flex:1">${t}</span></div>`;
const prModes = `<div style="display:flex;gap:2px">${[["표", 0], ["카드 격자", 1], ["상세 카드", 0]].map(([t, on]) => `<span style="height:36px;padding:0 14px;border-radius:8px;background:${on ? "#E8EDF8" : "transparent"};color:${on ? A : "⟦값:회색-8|글자⟧"};font-size:13px;font-weight:${on ? 700 : 500};display:inline-flex;align-items:center">${t}</span>`).join("")}</div>`;
const prDlg = (cover, lines) => `<div style="width:1260px;box-sizing:border-box;background:#FFFFFF;border:1px solid ${LBD};border-radius:16px;display:flex;flex-direction:column;overflow:hidden"><div style="height:68px;box-sizing:border-box;padding:0 24px 0 28px;display:flex;align-items:center;gap:16px;border-bottom:1px solid #E3E1DC"><span style="font-size:18px;font-weight:700">인쇄 미리보기</span><span style="margin-left:12px;display:flex">${prModes}</span></div><div style="display:flex"><div style="flex:1;min-width:0;background:#EFEEEB;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:20px;box-sizing:border-box">${printSheet(cover, lines)}<span style="font-size:12px;color:⟦값:회색-6⟧">A4 가로 · 1쪽</span></div><div style="width:400px;flex:none;box-sizing:border-box;border-left:1px solid #E3E1DC;padding:20px 24px;display:flex;flex-direction:column;gap:20px"><div style="padding:12px 14px;border-radius:10px;background:#F4F6FC;font-size:13px;line-height:1.6"><span style="font-weight:700">지금 보이는 학생 12명을 모두 인쇄합니다.</span><br><span style="color:⟦값:회색-6⟧">필터·검색·정렬·묶음이 걸린 화면 그대로입니다. 일부만 인쇄하려면 먼저 체크하세요.</span></div><div style="display:flex;flex-direction:column;gap:10px"><span style="font-size:13px;font-weight:700">카드에 넣을 것</span>${prCb("띠 표지 색", cover)}${prCb("정보 줄 (표시할 정보 앞 2칸)", lines)}</div><div style="display:flex;flex-direction:column;gap:10px"><span style="font-size:13px;font-weight:700">페이지</span>${prCb("머리글 (학원 · 날짜 · 인쇄한 사람)", true)}${prCb("쪽 번호", true)}</div></div></div></div>`;
const c11 = card("11", "인쇄 \"카드 격자\"", "학생 표 선택 막대(01)의 [인쇄] 또는 머리 도구의 인쇄 → 인쇄 미리보기 창 맨 위 \"표 · 카드 격자 · 상세 카드\" 중 \"카드 격자\".",
  "A4 가로 한 장에 학생 카드를 6열 격자로 찍음(한 쪽 24명). 카드 = 띠 표지(학년 색) + 이름 + 정보 줄 2칸. 오른쪽에서 띠 표지 색 · 정보 줄을 켜고 끔.",
  well([
    st("카드 격자 — 띠 표지 색 · 정보 줄 모두 켬(처음 상태)", prDlg(true, true)),
    st("띠 표지 색 · 정보 줄을 끔 — 흰 바탕 + 회색 테두리 · 이니셜 회색", prDlg(false, false)),
  ].join(""), true) + ul([
    "종이: A4 가로 760×537(그림은 위쪽만 330으로 자름) · 안쪽 28 32 · 칸 사이 12 · 그림자 0 2px 12px rgba(31,30,27,0.18). 머리글 10px ⟦값:회색-6⟧(\"<학원> <관>\" 700 · 날짜) + 아래 선 1px #CFCCC5 · 제목 \"학생 목록\" 15px · 700 + 보조 11px ⟦값:회색-6⟧ · 쪽 번호 9px ⟦값:회색-4⟧(아래 12).",
    "격자: 6열 minmax(0,1fr) · 가로 10 · 세로 12 · 한 쪽 24장. 카드: 칸 사이 4 · 띠 표지 높이 30 · 모서리 5 · 안쪽 0 6 · 간격 5 · 이니셜 원 18(글 9px · 700 흰색) · 위 칸 글 8px(앱 기본 = 학교) · 이름 9px · 700 · 정보 줄 8px ⟦값:회색-6⟧(2줄까지) · 넘치면 …로 자름.",
    "띠 표지 색 켬: 띠 바탕 = 학년 색 첫 값 · 이니셜 원 + 위 칸 글 = 둘째 값(중1 ⟦값:초록-2⟧/⟦값:초록-6⟧ · 중2 ⟦값:파랑-1⟧/⟦값:파랑-7.2⟧ · 중3 ⟦값:보라-2⟧/⟦값:보라-7⟧ · 고1 ⟦값:청록-2⟧/⟦값:청록-7⟧ · 초6 ⟦값:주황-2⟧/⟦값:주황-7⟧). 끔: 흰 바탕 + 1px #CFCCC5 · 원 ⟦값:회색-4⟧ · 글 ⟦값:회색-6⟧.",
    "정보 줄: 표시할 정보 앞 2칸(위 칸으로 쓴 정보 제외). 날짜 · 연락처 정보는 이름을 앞에 붙임(\"문의일 2026.11.10\" · \"학생 010-0000-0001\"). 연락처 · 주소 · 우선 연락 정보를 줄에 넣으면 주황 안내 \"연락처·학부모 정보가 종이에 그대로 찍힙니다…\"(바탕 ⟦값:주황-2⟧ · 글 ⟦값:주황-7⟧ · 12px).",
    "미리보기 창: 폭 1560 · 높이 960 · 모서리 16 · 머리 68 · 오른쪽 설정 폭 400 · 안쪽 20 24 · 칸 사이 20 · 미리보기 바탕 #EFEEEB. 모양 탭 높이 36 · 안쪽 좌우 14 · 모서리 8 · 13px · 지금 탭 바탕 #E8EDF8 + 주 색 + 700. 체크 칸 20×20 · 모서리 5 · 켜면 주 색 바탕.",
    "범위: 체크한 학생이 있으면 그 학생만, 없으면 지금 보이는 전체. 모양 \"표\" · \"상세 카드\"(A4 세로, 한 명에 한 장)는 같은 창의 다른 모양(이 카드는 카드 격자만). 격자에서 ← → 같은 줄 앞뒤 · ↑ ↓ 위아래 줄 같은 칸.",
    "근거: project/Screens.dc.html 150-200(미리보기 창 틀 · 카드 격자 틀 177-182) · 2261-2300(값 · 모양 · 카드 · 안내) · 835(cardT 정보 줄 글). 찾은 글자 \"카드 격자\". 그림의 이름 · 학교는 예시.",
  ]), true);

// ---------- 12 어디서 왔나 ----------
const c12 = card("12", "어디서 왔나", "앱에 먼저 만들어진 것을 부품 시트로 옮김(대표 261208 점검 \"새 부품으로 올릴 것\" 11개).",
  "앱 원본의 값을 그대로 읽어 옮김. 앱에서 값을 못 찾은 것은 카드 안에 \"앱에서 못 찾음\"으로 적어 둠. 앞으로 이 11개는 이 시트가 기준.",
  tbl(["점검 번호", "무엇", "앱 파일(줄)", "이 시트 카드"], [
    ["B15", "선택 막대", "project/Screens.dc.html 327-336 · 730-733", "01"],
    ["A17", "관 전환 팝오버", "project/Screens.dc.html 47-52 · 585-603 · 1083-1111", "02"],
    ["A18", "관 추가 모달", "project/Screens.dc.html 605-621 · 1101-1109", "03"],
    ["A19", "동시 접속 팝오버", "project/Screens.dc.html 61-63 · 570-583 · 866 (접속자 값 못 찾음)", "04"],
    ["A21", "탭 \"… n개 더\" 메뉴", "project/Screens.dc.html 140 · 1313-1327 · 2452-2455", "05"],
    ["B16", "추가 버튼 호버 안내", "project/Screens.dc.html 143 · 40 · 1550-1552 · 2457", "06"],
    ["D5", "직원 줄 연결 칩", "project/Settings.dc.html 155 · 563-569 · 598-601", "07"],
    ["B23", "학생 보조창 머리 연락처 줄", "project/Screens.dc.html 357 · 747 (\"(예시)\" 글자 못 찾음)", "08"],
    ["C22", "홈 숫자 카드", "project/Dash.dc.html 143 · 545-551 · 218 · 591-595 (28 값 못 찾음, 지금은 48/32)", "09"],
    ["A20", "메뉴 편집 화면", "project/Settings.dc.html 125-176 · 422 · 493-507 · 633-647", "10"],
    ["B30", "인쇄 \"카드 격자\"", "project/Screens.dc.html 150-200 · 2261-2300 · 835", "11"],
  ], [90, 200, 620, 100]) + note("같은 틀 · 같은 값은 project/Dash.dc.html 등 다른 화면 원본에도 복사되어 있음(생성기 tools/gen-*.cjs). 기준은 Screens.dc.html(학생 표 · 틀) · Settings.dc.html · Dash.dc.html."), true);

// ---------- 13 · 14 쓰는 곳 · 입력 값 규격 (sheet-tail.cjs) ----------
const T = require("./sheet-tail.cjs");
const tl = T.tail({ id: "C-P36", no: ["13", "14"], title: "앱에서 온 11부품 — 앱 값 이름 기준",
  sources: ["tools/menus/parts/core/02-markup.txt · 06-js.txt — 선택 막대(01) · 인쇄 카드 격자(11) · 탭 더보기(05)", "project/Screens.dc.html — 관 전환 · 관 추가(02 · 03) · 동시 접속(04) · 추가 호버 안내(06) · 보조창 머리(08)", "project/Dash.dc.html — 홈 숫자 카드(09, 명세 숫자 카드 선언)", "tools/menus/settings/perm-extra.cjs — 직원 초대 창 '연결할 직원 줄'(07)", "tools/menus/settings/menu-extra.cjs · tools/parts/p21-menu.json — 메뉴 구성 표(10, 옛 메뉴 편집 탭 자리)"],
  check: ["menus/parts/core/02-markup.txt", "menus/parts/core/06-js.txt", "menus/settings/perm-extra.cjs", "menus/settings/menu-extra.cjs"].map((f) => ({ file: "tools/" + f })).concat(["Screens", "Dash"].map((f) => ({ file: "project/" + f + ".dc.html" }))),
  note: "11부품은 앱에 먼저 있던 것을 값 그대로 옮긴 그림이라, 받는 값 = 앱 엔진이 그 자리에 넘기는 값 이름(카드 번호 순). 모양 값(크기 · 색)은 값 이름이 아니라 그림에 고정. 08 연락처 줄은 코드가 따로 받는 값이 없어 보조창 머리 info 한 목록으로 감(특이점).",
  vals: [
    ["barOn", "참 · 거짓", "true", "01 선택 막대 — 체크한 줄이 있으면 뜸"],
    ["barText · noun", "글", "\"2명 선택\" · \"명\"", "막대 글(n + 단위 + 선택) · 화면의 세는 말(명세 noun)"],
    ["barActs", "목록", "[{ label, d, pick, tip }]", "막대 동작 단추들 — 이름 · 아이콘 path(d) · 누름 콜백 · 마우스 안내"],
    ["barClear", "함수", "() => …", "맨 끝 X(선택 해제, Esc도 같음)"],
    ["b.name · b.meta", "글", "\"본관\" · \"…\"", "02 관 전환 — 관 줄의 이름 · 아래 보조 글('전체 관' 줄은 관 이름을 ' + '로 이음)"],
    ["b.on · b.pick", "참 · 함수", "true", "고른 관(바탕 + 체크 + 굵게) · 누르면 그 관으로 전환(frBrPick)"],
    ["b.initial · b.logo", "글 · 참", "\"본\" · false", "로고 칸 — 로고가 없으면 이름 첫 글자로 채움"],
    ["startAdd · adding", "함수 · 참", "false", "03 관 추가 — '관 추가' 줄 누름(모달 열기) · 열림 상태"],
    ["typeName · addNew", "함수", "(e) => …", "관 이름 입력(자리 글 \"예: 3관\") · 추가 확정 단추"],
    ["presOpen · togglePres", "참 · 함수", "false", "04 동시 접속 팝오버 열림 · 상단 바 단추 누름"],
    ["peopleCount", "숫자", "3", "단추 글 \"n명 작업 중\"과 팝오버 머리 \"n명\" — 접속자 수(값 원본 = 접속 상태, 앱에서 못 찾음)"],
    ["people", "목록", "[{ ini, bg, ink }]", "접속자 줄 — 이니셜 · 바탕색 · 글자색"],
    ["tmOn · tmN", "참 · 숫자", "true · 2", "05 탭 더보기 — 도구 줄에 다 안 들어갈 때 뜸 · 단추 글 \"n개 더\""],
    ["tmTog · tmOpen · tmExp", "함수 · 참", "false", "메뉴 열고 닫기 · 열림 · 접근성 펼침 값"],
    ["tmItems", "목록", "[{ label, pick }]", "넘친 탭들 — 이름 · 누르면 그 탭으로"],
    ["addTipOn · addTip", "참 · 글", "true · \"신규문의 탭에서 추가합니다\"", "06 추가 단추 호버 안내 — 이 탭에서 줄을 못 만들 때(canAdd 거짓) 검정 말풍선 글"],
    ["id · label · kind", "글", "\"lk\" · \"연결할 직원 줄\" · \"sel\"", "07 직원 초대 창 입력칸 하나의 틀"],
    ["v · opts", "글 · 목록", "\"새 직원 줄\" · [\"…(로그인 없음)\", \"새 직원 줄\"]", "고른 값(기본 '새 직원 줄') · 고를 수 있는 줄들(로그인 없는 직원 줄 + 새 줄)"],
    ["info", "목록", "[학교, 학년, 연락처]", "08 보조창 머리 한 줄 — 빈 값은 빼고 ' · '로 이음(aside-lib). 연락처는 '-'면 뺌 — 시트의 따로 줄(\"연락처 번호\")과 다름"],
    ["t · u · go", "글 · 글 · 목록", "\"미납 수강료\" · \"만원\" · [\"재무\", \"수강료\"]", "09 홈 숫자 카드 — 이름 · 단위 · 누르면 갈 화면 [큰메뉴, 메뉴]"],
    ["now · prev", "계산", "{ src, where, agg, col, div }", "숫자 계산 선언(셈 · 합 · 평균 …) · 비교 값"],
    ["sub · subAlt · subZero · vals", "글틀 · 묶음", "\"{n}건{names}\" · { n: 계산 }", "숫자 아래 글틀({이름}) + 이름 → 계산 묶음. subZero = 0일 때 글"],
    ["ink · drill · good", "글 · 참", "색 이름 · true · \"down\"", "숫자 색(주의 숫자만) · 누르면 이동 · 줄어들수록 좋음"],
    ["name · status", "글", "\"학생\" · \"표시 중\"", "10 메뉴 구성 표 줄 — 메뉴 이름(읽기 전용) · 표시 중 / 숨김"],
    ["ord · hide", "숫자 · 참", "1 · true", "메뉴 정의 p21-menu.json의 순서 · 숨김 — 순서는 사이드 메뉴(frSubOrder)와 같은 규칙"],
    ["prM", "글", "\"card\"", "11 인쇄 미리보기 모드 — table 표 · card 카드 격자 · detail 상세 카드"],
    ["prChk.cover · prChk.lines", "참 · 거짓", "true", "카드 격자의 띠 표지 색 · 정보 줄(표시할 정보 앞 2칸) 켜고 끔"],
    ["prChk.head · prChk.page", "참 · 거짓", "true", "미리보기 머리 · 쪽 표시 켜고 끔"],
    ["cards", "목록", "[{ name, ini, bg, ink, top, lines }]", "카드 한 장 — 이름 · 이니셜 · 띠 바탕 · 글자색 · 위 칸 글 · 정보 줄 2칸. 한 쪽 24명(per)"],
  ] });
L.fs.writeFileSync(process.argv[2], page("C-P36 · 앱에서 온 부품", "C-P36 · 앱에서 온 부품 — 선택 막대 · 관 전환 · 동시 접속 · 메뉴 편집 · 탭 더보기 · 홈 숫자 · 인쇄 카드 격자 외", "앱에는 있는데 공용 부품 시트에 없던 11가지를 앱 원본(project/Screens · Settings · Dash)의 값 그대로 옮김. 예시 데이터만 사용(이름 · 번호는 예시).", [c01, c02, c03, c04, c05, c06, c07, c08, c09, c10, c11, c12, tl].join("\n"), process.argv[3] || 5200));
console.log("ok");
