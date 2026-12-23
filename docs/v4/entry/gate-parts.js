// 입구 부품(로그인 · 처음 설정 · 관 선택 · 불러오는 중) — 입구 화면(gate.js)은 이 부품만 불러 그린다.
// 원본: 부품 tools/app/gate-parts.js(GP.*) · 모양 tools/build-app.cjs 입구 모양(.g-*, 원본 368~527줄).
// 걷은 것: 관 외관 사진(ph · phbtn · phdlg · cam — 예시 사진과 기기 저장에 기대던 것) · 배포 매뉴얼 읽기 칸(read · ext · wait) · 꼬리표(tag).
// 눌림 이름 = data-act, 입력 이름 = data-in. 입구의 글 칸(GP.input) · 로그인 유지 체크(GP.keep)는 여기서만 그린다.
import { css, esc } from "../core/dom.js?v=3bd948ba";
import { icon } from "../icons/icon.js?v=3bd948ba";
import { LOGO } from "../icons/logo.js?v=3bd948ba";
export const gateCss = css`
#gate{position:fixed;inset:0;z-index:var(--층-팝오버);display:flex;align-items:center;justify-content:center;background:var(--회색-1-2);color:var(--회색-9);font-family:var(--글꼴-기본);overflow:auto}
#gate[hidden]{display:none}
#gate:focus{outline:none}
.g-split{position:absolute;inset:0;display:flex}
.g-hero{position:relative;overflow:hidden;flex:0 0 50%;box-sizing:border-box;padding:var(--간격-56) var(--간격-72);display:flex;flex-direction:column;justify-content:space-between;background:var(--바탕-종이);color:var(--회색-9)}
.g-hero::after{content:"";position:absolute;right:calc(var(--간격-180) * -1);bottom:calc(var(--간격-180) * -1);width:var(--크기-520);height:var(--크기-520);border-radius:var(--모서리-둥근);border:var(--크기-72) solid var(--입구-고리);pointer-events:none}
.g-logo{color:var(--강조)}
.g-logo svg{width:var(--크기-120);height:auto;display:block}
.g-pitch{display:flex;flex-direction:column;gap:var(--간격-묶음);max-width:var(--크기-460)}
.g-h1{font-size:var(--글자꼴-표지-크기);font-weight:var(--글자꼴-표지-굵기);line-height:1.3;letter-spacing:-0.01em}
.g-sub{font-size:var(--글자꼴-안내글-크기);font-weight:var(--글자꼴-안내글-굵기);line-height:1.6;color:var(--회색-6)}
.g-feat{list-style:none;margin:var(--간격-틀) 0 0;padding:0;display:flex;flex-direction:column;gap:var(--간격-틀)}
.g-feat li{display:flex;align-items:center;gap:var(--간격-묶음)}
.g-feat li>span:last-child{display:flex;flex-direction:column;gap:var(--간격-붙임)}
.g-feat b{font-size:var(--글자꼴-소제목-크기);font-weight:var(--글자꼴-소제목-굵기)}
.g-feat b+span{font-size:var(--글자꼴-본문-크기);font-weight:var(--글자꼴-본문-굵기);color:var(--회색-6)}
.g-fi{width:var(--크기-40);height:var(--크기-40);flex:none;border-radius:var(--모서리-4);background:var(--강조-연한바탕);color:var(--강조);display:flex;align-items:center;justify-content:center}
.g-foot{font-size:var(--글자꼴-세부설명-크기);font-weight:var(--글자꼴-세부설명-굵기);color:var(--회색-6)}
.g-side{position:relative;flex:1;display:flex;align-items:center;justify-content:center;overflow:auto}
.g-rlogo{display:none;color:var(--회색-9)}
.g-rlogo svg,.g-blogo svg{width:var(--크기-120);height:auto;display:block}
.g-hi{font-size:var(--글자꼴-안내글-크기);font-weight:var(--글자꼴-안내글-굵기);color:var(--회색-6)}
.g-stats{display:flex;gap:var(--간격-칸여백);margin-top:var(--간격-틀)}
.g-stat{flex:1;box-sizing:border-box;padding:var(--간격-묶음) var(--간격-묶음);border-radius:var(--모서리-4);background:var(--회색-1);display:flex;flex-direction:column;gap:var(--간격-붙임)}
.g-stat b{font-size:var(--글자꼴-타이틀-크기);font-weight:var(--글자꼴-타이틀-굵기);line-height:1.2}
.g-stat span{font-size:var(--글자꼴-본문-크기);font-weight:var(--글자꼴-본문-굵기);color:var(--회색-6)}
.g-bot{display:flex;align-items:center;justify-content:space-between;gap:var(--간격-묶음)}
.g-nar{display:none}
html[data-vw="phone"] .g-hero,html[data-vw="tablet"] .g-hero{display:none}
html[data-vw="phone"] .g-rlogo,html[data-vw="tablet"] .g-rlogo,html[data-vw="phone"] .g-nar,html[data-vw="tablet"] .g-nar{display:block}
.g-top{position:absolute;top:0;right:var(--간격-틀);height:var(--크기-55);display:flex;align-items:center;z-index:var(--층-입구-머리)}
.g-aca{box-sizing:border-box;border:var(--선-1) solid var(--회색-2-2);border-radius:var(--모서리-4);background:var(--회색-1);width:100%;min-height:var(--크기-72);padding:var(--간격-칸여백) var(--간격-묶음);display:flex;align-items:center;gap:var(--간격-묶음);cursor:pointer;text-align:left;font-family:inherit;font-size:var(--글자꼴-본문-크기);font-weight:var(--글자꼴-본문-굵기);color:inherit}
.g-aca:hover{background:var(--회색-1-3)}
.g-aca.on{border-color:var(--브랜드);background:var(--회색-1-6)}
.g-ini{width:var(--크기-40);height:var(--크기-40);border-radius:var(--모서리-4);display:flex;align-items:center;justify-content:center;font-size:var(--글자꼴-소제목-크기);font-weight:var(--글자꼴-소제목-굵기);flex:none;background:var(--bg);color:var(--ink)}
.g-col{width:var(--크기-380);display:flex;flex-direction:column;align-items:center;gap:var(--간격-틀)}
.g-card{box-sizing:border-box;border:var(--선-1) solid var(--회색-2-2);border-radius:var(--모서리-4);background:var(--회색-1);width:100%;padding:var(--간격-틀);display:flex;flex-direction:column;gap:var(--간격-묶음)}
.g-btn{height:var(--크기-48);padding:0 var(--간격-묶음);border:var(--선-1) solid var(--회색-3);border-radius:var(--모서리-4);background:var(--회색-1);display:flex;align-items:center;justify-content:center;gap:var(--간격-칸여백);font-size:var(--글자꼴-본문-강조-크기);font-weight:var(--글자꼴-본문-강조-굵기);color:var(--회색-9);cursor:pointer;font-family:inherit}
.g-btn:hover{background:var(--회색-1-3)}
.g-btn img{width:var(--크기-20);height:var(--크기-20);display:block}
.g-err{padding:var(--간격-칸여백) var(--간격-칸여백);border-radius:var(--모서리-4);background:var(--빨강-2);color:var(--빨강-7);font-size:var(--글자꼴-본문-강조-크기);font-weight:var(--글자꼴-본문-강조-굵기);line-height:1.6}
.g-link{display:inline-flex;align-items:center;gap:var(--간격-기본);height:var(--크기-32);padding:0 var(--간격-칸여백);border:0;border-radius:var(--모서리-4);background:transparent;font-family:inherit;font-size:var(--글자꼴-본문-강조-크기);font-weight:var(--글자꼴-본문-강조-굵기);color:var(--회색-6);cursor:pointer;text-decoration:none}
.g-link:hover,.g-link:focus-visible{background:var(--회색-2);color:var(--회색-9);outline:none}
.g-in{height:var(--크기-40);box-sizing:border-box;border:var(--선-1) solid var(--회색-3);border-radius:var(--모서리-4);padding:0 var(--간격-칸여백);font-size:var(--글자꼴-본문-크기);font-weight:var(--글자꼴-본문-굵기);font-family:inherit;color:var(--회색-9);background:var(--회색-1);width:100%}
.g-in:focus{outline:var(--선-굵게) solid var(--브랜드);outline-offset:calc(var(--선-1) * -1);border-color:var(--브랜드)}
.g-in.bare{border:0;height:var(--크기-30);width:var(--크기-96);padding:0 var(--간격-붙임) 0 var(--간격-칸여백);background:transparent}
.g-in.bare:focus{outline:none}
.g-in.find{padding:0 var(--간격-칸여백)}
.g-in.find:focus{outline:none;border-color:var(--브랜드)}
.g-keep{display:flex;align-items:center;justify-content:center;gap:var(--간격-기본);font-size:var(--글자꼴-본문-크기);font-weight:var(--글자꼴-본문-굵기);color:var(--회색-9);cursor:pointer;min-height:var(--크기-32)}
.g-keep input{width:var(--크기-16);height:var(--크기-16);margin:0;accent-color:var(--브랜드);cursor:pointer;flex:none}
.g-fld{display:flex;flex-direction:column;gap:var(--간격-기본)}
.g-fld label,.g-fld>span:not(.g-help){font-size:var(--글자꼴-본문-강조-크기);font-weight:var(--글자꼴-본문-강조-굵기)}
.g-help{font-size:var(--글자꼴-세부설명-크기);font-weight:var(--글자꼴-세부설명-굵기);color:var(--회색-6);line-height:1.6}
.g-brs{display:flex;flex-wrap:wrap;gap:var(--간격-기본)}
.g-br{display:flex;align-items:center;height:var(--크기-32);border:var(--선-1) solid var(--회색-3);border-radius:var(--모서리-4);background:var(--회색-1);overflow:hidden}
.g-br:focus-within{border-color:var(--브랜드)}
.g-br button{border:0;background:transparent;width:var(--크기-28);height:var(--크기-30);cursor:pointer;color:var(--회색-6);font-size:var(--글자꼴-안내글-크기);font-weight:var(--글자꼴-안내글-굵기);font-family:inherit}
.g-br button:hover{color:var(--빨강-7)}
.g-add{height:var(--크기-32);box-sizing:border-box;padding:0 var(--간격-칸여백);border:var(--선-1) dashed var(--회색-3);border-radius:var(--모서리-4);background:var(--회색-1);font-size:var(--글자꼴-본문-크기);font-weight:var(--글자꼴-본문-굵기);font-family:inherit;color:var(--회색-6);cursor:pointer}
.g-pri{height:var(--크기-44);padding:0 var(--간격-묶음);border:0;border-radius:var(--모서리-4);background:var(--브랜드);color:var(--회색-1);font-size:var(--글자꼴-본문-강조-크기);font-weight:var(--글자꼴-본문-강조-굵기);font-family:inherit;cursor:pointer}
.g-pri:hover{background:var(--브랜드-진함)}
.g-pri[disabled]{opacity:.6;cursor:default}
.g-ok{padding:var(--간격-칸여백) var(--간격-묶음);border-radius:var(--모서리-4);background:var(--초록-2);color:var(--초록-6);font-size:var(--글자꼴-본문-강조-크기);font-weight:var(--글자꼴-본문-강조-굵기);line-height:1.7}
.g-side.g-tall{align-items:flex-start}
.g-tall>.g-col{margin:0 auto}
.g-col.g-w{width:var(--크기-440);gap:var(--간격-틀);padding:var(--간격-72) 0 var(--간격-88)}
.g-hd{align-self:stretch;display:flex;flex-direction:column;gap:var(--간격-기본)}
.g-hd.g-c{align-self:auto;text-align:center}
.g-hd-t{font-size:var(--글자꼴-큰제목-크기);font-weight:var(--글자꼴-큰제목-굵기)}
.g-hd-s{font-size:var(--글자꼴-본문-크기);font-weight:var(--글자꼴-본문-굵기);color:var(--회색-6);line-height:1.6}
.g-note{font-size:var(--글자꼴-본문-크기);font-weight:var(--글자꼴-본문-굵기);color:var(--회색-8);line-height:1.7}
.g-note.g-c{font-size:var(--글자꼴-세부설명-크기);font-weight:var(--글자꼴-세부설명-굵기);color:var(--회색-6);text-align:center;white-space:nowrap}
.g-fbar{align-self:stretch;display:flex;align-items:center;justify-content:space-between}
.g-si{flex:none}
.g-load{min-height:calc(100vh / var(--hz,1));display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--간격-묶음);background:var(--회색-1-7)}
.g-load-t{font-size:var(--글자꼴-본문-크기);font-weight:var(--글자꼴-본문-굵기);color:var(--회색-6)}
.g-blogo{color:var(--회색-9)}
.g-bcol{width:var(--크기-440);display:flex;flex-direction:column;gap:var(--간격-묶음)}
html[data-vw="phone"] .g-col,html[data-vw="phone"] .g-bcol{max-width:calc(100% - var(--크기-32))}
.g-bk{font-size:var(--글자꼴-본문-강조-크기);font-weight:var(--글자꼴-본문-강조-굵기);color:var(--회색-6);margin-bottom:var(--간격-붙임)}
.g-bs{font-size:var(--글자꼴-본문-크기);font-weight:var(--글자꼴-본문-굵기);color:var(--회색-6);margin-top:var(--간격-붙임)}
.g-am{flex:1;display:flex;flex-direction:column;line-height:1.4}
.g-an{font-size:var(--글자꼴-소제목-크기);font-weight:var(--글자꼴-소제목-굵기)}
.g-ad{font-size:var(--글자꼴-세부설명-크기);font-weight:var(--글자꼴-세부설명-굵기);color:var(--회색-6)}
.g-ac{font-size:var(--글자꼴-본문-크기);font-weight:var(--글자꼴-본문-굵기);color:var(--회색-6)}
.g-bn{font-size:var(--글자꼴-세부설명-크기);font-weight:var(--글자꼴-세부설명-굵기);color:var(--회색-6);line-height:1.6}
.g-blist{display:flex;flex-direction:column;gap:var(--간격-묶음)}
.g-brows{display:flex;flex-direction:column;gap:var(--간격-기본)}
.g-dots{display:flex;gap:var(--간격-기본)}
.g-dots i{width:var(--크기-6);height:var(--크기-6);border-radius:var(--모서리-작은);background:var(--회색-3);cursor:pointer;transition:width var(--시간-느림),background var(--시간-느림)}
.g-dots i.on{width:var(--크기-18);background:var(--브랜드)}
@media (prefers-reduced-motion:reduce){.g-dots i{transition:none}}
.g-pg{display:flex;align-items:center;justify-content:center;gap:var(--간격-칸여백)}
.g-pg button{width:var(--크기-32);height:var(--크기-32);border:0;border-radius:var(--모서리-4);background:transparent;color:var(--회색-6);font:inherit;font-size:var(--글자꼴-안내글-크기);font-weight:var(--글자꼴-안내글-굵기);line-height:1;cursor:pointer}
.g-pg button:hover{background:var(--회색-2)}.g-pg button[disabled]{opacity:.35;cursor:default;background:transparent}
.g-pg button:focus-visible{outline:var(--선-굵게) solid var(--브랜드);outline-offset:var(--선-굵게)}
.g-bnone{padding:var(--간격-묶음) var(--간격-붙임);font-size:var(--글자꼴-본문-크기);font-weight:var(--글자꼴-본문-굵기);color:var(--회색-6)}
.g-allbr{box-sizing:border-box;width:100%;height:var(--크기-48);padding:0 var(--간격-묶음);border:0;border-radius:var(--모서리-4);background:var(--회색-2);color:var(--회색-8);display:flex;align-items:center;gap:var(--간격-칸여백);font:inherit;font-size:var(--글자꼴-본문-강조-크기);font-weight:var(--글자꼴-본문-강조-굵기);cursor:pointer;text-align:left}
.g-allbr:hover{background:var(--회색-2-2)}.g-allbr:focus-visible{outline:var(--선-굵게) solid var(--브랜드);outline-offset:var(--선-굵게)}
.g-allbr .g-si{width:var(--크기-18);height:var(--크기-18);flex:none;color:var(--회색-6)}.g-allt{flex:1}.g-allm{font-size:var(--글자꼴-세부설명-크기);font-weight:var(--글자꼴-세부설명-굵기);color:var(--회색-6)}
`;
const SI = (d) => icon(d, 16, 1.8, "g-si");
export const GP = {
  // 쪽: 왼쪽 소개(hero) + 오른쪽 내용. tall = 위에서부터 쌓는 긴 쪽
  page: (hero, side, o) => { o = o || {}; return '<div class="g-split">' + hero + '<div class="g-side' + (o.tall ? " g-tall" : "") + '">' + side + "</div></div>"; },
  // 왼쪽 소개 겉틀 하나: 로고 · 내용(pitch) · 아래. 로그인 소개(hero)와 관 선택 소개(bhero)가 같이 씀
  heroBox: (o) => '<aside class="g-hero"><div class="g-logo">' + LOGO + '</div><div class="g-pitch">' + o.pitch + "</div>" + o.bot + "</aside>",
  hfoot: () => '<div class="g-foot">하다랩 · 학원관리</div>',
  hero: () => GP.heroBox({ pitch: '<div class="g-h1">학원의 하루를<br>한 화면에서.</div><div class="g-sub">수업 · 출결 · 학부모 안내를 하나로 관리합니다.</div><ul class="g-feat">' + GP.feat("cal", "출결 · 보강", "등원 확인부터 보강 배정까지 한 번에") + GP.feat("pages", "수업 · 학습", "클래스별 시간표와 진도 · 학습기록") + GP.feat("chat", "학부모 안내", "알림톡 · 리포트는 담당자가 확인하고 보냅니다") + "</ul>", bot: GP.hfoot() }),
  feat: (d, b, t) => '<li><span class="g-fi">' + icon(d, 20) + "</span><span><b>" + b + "</b><span>" + t + "</span></span></li>",
  // 내용 기둥: 기본 = 가운데 380, wide = 처음 설정 440(위아래 여백)
  col: (inner, wide) => '<div class="g-col' + (wide ? " g-w" : "") + '">' + inner + "</div>",
  // 제목 + 설명. center = 가운데 맞춤(로그인), 아니면 왼쪽 맞춤 꽉 채움(처음 설정)
  head: (title, sub, center) => '<div class="g-hd' + (center ? " g-c" : "") + '"><div class="g-hd-t">' + title + '</div><div class="g-hd-s">' + sub + "</div></div>",
  card: (inner, form) => form ? '<form class="g-card" data-form="' + form + '" novalidate>' + inner + "</form>" : '<div class="g-card">' + inner + "</div>",
  // 글 칸 하나. o = {id,type,value,name,i,ph,max,auto,label,look} · look: 기본 = 테두리 칸 · 'bare' = 묶음 칸 안(테두리 없음) · 'find' = 찾기 칸
  input: (o) => '<input' + (o.id ? ' id="' + esc(o.id) + '"' : "") + ' class="g-in' + (o.look ? " " + o.look : "") + '" type="' + (o.type || "text") + '"' + (o.auto ? ' autocomplete="' + o.auto + '"' : "") + (o.max ? ' maxlength="' + o.max + '"' : "") + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : "") + (o.label ? ' aria-label="' + esc(o.label) + '"' : "") + ' value="' + esc(o.value) + '" data-in="' + esc(o.name) + '"' + (o.i != null ? ' data-i="' + o.i + '"' : "") + ">",
  // 입력 칸 한 줄: 이름표 + 글 칸 + 도움말
  field: (label, o, help) => '<div class="g-fld"><label for="' + o.id + '">' + label + "</label>" + GP.input(o) + (help ? GP.help(help) : "") + "</div>",
  help: (t) => '<span class="g-help">' + t + "</span>",
  err: (t) => '<div role="alert" class="g-err">' + t + "</div>",
  ok: (t) => '<div role="status" class="g-ok">' + t + "</div>",
  note: (html, center) => '<div class="g-note' + (center ? " g-c" : "") + '">' + html + "</div>",
  // 단추: pri = 파란 주 단추, link = 아이콘 + 글 링크 단추, google = 구글 로그인 단추
  pri: (label, o) => { o = o || {}; return '<button type="' + (o.submit ? "submit" : "button") + '" class="g-pri"' + (o.act ? ' data-act="' + o.act + '"' : "") + (o.off ? " disabled" : "") + ">" + label + "</button>"; },
  link: (ic, label, act) => '<button type="button" class="g-link" data-act="' + act + '">' + SI(ic) + label + "</button>",
  google: (label) => '<button type="button" class="g-btn" data-act="login"><img src="assets/google.svg" alt=""><span>' + label + "</span></button>",
  // 체크 한 줄(로그인 유지)
  keep: (on, label) => '<label class="g-keep"><input type="checkbox" data-in="keep"' + (on ? " checked" : "") + ">" + label + "</label>",
  // 아래 단추 줄(양 끝 맞춤) — 왼쪽이 없으면 빈 자리
  foot: (l, r) => '<div class="g-fbar">' + (l || "<span></span>") + r + "</div>",
  // 작은 로고(좁은 폭에서만 보임)
  rlogo: () => '<div class="g-rlogo">' + LOGO + "</div>",
  // 여러 칸 입력(관 이름 등): 칸마다 지우기 단추(2칸 이상일 때) + 추가 단추. o = {id,label,vals,name,max,empty,del,add,addLabel,help}
  multi: (o) => '<div class="g-fld"><span id="' + o.id + '">' + o.label + '</span><div class="g-brs" role="group" aria-labelledby="' + o.id + '">' + o.vals.map((b, i) => '<span class="g-br">' + GP.input({ look: "bare", max: o.max, label: o.label + " " + (i + 1), value: b, name: o.name, i }) + (o.vals.length > 1 ? '<button type="button" aria-label="' + esc(b || o.empty) + ' 제거" data-act="' + o.del + '" data-i="' + i + '">×</button>' : "") + "</span>").join("") + '<button type="button" class="g-add" data-act="' + o.add + '">' + o.addLabel + "</button></div>" + (o.help ? GP.help(o.help) : "") + "</div>",
  // 불러오는 중: 로고 + 상태 글. logo = 늘 로고(첫 껍데기), 아니면 좁은 폭에서만(서버 확인 중)
  loading: (t, logo) => '<div class="g-load"><div class="' + (logo ? "g-blogo" : "g-rlogo") + '">' + LOGO + '</div><div role="status" class="g-load-t">' + t + "</div></div>",
  // 맞이 칸 숫자 칸들: list = [[숫자, 이름], …] — 모르는 숫자는 부르는 쪽이 빼고 넘김
  stats: (l) => l && l.length ? '<div class="g-stats">' + l.map((x) => '<div class="g-stat"><b>' + x[0] + "</b><span>" + x[1] + "</span></div>").join("") + "</div>" : "",
  // 관 선택 왼쪽 소개: 로고 · 인사 · 학원 이름 · 숫자 칸 · 아래(만든 곳). o = {hi, aca, stats}
  bhero: (o) => GP.heroBox({ pitch: '<div class="g-hi">' + o.hi + '</div><div class="g-h1">' + o.aca + "</div>" + GP.stats(o.stats), bot: '<div class="g-bot">' + GP.hfoot() + "</div>" }),
  // 관 선택이 쓰는 칸: 기둥 · 머리(학원 이름 · 질문 · 설명) · 관 줄 · 아래 안내
  bcol: (inner) => '<div class="g-bcol">' + inner + "</div>",
  bhead: (aca, title, sub) => '<div><div class="g-nar g-bk">' + aca + '</div><div class="g-hd-t">' + title + '</div><div class="g-bs">' + sub + "</div></div>",
  // 관 줄 하나: 머리글자(관 색) + 이름 · 설명 + › . 데이터 값(관 색 이름)만 변수로 넘김
  aca: (o) => '<button type="button" class="g-aca' + (o.on ? " on" : "") + '" data-act="br" data-v="' + o.v + '"><span class="g-ini" style="--bg:var(--' + o.bg + ");--ink:var(--" + o.ink + ')">' + esc(o.name.slice(0, 1)) + '</span><span class="g-am"><span class="g-an">' + esc(o.name) + '</span><span class="g-ad">' + o.meta + '</span></span><span class="g-ac" aria-hidden="true">›</span></button>',
  bnote: (t) => '<div class="g-bn">' + t + "</div>",
  // '전체 관 보기' 단추: 관 카드와 다른 단추 — 연한 바탕 · 테두리 없음 · 낮게. 늘 목록 맨 아래(쪽 점 아래) 고정
  allbr: (meta) => '<button type="button" class="g-allbr" data-act="br" data-v="-1">' + SI("grid") + '<span class="g-allt">전체 관 보기</span><span class="g-allm">' + meta + "</span></button>",
  // 관 목록 칸: 줄 자리(.g-brows) + 아래 덧(찾기 · 쪽 점 · 전체 관 줄). 찾기 · 쪽을 바꾸면 줄 자리와 쪽 점만 다시 그림
  blist: (rows, extra) => '<div class="g-blist"><div class="g-brows">' + rows + "</div>" + (extra || "") + "</div>",
  // 쪽 넘기기: ‹ · 점(누르면 그 쪽) · ›  — ←/→ 키는 입구가 받음
  pager: (n, cur) => '<div class="g-bpgw"><div class="g-pg" role="group" aria-label="관 목록 쪽 ' + (cur + 1) + "/" + n + '"><button type="button" data-act="bpv" aria-label="이전 쪽"' + (cur <= 0 ? " disabled" : "") + '>‹</button><span class="g-dots">' + Array.from({ length: n }, (_, k) => '<i class="' + (k === cur ? "on" : "") + '" data-act="bpg" data-p="' + k + '" title="' + (k + 1) + '쪽"></i>').join("") + '</span><button type="button" data-act="bnx" aria-label="다음 쪽"' + (cur >= n - 1 ? " disabled" : "") + ">›</button></div></div>",
  bfind: (q) => GP.input({ look: "find", type: "search", ph: "관 이름 찾기", label: "관 이름 찾기", value: q, name: "find" }),
  bnone: (t) => '<div class="g-bnone">' + t + "</div>",
  // 머리줄 오른쪽 자리(프로필 단추를 놓는 곳)
  top: (inner) => '<div class="g-top">' + inner + "</div>",
};
