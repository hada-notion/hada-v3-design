// node tools/parts/gen-p21.cjs — C-P21 메뉴 아이콘 시트(지금 앱 · 이전 로컬 판 · 이번 안 비교)
// 아이콘 그림: p21-icons.json = 이전 로컬 판(wt-v3-new layout-lab) 아이콘 사전에서 뽑은 것(Feather Icons MIT + 하다 전용 그림)
// 비교 기준(지금 앱) = 메뉴를 바꾸기 전 커밋 6ff8727의 project/Screens.dc.html I · menu · RI.
// 정한 안은 tools/parts/p21-menu.json(앱에 넣을 한 줄 path 아이콘)으로도 내보낸다 → apply-p21.cjs가 화면 파일에 넣음.
const fs = require("fs"), path = require("path"), cp = require("child_process");
const DEV = path.join(__dirname, "../..");
const J = require("./p21-icons.json");
const PREV = JSON.parse(fs.readFileSync(path.join(__dirname, "p21-menu.json"), "utf8")); /* 매뉴얼 묶음(대표 261208, 앱 8634cb6)은 이 파일에 들어 있던 그림을 그대로 씀 */
const MAN = PREV.menu.find((g) => g[0] === "매뉴얼");
const scr = cp.execFileSync("git", ["show", "6ff8727:project/Screens.dc.html"], { cwd: DEV, maxBuffer: 1 << 26 }).toString();
const grab = (re) => { const m = scr.match(re); if (!m) throw new Error("못 찾음 " + re); return m[1]; };
const I = eval("(" + grab(/const I = (\{[\s\S]*?\n    \});/) + ")");
const MENU = eval("(" + grab(/const menu = (\[[\s\S]*?\n    \]);/) + ")");
const RI = eval("(" + grab(/const RI = (\[[^\n]*\]);/) + ")");
const RAIL = ["운영", "학생", "수업", "학습", "재무", "직원", "설정", "매뉴얼"];

/* 이번 안에서 새로 넣는 그림(Feather 굵기·꼴에 맞춤) */
const X = {
  board: '<path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="M7 21l5-5 5 5"/>', // 칠판(Lucide presentation)
  tie: '<path d="M9 2h6l-1.5 4h-3z"/><path d="M10.5 6L7 16.5 12 22l5-5.5L13.5 6"/>', // 넥타이(하다 전용, 매듭 + 날)
  calcheck: '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="M9 16l2 2 4-4"/>',
  gearL: '<path d="' + RI[6] + '"/>', // 지금 배포된 톱니(Lucide settings)
  slidersH: '<g transform="rotate(90 12 12)">' + J.sliders + '</g>', // Feather sliders를 90도 돌림(가로 막대 셋)
  badgeNow: '<path d="' + RI[5] + '"/>', // 지금 배포된 사원증(Tabler id-badge-2, 위에 집게)
  idcardL: '<path d="M16 10h2"/><path d="M16 14h2"/><path d="M6.17 15a3 3 0 0 1 5.66 0"/><circle cx="9" cy="11" r="2"/><rect x="2" y="5" width="20" height="14" rx="2"/>', // Lucide id-card 원본(어깨가 떠 있음)
  // 사원증 — 대표 261208 첨부 이미지 꼴로 다시 그림: 얼굴 크게(r 2.6), 어깨가 카드 아랫선에 닿음, 오른쪽 줄 둘
  idcard: '<rect x="2" y="5" width="20" height="14" rx="2.5"/><circle cx="9" cy="11.2" r="2.6"/><path d="M4.8 19a4.6 4.6 0 0 1 8.4 0"/><path d="M15.5 10h2.5"/><path d="M15.5 14h2.5"/>',
  // 진도 — 대표 261208: ㄴ자 축(세로 y축 + 가로 x축) 위에 오르는 꺾은선 + 끝 화살표(노션 메뉴(v3) 진도 아이콘 꼴)
  manRail: '<path d="' + PREV.rail[7] + '"/>',
  man0: '<path d="' + MAN[1][0][1] + '"/>', man1: '<path d="' + MAN[1][1][1] + '"/>', man2: '<path d="' + MAN[1][2][1] + '"/>', man3: '<path d="' + MAN[1][3][1] + '"/>',
  chartaxes: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 6-6"/><path d="M15 8h5v5"/>'
};
/* 대표가 정한 메뉴 바뀜(261208): 출결·보강 → 출결 · 보강 두 메뉴, 설정에 DB 관리 추가 */
const PLAN = MENU.concat([["매뉴얼", MAN[1].map(([n]) => [n, null, "새 묶음"])]]).map(([g, items]) => [g, items.flatMap(([n, d, w]) => n === "출결·보강" ? [["출결", d, "출결·보강"], ["보강", d, "출결·보강"]] : n === "교재" ? [["라이브러리", d, "교재"]] : [[n, d, w]]).concat(g === "설정" ? [["DB 관리", null, "새 메뉴"]] : [])]);
const COUNT = PLAN.reduce((a, [, it]) => a + it.length, 0);
const ic = (k) => X[k] || J[k] || (() => { throw new Error("아이콘 없음 " + k); })();
const path1 = (d) => '<path d="' + d + '"/>';
const svg = (inner, s, w) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 1.8}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;

