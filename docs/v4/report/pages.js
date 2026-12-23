// 학부모 보고서의 화면 — PAGES[이름](C, 길) → Promise(글을 돌려주는 함수). 읽기는 C 로만, 그리기는 look.js 로만.
//   C = { get(보고서 id) , some([id]) 여럿(못 읽은 것은 빠짐) , letter(달) , list() 받은 보고서 줄 , student() , day 오늘 , pick(어느 것, 처음 값) 고른 값 , on(이름) 펼침 · 숨김 , fee 수강료 화면이 있나 }
//   길 = home · feed { cls } · report { id } · cal { cls, m } · book { cls } · record { cls, title } · plan { cls } · letter { m }. 누름(data-a): open(보고서) · class(클래스로 들어감 = 소식) · fee(수강료) · rep(앞뒤) · pick · tog · month · book · letter · print
import { esc } from "../core/dom.js?v=d86d0535";
import { icon } from "../icons/icon.js?v=d86d0535";
import { step, weekday } from "../core/span.mjs?v=d86d0535";
import { seg } from "../page/seg.js?v=d86d0535";
import { lanes, monthWeeks } from "../cal/logic.mjs?v=d86d0535";
import { docHtml } from "./doc.js?v=d86d0535";
import { chart } from "./chart.js?v=d86d0535";
import * as D from "./data.mjs?v=d86d0535";
import { bars, blank, feedTop, go, li, mark, nums, pager, pickTabs, post, say, score, sec, stateMark, stateWord, tone } from "./look.js?v=d86d0535";
const head = (t, sub) => "<h1>" + esc(t) + '</h1><p class="rp-s1">' + esc(sub) + "</p>", RATE = [["출석률", "출석", "%"], ["과제이행률", "과제", "%"]];
const isPhoto = (u) => typeof u === "string" && /^(https:\/\/|data:image\/)/.test(u), cover = (b) => '<span class="rp-cv">' + (isPhoto(b.cover) ? '<img src="' + esc(b.cover) + '" alt="">' : b.kind === "진도 프로그램" ? icon("star", 22, 1.8) : esc(b.title.slice(0, 2))) + "</span>";
const KIN = { 학습: ["book", "blue"], 과제: ["check", "late"], 테스트: ["edit", "good"] }, kin = (k) => ({ icon: KIN[k][0], tone: KIN[k][1] });
const hwMark = (s) => (s === "제출" ? mark("good", "check", s) : s === "미제출" ? mark("bad", "x", s) : s ? mark("plain", "", s) : "");
const studyRow = (x) => li({ ...kin("학습"), title: x.content || x.title || "학습", sub: x.content ? [x.title, x.range].filter(Boolean).join(" · ") : x.range });
const testRow = (x, when) => li({ ...kin("테스트"), title: x.name, sub: [when, x.avg != null && "반 평균 " + x.avg + "점"].filter(Boolean).join(" · "), right: score(x.score) });
const LONG = 160;   /* 반 전체 글은 이보다 길면 접음 */

/* 선생님 글 — 반 전체 먼저, 그 아래 우리 아이 */
function words(C, r) {
  const long = docHtml(r.class_memo).replace(/<[^>]*>/g, "").length > LONG, key = "글:" + r.id, open = C.on(key), one = (who, t, cut) => '<div class="rp-w"><b>' + esc(who) + "</b><div" + (cut ? ' class="rp-cut"' : "") + ">" + docHtml(t) + "</div>";
  return (r.class_memo ? one("반 전체 · " + r.class, r.class_memo, long && !open) + (long ? '<button type="button" class="rp-go" data-a="tog" data-v="' + esc(key) + '" aria-expanded="' + !!open + '">' + (open ? "접기" : "더 보기") + icon(open ? "chevup" : "down", 16, 2) + "</button>" : "") + "</div>" : "") + (r.memo ? one((r.student || C.student()) + " 학생", r.memo) + "</div>" : "");
}
const wordsSec = (C, r) => { const w = words(C, r); return w ? sec("선생님 한마디", "", w) : ""; };
const modeSeg = (C) => seg({ label: "그래프 모양", list: [["막대", "막대"], ["선", "선"]], cur: C.pick("그래프", "막대"), act: 'data-a="pick" data-g="그래프"' });
const graph = (C, title, sub, x, S) => (S.some((s) => s.n.filter((n) => n != null).length > 1) ? '<div class="rp-s">' + chart({ title, sub, x, S, line: C.pick("그래프", "막대") === "선", hide: (n) => C.on("범례:" + n), tools: modeSeg(C) }) + "</div>" : "");
const testGraph = (C, T) => graph(C, "테스트 점수", "달마다 평균 · 최근 6개월", T.map((x) => x.label), [{ name: "내 점수", tone: "파랑-5", n: T.map((x) => x.me) }].concat(T.some((x) => x.all != null) ? [{ name: "반 평균", tone: "회색-4", n: T.map((x) => x.all) }] : []));

