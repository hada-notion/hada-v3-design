// 보기 설정 저장 자리(계정 × 관 × 화면 자리) — 창구 op 셋(viewPrefs · setViewPref · clearViewPref)만 부른다. 값의 안은 보지 않는다.
//   viewPrefs(call) → { enter(관 id), get(자리) → Promise 값 또는 없음, set(자리, 값) · clear(자리) → Promise{ ok, why } }. call = 창구 부르기(op 묶음 → Promise 답)
//   enter = 관에 들어올 때마다: 그 관의 내 보기 설정을 한 번 읽어 둠(같은 관이라도 다시 — 다른 계정으로 들어왔을 수 있음). 못 읽었으면 get 은 거절된 Promise, 다음 get 때 다시 읽음
//   연결 끊김(답이 why 'net')은 거절된 Promise. 쓰기는 누른 차례대로 하나씩 보냄
// 약속 원본: 서버 저장소 docs/화면-창구-연결.md 판 128 · docs/결정/화면/보기-설정-저장-계정마다.md
export function viewPrefs(call) {
  let branch = null, kept = null, last = Promise.resolve();
  const ask = (op) => call(op).then((r) => { if (!r || r.why === "net") throw new Error("net"); return r; });
  function read() {
    kept = null; if (!branch) return Promise.resolve({});   /* 아직 관에 들어오기 전 = 물을 것 없음 */
    const p = kept = ask({ op: "viewPrefs", branch }).then((r) => { if (!r.ok) throw new Error(r.why); return r.prefs; });
    p.catch(() => { if (kept === p) kept = null; });
    return p;
  }
  function write(op, done) {
    const p = last.then(() => ask(op)).then((r) => { if (r.ok && kept && op.branch === branch) kept.then(done, () => {}); return r; });
    last = p.catch(() => {});
    return p;
  }
  return {
    enter(id) { branch = id; read(); },
    get: (place) => (kept || read()).then((m) => m[place]),
    set: (place, value) => write({ op: "setViewPref", branch, place, value }, (m) => { m[place] = value; }),
    clear: (place) => write({ op: "clearViewPref", branch, place }, (m) => { delete m[place]; }),
  };
}
