// @order 72
// 학생 › 퇴원 학생 예시 — 퇴원 학생(송다온 · 백지안 · 배도영)의 수강을 모두 종료로 이어 붙임(등록 저장은 클래스 seed-enr.js(70)가 먼저 만든 것에 덧붙임).
// 퇴원 학생 = 모든 수강이 끝난 학생(퇴원일 = 가장 늦은 종료일) · 퇴원 사유는 수강 단위(class/seed-enr.js, 서버 enrollments.end_reason).
var leave = [['송다온', '중3 수학 심화반', D(-200), D(-30)], ['백지안', '중1 영어 B반', D(-160), D(-15)], ['배도영', '중2 수학 A반', D(-120), D(-8)]];
var ttL = []; try { ttL = (JSON.parse(LS.getItem('hada-v3-tt') || '{}') || {}).L || []; } catch (x) { ttL = []; }
var slotsOf = function (e) { var k = NM('클래스', e[1]); return ttL.filter(function (x) { return x.cls === k && !(x.from > e[3]); }).map(function (x) { return { timetable_id: x.k, valid_from: e[2], valid_to: e[3] }; }); };   /* 끝난 수강도 다니던 동안의 시간 줄을 가짐(class/seed-enr.js와 같은 꼴) — 시간 줄이 없으면 지난 출석 줄이 안 생김(서버 판 121) */
var raw = {}; try { raw = JSON.parse(LS.getItem('hada-v3-enr') || '{}') || {}; } catch (e) { raw = {}; }
raw.lx = raw.lx || {};
raw.lx.bx = (raw.lx.bx || []).concat(leave.map(function (e) { return { name: e[0] + ' · ' + e[1], f: { '학생': NM('학생', e[0]), '클래스': NM('클래스', e[1]), '수강 시작일': e[2], '퇴원일': e[3], '보류': '', enrollment_slots: slotsOf(e) } }; }));
LS.setItem('hada-v3-enr', JSON.stringify(raw));
