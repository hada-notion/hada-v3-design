// 입구 — 로그인 → (처음 설정) → 관 고르기 → 앱. 흐름 · 문구 · 저장 이름은 원본 그대로 옮김.
// 원본: tools/build-app.cjs 입구 글(원본 530~860줄: G · S · paint · srvBoot · logout · 눌림 · 입력 · 키) + tools/app/gate-branch.js(관 선택 그리기).
// 걷은 것: 예시 길 흉내(서버 없이 들어가던 로그인 · 처음 설정 시제품 코드 · 예시 관 목록 · 화면이 세어 적던 관별 숫자) · 실시간 알림 · 접속자 표시 · 관 외관 사진(보기 · 올리기 · 바꾸기 창) · 배포 매뉴얼 읽기 · 옛 화면(iframe) 넘기기.
//   입구는 서버(v4/server/server.js)만 본다.
import { style, on, esc } from "../core/dom.js";
import { SRV } from "../server/server.js";
import { BRANCH } from "../server/branch.js";
import { ROLE } from "../server/role.js";
import { GP, gateCss } from "./gate-parts.js";
import { profileBtn, profileMenu, profileCss } from "../frame/profile.js";
import { toast } from "../frame/toast.js";
import { academyInfo } from "../frame/academy-info.js";
import { LOGOS } from "../icons/logos.js";
import { FACES } from "../icons/faces.js";
import { popoverCss } from "../frame/popover.js";

const KEY = 'hada-v3-app', INK = 'hada-v3-in';
export let G = {}; try { G = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { G = {}; }
// 대문(관 고르기)은 열 때마다 거침: 고른 관은 이 탭이 살아 있는 동안만(같은 탭 새로고침은 그대로, 탭을 닫았다 다시 열면 대문). 마지막 관(lastBr)은 대문 맨 위 표시용으로 남김
try { if (!sessionStorage.getItem(INK)) G.br = null; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(G)); } catch (e) {} };
const LERR = { nouser: '이 학원에 초대받지 않은 계정입니다. 원장님께 초대를 요청하세요.', closed: '로그인 창이 닫혔습니다. 다시 시도해 주세요.', net: '연결에 문제가 있습니다. 잠시 뒤 다시 시도해 주세요.' };
const S = { err: '', busy: false };
const MEERR = { '초대받지 않음': LERR.nouser, '메일 확인 안 됨': '구글 계정의 메일 확인이 안 되어 들어올 수 없습니다.', '초대받은 구글 계정으로 로그인해야 함': '초대받은 구글 계정으로 로그인해 주세요.', '이미 로그인이 붙은 직원': '이 직원 자리에 이미 다른 계정이 붙어 있습니다. 원장님께 문의하세요.', net: LERR.net };
// 관리자 전용 · 처음 설정 — GET <서버>/functions/v1/academy-setup → {needed}, POST {code,name,owner,branches} (납품 지침 5단계)
const SU = { code: '', name: '', owner: '', err: '', busy: false };
const SUERR = { '틀린 설정 코드가 너무 많아 잠김 — 하다에 연락': '설정 코드를 여러 번 틀려 잠겼습니다. 하다에 연락해 주세요.', '서버에 설정 코드가 없음 — 납품 지침 2단계': '서버에 설정 코드가 아직 없습니다. 서버를 올린 사람에게 알려 주세요(납품 지침 2단계).', '학원 이름이 비었음': '학원 이름을 입력해 주세요.', '설정 코드가 다름': '설정 코드가 맞지 않습니다. 서버를 올린 사람에게 받은 코드를 그대로 입력해 주세요(대소문자 구분).', '학원 이름(1~60자)': '학원 이름을 입력해 주세요(60자까지).', '원장 구글 메일 꼴': '원장 구글 메일을 확인해 주세요. 예: owner@example.test', '관 이름(1~30자, 20개까지)': '관 이름은 1~30자로, 비우지 말고 입력해 주세요.', '관 이름이 비었거나 겹침': '관 이름이 비었거나 겹칩니다.', '이미 설정됨': '이 서버는 이미 설정되어 있습니다. 원장 계정으로 로그인하세요.' };
const setupNeeded = () => !!S.need;
// 관 목록: [번호, 이름, 설명, 바탕 색 이름, 글자 색 이름] — 서버 관 목록(me 답 branch_names) 순서 그대로
const PAL = [['파랑-2-2', '파랑-7-2'], ['초록-2', '초록-6'], ['주황-2', '주황-7'], ['보라-2', '보라-7']];
let BRS = [];
const bring = (names) => { BRS = names.map((b, i) => [i, b.name, '', PAL[i % PAL.length][0], PAL[i % PAL.length][1]]); if (window.hadaMe) window.hadaMe.branches = names; };
const d = new Date(), TODAY = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
function seenTxt(v) { if (!v) return ''; if (v === TODAY) return '최근 접속 오늘'; const p = v.split('-'); return '최근 접속 ' + (+p[1]) + '월 ' + (+p[2]) + '일'; }
let gEl = null, hooks = {};
export const ACA = academyInfo(SRV.call);   // 학원 이름 · 로고 = 서버가 준 것
ACA.watch(() => { if (gEl.hidden) BRANCH.fire(); else if (G.user) paint(); });
FACES.watch(() => { if (gEl && !gEl.hidden && G.user) paint(); });   // 직원 사진을 읽음 = 입구의 내 얼굴도
LOGOS.watch(() => { if (gEl && !gEl.hidden && G.user && gEl.querySelector('.g-brows')) bRefresh(); });   // 관이 올린 로고 — 받는 대로 글자 자리에
// 프로필(입구 머리줄): 틀과 같은 부품 — 관을 고르기 전이라 관 글은 "관을 고르기 전"
function profHtml() { const n = G.name || '사용자', rl = ROLE.role() === '강사' ? '강사' : '관리자';
  const me = window.hadaMe || {}, v = { aca: ACA.name(), name: n, init: n.slice(0, 1), img: FACES.of([].concat(me.staff || [])[0]) || me.avatar || '' /* 틀의 프로필과 같은 사진(대표 261227) */, mail: G.user || '', role: rl, tone: rl === '강사' ? ['초록-2', '초록-6'] : ['파랑-1', '파랑-7-2'], where: '관을 고르기 전', open: S.prof };
  return GP.top(profileBtn(v)) + (S.prof ? profileMenu(v) : ''); }
