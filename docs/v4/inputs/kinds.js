// 유형 보기 — 입력기를 유형마다 실제 정보 줄(info/rows.js)에 놓아 보는 쪽이 같이 쓰는 틀: 구역 제목 아래 '속성명 | 입력창'. 폴더마다의 demo.html 이 유형 목록만 넘긴다(로그인 · 서버 없음, 저장은 이 쪽 메모리에만).
//   kinds(입력기, 유형 목록 [[속성명, 값, 입력기에 넘길 것] …], 빈 값에서 뺄 속성명 [])
import { css, style } from "../core/dom.js?v=c7252a1a";
import { infoRows } from "../info/rows.js?v=c7252a1a";

export const kindsCss = css`
body{margin:0;font-family:var(--글꼴-기본);font-size:var(--글자-14);color:var(--회색-9);background:var(--회색-1)}
.kd{display:flex;flex-direction:column;gap:var(--간격-묶음);max-width:var(--창폭-기본);padding:var(--간격-24) var(--간격-24) var(--크기-300)}
`;

/* 옵션을 고치는 자리의 흉내(고르기 판 edit): L 목록을 그 자리에서 바꿈. named = 이름 · 새 값 · 삭제도 됨 */
export function memoryOpts(L, named) {
  const ok = Promise.resolve({ ok: true }), of = (v) => L.find((x) => x.v === v), E = { order: (vs) => { L.sort((a, b) => vs.indexOf(a.v) - vs.indexOf(b.v)); return ok; }, color: (v, c) => { of(v).c = c; return ok; } };
  return named ? Object.assign(E, { add: (t) => { L.push({ v: t }); return ok; }, name: (v, t) => { of(v).v = t; return ok; }, remove: (v) => { L.splice(L.indexOf(of(v)), 1); return ok; } }) : E;
}

export function kinds(input, list, skip) {
  style(kindsCss);
  const box = document.createElement("div"), saved = {}; box.className = "kd"; document.body.appendChild(box);
  const put = (title, rows) => {
    const el = document.createElement("div"); box.appendChild(el);
    rows.forEach(([label, v]) => { saved[title + label] = v; });
    infoRows(el, { groups: [{ title, subs: [], rows: rows.map(([label, , o]) => Object.assign({ key: title + label, label }, o, o && o.pair ? { pair: { side: o.pair.side, key: title + o.pair.key } } : {})) }], value: (k) => saved[k], save: (k, v) => { saved[k] = v; }, input });
  };
  put("값이 있을 때", list);
  put("비어 있을 때", list.filter((x) => !(skip || []).includes(x[0])).map(([label, , o]) => [label, "", o]));
}
