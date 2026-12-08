// node p37-apply.cjs — 디자인 맞춤 시안 v1을 공용 표 원본(Screens.dc.html 표 구역)에 적용(대표 261209 "적용해줘"). 한 번만 돌림(바꿀 글이 없으면 멈춤).
// 기능 · 자리 · 글은 그대로, 크기 · 높이 · 고른 것 표시만 처음 부품(C-P0A · C-P0B · C-P04a) 값으로.
const fs = require("fs"), path = require("path");
const F = path.join(__dirname, "../../project/Screens.dc.html");
let s = fs.readFileSync(F, "utf8");
let sec = "0"; const ONLY = process.argv[2];  // node p37-apply.cjs 6 → 6번 묶음만
const rep = (a, b, n) => { if (ONLY && sec !== ONLY) return; const k = s.split(a).length - 1; if (n != null ? k !== n : k < 1) { console.error("개수 다름", k, n, a.slice(0, 80)); process.exit(1); } s = s.split(a).join(b); console.log(k, "×", a.slice(0, 60)); };

// 1 보기 설정 · 캘린더 모양 단추 묶음: 붙은 막대 → 따로 선 단추(32 · 둥글기 8 · 13px), 고른 것 = 옅은 파랑 + 주 색 700
sec = "1";
rep('style="display:flex;border:1px solid #CFCCC5;border-radius:6px;overflow:hidden;align-self:flex-start">', 'style="display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start">');
rep('style="display:flex;flex-wrap:wrap;border:1px solid #CFCCC5;border-radius:6px;overflow:hidden;align-self:flex-start">', 'style="display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start">');
rep('style="height:30px;padding:0 12px;border:0;border-right:1px solid #E3E1DC;background:{{s.bg}};color:{{s.ink}};font-weight:{{s.wt}};font-size:12px;', 'style="height:32px;padding:0 12px;border:0;border-radius:8px;box-shadow:{{s.bd}};background:{{s.bg}};color:{{s.ink}};font-weight:{{s.wt}};font-size:13px;white-space:nowrap;');
rep('style="display:flex;flex:none;border:1px solid #CFCCC5;border-radius:8px;overflow:hidden">', 'style="display:flex;flex:none;gap:4px">', 1);
rep('style="height:32px;min-width:44px;padding:0 10px;border:0;border-right:1px solid #E3E1DC;background:{{o.bg}};', 'style="height:32px;min-width:44px;padding:0 10px;border:0;border-radius:8px;box-shadow:{{o.bd}};background:{{o.bg}};', 1);
const SEG = "bg: X ? v.accent : '#FFFFFF', ink: X ? '#FFFFFF' : '#2E2D29', wt: X ? 700 : 500,";
const SEG2 = "bg: X ? '#E8EDF8' : '#FFFFFF', ink: X ? v.accent : '#2E2D29', wt: X ? 700 : 500, bd: X ? 'none' : 'inset 0 0 0 1px #E3E1DC',";
rep(SEG.split("X").join("x === cur"), SEG2.split("X").join("x === cur"));
rep(SEG.split("X").join("i === cur"), SEG2.split("X").join("i === cur"));
rep("bg: i === cv ? '#EFEEEB' : '#FFFFFF', ink: i === cv ? '#1F1E1B' : '#2E2D29', wt: i === cv ? 700 : 500,", "bg: i === cv ? '#E8EDF8' : '#FFFFFF', ink: i === cv ? accent : '#2E2D29', wt: i === cv ? 700 : 500, bd: i === cv ? 'none' : 'inset 0 0 0 1px #E3E1DC',", 1);
// 칸 이름 옆에 붙던 설명 → 이름 아래 한 줄(이름이 두 줄로 꺾이지 않게)
rep('<div style="display:flex;align-items:baseline;gap:8px"><span style="font-size:13px;font-weight:700', '<div style="display:flex;flex-direction:column;gap:2px"><span style="font-size:13px;font-weight:700');

// 2 캘린더 범례: 색 칩 → 점 + 12px 글(C-P04a 상태 표시)
sec = "2";
rep('<span style="display:inline-block;padding:2px 8px;border-radius:6px;font-size:12px;font-weight:500;background:{{k.bg}};color:{{k.ink}};white-space:nowrap">{{k.t}}</span>', '<span style="display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:500;color:#6B6962;white-space:nowrap"><span style="width:8px;height:8px;border-radius:50%;background:{{k.dot}};flex:none"></span>{{k.t}}</span>', 1);
rep("map((e) => ({ t: e.kind, bg: e.bg, ink: e.ink }))", "map((e) => ({ t: e.kind, bg: e.bg, ink: e.ink, dot: e.ink }))", 1);

// 3 도구 줄 단추 30 → 32 · 둥글기 8(바뀐 도구 주황은 '저장 안 됨' 뜻이라 그대로)
sec = "3";
rep('style="height:30px;box-sizing:border-box;padding:0 10px;border:0;border-radius:6px;background:{{b.bg}};color:{{b.ink}};display:flex;align-items:center;gap:6px;font-family:inherit;font-size:13px;', 'style="height:32px;box-sizing:border-box;padding:0 10px;border:0;border-radius:8px;background:{{b.bg}};color:{{b.ink}};display:flex;align-items:center;gap:6px;font-family:inherit;font-size:13px;font-weight:500;', 1);
rep('aria-label="바뀐 도구 모두 초기화" style="height:30px;padding:0 10px;box-sizing:border-box;border:0;border-radius:6px;', 'aria-label="바뀐 도구 모두 초기화" style="height:32px;padding:0 10px;box-sizing:border-box;border:0;border-radius:8px;', 1);
rep('aria-label="바뀐 도구 모두 저장" style="height:30px;padding:0 14px;box-sizing:border-box;border:0;border-radius:6px;', 'aria-label="바뀐 도구 모두 저장" style="height:32px;padding:0 14px;box-sizing:border-box;border:0;border-radius:8px;', 1);