/* 이번 안 — [메뉴, 아이콘, 메모] */
const NEW = {
  운영: [["홈", "home", ""], ["일정", "calendar", ""], ["할 일", "checksq", ""], ["기록장", "clip", "이전 판"], ["자료실", "folder", ""]],
  학생: [["학생", "user", ""], ["등록", "usercheck", "사람+체크(대표 261208 3안)"], ["상담", "msgc", "말풍선"], ["보고·안내", "filetext", "이전 판 보고서"], ["연락처·발송 이력", "phone", ""]],
  수업: [["수업", "board", "큰 메뉴와 같음"], ["출결", "calcheck", "달력+체크(대표 261208 3안)"], ["보강", "repeat", "이전 판"], ["클래스", "layers", "이전 판"], ["시간표", "grid", "칸 = 시간표"]],
  학습: [["라이브러리", "shelf", "이름 교재 → 라이브러리(대표 261208) · 하다 전용 책꽂이"], ["진도", "chartaxes", "ㄴ자 축 + 오르는 화살표(대표 261208)"], ["학습기록", "edit3", "펜"], ["루틴", "checkcircle", "돌아가는 화살표는 보강에"], ["시험·성적", "award", ""]],
  재무: [["수강료", "cash", "이전 판"], ["청구·결제", "receipt", "이전 판 청구서"], ["손익", "piechart", "이전 판"]],
  직원: [["직원", "briefcase", "서류가방(대표 261208 결정) — 큰 메뉴와 같음"], ["근무·휴가", "clock", "이전 판"]],
  매뉴얼: [["처음 쓰기", "man0", "앱 사이드 그대로(8634cb6) · 들어가는 화살표"], ["매일 하는 일", "man1", "해 모양"], ["학부모 안내", "man2", "말풍선"], ["관리자", "man3", "방패"]],
  설정: [["기준 정보", "slidersH", "조절 막대 90도(가로) — 톱니는 큰 메뉴"], ["청구 항목", "tag", ""], ["알림", "bell", ""], ["권한", "lock", ""], ["DB 관리", "server", "새 메뉴 · 서버(대표 261208)"]]
};
/* 큰 메뉴 = 지금 배포 그대로(대표 261208 "메인은 지금안"), 직원만 사원증 꼴을 Lucide id-card로 */
const NEW_RAIL = [null, null, null, null, null, "briefcase", null, "manRail"];
/* 이전 로컬 판(12월 3일 판 menu.js)에서 같은 뜻 메뉴의 아이콘 — 없으면 null */
const OLD = {
  "홈": ["home", "홈"], "일정": ["calendar", "일정"], "할 일": ["checksq", "할 일"], "기록장": ["clip", "기록장"], "자료실": ["folder", "자료실·양식"],
  "학생": ["user", "학생"], "등록": ["usercheck", "등록"], "상담": null, "보고·안내": ["filetext", "보고서"], "연락처·발송 이력": ["mail", "알림톡 발송함"],
  "수업": ["edit3", "수업"], "출결": ["usercheck", "출결"], "보강": ["repeat", "보강"], "DB 관리": ["database", "DB 관리"], "클래스": ["layers", "클래스"], "시간표": ["gitcommit", "시즌"],
  "라이브러리": ["shelf", "라이브러리"], "진도": ["trendup", "진도"], "학습기록": ["clip", "학습기록"], "루틴": null, "시험·성적": ["award", "시험"],
  "수강료": ["cash", "수강료"], "청구·결제": ["receipt", "청구서"], "손익": ["piechart", "결제·손익"],
  "직원": ["users", "직원"], "근무·휴가": ["clock", "근무·휴가"],
  "기준 정보": null, "청구 항목": null, "알림": ["msg", "알림톡 설정"], "권한": null
};