function daily(C, r, trend) {
  const s = r.summary || {}, done = D.homework(s), ok = done.filter((x) => x.state === "제출").length, next = D.homework(s, true), rt = D.routines(s), res = s.학습결과 || [], study = s.학습기록 || [], att = D.state(s.결과), L = !D.hides(r, "학습"), T = !D.hides(r, "평가"); let h = "";
  h += nums([!D.hides(r, "출결") && { label: "출결", text: stateWord(att, s.결과) }, L && { label: "과제", text: done.length ? ok + "/" + done.length : null, unit: "건", sub: !done.length ? "검사한 과제가 없어요" : ok === done.length ? "모두 제출했어요" : done.length - ok + "건 남았어요", up: done.length ? (ok === done.length ? 1 : -1) : 0 }, T && { label: "테스트", text: res.length ? res[0].score : null, unit: "점", sub: !res.length ? "본 테스트가 없어요" : res[0].avg != null ? "반 평균 " + res[0].avg + "점" : "" }].filter(Boolean));
  h += wordsSec(C, Object.assign({}, r, { memo: r.memo || s.한마디 }));
  if (L) {
    h += sec("오늘 배운 것", "", (s.lesson_note ? '<div class="rp-w">' + docHtml(s.lesson_note) + "</div>" : "") + (study.length ? study.map(studyRow).join("") : s.lesson_note ? "" : blank("이날 학습 기록이 없어요")));
    if (done.length) h += sec("과제 검사", ok + " / " + done.length + "건 제출", done.map((x) => li({ ...kin("과제"), title: x.name, right: hwMark(x.state) })).join(""));
    if (rt.length) h += sec("루틴", rt.filter((x) => x.done).length + " / " + rt.length + "개 했어요", rt.map((x) => li({ title: x.name, right: x.done ? mark("good", "check", "했어요") : mark("plain", "", "안 했어요") })).join(""));
    if (next.length) h += sec("다음 과제", next.length + "건", next.map((x) => li({ ...kin("과제"), title: x.name, sub: x.due ? D.day(x.due) + "까지" : "마감일은 아직 없어요", right: x.due ? mark("late", "", D.dday(r.to || r.from, x.due)) : "" })).join(""));
  }
  if (T) h += (res.length ? sec("테스트 결과", res.length + "건", res.map((x) => li({ ...kin("테스트"), title: x.name, more: (x.score != null && x.avg != null ? bars([["내 점수", x.score, x.score, "파랑-5"], ["반 평균", x.avg, x.avg, "회색-4"]]) : "") + say("한마디", x.comment), right: score(x.score) })).join("")) : "") + testGraph(C, trend);
  return h;
}
function term(C, r, prev, trend, hw) {
  const s = r.summary || {}, p = (prev && prev.summary) || {}, L = !D.hides(r, "학습"), T = !D.hides(r, "평가"), [a, w] = RATE.map(([k, f]) => D.rate(s[k], s[f])), end = r.cycle === "수료", dw = !end && D.delta(r, prev, w, D.rate(p.과제이행률, p.과제), "%p"), dt = !end && D.delta(r, prev, D.num(s.평가평균), D.num(p.평가평균), "점"), days = D.byDate(r), tests = s.평가 || [];
  let h = end ? '<div class="rp-w">' + mark("good", "check", "수료") + "<h1>" + esc(s.과정) + "</h1></div>" : "";
  h += nums([!D.hides(r, "출결") && { label: "출석률", text: a, unit: "%", sub: a == null ? "수업이 없었어요" : s.출석 + "회" }, L && { label: "과제 이행률", text: w, unit: "%", sub: w == null ? "내준 과제가 없어요" : dw ? dw.t : s.과제 + "건", up: dw ? dw.up : 0 }, T && { label: "테스트 평균", text: D.num(s.평가평균), unit: "점", sub: s.평가평균 == null ? "본 테스트가 없어요" : dt ? dt.t : tests.length + "건", up: dt ? dt.up : 0 }].filter(Boolean)) + wordsSec(C, r);
  if (r.cycle === "월간") return h + (T ? testGraph(C, trend) : "") + (L ? graph(C, "과제 이행률", "달마다 % · 최근 6개월", hw.map((x) => x.label), [{ name: "이행률", tone: "초록-5", n: hw.map((x) => x.n) }]) : "") + (T && tests.length ? sec("이달 테스트", tests.length + "건", tests.map((x) => testRow(x, D.day(x.date))).join("")) : "");
  return h + (days.length ? '<section class="rp-s"><h2>' + (r.cycle === "주간" ? "이번 주 기록" : "기록") + "<small>" + days.length + "일</small></h2>" + days.map((d) => { const st = d.state ? stateMark(D.state(d.state), d.state) : "", L = d.study.map(studyRow).concat(d.tests.map((x) => testRow(x))); return L.length ? '<div class="rp-d"><span>' + D.day(d.day) + "</span>" + st + "</div>" + L.join("") : li({ title: D.day(d.day), right: st }); }).join("") + "</section>" : "");
}