// 4 목록 줄: 높이 40 → 44, 아이콘 칩 24 → 28(둥글기 8 · 13/700), 속성 사이 · (간격 16 → 8)
sec = "4";
rep('[data-lst="1"] .lbc{flex-direction:row !important;align-items:center;gap:10px !important;height:40px;', '[data-lst="1"] .lbc{flex-direction:row !important;align-items:center;gap:12px !important;height:44px;', 1);
rep('[data-lst="1"] .lbc-cv{position:static !important;width:24px;height:24px !important;aspect-ratio:auto !important;flex:none !important;padding:0 !important;border-radius:6px !important;', '[data-lst="1"] .lbc-cv{position:static !important;width:28px;height:28px !important;aspect-ratio:auto !important;flex:none !important;padding:0 !important;border-radius:8px !important;', 1);
rep('[data-lst="1"] .lbc-li{display:block;font-size:12px;font-weight:700;line-height:1}', '[data-lst="1"] .lbc-li{display:block;font-size:13px;font-weight:700;line-height:1}', 1);
// (897269b 뒤: 고르기 · 메뉴 = 유리 28px → 44 줄 가운데 = 8)
rep('[data-lst="1"] .lbc-cb{top:6px !important}', '[data-lst="1"] .lbc-cb{top:8px !important}', 1);
rep('[data-lst="1"] .lbc [data-mm]{top:6px !important}', '[data-lst="1"] .lbc [data-mm]{top:8px !important}', 1);
rep('[data-lst="1"] .lbc [role="menu"][data-mm]{top:36px !important}', '[data-lst="1"] .lbc [role="menu"][data-mm]{top:40px !important}', 1);
rep('[data-lst="1"] .lbc-tx{flex:1;flex-direction:row !important;align-items:baseline;gap:16px !important}', '[data-lst="1"] .lbc-tx{flex:1;flex-direction:row !important;align-items:baseline;gap:8px !important}\n[data-lst="1"] .lbc-tx>span:nth-child(n+3)::before{content:"·";margin-right:8px;color:#CFCCC5}\n[data-lst="1"] .lbc-tx>span:first-child{margin-right:4px}', 1);
rep('[data-lst="1"] .lbadd{flex-direction:row !important;align-items:center;height:40px;', '[data-lst="1"] .lbadd{flex-direction:row !important;align-items:center;height:44px;', 1);
rep('[data-lst="1"] .lbadd>div{width:24px;height:24px !important;border-radius:6px !important}', '[data-lst="1"] .lbadd>div{width:28px;height:28px !important;border-radius:8px !important}', 1);
rep('[data-lst="1"] .lbc-img{position:static !important;width:24px !important;height:24px !important;', '[data-lst="1"] .lbc-img{position:static !important;width:28px !important;height:28px !important;border-radius:8px;', 1);

// 5 11px 글 → 12px: 카드 표지 위 · 아래 글, 공휴일 이름, 주간 시간 칸
sec = "5";
rep('<span class="lbc-bk-t" style="font-size:11px;', '<span class="lbc-bk-t" style="font-size:12px;', 1);
// (표 보정 ee1d73d 뒤: 아래 글은 표지 안 속성 줄 · 값 막대 다음 자리 — 자리 · 기능은 표 보정 그대로, 글 크기만)
rep('<sc-if value="{{b.showBot}}" hint-placeholder-val="{{ true }}"><span style="font-size:11px;', '<sc-if value="{{b.showBot}}" hint-placeholder-val="{{ true }}"><span style="font-size:12px;', 1);
rep('<span style="font-size:11px;font-weight:500;color:#9B2C20;white-space:nowrap;overflow:h', '<span style="font-size:12px;font-weight:500;color:#9B2C20;white-space:nowrap;overflow:h', 2);
rep('padding:2px 8px 0 0;text-align:right;font-size:11px;color:#6B6962;border-top:1px solid #EFEEEB">{{h}}', 'padding:2px 8px 0 0;text-align:right;font-size:12px;color:#6B6962;border-top:1px solid #EFEEEB">{{h}}', 1);

// 6 표지 안 제목 · 속성(표 보정 ee1d73d)이 낮은 표지(가로 16:9)에서 넘칠 때: 제목 · 위 · 아래 글은 지키고, 속성 줄은 들어가는 만큼 통째로(줄 중간이 잘리지 않게)
sec = "6";
//   — 대표 "제목이 표지 안이면 속성도 표지 안" 그대로, 세로 3:4 · 정사각은 자리가 넉넉해 변화 없음(대표 261209 "여기서 고쳐줘")
rep('<span style="font-size:15px;font-weight:700;line-height:1.35;color:{{b.nInk}};word-break:keep-all;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:4', '<span class="lbc-bk-n" style="font-size:15px;font-weight:700;line-height:1.35;color:{{b.nInk}};word-break:keep-all;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:4', 1);
rep('[data-lst="1"] .lbc-li{display:block;', '.lbc-cv .lbc-bk-t{flex:none}\n.lbc-cv .lbc-bk-n{flex:0 1 auto;min-height:20px}\n.lbc-cv .lbc-bk-ln{flex:0 100 auto;min-height:0;flex-flow:column wrap !important;overflow:hidden;align-content:flex-start}\n.lbc-cv .lbc-bk-ln>span{width:100%}\n.lbc-cv .lbc-bk-ln~span{flex:none}\n[data-lst="1"] .lbc-li{display:block;', 1);

fs.writeFileSync(F, s);
console.log("ok");
