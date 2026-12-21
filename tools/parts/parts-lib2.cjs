// C-P22~ 공용 모양 추가 — parts-lib.cjs 위에 얹음(parts-lib는 고치지 않음)
const L = require("./parts-lib.cjs");
const { A, INK, G, BD, LBD, LN, BG, SEL, PH, RING, ERR, ERRB, OK, OKB, WARN, WARNB, INFO, INFOB } = L;
const GRAY = "⟦값:회색-7|글자⟧", PUR = "⟦값:보라-7|글자⟧", PURB = "⟦값:보라-2|글자⟧";
Object.assign(L.P, {
  repeat: "M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3",
  move: "M5 12h14M13 6l6 6-6 6", lock: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4", out: "M7 17 17 7M7 7h10v10",
  school: "M22 10 12 5 2 10l10 5 10-5zM6 12v5c3 2 9 2 12 0v-5", todo: "M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11",
  pen: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z", ban: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM4.9 4.9l14.2 14.2",
  send: "M22 2 11 13M22 2l-7 20-4-9-9-4z", minus: "M5 12h14", undo: "M3 7v6h6M3 13a9 9 0 1 0 3-7.7L3 7", home: "M3 10l9-7 9 7v11H3zM9 21v-7h6v7",
  users: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2",
});
const ic = L.ic;
// 반 색(캘린더 블록과 같은 옅은 바탕 + 띠)
const CL = { green: ["⟦값:초록-2|글자⟧", "⟦값:초록-5|글자⟧"], orange: ["#FBE8D6", "#D9822B"], purple: ["⟦값:보라-2|글자⟧", "#8E6BC9"], blue: ["⟦값:파랑-1|글자⟧", "#5B7FD0"], gray: ["#F1F0EC", "#8D8A82"] };
const tag = (t, c, bg) => `<span style="display:inline-flex;align-items:center;height:18px;padding:0 6px;border-radius:4px;background:${bg};color:${c};font-size:11px;font-weight:700;white-space:nowrap;flex:none">${t}</span>`;
const pop = (inner, w = 320, z = 100) => `<div style="width:${w}px;box-sizing:border-box;background:#FFFFFF;border-radius:12px;box-shadow:0 8px 28px rgba(31,30,27,.16),0 0 0 1px ${LBD};padding:14px;display:flex;flex-direction:column;gap:10px;position:relative;z-index:${z}">${inner}</div>`;
const dialog = (title, body, foot, w = 520) => `<div role="dialog" style="width:${w}px;box-sizing:border-box;background:#FFFFFF;border-radius:14px;box-shadow:0 18px 48px rgba(31,30,27,.22),0 0 0 1px ${LBD};display:flex;flex-direction:column;position:relative;z-index:200"><div style="display:flex;align-items:center;gap:10px;padding:16px 20px;border-bottom:1px solid ${LN}"><span style="font-size:17px;font-weight:700;flex:1">${title}</span><span style="color:${G};display:flex">${ic("x", 18)}</span></div><div style="padding:16px 20px;display:flex;flex-direction:column;gap:12px">${body}</div><div style="display:flex;align-items:center;justify-content:flex-end;gap:8px;padding:12px 20px;border-top:1px solid ${LN}">${foot}</div></div>`;
const dot = (c, t, w) => `<span style="display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:500;color:${c};white-space:nowrap;${w ? `width:${w}px;flex:none;` : ""}"><span style="width:7px;height:7px;border-radius:50%;background:${c};flex:none"></span>${t}</span>`;
const pill = (bg, c, t) => `<span style="display:inline-flex;align-items:center;font-size:12px;font-weight:500;padding:3px 10px;border-radius:999px;background:${bg};color:${c};white-space:nowrap">${t}</span>`;
const tbl = (hd, rows, ws) => `<div style="background:#FFFFFF;border:1px solid ${LBD};border-radius:10px;overflow:hidden;display:inline-flex;flex-direction:column;max-width:100%"><div style="display:flex;background:${BG}">${hd.map((h, i) => `<div style="${ws[i] ? `width:${ws[i]}px;flex:0 1 auto;` : "flex:1;"}min-width:0;overflow-wrap:anywhere;box-sizing:border-box;padding:8px 12px;font-size:12px;font-weight:500;color:${G}">${h}</div>`).join("")}</div>${rows.map((r) => `<div style="display:flex;align-items:center;border-top:1px solid ${LN}">${r.map((c, i) => `<div style="${ws[i] ? `width:${ws[i]}px;flex:0 1 auto;` : "flex:1;"}min-width:0;overflow-wrap:anywhere;box-sizing:border-box;padding:9px 12px;font-size:13px;line-height:1.5;display:flex;align-items:center;gap:6px;flex-wrap:wrap">${c}</div>`).join("")}</div>`).join("")}</div>`;
const cb = (on, part) => `<span style="width:16px;height:16px;box-sizing:border-box;border-radius:4px;flex:none;display:inline-flex;align-items:center;justify-content:center;${on || part ? `background:${A};` : `border:1.5px solid ${BD};background:#FFFFFF;`}">${on ? ic("check", 12, "#FFFFFF", 3) : part ? ic("minus", 12, "#FFFFFF", 3) : ""}</span>`;
const radio = (on) => `<span style="width:16px;height:16px;box-sizing:border-box;border-radius:50%;border:${on ? `5px solid ${A}` : `1.5px solid ${BD}`};flex:none"></span>`;
const btn = (t, kind = "line", o = {}) => { const k = { pri: [A, A, "#FFFFFF"], line: [BD, "#FFFFFF", INK], warn: [WARN, "#FFFFFF", WARN], off: [LN, LN, PH] }[kind]; return `<span style="height:${o.h || 32}px;box-sizing:border-box;padding:0 ${o.px || 12}px;border-radius:${o.h >= 40 ? 8 : 6}px;border:1px solid ${k[0]};background:${k[1]};color:${k[2]};font-size:${o.fs || 13}px;font-weight:${kind === "pri" ? 700 : 500};display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap;${o.w ? `width:${o.w}px;` : ""}">${o.icon ? ic(o.icon, 14) : ""}${t}</span>`; };
const box2 = (inner, w) => `<div style="${w ? `width:${w}px;` : ""}box-sizing:border-box;border:1px solid ${LBD};border-radius:12px;background:#FFFFFF;overflow:hidden">${inner}</div>`;
// 날짜 칸(C-P19 꼴 · 작은 판)
const dateIn = (v, o = {}) => `<span style="height:36px;width:${o.w || 132}px;box-sizing:border-box;border:1px solid ${o.focus ? A : BD};${o.focus ? `box-shadow:0 0 0 3px ${RING};` : ""}border-radius:8px;padding:0 10px;display:inline-flex;align-items:center;gap:6px;font-size:13px;background:#FFFFFF;color:${v ? INK : PH}">${ic("cal", 14, G)}${v || "날짜"}</span>`;
const range = (a, b, o = {}) => `<span style="display:inline-flex;align-items:center;gap:6px">${dateIn(a, o)}<span style="color:${G}">-</span>${dateIn(b)}</span>`;
// 체크박스 시트 모양(gen-p22 · gen-p27 공용 — 위의 cb와 다름)
const cbSheet = (on, part) => `<span style="width:16px;height:16px;box-sizing:border-box;border-radius:4px;flex:none;display:inline-flex;align-items:center;justify-content:center;${on || part ? `background:${A};` : `border:1.5px solid #8A877F;background:#FFFFFF;`}">${on ? ic("check", 12, "#FFFFFF", 3) : part ? ic("minus", 12, "#FFFFFF", 3) : ""}</span>`;
module.exports = { ...L, cbSheet, ic, GRAY, PUR, PURB, CL, tag, pop, dialog, dot, pill, tbl, cb, radio, btn, box2, dateIn, range };
