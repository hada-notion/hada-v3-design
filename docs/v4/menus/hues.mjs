// 줄 아이콘의 색 = 주인의 색(대표 261223) — 어느 메뉴에서 보든 같은 주인은 같은 색. 색 원본은 원본 표 한 곳이고 여기는 따라가는 길만 안다.
//   hues({ all(보기) → 읽어 둔 줄들 [{ row, cells }], at(줄, 칸) → 글, option(목록, 값) → 색 이름, student(칸 → 글) → 학생의 색 이름 }) → { of(보기, 칸 → 글) 그 줄의 색 이름, by(보기, id) } — 비면 ""
//   ownerOf(m, menu(메뉴 열쇠) → 구성) → { view 주인의 보기, by 주인 id 칸(없으면 이 줄이 주인) } 또는 null(주인 없음) · needsOf(보기들) → 색을 찾느라 같이 읽을 보기까지
// 규칙: 서버 저장소 docs/기준/화면/아이콘-제목-경로.md 3장(학생 = 상태 · 학교 = 학교 구분 · 클래스 = 자기 색, 비면 영역 · 교재 = 과목 · 수강에 딸린 것 = 그 클래스 · 직원 · 관 = 파랑 · 주인 없음 = 자기 색, 없으면 회색)
const CLASS = "클래스목록", ENROLL = "수강목록", STAFF = "직원목록", BOOK = "라이브러리목록";
/* 이어진 값의 표지 그림 = 그 자료가 사는 메뉴의 아이콘(대표 261220) */
export const HOME = { "학생목록": "학생/학생 목록", "학교목록": "학교/학교 목록", [CLASS]: "클래스/클래스 목록", [BOOK]: "라이브러리/교재", "시즌목록": "클래스/시즌", "전체관": "전체 관/관" };
/* 위에 없는 자료 = 그 보기를 여는 메뉴(server/menu-spec.mjs homeOf) */
export const homeView = (key) => Object.keys(HOME).find((v) => HOME[v] === key) || "";
const NEED = { [CLASS]: ["영역목록"], [BOOK]: ["과목목록"], [ENROLL]: [CLASS, "영역목록"] };
export const needsOf = (views) => [...new Set(views.flatMap((v) => [v].concat(NEED[v] || [])))];
export function hues(o) {
  const by = (view, id) => { const x = id && o.all(view).find((y) => y.row === id); return x ? of(view, (k) => o.at(x, k)) : ""; };
  const VIA = {
    "학생목록": o.student, [STAFF]: () => "파랑", "관목록": () => "파랑", "전체관": () => "파랑", "학교목록": (at) => o.option("school_level", at("학교구분")), "학년목록": (at) => o.option("school_level", at("학교구분")),
    "과목목록": (at) => at("영역색"), [CLASS]: (at) => by("영역목록", at("영역id")), [BOOK]: (at) => by("과목목록", at("과목id")), [ENROLL]: (at) => by(CLASS, at("클래스id")),
  };
  const of = (view, at) => at("색") || (VIA[view] && VIA[view](at)) || "";
  return { of, by };
}
const OWN = ["학생목록", STAFF, "학교목록", CLASS, BOOK, ENROLL];
export function ownerOf(m, menu) {
  if (OWN.includes(m.view)) return m.view === ENROLL ? { view: CLASS, by: "클래스id" } : { view: m.view };
  const node = (key, by) => { const x = key && by && menu(key); return x && OWN.includes(x.view) ? { view: x.view, by } : null; }, F = m.fields || [];
  const path = (m.path || []).map((p) => node(p.menu, p.by)).filter(Boolean), title = F.filter((f) => f.key === m.title).map((f) => node(f.link, f.at)).filter(Boolean), way = path.concat(title);
  if (way.some((x) => x.view === ENROLL)) way.unshift(...F.map((f) => node(f.link, f.at)).filter((x) => x && x.view === CLASS));   /* 수강에 딸린 자료: 클래스 id 가 줄에 있으면 바로 */
  return way.find((x) => x.view === CLASS) || way.find((x) => x.view === ENROLL) || way[0] || null;
}
