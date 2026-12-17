// 클래스 메뉴 폴더 — 클래스 · 수강학생 · 시간표(레일 6). 규칙: 과제 261208-v3공통틀표\결과\메뉴폴더-규칙-261211.md · 합치는 곳: tools/menus/load.cjs
// 공용으로 남긴 것: tools/tt-store.js(공용 시간표 저장 — 출결·수업·보강·오늘도 씀) · tools/std/build-std.cjs(Std 생성기는 tools/std/<gen>.cjs에서 찾음, class-block.js를 이 폴더에서 읽음)
const N = require("../parts/enr-terms.cjs");   // 수강 상태 이름 원본 = parts/val-lib.js ENR()
module.exports = {
  menu: "class",
  screens: [
    { id: "clsstd", file: "ClassStd.dc.html", menus: [[6,0]], after: "dash" },   // 수업 > 클래스 = 표준 표 페이지(공용 표 + 클래스 명세, tools/std/build-std.cjs · 261210 대표 "클래스부터 하나씩")
    { id: "enrstd", file: "EnrStd.dc.html", menus: [[6,1]], after: "gradestd" },   // 수강학생 = 등록 공용 저장(hada-v3-enr)을 읽고 쓰는 표 페이지(tools/std/enr-extra.js, 261210 대표 "전부 옮기고")
    { id: "ttstd", file: "TimeStd.dc.html", menus: [[6,2]], after: "todostd" },   // 시간표 = 일반 표 페이지(tools/std/build-std.cjs(일반 표) · 261210 대표 "전부 옮기고")
    { id: "seasonstd", file: "SeasonStd.dc.html", menus: [[6,3]], after: "ttstd" },   // 시즌 = 시간표를 저장하는 판(대표 261211 "클래스 하위 메뉴에 시즌 추가" · 서버 v3.seasons)
    { id: "roomstd", file: "RoomStd.dc.html", menus: [[6,4]], after: "seasonstd" },   // 강의실 = 시간표 줄이 고르는 방 목록(대표 261211)
  ],
  specs: [
    { id: "tt", noScreen: true, help: { '적용 끝': '이 날까지 이 시간표로 수업합니다. 비워 두면 계속 적용합니다.' }, file: "Timetables.dc.html", m: [6, 2], view: 3,   /* 처음 보기 = 캘린더(주간) — 표는 전체 찾고 고치는 곳 */ title: "시간표", tn: "시간표", ttl: { t: ['클래스'], s: ['요일', '시작'] }, noun: "시간표", unit: "개", baseView: 0, baseTab: "시간표", baseAlt: { label: "시즌", to: "seasonstd", first: true },
      tabs: ["시간표", "적용 중", "예정", "종료"], stChips: { vals: ["적용 중", "예정", "종료"], now: ["적용 중", "예정"], view: "캘린더", label: "상태" },
      /* 시간표 1:3(탭설계-03 1-2, 대표 261214): 왼쪽 = 클래스 목록(독립 DB 하나) · 오른쪽 = 시간표 DB 요일 주 캘린더(이 화면의 캘린더 탭을 그대로 끼움 — 끼움 엔진 menu만 선언). 단끼리 안 거름. 시간표 줄을 끌어 놓는 시간표 추가는 다음 판(이번엔 창만) */
      tabDash: { "시간표": { cols: "R", left: { src: "screen:clsstd", t: "클래스", unit: "개", kinds: ["list"], line: { t: "{name}", s: "{강사}" }, none: "클래스가 없습니다" }, right: { t: "시간표", menu: { at: "#/클래스/시간표", tab: "캘린더" } } } }, cal: { '날짜': '적용 시작', '끝날': '적용 끝', view: 2, views: ['주간'], ov: { who: '담당자', room: true }, merge: [{ id: '수업', name: '수업', c: ['⟦값:주황-2⟧', '⟦값:주황-7⟧'], go: '시간표', rowC: true, menu: ['클래스', '시간표'] }] },   /* 캘린더 탭: 주간 + 점유 표시(강의실·강사 줄무늬, hada-v3-tt room · 클래스 담당 사용) */ cols: ["클래스", "시즌", "요일", "시작", "끝", "강의실", "강사", "적용 시작", "적용 끝"], date: ["적용 시작", "적용 끝"], sel: ["클래스", "시즌", "요일", "강의실", "강사"],
      rows: [], after: "makeup" },
    { id: 'enr', std: true, m: [6, 1], title: '수강학생', tn: '학생', ttl: { t: ['클래스'], s: ['@'] }, tnShow: '수강', noun: '수강', unit: '건', tabs: [N.on, N.pause, N.plan, N.end], stChips: { vals: [N.on, N.pause, N.plan, N.end], now: [N.on, N.pause, N.plan], view: '수강', label: '상태' }, cols: ['클래스', '수강 시작일', '수강 종료일', '수강 시간', '수강 종료 사유'], sel: ['클래스', '수강 종료 사유'], num: [], date: ['수강 시작일', '수강 종료일'], dateDecl: { '수강 시작일': { kind: 'date', pair: 'pair-start → 수강 종료일', src: 'input', note: '수강 기간의 시작(enrollments.starts_on) — 끝 칸과 한 기간으로 보임(짝 열, 대표 261214)' }, '수강 종료일': { kind: 'date', pair: 'pair-end', src: 'input', note: '수강 기간의 끝(enrollments.ends_on)' } }, ro: { '수강 시간': 1 }, rows: [],
      /* 수강학생 '현황' 카드형(탭설계-02 1-2, 대표 261214 카드형 탭 이름은 모두 '현황'): 숫자 4(수강 중 · 예정 · 휴원 · 종료) + 클래스별 수강 차트 + 곧 시작 두 줄 목록. 일하는 표는 '수강' 탭(상태 칩 + ＋ 수강등록) */
      dash: { t: '현황', first: true, periods: [], months: 6, groups: [], grid: { cols: 3, gap: 16, cardH: 280, max: 12 }, fmt: {}, tok: {}, unit: '건',
        kpi: [
          { t: '수강 중', u: '건', inkN: '초록', now: { src: 'self', agg: 'count', where: { 상태: N.on } } },
          { t: '수강 예정', u: '건', inkN: '파랑', now: { src: 'self', agg: 'count', where: { 상태: N.plan } }, subZero: '예정 수강 없음' },
          { t: '휴원', u: '건', now: { src: 'self', agg: 'count', where: { 상태: N.pause } }, subZero: '휴원 없음' },
          { t: '수강 종료', u: '건', now: { src: 'self', agg: 'count', where: { 상태: N.end } } }],
        cards: [
          { id: 'c-e1', grp: 0, span: 2, t: '클래스별 수강', sub: '건', x: '클래스', src: 'self', kinds: ['hbar', 'pie'], kind: 'hbar' },
          { id: 'c-e2', type: 'list', grp: 0, span: 2, t: '곧 시작', sub: '{n}건', none: '곧 시작하는 수강이 없습니다', src: 'self', where: { 상태: N.plan }, line: { t: '{클래스}', s: '{수강 시작일}', b: N.plan, dotN: '기본' }, cols: [{ h: '클래스', col: '클래스' }, { h: '수강 시작일', col: '수강 시작일' }] }] },
      after: "makeup" },
    { id: 'season', std: true, m: [6, 3], title: '시즌', baseTab: '시즌', baseAlt: { label: '시간표', to: 'ttstd' }, tn: '시즌', noun: '시즌', unit: '개', help: { '시작일': '시즌 기간 시작(비우면 시작 제한 없음)', '끝일': '시즌 기간 끝(비우면 계속)', '색': '시간표·캘린더에서 구분하는 색(보기용)' }, tabs: ['준비 중', '운영 중', '종료'], cols: ['시작일', '끝일', '클래스', '색'], sel: ['색'], colX: { '색': { color: true } }, num: [], date: ['시작일', '끝일'], dateDecl: { '시작일': { kind: 'date', pair: 'pair-start → 끝일', src: 'input', note: '시즌 기간의 시작(비우면 시작 제한 없음) — 끝 칸과 한 기간으로 보임(짝 열)' }, '끝일': { kind: 'date', pair: 'pair-end', src: 'input', note: '시즌 기간의 끝(비우면 계속)' } }, view: 3, cal: { '날짜': '시작일', '끝날': '끝일', view: 3, views: ['연간', '월간', '목록'] },   /* 처음 보기 = 캘린더 연간(대표 261211) — 시즌 기간이 막대로 */ ro: { '클래스': '클래스가 시즌을 고릅니다(클래스 > 클래스의 시즌 칸)' }, defaults: {}, rows: [], after: "tt" },
    { id: 'room', std: true, m: [6, 4], title: '강의실', tn: '강의실', noun: '강의실', unit: '개', help: { '정원': '이 방에 앉을 수 있는 인원(비워도 됨)', '층': '선택 — 건물 층·위치 메모', '색': '시간표·캘린더에서 구분하는 색(보기용)' }, tabs: ['사용 중', '사용 안 함'], cols: ['정원', '층', '색'], sel: ['색'], colX: { '색': { color: true } }, num: ['정원'], date: [], rows: [], after: "season" },
  ],
  gens: [
    { "out": "ClassStd", "gen": "build-std", "args": ["std-class"], after: "AttStd" },
    { "out": "EnrStd", "gen": "build-std", "args": ["enr"], after: "BillStd" },
    { "out": "TimeStd", "gen": "build-std", "args": ["tt"], after: "StaffStd" },
    { "out": "SeasonStd", "gen": "build-std", "args": ["season"], after: "TimeStd" },
    { "out": "RoomStd", "gen": "build-std", "args": ["room"], after: "SeasonStd" },
  ],
  extra: {
    enr: { files: ["../srv-rows.js", "../tt-store.js", "../bill-lib.js", "../menus/class/enr-extra.js"] },
    tt: { wrap: true, files: ["../srv-rows.js", "../tt-store.js", "../menus/class/tt-extra.js"] },
    season: { wrap: true, files: ["../srv-rows.js", "../menus/class/season-extra.js"] },
    room: { files: ["../srv-rows.js", "../menus/class/room-extra.js"] },
  },
};
