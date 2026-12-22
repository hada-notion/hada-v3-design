// 받침에 따라 고르는 조사: josa("학생", "이", "가") → "이"
export const josa = (w, a, b) => { const c = String(w).charCodeAt(String(w).length - 1); return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b; };