const C = { line: "#E3E1DC", soft: "#EFEEEB", sub: "#6B6962", ink: "#1F1E1B", ink2: "#2E2D29", acc: "#2F4FA8", hi: "#FDEBD9", hiInk: "#8A4A0B" };
const sec = (n, title, body, desc) => `<section style="box-sizing:border-box;background:#FFFFFF;border:1px solid ${C.line};border-radius:16px;padding:22px 24px 24px;display:flex;flex-direction:column;gap:14px"><div style="display:flex;align-items:baseline;gap:8px"><span style="font-size:12px;font-weight:700;color:${C.acc}">${n}</span><span style="font-size:17px;font-weight:700">${title}</span></div>${desc ? `<div style="font-size:13px;line-height:1.7;color:${C.ink2}">${desc}</div>` : ""}${body}</section>`;
const cell = (inner, w, extra) => `<span style="width:${w}px;flex:none;display:flex;align-items:center;gap:8px;${extra || ""}">${inner}</span>`;

/* 01 큰 메뉴 */
const railCol = (title, icons, note) => `<div style="display:flex;flex-direction:column;gap:10px;align-items:center"><span style="font-size:13px;font-weight:700;color:${C.sub}">${title}</span><div style="width:80px;box-sizing:border-box;border:1px solid ${C.line};border-radius:12px;padding:10px 0;display:flex;flex-direction:column;gap:6px;align-items:center;background:#FFFFFF">${RAIL.map((r, i) => `<div style="width:64px;height:56px;border-radius:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:${C.ink2};${i === 0 ? "background:#E8EDF8;color:" + C.acc : ""}">${svg(icons[i], 20)}<span style="font-size:12px;${i === 0 ? "font-weight:700" : ""}">${r}</span></div>`).join("")}</div>${note ? `<span style="font-size:12px;color:${C.sub};text-align:center;line-height:1.6;max-width:200px">${note}</span>` : ""}</div>`;
const nowRail = RI.map(path1).concat([path1(PREV.rail[7])]);
const newRail = NEW_RAIL.map((k, i) => k ? ic(k) : path1(RI[i]));
const s1 = sec("01", "왼쪽 큰 메뉴 8개 — 실제 크기(아이콘 20px)",
  `<div style="display:flex;gap:56px;align-items:flex-start">${railCol("지금 배포", nowRail, "12월 8일 반영(칠판 · 펼친 책 · 영수증 · 사원증 · 톱니)")}${railCol("정한 안", newRail, "지금 배포 그대로, 직원만 서류가방 · 매뉴얼은 물음표 동그라미(앱 8634cb6)")}</div>`,
  "대표 261208 \"메인은 지금안으로\" · \"직원 briefcase로 — 결정\".");

