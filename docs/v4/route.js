// 주소 ↔ 메뉴 자리 한 곳. 주소 = #/메뉴 key(큰 메뉴/메뉴)[/줄 열쇠][?tab=탭 key] — 줄 열쇠가 있으면 그 줄의 개별 페이지. 이름을 바꿔도 key 는 그대로라 주소가 살아 있다
//   routes(menus) → { of(hash) → { key, row, tab } | null, url(key, row, tab), home() 첫 화면의 key 또는 "", see(key) 보일 수 있는 칸인가, subs(큰 메뉴) 보이는 칸, first(큰 메뉴) 그 첫 칸의 key }
//     menus() = 지금 메뉴 구성(server/menu-spec.mjs — 보이는 것만, 차례대로)
// 원본: tools/build-app.cjs 입구 글(routeOf · urlOf · HOME · seeRoute · homeOf · guardRoute — 원본 575~620줄) · project/Full.dc.html ▼틀:코드 frBrShow · frSubOrder · frFirstSub(904~907줄)
// 걷은 것: 화면(iframe) 고르기 · 화면 안 자리(?키=값 가운데 탭 말고 나머지) · 시작하기 입구의 원래 경로 바꿈 — 그 화면 부품을 붙일 때 다시 넣음
import { ROLE } from "./server/role.js?v=f0f780f0";
import { BRANCH } from "./server/branch.js?v=f0f780f0";
/* 이름이 바뀌거나 합쳐진 칸의 옛 주소 → 지금 key 의 뒤 마디 */
const OLD = { '라이브러리/과목': '커리큘럼', '설정/메뉴얼': '매뉴얼', '라이브러리/과정': '교재', '수업/수업 기록': '학습기록', '클래스/수강관리': '수강학생', '클래스/등록': '수강학생', '보고안내/월별 학습계획': '학습계획', '보고안내/주간/월간 보고서': '학습보고서', '홈/학원 현황': '학원현황', '운영/법정 서류': '법정서류', '보고안내/발송 기록': '발송기록', '직원/강사 성과': '강사성과', '직원/근무/휴가': '휴가', '운영/일정': '운영일정', '홈/캘린더': '통합일정', '수업/수업': '수업일정',
  '학생/신규문의': '학생 목록', '학생/재원생': '학생 목록', '학생/퇴원생': '학생 목록', '라이브러리/교과서': '교재', '라이브러리/프로그램': '교재' };
/* 전체 관이면 설정만 */
const allOn = () => { try { return BRANCH.isAll() && BRANCH.list().length !== 1; } catch (e) { return false; } };
export function routes(menus) {
  const group = (key) => menus().find((g) => g.menus.some((m) => m.key === key));
  const see = (key) => { const g = group(key); return !!g && !ROLE.hides(g.key, key.slice(g.key.length + 1)) && (!allOn() || g.key === '설정'); };
  const subs = (g) => (g ? g.menus.filter((m) => see(m.key)) : []), first = (g) => (subs(g)[0] || (g && g.menus[0]) || { key: '' }).key;
  return {
    group, see, subs, first, home: () => first(menus()[0]),
    of(hash) {
      const s = String(hash || '').split('#').join(''), qi = s.indexOf('?');
      const p = (qi < 0 ? s : s.slice(0, qi)).split('/').filter(Boolean).map((x) => { try { return decodeURIComponent(x); } catch (e) { return x; } }); if (p.length < 2 || p.length > 3) return null;
      if (OLD[p[0] + '/' + p[1]]) p[1] = OLD[p[0] + '/' + p[1]];
      if (p[0] === '설정' && p[1] === '매뉴얼') { p[0] = '매뉴얼'; p[1] = '로그인'; }   /* 매뉴얼 = 상위 메뉴 — 옛 주소 #/설정/매뉴얼 */
      const key = p[0] + '/' + p[1]; return group(key) ? { key, row: p[2] || null, tab: qi < 0 ? '' : new URLSearchParams(s.slice(qi + 1)).get('tab') || '' } : null;
    },
    url: (key, row, tab) => '#/' + key.split('/').concat(row ? [row] : []).map(encodeURIComponent).join('/') + (tab ? '?tab=' + encodeURIComponent(tab) : ''),
  };
}