/* 소식 — 그 클래스에서 받은 보고서를 최근 순으로 이어 보임. 우리 아이에게 쓴 글을 크게, 반 전체 글은 그 아래, 과제 · 테스트는 작은 줄로. 다 보려면 자세히 보기 = 보고서 한 장(대표 261224) */
const POSTS = 10, join = (L) => L.filter(Boolean).join(" · ");
function story(r) {
  const s = r.summary || {}, day = r.cycle === "일일", end = r.cycle === "수료", L = !D.hides(r, "학습"), T = !D.hides(r, "평가"), A = !D.hides(r, "출결"), study = (L && day && s.학습기록) || [], hw = L && day ? D.homework(s) : [], test = (T && day && s.학습결과) || [], w = L && !day ? D.rate(s.과제이행률, s.과제) : null, avg = T && !day ? D.num(s.평가평균) : null;
  const long = (t) => { const h = docHtml(t); return h.replace(/<[^>]*>/g, "").length > LONG ? '<div class="rp-cut">' + h + "</div>" : h; }, own = r.memo || (day && s.한마디) || "", rest = [L && day && s.lesson_note, r.class_memo].filter(Boolean);
  return post({ av: r.class.slice(0, 2), id: r.id, title: end ? s.과정 || "수료" : day ? (study[0] && (study[0].content || study[0].title)) || "수업 기록" : (r.cycle === "월간" ? D.monthName(r.from) : "한 주") + " 돌아보기",
    sub: join([day ? D.period(r) : D.KIND[r.cycle] + " 보고서", !day && r.cycle !== "월간" && D.period(r), A && day && stateWord(D.state(s.결과), s.결과)]), big: long(own), body: rest.map(long).join(""),
    facts: study.map((x) => join([x.content && x.title, x.range])).concat(join([A && !day && D.rate(s.출석률, s.출석) != null && "출석 " + s.출석 + "회", hw.length && "과제 " + hw.filter((x) => x.state === "제출").length + "/" + hw.length + " 제출", w != null && "과제 이행률 " + w + "%", avg != null && "테스트 평균 " + avg + "점"].concat(test.map((x) => x.score != null && "테스트 " + x.score + "점" + (x.avg != null ? "(반 평균 " + x.avg + "점)" : ""))))).filter(Boolean) });
}
async function feed(C, R) {
  const all = D.feed(C.list(), R.cls), key = "소식:" + R.cls, n = POSTS * C.pick(key, 1), some = all.slice(0, n); if (some.length) await C.get(some[0].id);
  const got = await C.some(some.map((x) => x.id));
  return () => '<div class="rp-fd">' + feedTop(R.cls.slice(0, 2), R.cls, C.student() + " 학생의 이야기") + (got.map(story).join("") || blank("아직 받은 소식이 없어요", "보내 드리면 알림톡으로 알려 드려요")) + (all.length > n ? '<button type="button" class="rp-bt" data-a="pick" data-k="' + esc(key) + '" data-v="' + (C.pick(key, 1) * 1 + 1) + '">이전 소식 더 보기</button>' : "") + "</div>";
}

