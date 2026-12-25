// 환경 설정의 값 — 메뉴 구성 설정/환경 설정의 items 를 읽고 저장한다. 학원 · 계정 값은 창구 env · setEnv, 기기 값은 이 브라우저. 값을 쓰는 곳(화면 크기 · 한 주 시작 요일 · 시간 표시 시작과 끝)도 여기서 이음
//   env.start() 이 기기에 둔 값으로 먼저 입힘(첫 화면부터) · read(창구) → Promise 창구 값을 입힘 { ok, why, moved 달력의 한 주나 시각이 바뀜 } · ready() 창구 값을 읽었나
//   env.of(항목) → 지금 값(글자) · put(창구, 항목, 값) → Promise{ ok, why } 바로 입히고 저장, 거절이면 되돌림
// 규칙: 서버 저장소 docs/결정/화면/환경-설정-항목.md · 값은 모두 글자
import { hoursAt } from "../cal/logic.mjs?v=7feb70e2";
import { weekFrom } from "../core/span.mjs?v=7feb70e2";
import { zoomTo } from "./zoom.js?v=7feb70e2";
const KEEP = "hada-v4-env", ZOOM = { small: 0.9, normal: 1, large: 1.15, huge: 1.3 }, HERE = "기기", CAL = ["week_start", "hour_from", "hour_to"];   /* CAL = 달력이 쓰는 학원 값 */
const kept = () => { try { return JSON.parse(localStorage.getItem(KEEP)) || {}; } catch (e) { return {}; } };
let here = kept(), got = null;   /* here = 기기 값 + 지난번에 본 달력 값 · got = 창구가 준 값 */
const wear = () => { zoomTo(ZOOM[here.zoom] || 1); const h = hoursAt(Number(here.hour_from || 0), Number(here.hour_to || 24)); return weekFrom(here.week_start === "sun" ? 0 : 1) || h; };
const hold = (o) => { here = Object.assign({}, here, o); localStorage.setItem(KEEP, JSON.stringify(here)); return wear(); };
export const env = {
  start: () => { wear(); window.addEventListener("storage", (e) => { if (e.key === KEEP) { here = kept(); wear(); } }); },
  ready: () => !!got,
  read: (call) => call({ op: "env" }).then((r) => { if (!r.ok) return r; got = r.values; return { ok: true, moved: hold(Object.fromEntries(CAL.map((k) => [k, got[k]]))) }; }),
  of: (x) => (x.scope === HERE ? here : got || {})[x.key] || x.start,
  put(call, x, v) {
    if (x.scope === HERE) { hold({ [x.key]: v }); return Promise.resolve({ ok: true }); }
    const old = env.of(x), set = (n) => { got[x.key] = n; if (CAL.includes(x.key)) hold({ [x.key]: n }); }; set(v);
    return call({ op: "setEnv", key: x.key, value: v }).catch(() => ({ ok: false, why: "net" })).then((r) => { if (!r.ok) set(old); return r; });
  },
};
