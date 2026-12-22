// 값 옆 ↗ — 전화번호 · 이메일 · URL 값을 여는 일(대표 261223, 서버 저장소 docs/결정/화면/글-값-옆-열기.md). 값을 누르면 고치기, ↗ 를 누르면 열기. 화면은 없다.
//   openOf(유형, 저장된 값, 손끝 기기인가) → { href, tab 새 탭 } 열 주소 · { copy } 복사할 글 · null 열 것이 없음(단추를 보이지 않음)
//   OPENS { 유형: 풍선말(손끝 기기인가) } = ↗ 가 있는 유형
export const OPENS = { "전화": (touch) => (touch ? "전화 걸기" : "번호 복사"), "이메일": () => "메일 쓰기", "URL": () => "새 탭으로 열기" };
export function openOf(kind, v, touch) {
  const t = v == null ? "" : String(v);
  if (!t || !OPENS[kind]) return null;
  if (kind === "전화") return touch ? { href: "tel:" + t.replace(/[^\d+]/g, "") } : { copy: t };
  if (kind === "이메일") return { href: "mailto:" + encodeURIComponent(t).replace(/%40/g, "@") };
  return /^https?:\/\//i.test(t) ? { href: t, tab: true } : null;
}