const TOP = ["보고서", "선생님이 보낸 학습 기록이에요"];
async function report(C, R) {
  const { report: r, trend: tr } = await C.get(R.id), list = C.list(), { prev, next } = D.near(list, r), month = r.cycle === "월간", six = month ? D.sixMonths(r.from).map((m) => D.rows(list, "월간", r.class).find((x) => x.from === m)) : [];
  const got = r.cycle === "일일" || r.cycle === "수료" ? [] : await C.some([prev].concat(six).filter(Boolean).map((x) => x.id)), of = (x) => x && got.find((g) => g.id === x.id), trend = D.trendOf(tr), hw = six.map((x, i) => { const g = of(x), s = (g && g.summary) || {}; return { label: Number(step("month", r.from, i - 5).slice(5, 7)) + "월", n: D.rate(s.과제이행률, s.과제) }; });
  C.at(r.class); const mine = D.classes(list).find((c) => c.name === r.class) || { cycles: [] };
  return () => '<div class="rp-pr"><b>학습 보고서</b>' + esc([r.student || C.student(), r.class, D.KIND[r.cycle] + " " + D.period(r)].join(" · ")) + "</div>" + (r.cycle === "수료" ? head("수료 보고서", "한 과정을 마친 기록이에요") : head(...TOP) + pickTabs("cycle", ["일일", "주간", "월간"].map((k) => ({ k, label: D.KIND[k], off: !mine.cycles.includes(k) })), r.cycle, "cycle")) + pager(D.period(r), prev && prev.id, next && next.id, "open") + '<p class="rp-at">' + esc(D.sentAt(r.sent_at)) + "에 받았어요</p>" +
    (r.cycle === "일일" ? daily(C, r, trend) : term(C, r, of(prev), trend, hw)) + '<button type="button" class="rp-bt" data-a="print">' + icon("print", 18, 1.8) + "인쇄 · PDF 저장</button>";
}

/* 대문 — 학원 이름 · 다니는 클래스마다 한 줄(누르면 그 클래스의 소식, 받은 것이 없으면 학습계획) · 다녔던 클래스 · 가정통신문 · 수강료. 학생 이름과 다니는 클래스 = letterView 의 student · classes(판 184), 못 읽으면 보고서에 있는 것 */
async function home(C) {
  const none = (e) => { if (e.status === 404) return null; throw e; }, [r, L] = await Promise.all([C.get().catch(none), C.letter().catch(none)]); if (!r && !L) throw { status: 404 };
  const list = C.list(), K = D.classes(list).map((c) => c.name), now = (L && L.classes) || K, past = K.filter((c) => !now.includes(c)), name = L ? [L.academy, L.branch && L.branch.name].filter(Boolean).join(" ") : "", x = L && L.letter;
  const row = (c) => { const n = K.includes(c) && D.newest(list, c); return li({ icon: "book", tone: n ? "blue" : "plain", title: c, sub: n ? "최근 " + D.KIND[n.cycle] + " 보고서 · " + D.period(n) : "아직 받은 보고서가 없어요", act: "class", v: c }); };
  return () => '<div class="rp-hm">' + (name ? "<small>" + esc(name) + "</small>" : "") + "<h1>" + (C.student() ? esc(C.student()) + " 학생의<br>" : "") + "학습 리포트</h1><p>클래스를 누르면 소식과 학습계획을 볼 수 있어요</p></div>" + '<div class="rp-2">' +
    "<div>" + sec("클래스", now.length ? now.length + "개" : "", now.map(row).join("") || blank("지금 다니는 클래스가 없어요", past.length ? "" : "수강이 시작되면 여기에 나와요")) + (past.length ? sec("다녔던 클래스", "", past.map(row).join("")) : "") +
    "</div><div>" + sec("가정통신문", "", x ? li({ icon: "mail", tone: "violet", title: D.monthName(L.month) + " 가정통신문", sub: x.memo || "이달 안내와 일정을 볼 수 있어요", act: "letter", v: L.month }) : blank("아직 받은 가정통신문이 없어요")) + (C.fee ? sec("수강료", "", li({ icon: "card", tone: "good", title: "수강료 보기", sub: "청구와 영수증을 볼 수 있어요", act: "fee", v: "" })) : "") + "</div></div>";
}

