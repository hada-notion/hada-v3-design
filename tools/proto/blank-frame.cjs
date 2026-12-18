// 빈 판 공용: 남의 창 안에 끼워져 열려도(아티팩트 = claude.ai 액자) 혼자 열린 판처럼 돌게(대표 261218 "아티팩트에서 DB를 고르고 되돌리기가 안 됨")
//   엔진은 window.parent · window.top으로 '앱 입구 안에 끼워졌나'를 본다. 위 창이 다른 출처면 그건 앱 입구가 아니므로
//   ① parent = 자기 자신(window.parent는 덮어쓸 수 있는 속성) ② window.top → window.__hT(같은 출처의 맨 위 창)로 글자만 바꿔 끼움(엔진 원본은 그대로, 생성물 복사본만)
const SHIM = '<script>(function(){var same=function(w){try{return w.location.origin===location.origin}catch(e){return false}},w=window;'
  + 'while(w.parent!==w&&same(w.parent))w=w.parent;window.__hT=w;'
  + 'if(window.parent!==window&&!same(window.parent)){try{Object.defineProperty(window,"parent",{value:window,configurable:true,writable:true})}catch(e){}}})()</script>';
function frame(t) {
  const n = t.split('window.top').length - 1; if (n < 1) throw new Error('window.top 자리 없음');
  t = t.split('window.top').join('window.__hT');
  const m = /^<!doctype html><html lang="ko"><head>/i.exec(t); if (!m) throw new Error('머리 자리 못 찾음');
  return { t: m[0] + SHIM + t.slice(m[0].length), n };
}
module.exports = { frame };