/* 02 하위 메뉴 표 */
const head = `<div style="display:flex;gap:12px;align-items:center;font-size:12px;font-weight:700;color:${C.sub};padding:0 0 8px;border-bottom:1px solid ${C.line}">${cell("묶음", 70)}${cell("메뉴", 150)}${cell("지금 앱", 110)}${cell("이전 로컬 판", 260)}${cell("이번 안", 110)}<span style="flex:1">메모</span></div>`;
let rows = "";
PLAN.forEach(([g, items]) => {
  items.forEach(([name, d, was], j) => {
    const nw = (NEW[g] || []).find((x) => x[0] === name);
    if (!nw) throw new Error("이번 안 없음 " + name);
    const o = OLD[name];
    const curName = Object.keys(I).find((k) => I[k] === d);
    const SAME = { home: "home", cal: "calendar", check: "checksq", doc: "filetext", folder: "folder", user: "user", userCheck: "usercheck", phone: "phone", repeat: "repeat", layers: "layers", trend: "trendup", award: "award", bell: "bell", lock: "lock" };
    const changed = SAME[curName] !== nw[1];
    const oldCell = o ? `${svg(ic(o[0]), 20)}<span style="color:${C.sub};font-size:12px">${o[1]}</span>` : `<span style="color:#B4B2A9">—</span>`;
    rows += `<div style="display:flex;gap:12px;align-items:center;font-size:13px;line-height:1.6;padding:7px 0;border-bottom:1px solid ${C.soft}">${cell(j === 0 ? `<b>${g}</b>` : "", 70)}${cell(name, 150)}${cell(d ? svg(path1(d), 20) + (was ? `<span style="font-size:11px">${was}</span>` : "") : `<span style="font-size:12px;color:${C.acc}">${was}</span>`, 110, "color:" + C.sub)}${cell(oldCell, 260)}${cell(svg(ic(nw[1]), 20), 110, changed ? `background:${C.hi};border-radius:6px;padding:4px 6px;box-sizing:border-box;color:${C.ink}` : "padding:4px 6px;box-sizing:border-box")}<span style="flex:1;color:${C.ink2}">${nw[2]}</span></div>`;
  });
});
const s2 = sec("02", "하위 메뉴 " + COUNT + "개 — 지금 앱 · 이전 로컬 판 · 이번 안", head + rows,
  `주황 칸 = 지금 앱에서 바뀌는 곳. 이전 로컬 판 = 12월 3일 판(dev\\wt-v3-new layout-lab) 메뉴 중 같은 뜻의 메뉴. 이번 안은 한 화면 안에서 같은 아이콘을 두 번 쓰지 않음(묶음 이름과 같은 하위 메뉴는 큰 메뉴와 같은 아이콘).`);