const WEEK = "월화수목금토일", dayCls = (d) => (weekday(d) === 0 ? " sun" : weekday(d) === 6 ? " sat" : ""), weekHead = '<div class="rp-c7 h">' + [...WEEK].map((w, i) => "<span" + (i === 6 ? ' class="sun"' : i === 5 ? ' class="sat"' : "") + ">" + w + "</span>").join("") + "</div>";
const legend = (L) => '<div class="rp-lg">' + L.map(([t, c]) => '<span><i style="--c:var(--' + c + ')"></i>' + t + "</span>").join("") + "</div>", CALS = { 출석: ["good", "초록-5"], 지각: ["late", "주황-5"], 결석: ["bad", "빨강-5"], 보강: ["violet", "고르기-보라-점"], 제출: ["good", "초록-5"], "못 냄": ["bad", "빨강-5"] };
async function cal(C, R) {
  const all = D.rows(C.list(), "일일", R.cls), m = R.m || (all.length ? all.at(-1).from : C.day).slice(0, 7), mine = all.filter((x) => x.from.startsWith(m)), tab = C.pick("달력", "출결"), full = tab === "과제" || mine.some((x) => x.결과 == null) ? await C.some(mine.map((x) => x.id)) : [];
  const got = mine.map((x) => { const f = full.find((g) => g.id === x.id), s = (f && f.summary) || {}, hw = D.homework(s), v = tab === "출결" ? D.state(x.결과 || s.결과) : hw.length ? (hw.every((z) => z.state === "제출") ? "제출" : "못 냄") : ""; return { id: x.id, day: x.from, v }; }), keys = tab === "출결" ? ["출석", "지각", "결석", "보강"] : ["제출", "못 냄"], prev = all.some((x) => x.from < m) ? step("month", m + "-01", -1).slice(0, 7) : "", next = all.some((x) => x.from.slice(0, 7) > m) ? step("month", m + "-01", 1).slice(0, 7) : "";
  return () => { const day = C.pick("날", ""), hit = got.filter((x) => x.day === day);
    return head("캘린더", "날짜를 누르면 그날 보고서를 볼 수 있어요") + pickTabs("달력", ["출결", "과제"].map((k) => ({ k, label: k })), tab) + pager(D.monthName(m), prev, next, "month") + nums(keys.map((k) => ({ label: k, text: got.filter((x) => x.v === k).length, unit: "일" }))) + legend(keys.map((k) => [k, CALS[k][1]])) + weekHead + '<div class="rp-c7">' + monthWeeks(m + "-01").flat().map((d) => {
      const x = got.find((g) => g.day === d), out = !d.startsWith(m), c = "rp-c" + dayCls(d) + (out ? " out" : "") + (x && x.v ? " has" : "") + (d === C.day ? " now" : ""), n = "<b>" + Number(d.slice(8)) + "</b>"; return x ? '<button type="button" class="' + c + '" data-a="pick" data-k="날" data-v="' + (d === day ? "" : d) + '" aria-pressed="' + (d === day) + '" aria-label="' + D.day(d) + " " + x.v + '"' + (x.v ? tone(CALS[x.v][0]) : "") + ">" + n + "</button>" : '<span class="' + c + '">' + n + "</span>";
    }).join("") + "</div>" + (!mine.length ? blank("이달에 받은 일간 보고서가 없어요", "보고서를 받은 날에 색이 채워져요") : hit.length ? sec(D.day(day), "", hit.map((x) => li({ icon: "doc", tone: "blue", title: "일간 보고서 보기", sub: R.cls, right: x.v ? mark(CALS[x.v][0], "", x.v) : "", act: "open", v: x.id })).join("")) : ""); };
}