// 로그인 · 관 고른 뒤 = 늘 첫 화면 — 지난 주소로 가지 않음
//   keep = 주소가 가리키는 자리로 들어감(전체 관에서 그 관의 자료를 누름 · 뒤로)
function enterBr(v, keep) { try { sessionStorage.setItem(INK, '1'); } catch (e) {} S.prof = false; S.view = ''; G.br = v; G.lastBr = v; if (v >= 0) G.lastOne = v; G.seenBr = G.seenBr || {}; G.seenBr[v] = TODAY; save(); BRANCH.set(v); paint(); if (hooks.onEnter) hooks.onEnter(v, !keep); }
export function inApp() { return !!G.user && G.br != null; }
function paint() {
  // 관이 하나여도 관 고르기를 거침. 전체 관 줄은 관이 2개 이상일 때만
  const app = inApp();
  gEl.hidden = app; if (hooks.onShow) hooks.onShow(app);
  if (app) { gEl.innerHTML = ''; return; }
  if (!G.user) {
    const HERO = GP.hero(), need = setupNeeded();
    if (S.view === 'setup' || S.view === 'done') {
      const done = S.view === 'done';
      gEl.innerHTML = GP.page(HERO, GP.col(
        GP.head('처음 설정', '학원 이름과 원장 구글 메일을 입력하면, 그 메일로 원장이 로그인할 수 있습니다. 원장이 처음 로그인하기 전까지는 다시 입력해 수정할 수 있습니다.') +
        (done ? GP.card(GP.ok('설정했습니다 — ' + esc(SU.name.trim()) + ' · 원장 ' + esc(SU.owner.trim().toLowerCase())) + GP.field('원장에게 전달할 접속 주소', { id: 'su-url', type: 'text', value: location.origin + location.pathname, name: 'url' }) + GP.pri('접속 주소 복사', { act: 'copyurl' }) + GP.note('원장이 이 주소에서 위 구글 메일로 로그인하면 첫 관을 등록합니다. 메일을 잘못 적었으면 로그인 화면에서 처음 설정을 다시 하면 됩니다.')) :
        GP.card(
          GP.field('설정 코드', { id: 'su-code', type: 'password', auto: 'off', value: SU.code, name: 'code' }, '서버를 올린 사람이 원장에게만 알려 준 코드(16자 이상).') +
          GP.field('학원 이름', { id: 'su-name', type: 'text', max: 60, ph: '예: 새봄학원', value: SU.name, name: 'name' }) +
          GP.field('원장 구글 메일', { id: 'su-owner', type: 'email', ph: 'owner@example.test', value: SU.owner, name: 'owner' }, '원장이 로그인할 구글 계정(Gmail). 원장은 한 명입니다.') +
          (SU.err ? GP.err(esc(SUERR[SU.err] || SU.err)) : '') +
          GP.pri(SU.busy ? '저장하는 중…' : '저장', { submit: 1, off: SU.busy }), 'setup')) +
        GP.foot(GP.link('back', '로그인으로', 'login-back'), ''),
        1), { tall: 1 });
      return; }
    // 서버에서 로그인 확인 중(구글에서 돌아온 직후 · 로그인 유지로 다시 열 때): 로그인 화면 대신 로고만
    if (S.boot) { gEl.innerHTML = GP.loading('불러오는 중…'); return; }
    gEl.innerHTML = GP.page(HERO, GP.col(GP.rlogo() +
      GP.head('학원 관리를 시작하세요', '학원에서 초대받은 Google 계정으로 로그인합니다.', 1) +
      GP.card(GP.google(S.busy ? '로그인하는 중…' : 'Google 계정으로 계속하기') +
        // 로그인 유지(기본 켬): 끄면 브라우저를 닫을 때 로그아웃
        GP.keep(SRV.keep(), '이 PC에서 로그인 유지') + (S.err ? GP.err(esc(S.err)) : '') +
        GP.note('여럿이 사용하는 PC에서는 로그인 유지를 끄세요.<br>비밀번호 없이 Google 계정으로만 로그인합니다.', 1)) +
      (need ? GP.link('lock', '관리자 전용 · 처음 설정', 'setup') : '')));
    return;
  }
  // 관 선택
  gEl.innerHTML = GP.page(heroB(),
    GP.bcol(GP.bhead(esc(ACA.name() || '학원'), '어느 관으로 들어가시겠습니까?') + bList())) + profHtml();
  if (!gEl.contains(document.activeElement)) { gEl.tabIndex = -1; gEl.focus({ preventScroll: true }); }
}
export function logout() { try { sessionStorage.removeItem(INK); } catch (e) {} S.view = ''; S.prof = false; G.user = null; G.br = null; save(); SRV.logout(); window.hadaMe = null; paint(); }
// 관 바꾸기(앱 안 학원 칸): 고른 관을 저장하고 첫 화면으로 — enterBr 과 같은 길
export const switchBr = enterBr;
/* 관이 늘어난 뒤: 관 목록을 다시 읽음 — 번호가 밀려도 지금 관은 그대로 */
export const reBranch = () => SRV.call({ op: 'me' }).then((m) => { if (!m || !m.ok || !window.hadaMe) return; const id = (window.hadaMe.branches[G.br] || {}).id; bring(m.branch_names || []); if (id) { G.br = G.lastBr = G.lastOne = window.hadaMe.branches.findIndex((b) => b.id === id); save(); BRANCH.set(G.br); } BRANCH.fire(); }, () => {});
// 시작: 돌아온 주소 처리 → 세션 있으면 me(첫 me에 초대를 받아 직원이 됨) → 관 목록을 서버 관 이름으로
function srvBoot() {
  G.user = null; S.busy = true; S.boot = true; paint();
  SRV.setupNeeded().then((n) => { S.need = n; if (!G.user) paint(); }, () => {});
  SRV.session().then(({ s, err }) => {
    if (err) { S.busy = false; S.boot = false; S.err = MEERR[err] || err; paint(); return; }
    if (!s) { S.busy = false; S.boot = false; paint(); return; }
    return SRV.call({ op: 'me' }).catch(() => ({ ok: false, why: 'net' })).then((m) => { S.busy = false; S.boot = false;
      if (!m || !m.ok) { const w = m && m.why; if (w !== '로그인 정보 없음') S.err = MEERR[w] || '로그인을 확인하지 못했습니다. 다시 시도해 주세요.'; if (w !== 'net' && w !== '확인하지 못함') SRV.logout(); paint(); return; }   /* 잠깐 끊긴 것이면 로그인은 그대로 — 새로 고치면 들어감 */
      const names = m.branch_names || [];
      bring(names); if (G.br != null && !names[G.br] && !(G.br === -1 && names.length > 1)) G.br = null;
      const md = s.user.user_metadata || {};
      G.user = s.user.email; G.name = md.full_name || md.name || String(s.user.email).split('@')[0]; G.role = m.role;
      window.hadaMe = { role: m.role, admin: !!m.admin, open: !!m.open, roles: m.roles || [], branches: names, staff: m.staff, email: s.user.email, name: G.name, avatar: md.avatar_url || md.picture || '' };
      ROLE.fire();
      ACA.read(); if (names.length) { LOGOS.load(SRV.call); FACES.load(SRV.call); }   /* 입구의 내 얼굴 = 직원 사진 */
      // 관이 하나도 없는 관리자(처음 로그인한 원장) = 관 고르기 없이 전체 관 › 관(첫 관 등록)으로 — 결정 첫-로그인과-첫-관(대표 261223)
      if (!names.length && m.admin) { enterBr(-1); if (m.joined) toast('환영합니다 — 첫 관을 추가해 주세요'); return; }
      if (!names.length) { S.err = '볼 수 있는 관이 없습니다. 원장님께 문의하세요.'; G.user = null; SRV.logout(); paint(); return; }
      paint(); if (inApp() && hooks.onEnter) hooks.onEnter(G.br, false);
      if (m.joined) toast('환영합니다 — ' + (m.role || '직원') + '으로 들어왔습니다.');
    });
  });
}
function heroB() { return GP.bhero({ logo: esc(ACA.logo() || ''), hi: esc(G.name || '사용자') + '님, 어서 오세요', aca: esc(ACA.name() || '학원') }); }
/* 관 목록: 한 쪽 5개(첫 쪽 맨 위 = 마지막으로 쓴 관) · 6개부터 쪽 점 + ‹ › + ←/→ · 16개부터 점 위에 이름 찾기 · 전체 관 줄(관이 둘 이상일 때)은 점 아래 고정 */
const BPN = 5;
function lastOne() { const l = G.lastBr; return l == null || l < 0 ? ((G.lastOne != null && G.lastOne >= 0) ? G.lastOne : 0) : l; }   // 마지막으로 쓴 관(전체 관 제외)
function bCalc() { const last = lastOne(), all = BRS.slice().sort((a, b) => (b[0] === last) - (a[0] === last)), many = all.length >= 16, q = many ? (S.bq || '').trim() : '', L = q ? all.filter((b) => b[1].indexOf(q) >= 0) : all, n = Math.max(1, Math.ceil(L.length / BPN)), cur = Math.min(Math.max(S.bpg || 0, 0), n - 1); S.bpg = cur;
  const row = ([v, name, meta, bg, ink]) => GP.aca({ v, name, bg, ink, logo: LOGOS.of((((window.hadaMe || {}).branches || [])[v] || {}).id), on: v === last, meta: [esc(meta), seenTxt((G.seenBr || {})[v])].filter(Boolean).join(' · ') });   // 설명이 있을 때만 ' · '
  return { rows: L.slice(cur * BPN, cur * BPN + BPN).map(row).join('') + (L.length ? '' : GP.bnone('이름에 “' + esc(q) + '”가 든 관이 없습니다.')), paged: all.length > BPN, many, n, cur, tot: BRS.length > 1 ? GP.allbr('모든 관을 한 번에') : '' }; }