/* 03 고를 곳 */
const sizes = (inner) => [16, 20, 24, 32].map((s) => `<div style="display:flex;flex-direction:column;align-items:center;gap:6px;width:52px">${svg(inner, s)}<span style="font-size:11px;color:${C.sub}">${s}px</span></div>`).join("");
const opt = (label, body, note) => `<div style="flex:1;box-sizing:border-box;border:1px solid ${C.line};border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:10px"><span style="font-size:14px;font-weight:700">${label}</span><div style="display:flex;gap:10px;align-items:flex-end;color:${C.ink}">${body}</div><span style="font-size:12px;line-height:1.6;color:${C.sub}">${note}</span></div>`;
const pair = (a, an, b, bn) => `<div style="display:flex;gap:18px;align-items:center"><span style="display:flex;align-items:center;gap:8px;font-size:13px">${svg(ic(a), 20)}${an}</span><span style="display:flex;align-items:center;gap:8px;font-size:13px">${svg(ic(b), 20)}${bn}</span></div>`;
const done = (label, inner, note) => `<div style="display:flex;gap:14px;align-items:center;font-size:13px;line-height:1.6;padding:8px 0;border-bottom:1px solid ${C.soft}"><span style="width:180px;flex:none;font-weight:700">${label}</span><span style="display:flex;gap:18px;align-items:center;width:330px;flex:none">${inner}</span><span style="flex:1;color:${C.ink2}">${note}</span></div>`;
const s3 = sec("03", "대표가 정한 것(261208)",
  `<div style="display:flex;flex-direction:column">
${done("큰 메뉴", `<span style="display:flex;gap:12px">${newRail.map((x) => svg(x, 20)).join("")}</span>`, "지금 배포 그대로(칠판 · 펼친 책 · 영수증 · 톱니). 톱니도 지금 것(Lucide).")}
${done("직원 = 서류가방", `<span style="display:flex;align-items:center;gap:8px;font-size:13px">${svg(J.briefcase, 20)}직원</span>`, "결정(대표 261208) — Feather briefcase. 넥타이 · 사원증(세로 · 가로 카드)은 아래에 남김.")}
${done("등록 · 출결 = 3안", pair("usercheck", "등록", "calcheck", "출결"), "등록 = 사람+체크, 출결 = 달력+체크. 보강 = 돌아가는 화살표(출결과 나눔), 루틴 = 동그라미 체크.")}
${done("DB 관리 = 서버", pair("server", "DB 관리", "slidersH", "기준 정보"), "DB 관리는 서버(상자 둘). 기준 정보는 조절 막대 90도(가로).")}
</div>
<div style="display:flex;flex-direction:column;gap:8px"><span style="font-size:14px;font-weight:700">직원 — 본 것들</span><div style="display:flex;gap:16px">${opt("서류가방(결정)", sizes(J.briefcase), "Feather briefcase.")}${opt("넥타이", sizes(X.tie), "하다 전용으로 그림.")}${opt("사원증 세로(Tabler id-badge-2)", sizes(X.badgeNow), "12월 8일 잠깐 배포.")}${opt("사원증 가로(첨부 이미지 꼴)", sizes(X.idcard), "얼굴 크게 · 어깨가 아랫선에 닿음.")}</div></div>`, "");