const TONES = ["파랑-5", "주황-5", "초록-5", "고르기-보라-점", "고르기-분홍-점"];
async function bookData(C, cls) {
  const list = C.list(), last = D.rows(list, "", cls).filter((x) => x.cycle === "주간" || x.cycle === "월간").sort((a, b) => (a.to < b.to ? -1 : 1)).at(-1), weeks = D.rows(list, "주간", cls).slice(-8), done = D.rows(list, "수료", cls), got = await C.some([last, ...weeks, ...done].filter(Boolean).map((x) => x.id)), of = (x) => x && got.find((g) => g.id === x.id);
  return { last: of(last), weeks: weeks.map(of).filter(Boolean), B: D.books(of(last), done.map(of).filter(Boolean)) };
}
const progress = (b) => bars([[b.cur != null && b.all ? b.cur + " / " + b.all + b.unit : "진도", b.pct || 0, b.pct == null ? "–" : b.pct + "%", b.end ? "초록-5" : "파랑-5"]]);
async function book(C, R) {
  const { last, weeks, B } = await bookData(C, R.cls), going = B.filter((b) => !b.end), T = [["하는 중", going], ["마침", B.filter((b) => b.end)], ["전체", B]];
  return () => { const cur = C.pick("교재", going.length || !B.length ? "하는 중" : "마침"), L = T.find((t) => t[0] === cur)[1], word = D.bookWord(B), S = L.slice(0, TONES.length).map((b, i) => ({ name: b.title, tone: TONES[i], n: weeks.map((r) => { const x = (r.summary.진도 || []).find((z) => z.title === b.title); return x ? D.num(x.진도) : null; }) })).filter((s) => s.n.some((n) => n != null));
    return head(word, "어디까지 했는지 볼 수 있어요") + pickTabs("교재", T.map(([k, l]) => ({ k, label: k, n: l.length })), cur) + (last ? '<p class="rp-s1">' + esc(D.KIND[last.cycle] + " 보고서 " + D.period(last)) + " 기준이에요</p>" : "") +
      (L.map((b) => li({ lead: cover(b), title: b.title, sub: b.end ? D.day(b.end) + "에 마쳤어요" : "", more: progress(b), act: "book", v: b.title })).join("") || blank(B.length ? (cur === "마침" ? "아직 마친 것이 없어요" : "지금 하는 것이 없어요") : "아직 받은 진도가 없어요", B.length ? "" : "주간 · 월간 보고서를 받으면 여기에 나와요")) + (S.length && weeks.length > 1 ? '<div class="rp-s">' + chart({ title: "진도", sub: "주마다 % · 최근 " + weeks.length + "주", x: weeks.map((r) => Number(r.from.slice(5, 7)) + "." + Number(r.from.slice(8))), S, line: true, hide: (n) => C.on("범례:" + n) }) + "</div>" : ""); };
}
const PART = 20;   /* 기록은 일간 보고서 스무 장씩 */
async function record(C, R) {
  const { B } = await bookData(C, R.cls), b = B.find((x) => x.title === R.title), all = D.rows(C.list(), "일일", R.cls).reverse(), some = all.slice(0, PART * C.pick("장", 1)), L = D.logs(R.title, await C.some(some.map((x) => x.id))), U = D.units(b, L), done = U.list.filter((u) => u.at === 2).length;
  return () => { const tab = C.pick("기록", "전체"), show = L.filter((e) => tab === "전체" || e.t === tab), open = C.on("단원"), few = U.list.length > 4 && !open ? U.list.filter((u) => u.at === 1).concat(U.list.filter((u) => u.at === 2).slice(-1)).slice(0, 2) : U.list; let day = "";
    return '<button type="button" class="rp-go" data-a="back">' + icon("left", 16, 2) + esc(D.bookWord(B)) + "</button>" + li({ lead: cover(b), title: b.title, sub: b.end ? D.day(b.end) + "에 마쳤어요" : "", more: progress(b) }) + (b.report ? go("수료 보고서 보기", "open", b.report.id) : "") +
      (U.list.length ? sec(b.unit === "단원" ? "단원" : "순서", U.all ? done + " / " + U.all + b.unit + " 마침" : "배운 것 " + U.list.length + "개", few.map((u) => li({ title: u.name, right: u.at === 2 ? mark("good", "check", "마침") : u.at ? mark("blue", "", "배우는 중") : "" })).join("") + (U.list.length > 4 ? '<button type="button" class="rp-go" data-a="tog" data-v="단원" aria-expanded="' + !!open + '">' + (open ? "접기" : "모두 보기") + icon(open ? "chevup" : "down", 16, 2) + "</button>" : "")) : "") +
      '<section class="rp-s"><h2>기록</h2>' + '<div class="rp-ch" role="group" aria-label="기록 종류">' + ["전체", "학습", "과제", "테스트"].map((k) => '<button type="button" data-a="pick" data-k="기록" data-v="' + k + '" aria-pressed="' + (k === tab) + '">' + k + " " + (k === "전체" ? L : L.filter((e) => e.t === k)).length + "</button>").join("") + "</div>" +
      (show.map((e) => { const x = e.x, top = e.r.from === day ? "" : '<div class="rp-d">' + D.day(e.r.from) + "</div>"; day = e.r.from; return top + li({ ...kin(e.t), title: e.t === "학습" ? x.content || x.range || x.title : x.name, sub: e.t === "학습" ? (x.content ? x.range : "") : e.t === "테스트" && x.avg != null ? "반 평균 " + x.avg + "점" : "", right: e.t === "과제" ? hwMark(x.state) : e.t === "테스트" ? score(x.score) : "", act: "open", v: e.r.id }); }).join("") || blank("아직 받은 기록이 없어요", "일간 보고서를 받으면 여기에 모여요")) + (all.length > some.length ? '<button type="button" class="rp-bt" data-a="pick" data-k="장" data-v="' + (C.pick("장", 1) * 1 + 1) + '">이전 기록 더 보기</button>' : "") + "</section>"; };
}

