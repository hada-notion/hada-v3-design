// 주소 ↔ 메뉴 자리 한 곳. 주소 = #/큰 메뉴/메뉴[/줄 열쇠][?tab=개별 페이지 탭 이름] — 줄 열쇠가 있으면 그 줄의 개별 페이지
//   routeOf(hash) → { rs, ss, row, tab } | null · urlOf(rs, ss, row, tab) · home() · see(R) 보일 수 있는 칸인가 · subOrder(큰 메뉴 번호) 보이는 칸 순서 · firstSub(번호) · railList()
// 원본: tools/build-app.cjs 입구 글(routeOf · urlOf · HOME · seeRoute · homeOf · guardRoute — 원본 575~620줄) · project/Full.dc.html ▼틀:코드 frBrShow · frSubOrder · frFirstSub(904~907줄)
// 걷은 것: 화면(iframe) 고르기 · 화면 안 자리(?키=값 가운데 탭 말고 나머지) · 시작하기 입구의 원래 경로 바꿈 — 그 화면 부품을 붙일 때 다시 넣음
import { MENU } from "./values/menu.js?v=b0f88f76";
import { ROLE } from "./server/role.js?v=b0f88f76";
import { BRANCH } from "./server/branch.js?v=b0f88f76";
const NAMES = MENU.map(([g, its]) => [g, its.map((x) => x[0])]);
/* 이름만 바뀐 칸의 옛 주소 */
const AL = { '라이브러리/과목': '커리큘럼', '설정/메뉴얼': '매뉴얼', '라이브러리/과정': '프로그램', '수업/수업 기록': '학습기록', '클래스/수강관리': '수강학생', '클래스/등록': '수강학생', '보고안내/월별 학습계획': '학습계획', '보고안내/주간/월간 보고서': '학습보고서', '홈/학원 현황': '학원현황', '운영/법정 서류': '법정서류', '보고안내/발송 기록': '발송기록', '직원/강사 성과': '강사성과', '직원/근무/휴가': '휴가', '운영/일정': '운영일정', '홈/캘린더': '통합일정', '수업/수업': '수업일정' };
/* 합친 메뉴의 옛 칸 → 새 칸 */
const MV = { '학생/신규문의': '학생 목록', '학생/재원생': '학생 목록', '학생/퇴원생': '학생 목록', '라이브러리/교과서': '교재', '라이브러리/프로그램': '교재' };
export function routeOf(hash) {
  const s = String(hash || '').split('#').join(''), qi = s.indexOf('?');
  const p = (qi < 0 ? s : s.slice(0, qi)).split('/').filter(Boolean).map((x) => { try { return decodeURIComponent(x); } catch (e) { return x; } }); if (p.length < 2 || p.length > 3) return null;
  if (AL[p[0] + '/' + p[1]]) p[1] = AL[p[0] + '/' + p[1]];
  if (MV[p[0] + '/' + p[1]]) p[1] = MV[p[0] + '/' + p[1]];
  if (p[0] === '설정' && p[1] === '매뉴얼') { p[0] = '매뉴얼'; p[1] = '로그인'; }   /* 매뉴얼 = 상위 메뉴 — 옛 주소 #/설정/매뉴얼 */
  const rs = NAMES.findIndex((g) => g[0] === p[0]); if (rs < 0) return null; const ss = NAMES[rs][1].indexOf(p[1]); if (ss < 0) return null;
  return { rs, ss, row: p[2] || null, tab: qi < 0 ? '' : new URLSearchParams(s.slice(qi + 1)).get('tab') || '' };
}
export const urlOf = (rs, ss, row, tab) => '#/' + [NAMES[rs][0], NAMES[rs][1][ss]].concat(row ? [row] : []).map(encodeURIComponent).join('/') + (row && tab ? '?tab=' + encodeURIComponent(tab) : '');
// 잘못된 주소 · 첫 화면 = 첫 메뉴의 첫 칸
export function home() { return { rs: 0, ss: 0 }; }
const allOn = () => { try { return BRANCH.isAll() && BRANCH.list().length !== 1; } catch (e) { return false; } };
/* 관 모드별 보임: 세 번째 값 {only:'all'} = 전체 관에서만 보이는 칸. 전체 관이면 그 칸 + 설정만 / 개별 관이면 그 칸 숨김 */
const brShow = (g, it) => { const only = !!(it[2] && it[2].only === 'all'), all = allOn(); if (only) return all; if (!all) return true; return g === '설정'; };
/* 숨긴 메뉴 주소 막기: 사이드에서 안 보이는 칸은 주소로도 못 엶. {hide:1}은 사이드에서만 숨김이라 주소로는 열림 */
export function see(R) { if (!R) return false; const g = MENU[R.rs][0], it = MENU[R.rs][1][R.ss]; if (ROLE.hides(g, it[0])) return false; return brShow(g, it); }
/* 보이는 칸 순서: 숨김({hide}) · 역할이 못 보는 칸 · 관 모드로 안 보이는 칸을 빼고, {ord} 가 있으면 그 순서 */
export function subOrder(rs) { const g = MENU[rs][0]; return MENU[rs][1].map((it, j) => ({ it, j })).filter((x) => !(x.it[2] && x.it[2].hide) && !ROLE.hides(g, x.it[0]) && brShow(g, x.it)).sort((a, b) => ((a.it[2] && a.it[2].ord != null ? a.it[2].ord : a.j) - (b.it[2] && b.it[2].ord != null ? b.it[2].ord : b.j)) || a.j - b.j); }
export function firstSub(rs) { const v = subOrder(rs); return v.length ? v[0].j : 0; }
