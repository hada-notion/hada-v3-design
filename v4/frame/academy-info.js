// 학원 정보 창 — 학원 전체의 이름 · 로고(서버에 한 줄뿐). 명세로 받지 않고 여기서 직접 그린다: 시스템에 하나뿐인 자리(대표 261223 — 결정 직접-그리는-자리와-명세로-그리는-자리).
//   academyInfo(call) → { name(), logo() 작은 자리에 보일 주소(없거나 아직 모르면 빈 글), none() 로고를 안 올린 것이 확인됨, read() → Promise, open({ home, at, notice }), watch(fn) 이름 · 로고가 바뀜 }
//     call = 창구 부르기(academyInfo · setAcademyInfo · 그림 op). 저장 · 권한은 서버(관리자만)
import { keep, lasting, recall, thumb } from "../icons/thumb.js";
import { photos } from "../server/photos.js";
import { say } from "../server/rows.mjs";
import { subWin } from "../view/sub-win.js";

const ROWS = [{ key: "name", label: "학원 이름", input: "글", lead: true, req: true }, { key: "logo", label: "학원 로고", input: "사진", square: true }];
export function academyInfo(call) {
  let V = { name: "", logo: "" }, known = false, win = null, was = recall("학원") || {};   /* was = 지난번에 본 것 { name, path, url } — 서버 답이 오기 전과, 로고가 그대로면 계속 */
  let making = ""; const eyes = [];
  const tell = () => { if (win) win.refresh(); eyes.forEach((f) => f()); };
  const read = () => call({ op: "academyInfo" }).then((r) => { if (r && r.ok) { V = { name: r.name || "", logo: r.logo || "" }; known = true; remember(); tell(); } }, () => {});
  const PH = photos(call, { path: () => V.logo, src: () => ({ t: "academy_info", c: "logo" }), sync: read }); PH.watch(tell);
  const logo = () => PH.url("학원", "logo");
  /* 작은 자리에 보일 로고: 아직 모르면 지난번 것, 바뀌었으면 새로 받아 둔 뒤 */
  const face = () => ((known ? was.path === V.logo : true) && was.url) || "";
  function remember() {
    if (was.path !== V.logo) was = { path: V.logo, url: "" }; was.name = V.name; if (!V.logo || lasting(was.url)) keep("학원", was);
    const path = V.logo, url = path && !was.url && making !== path ? logo() : ""; if (!url) return;
    making = path; thumb(url).then((u) => { making = ""; if (V.logo !== path) return; was.url = u; if (lasting(u)) keep("학원", was); tell(); });
  }
  PH.watch(() => { if (known) remember(); });
  async function save(k, v, notice) {
    if (k === "logo") { if (v) return tell(); const r = await PH.off("학원", "logo"); if (!r.ok) notice(r.why); return tell(); }   /* 새 그림은 올릴 때 이미 저장됨 */
    const name = String(v || "").trim(), was = V.name; if (!name) return notice("학원 이름을 적어 주세요"), tell(); if (name === was) return;
    V.name = name; tell(); const r = await call({ op: "setAcademyInfo", name, logo: V.logo || null }).catch(() => null);
    if (!r || !r.ok) { V.name = was; tell(); notice(say(r ? r.why : "net")); }
  }
  return {
    name: () => (known ? V.name : was.name || ""), logo: face, none: () => (known ? !V.logo : was.path === ""), read, watch: (f) => eyes.push(f),
    async open(o) {
      if (!known) await read(); if (!known) return o.notice("학원 정보를 읽지 못했습니다"); if (win) win.close();
      win = subWin(o.home, { title: "학원 정보", note: o.flat ? "" : "모든 관에 똑같이 보입니다", flat: o.flat, rows: ROWS.map((r) => (r.key === "logo" ? Object.assign({ up: (f) => PH.up("학원", "logo", f) }, r) : r)), value: (k) => (k === "logo" ? logo() : V[k]), save: (k, v) => save(k, v, o.notice), notice: o.notice, over: () => { win = null; if (o.over) o.over(); } });
      win.at(o.at); return win;
    },
  };
}