/* 앱에 넣을 정한 안 — 한 줄 path(앱 메뉴 아이콘은 <path d> 하나로 그림) */
const toD = (inner) => {
  let rot = false, out = [];
  const g = inner.match(/<g transform="rotate\(90 12 12\)">([\s\S]*)<\/g>/); if (g) { rot = true; inner = g[1]; }
  const n = (v) => +(+v).toFixed(2);
  const R = (x, y) => rot ? [n(24 - y), n(x)] : [n(x), n(y)];
  const at = (t, k) => { const m = t.match(new RegExp("\\s" + k + '="([^"]*)"')); return m ? m[1] : null; };
  for (const t of inner.match(/<(path|line|polyline|polygon|rect|circle|ellipse)\b[^>]*>/g)) {
    const tag = t.match(/^<(\w+)/)[1];
    if (rot && tag !== "line") throw new Error("돌림은 선만 " + tag);
    if (tag === "path") out.push(at(t, "d"));
    else if (tag === "line") { const a = R(at(t, "x1"), at(t, "y1")), b = R(at(t, "x2"), at(t, "y2")); out.push(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`); }
    else if (tag === "polyline" || tag === "polygon") { const p = at(t, "points").trim().split(/[\s,]+/).map(Number); let s = "M" + p[0] + " " + p[1]; for (let i = 2; i < p.length; i += 2) s += "L" + p[i] + " " + p[i + 1]; out.push(s + (tag === "polygon" ? "z" : "")); }
    else if (tag === "circle" || tag === "ellipse") { const cx = +at(t, "cx"), cy = +at(t, "cy"), rx = +(at(t, "r") || at(t, "rx")), ry = +(at(t, "r") || at(t, "ry")); out.push(`M${n(cx - rx)} ${cy}a${rx} ${ry} 0 1 0 ${n(2 * rx)} 0a${rx} ${ry} 0 1 0 ${n(-2 * rx)} 0`); }
    else if (tag === "rect") {
      const x = +at(t, "x"), y = +at(t, "y"), w = +at(t, "width"), h = +at(t, "height"), r = +(at(t, "rx") || 0);
      const tr = (at(t, "transform") || "").match(/rotate\(([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\)/); /* 기울인 책(책꽂이) — 꼭짓점을 돌려 절대 좌표로 */
      const a = tr ? +tr[1] * Math.PI / 180 : 0, cx = tr ? +tr[2] : 0, cy = tr ? +tr[3] : 0;
      const P = (px, py) => { const dx = px - cx, dy = py - cy; return tr ? n(cx + dx * Math.cos(a) - dy * Math.sin(a)) + " " + n(cy + dx * Math.sin(a) + dy * Math.cos(a)) : n(px) + " " + n(py); };
      const A = (px, py) => `A${r} ${r} 0 0 1 ${P(px, py)}`;
      out.push(r ? `M${P(x + r, y)}L${P(x + w - r, y)}${A(x + w, y + r)}L${P(x + w, y + h - r)}${A(x + w - r, y + h)}L${P(x + r, y + h)}${A(x, y + h - r)}L${P(x, y + r)}${A(x + r, y)}z` : `M${P(x, y)}L${P(x + w, y)}L${P(x + w, y + h)}L${P(x, y + h)}z`);
    }
  }
  return out.join("");
};
const APP = { rail: NEW_RAIL.map((k, i) => k ? toD(ic(k)) : RI[i]), menu: RAIL.map((g) => [g, NEW[g].map(([nm, k]) => [nm, toD(ic(k))])]) };
fs.writeFileSync(path.join(__dirname, "p21-menu.json"), JSON.stringify(APP, null, 1));

/* 04 실제 모습 — 큰 메뉴 + 하위 메뉴 판 8개 */
const panel = (g, i) => `<div style="width:220px;box-sizing:border-box;border:1px solid ${C.line};border-radius:12px;background:#FFFFFF;padding:12px 10px;display:flex;flex-direction:column;gap:2px"><div style="display:flex;align-items:center;gap:8px;font-size:12px;color:${C.sub};padding:2px 10px 8px">${svg(newRail[i], 16)}${g}</div>${NEW[g].map(([n, k], j) => `<div style="height:40px;display:flex;align-items:center;gap:10px;padding:0 10px;border-radius:8px;font-size:14px;color:${C.ink};${j === 0 ? "background:#E3E1DC;font-weight:700" : ""}">${svg(ic(k), 18)}${n}</div>`).join("")}</div>`;
const s4 = sec("04", "이번 안 실제 모습 — 하위 메뉴 판(아이콘 18px · 글자 14px)",
  `<div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start">${RAIL.map(panel).join("")}</div>`, "");

/* 05 강사로 보기 — 앱 커밋 9e4b99c(대표 확정 261208): 프로필 메뉴 스위치 + 매뉴얼 하위 메뉴에서 '관리자' 갈래 숨김 */
const PM = { eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z", user: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", bell: "M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0", help: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01", out: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" };
const mrow = (d, label, inner) => `<div style="height:40px;display:flex;align-items:center;gap:10px;padding:0 10px;border-radius:8px;font-size:14px;color:${C.ink}">${svg(path1(d), 18)}<span style="flex:1">${label}</span>${inner || ""}</div>`;
const profMenu = (teacher) => {
  const bg = teacher ? "#DDF1E3" : "#E1EAFB", ink = teacher ? "#1E6B3A" : "#2349A3", name = teacher ? "강사" : "관리자";
  const sw = `<span aria-hidden="true" style="position:relative;flex:none;width:32px;height:18px;border-radius:9px;background:${teacher ? C.acc : "#CFCCC5"}"><span style="position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#FFFFFF;box-shadow:0 1px 2px rgba(0,0,0,.2);transform:translateX(${teacher ? 14 : 0}px)"></span></span>`;
  return `<div style="width:280px;box-sizing:border-box;background:#FFFFFF;border-radius:12px;box-shadow:0 8px 28px rgba(31,30,27,.16),0 0 0 1px ${C.line};padding:6px;display:flex;flex-direction:column">
<div style="display:flex;align-items:center;gap:12px;padding:10px 10px 12px"><span style="width:44px;height:44px;flex:none;border-radius:50%;background:${C.acc};color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:700">강</span><span style="flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.4"><span style="font-size:15px;font-weight:700">강하다</span><span style="font-size:12px;color:${C.sub}">admin@example.com</span></span><span style="padding:2px 8px;border-radius:6px;background:${bg};color:${ink};font-size:12px;font-weight:500">${name}</span></div>
<div style="margin:0 10px 6px;padding:8px 10px;border-radius:8px;background:#F7F7F5;font-size:12px;color:${C.sub};line-height:1.5">새봄학원 · 본관<br>Google 계정으로 로그인됨</div>
${mrow(PM.eye, "강사로 보기", sw)}${mrow(PM.user, "내 프로필")}${mrow(PM.bell, "알림 설정")}${mrow(PM.help, "도움말·문의")}
<div style="height:1px;background:${C.soft};margin:6px 4px"></div>${mrow(PM.out, "로그아웃")}</div>`;
};
const manPanel = (teacher, sel) => { const subs = MAN[1].filter(([n]) => !(teacher && n === "관리자")); return `<div style="width:220px;box-sizing:border-box;border:1px solid ${C.line};border-radius:12px;background:#FFFFFF;padding:12px 10px;display:flex;flex-direction:column;gap:2px"><div style="display:flex;align-items:center;gap:8px;font-size:12px;color:${C.sub};padding:2px 10px 8px">${svg(path1(PREV.rail[7]), 16)}매뉴얼</div>${subs.map(([n, d], j) => `<div style="height:40px;display:flex;align-items:center;gap:10px;padding:0 10px;border-radius:8px;font-size:14px;color:${C.ink};${j === sel ? "background:#E3E1DC;font-weight:700" : ""}">${svg(path1(d), 18)}${n}</div>`).join("")}${teacher ? `<div style="height:40px;display:flex;align-items:center;padding:0 10px;font-size:12px;color:#B4B2A9;border-radius:8px;border:1px dashed ${C.line};box-sizing:border-box">관리자 — 목록에서 빠짐</div>` : ""}</div>`; };
const lab = (t) => `<span style="font-size:13px;font-weight:700;color:${C.sub}">${t}</span>`;
const col = (t, inner, note) => `<div style="display:flex;flex-direction:column;gap:10px;align-items:flex-start">${lab(t)}${inner}${note ? `<span style="font-size:12px;line-height:1.6;color:${C.sub};max-width:300px">${note}</span>` : ""}</div>`;
const trow = (a, b, c) => `<div style="display:flex;gap:12px;font-size:13px;line-height:1.6;padding:7px 0;border-bottom:1px solid ${C.soft}"><span style="width:150px;flex:none;font-weight:700">${a}</span><span style="width:560px;flex:none;color:${C.ink2}">${b}</span><span style="flex:1;color:${C.ink2}">${c}</span></div>`;
const s5 = sec("05", "강사로 보기 — 프로필 메뉴 스위치 · 매뉴얼 하위 메뉴 비교",
  `<div style="display:flex;gap:40px;align-items:flex-start">${col("프로필 메뉴 — 원장(스위치 끔)", profMenu(false), "맨 위 꼬리표 \"관리자\"(파랑). 스위치 트랙 #CFCCC5, 동그라미 왼쪽.")}${col("프로필 메뉴 — 강사로 보는 중(스위치 켬)", profMenu(true), "꼬리표가 \"강사\"(초록)로 바뀜. 스위치 트랙 #2F4FA8, 동그라미 14px 오른쪽.")}${col("매뉴얼 하위 메뉴 — 원장", manPanel(false, 0), "4개: 처음 쓰기 · 매일 하는 일 · 학부모 안내 · 관리자(방패).")}${col("매뉴얼 하위 메뉴 — 강사로 보기", manPanel(true, 0), "3개: 관리자 갈래가 목록에서 빠짐. 주소로 바로 와도 첫 갈래(처음 쓰기)로.")}</div>
<div style="display:flex;flex-direction:column;margin-top:4px">
${trow("스위치 줄", "높이 40 · 눈 아이콘 18 · \"강사로 보기\" 14px · 오른쪽 끝 스위치 32 x 18", "학원·관 상자 바로 아래, 내 프로필 위. 줄 전체를 눌러 켜고 끔(menuitemcheckbox).")}
${trow("꼬리표", "관리자 = 바탕 #E1EAFB · 글 #2349A3 / 강사 = 바탕 #DDF1E3 · 글 #1E6B3A", "12px 500 · 안쪽 2 8 · 모서리 6. 지금 어느 눈으로 보는지만 알림(실제 계정 권한은 그대로).")}
${trow("저장", "브라우저에 하나(hada-v3-role = 원장 / 강사)", "모든 화면이 같은 값을 읽음. 다른 창에서 바꾸면 이 화면도 따라 바뀜.")}
${trow("바뀌는 것", "매뉴얼 큰 메뉴의 하위 메뉴에서 \"관리자\"만 뺌", "그 밖의 메뉴 · 화면은 안 바뀜. 강사로 보는 중 관리자 갈래에 있었다면 처음 쓰기로 옮김.")}
</div>`,
  "대표 261208: 매뉴얼의 관리자 갈래(원장만 봄)는 강사에게 숨김. 원장이 \"강사 계정으로 들어왔을 때 보이는 메뉴\"를 미리 보는 스위치(앱 커밋 9e4b99c, C-P30 03의 \"원장만 봄\" 꼬리표와 짝). 위 매뉴얼 하위 메뉴 4개는 02의 매뉴얼 묶음(8번째 큰 메뉴) 그대로.");

const html = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>C-P21 · 메뉴 아이콘</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&display=swap">
<style>
body{margin:0}
html,body,*{scrollbar-width:thin;scrollbar-color:transparent transparent}
*:hover{scrollbar-color:#CFCCC5 transparent}
</style>
</helmet>
<div style="width:1920px;box-sizing:border-box;padding:48px 60px 64px;background:#F7F7F5;color:${C.ink};font-family:'Noto Sans KR',system-ui,sans-serif;display:flex;flex-direction:column;gap:28px">
<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:26px;font-weight:700">C-P21 · 메뉴 아이콘 — 큰 메뉴 8개 · 하위 메뉴 ${COUNT}개</span><span style="font-size:14px;color:${C.sub};line-height:1.7">바탕 = 이전 로컬 판과 같은 Feather 선 아이콘(굵기 1.8 · 둥근 끝) + 없는 것만 같은 꼴로 더함(칠판 · 넥타이 · 달력+체크). 하다 전용 그림(영수증 · 지폐 · 책꽂이)은 이전 판 것 그대로. 대표 261203 "아이콘이 너무 섬세하면 잘 안 보인다" — 03에서 크기별로 비교.</span></div>
${s1}
${s3}
${s2}
${s4}
${s5}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"accent":{"editor":"color","default":"#2F4FA8","options":["#2F4FA8"]},"$preview":{"width":1920,"height":${+(process.argv[3] || 3000)}}}'>
class Component extends DCLogic {
  renderVals() { return {}; }
}
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(DEV, "project/C-P21-menu-icons-parts.dc.html"), html);
console.log("ok C-P21", html.length);