/* 학습계획 — 그 클래스의 이번 달을 주마다 먼저, 그 아래 다른 달을 최근 순으로(누르면 그 자리에서 펼침). 가정통신문이 아니라 클래스 안에 둠(대표 261224). 계획은 letterView 의 plans 에서 읽고, 계획이 있는 달의 목록은 서버에 없어 다음 달부터 여섯 달 전까지 물어봄 */
const AHEAD = 1, BACK = 6;
async function plan(C, R) {
  const now = C.day.slice(0, 7), M = Array.from({ length: AHEAD + BACK + 1 }, (_, i) => step("month", now + "-01", AHEAD - i).slice(0, 7));
  const all = await Promise.all(M.map((m) => C.letter(m).then((j) => ({ m, p: (j.plans || []).find((p) => p.class === R.cls) }), (e) => { if (e.status === 404) return { m }; throw e; }))), at = all.find((x) => x.m === now), L = all.filter((x) => x.p && x !== at);
  const weeks = ({ m, p }) => (!p ? blank("이달 학습계획은 아직 없어요") : (p.weeks || []).length ? D.planWeeks(p.weeks, m, C.day).map((w) => li({ no: w.no + "주", tone: w.at === "now" ? "blue" : "plain", title: w.topic || (w.items.length ? w.no + "주차" : "아직 정해지지 않았어요"), sub: D.range(w.from, w.to), more: w.items.map((x) => "<span>· " + esc(x) + "</span>").join(""), right: w.at === "now" ? mark("blue", "", "이번 주") : "" })).join("") : '<div class="rp-w">' + docHtml(p.memo) + "</div>");
  return () => head("학습계획", "이달에 무엇을 배우는지 볼 수 있어요") + sec(D.monthName(now), "이번 달", weeks(at)) +
    (L.length ? sec("월별 학습계획", "", L.map((x) => { const key = "계획:" + x.m, open = C.on(key); return li({ icon: "flag", tone: "plain", title: D.monthName(x.m), sub: (x.p.weeks || []).map((w) => w.topic).filter(Boolean).join(" · "), act: "tog", v: key, open }) + (open ? weeks(x) : ""); }).join("")) : "");
}

