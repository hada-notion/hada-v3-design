  // ── 학생 메뉴 숫자 셀 함수(전체 관 페이지용, 대표 261213 A안 이름) — 관 규칙은 val-lib stuStMap · stuBrMain을 '불러서' 씀(복사 없음) ──
  //   mon = '2026.12' 꼴(없으면 이번 달). 관을 알 수 없는 기록(관 칸 없는 문의 · 상담)은 첫 운영 관 몫(기존 규칙).
  stuMonKey(mon) { if (mon) return String(mon).replace(/-/g, '.').slice(0, 7); const d = new Date(); return d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0'); }
  stuInBrFirst(br) { if (!br) return true; const BM = this.stuBrMain(), s = String(br).trim(); return !BM.name || s === BM.name || (BM.of[s] || s) === BM.name; }
  /* 이번 달 신규문의 = 문의 기록(hada-v3-inq, 날짜 칸 date 'YYYY.MM.DD')의 문의일이 그 달이고 지금도 신규문의 상태인 학생 수 */
  inquiryMonthCount(br, mon) { const mk = this.stuMonKey(mon), now = {}; this.stuNamesBy('신규문의', br ? { br } : undefined).forEach((k) => { now[k] = 1; }); let L = []; try { const o = JSON.parse(localStorage.getItem('hada-v3-inq') || 'null'); L = (o && o.L) || []; } catch (e) { L = []; }
    const seen = {}; L.forEach((x) => { if (x && x.name && now[String(x.name).split('\u2063')[0].trim()] && String(x.date || '').replace(/-/g, '.').slice(0, 7) === mk) seen[String(x.name).split('\u2063')[0].trim()] = 1; }); return Object.keys(seen).length; }
  /* 상담 대기 = 상담 기록 중 끝나지 않은 것(예정 · 후속 필요) 수 — 학생 없는 기록은 첫 운영 관 몫 */
  consultPendingCount(br) { const names = br ? this.stuStMap({ br }) : null, first = this.stuInBrFirst(br);
    return (this.recL ? this.recL() : []).filter((x) => { if (!x || x.kind !== '상담') return false; const t = this.recSt ? this.recSt(x) : x.st; if (t !== '예정' && t !== '후속 필요') return false; if (!br) return true; const s = (x.stu || []).map((v) => String(v).split('\u2063')[0].trim()).filter(Boolean); return s.length ? s.some((k) => k in names) : first; }).length; }
  /* 이번 달 퇴원 = 퇴원 상태(모든 수강이 끝남 — 반 이동은 퇴원 아님) 학생 중 퇴원일(가장 늦은 수강 종료일)이 그 달인 학생 수 */
  leaveMonthCount(br, mon) { const mk = this.stuMonKey(mon), M = this.stuStMap(br ? { br } : undefined), last = {}; (this.enrAll ? this.enrAll() : []).forEach((x) => { const k = String(x.stu || '').split('\u2063')[0].trim(), e = String(x.e || '').replace(/-/g, '.'); if (k && e && e > (last[k] || '')) last[k] = e; });
    return Object.keys(M).filter((k) => M[k] === '퇴원' && (last[k] || '').slice(0, 7) === mk).length; }
