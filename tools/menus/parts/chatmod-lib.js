  // ○채팅입구
  // ── 채팅 입구 공용(대표 261214: 기록 스레드 댓글은 오른쪽 채팅 칸의 '그 기록 스레드'에서 — 틀 입구 window.hadaChat.open/.send, 문서 4-06): 화면 부품은 이 두 메서드만 부름 ──
  //   chatOpen(방 id, 방 제목) = 채팅 칸을 펴고 그 스레드로 — 제목은 사람이 읽는 이름(방 id 아님). chatSend(방 id, 글, 첨부, 답글 대상) = 그 방에 글 보내기. 틀 입구가 없으면(끼운 앱 · 폰) 안내만 띄우고 끝.
  chatOpen(room, label) { const H = typeof window !== 'undefined' ? window.hadaChat : null; if (!H || typeof H.open !== 'function') { if (this.flash) this.flash('채팅 칸을 쓸 수 없는 화면입니다'); return false; } H.open(room, label); return true; }
  chatSend(room, text, att, re) { const H = typeof window !== 'undefined' ? window.hadaChat : null; if (!H || typeof H.send !== 'function') { if (this.flash) this.flash('채팅 칸을 쓸 수 없는 화면입니다'); return false; } H.send(room, text, att, re); return true; }
  // ●채팅입구