const EVENT = { 휴원: ["plain", "회색-4"], 학원: ["blue", "파랑-5"], 학사: ["violet", "고르기-보라-점"] };
async function letter(C, R) {
  const j = await C.letter(R.m), L = j.letter, M = (j.months || []).slice().sort(), prev = M.filter((x) => x < j.month).at(-1), next = M.find((x) => x > j.month), end = step("day", step("month", j.month + "-01", 1), -1);
  const E = L ? (L.events || []).map((x) => ({ kind: EVENT[x.kind] ? x.kind : "학원", title: x.title, from: x.from, to: x.to || x.from, pri: 1 })).concat((L.pauses || []).map((x) => ({ kind: "휴원", title: x.class + " 휴원", from: x.from, to: x.to || end, open: !x.to, pri: 0 }))).sort((a, b) => (a.from < b.from ? -1 : 1)) : [];
  return () => head("가정통신문", [j.academy, j.branch && j.branch.name].filter(Boolean).join(" ") || "학원에서 보낸 안내예요") + pager(D.monthName(j.month), prev, next, "letter") + (L ? '<p class="rp-at">' + esc(D.sentAt(L.sent_at)) + "에 받았어요</p>" + (L.memo || L.body ? sec(L.memo || "안내", "", L.body ? '<div class="rp-w">' + docHtml(L.body) + "</div>" : "") : "") + (L.note ? sec((L.student || C.student()) + " 학생에게", "", '<div class="rp-w">' + docHtml(L.note) + "</div>") : "") : blank("이달 가정통신문은 아직 없어요", "보내 드리면 알림톡으로 알려 드려요")) +
      (L ? sec("일정", E.length + "건", E.length ? legend(Object.keys(EVENT).filter((k) => E.some((e) => e.kind === k)).map((k) => [k, EVENT[k][1]])) + weekHead + monthWeeks(j.month + "-01").map((W) => '<div class="rp-wk"><div class="rp-c7">' + W.map((d) => '<span class="rp-c' + dayCls(d) + (d.startsWith(j.month) ? "" : " out") + (d === C.day ? " now" : "") + '"><b>' + Number(d.slice(8)) + "</b></span>").join("") + "</div>" + rowsOf(lanes(E, W, 9).bars) + "</div>").join("") + E.map((e) => li({ icon: "cal", tone: EVENT[e.kind][0], title: e.title, sub: e.open ? D.day(e.from) + "부터" : D.range(e.from, e.to), right: mark(EVENT[e.kind][0], "", e.kind) })).join("") : blank("이달 일정이 없어요")) : "");
}
const rowsOf = (B) => { const n = Math.max(-1, ...B.map((b) => b.r)); return Array.from({ length: n + 1 }, (_, r) => '<div class="rp-c7">' + B.filter((b) => b.r === r).map((b) => '<div class="rp-br"' + tone(EVENT[b.e.kind][0], ";--s:" + (b.c + 1) + ";--n:" + b.n) + ' title="' + esc(b.e.title) + '">' + esc(b.e.title) + "</div>").join("") + "</div>").join(""); };
export const PAGES = { home, feed, report, cal, book, record, plan, letter };
