// 로고를 이 브라우저에 기억 — 다음에 열 때 서버 답을 기다리지 않고 바로 보이게(대표 261223). 서버가 준 것이 늘 이김.
//   recall(이름) → 지난번에 적어 둔 값 또는 null · keep(이름, 값) · thumb(주소) → Promise 작은 그림 글(data:). 못 줄이면 받은 그림의 임시 주소, 못 받으면 준 주소 그대로
const AT = "hada-v3-logo:", LONG = 128;   /* LONG = 가장 큰 로고 자리 40 의 세 배 남짓 */
export const recall = (name) => { try { return JSON.parse(localStorage.getItem(AT + name)); } catch (e) { return null; } };
export const keep = (name, value) => { try { localStorage.setItem(AT + name, JSON.stringify(value)); } catch (e) {} };
export async function thumb(url) {
  const q = await fetch(url).catch(() => null); if (!q || !q.ok) return url;
  const b = await q.blob(), img = await createImageBitmap(b).catch(() => null); if (!img) return URL.createObjectURL(b);
  const k = Math.min(1, LONG / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(img, 0, 0, c.width, c.height); return c.toDataURL("image/webp", 0.92);
}
export const lasting = (url) => String(url).startsWith("data:");   /* 다음에 열어도 쓸 수 있는 주소인가 */