function bList() { const c = bCalc(); return GP.blist(c.rows, (c.paged ? (c.many ? GP.bfind(S.bq || '') : '') + GP.pager(c.n, c.cur) : '') + c.tot); }
function bRefresh(focusG) { const c = bCalc(), r = gEl.querySelector('.g-brows'), w = gEl.querySelector('.g-bpgw'); if (r) r.innerHTML = c.rows; if (w) w.outerHTML = GP.pager(c.n, c.cur); if (focusG) { const f = gEl.querySelector('[data-act="' + focusG + '"]'); if (f && !f.disabled) f.focus(); } }
function bGo(dir, focusG) { const c = bCalc(), k = Math.min(Math.max(c.cur + dir, 0), c.n - 1); if (k === c.cur) return; S.bpg = k; bRefresh(focusG); }

export function startGate(el, h) {
  gEl = el; hooks = h || {}; style(gateCss); style(popoverCss); style(profileCss);
  const busyUI = () => { const b = gEl.querySelector('[data-act=login] span'); if (b) b.textContent = '로그인하는 중…'; const e = gEl.querySelector('.g-err'); if (e) e.remove(); };   /* 화면을 다시 그리지 않음 */
  on(gEl, 'click', 'data-act', {
    login: () => { if (S.busy) return; S.err = ''; S.busy = true; busyUI(); SRV.login().then((r) => { if (r && r.error) { S.busy = false; S.err = LERR.net; paint(); } }, () => { S.busy = false; S.err = LERR.net; paint(); }); },   // 구글로 넘어갔다가 이 주소로 돌아옴 → srvBoot
    logout: () => logout(),
    prof: () => { S.prof = !S.prof; paint(); if (S.prof) { const f = gEl.querySelector('[data-part="프로필 메뉴"] [role="menuitem"]'); if (f) f.focus(); } },
    profx: () => { S.prof = false; paint(); },
    br: (t) => enterBr(+t.dataset.v),
    bpv: () => bGo(-1, 'bpv'), bnx: () => bGo(1, 'bnx'),
    bpg: (t) => { S.bpg = +t.dataset.p; bRefresh(); },
    setup: () => { if (!setupNeeded()) return; S.view = 'setup'; SU.err = ''; paint(); const f = gEl.querySelector('#su-code'); if (f) f.focus(); },
    'login-back': () => { S.view = ''; paint(); },
    copyurl: () => { const u = gEl.querySelector('#su-url'); navigator.clipboard.writeText(location.origin + location.pathname).then(() => toast('접속 주소를 복사했습니다'), () => { u.focus(); u.select(); toast('주소를 선택했습니다 — Ctrl+C로 복사하세요'); }); },
  });
  on(gEl, 'input', 'data-in', {
    find: (t) => { S.bq = t.value; S.bpg = 0; bRefresh(); },
    code: (t) => { SU.code = t.value; }, name: (t) => { SU.name = t.value; }, owner: (t) => { SU.owner = t.value; },
  });
  on(gEl, 'change', 'data-in', { keep: (t) => SRV.keep(t.checked) });
  gEl.addEventListener('submit', (e) => { if (!e.target.matches('[data-form="setup"]')) return; e.preventDefault(); if (SU.busy) return;
    SU.err = ''; SU.busy = true; paint();
    SRV.setup({ code: SU.code, name: SU.name.trim(), owner: SU.owner.trim().toLowerCase() }).then((r) => { SU.busy = false;
      if (r && r.ok) { S.view = 'done'; paint(); return; }
      const w = (r && r.why) || '확인하지 못함'; if (w === '이미 설정됨') { S.need = false; S.view = ''; S.err = SUERR[w]; paint(); return; }
      SU.err = SUERR[w] ? w : '설정을 저장하지 못했습니다(' + w + '). 다시 시도해 주세요.'; paint(); const a = gEl.querySelector('[role="alert"]'); if (a) a.scrollIntoView({ block: 'nearest' }); },
      () => { SU.busy = false; SU.err = '연결에 문제가 있습니다. 잠시 뒤 다시 시도해 주세요.'; paint(); });
  });
  document.addEventListener('keydown', (e) => { if (gEl.hidden) return;
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.altKey && !e.ctrlKey && !e.metaKey && gEl.querySelector('.g-bpgw')) { const t = e.target; if (t && t.closest && t.closest('input,textarea,select,[contenteditable="true"]')) return; e.preventDefault(); bGo(e.key === 'ArrowLeft' ? -1 : 1); } });
  document.addEventListener('keydown', (e) => { if (gEl.hidden) return; if (e.key === 'Escape' && S.prof) { e.preventDefault(); S.prof = false; paint(); const b = gEl.querySelector('[data-part="프로필 단추"]'); if (b) b.focus(); } });
  // 쓰는 중 로그인이 끊기면(세션 만료 · 다른 탭 로그아웃 · 서버 401) 로그인 화면으로 — 들어가 있을 때만
  window.addEventListener('hada-srv-lost', () => { if (!G.user) return; try { sessionStorage.removeItem(INK); } catch (x) {} G.br = null; S.prof = false; G.user = null; window.hadaMe = null; S.busy = false; S.err = '로그인이 끝났습니다. 다시 로그인해 주세요.'; save(); SRV.logout(); paint(); });
  // 구글로 갔다가 뒤로 돌아옴(쪽이 그대로 되살아남) → '로그인하는 중…'을 풀어 다시 누를 수 있게
  window.addEventListener('pageshow', (e) => { if (e.persisted && S.busy && !G.user) { S.busy = false; paint(); } });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && G.user) SRV.check(); });
  gEl.innerHTML = GP.loading('불러오는 중…', 1);
  srvBoot();
}
