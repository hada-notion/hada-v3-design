// 누르면 서버에 주소를 물어 새 창으로 여는 칸(구성의 open) — 학생의 「보고서」(대문) · 수강학생의 「보고서」(그 클래스). openLink(call, 창구 말, notice)
//   누른 그 순간에 빈 창을 먼저 엶(답을 기다린 뒤에 열면 브라우저가 막음) · 주소를 못 받으면 닫고 까닭을 알림
// 약속 원본: 서버 저장소 docs/화면-창구-연결.md guardianLink { ok, url }
import { say } from "../server/rows.mjs?v=279de8da";
export function openLink(call, op, notice) {
  const w = window.open("about:blank", "_blank"); if (w) w.opener = null; const no = (why) => { if (w) w.close(); notice(why); };
  if (!w) return notice("새 창이 막혀 열지 못했습니다 · 이 사이트의 팝업을 허용해 주세요");
  call(op).then((r) => (r && r.ok && r.url ? w.location.replace(r.url) : no(say(r ? r.why : "net"))), () => no(say("net")));
}
