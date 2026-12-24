// 학부모 보고서를 서버와 이음 — 주소 ?t=<열쇠>&open=report-<id> · class-<클래스 이름>(수강학생에서 염) · letter-YYYY-MM · fee-YYYY-MM. 알림톡의 링크가 이 꼴이라 이름을 바꾸지 않는다.
// 수강료 · 영수증은 이 화면에 없고 먼저 있던 학부모 화면(docs/report)이 그대로 맡는다
import { SERVER } from "../server/address.mjs";
import { start } from "./app.js";
const Q = new URLSearchParams(location.search), t = Q.get("t") || "", open = Q.get("open") || "", fee = (m) => "../../report/?" + new URLSearchParams({ t, open: "fee-" + m });
async function call(body) {
  let r; try { r = await fetch(SERVER.url + "/functions/v1/academy-guardian", { method: "POST", headers: { "content-type": "application/json", apikey: SERVER.key }, body: JSON.stringify(Object.assign({ t }, body)), cache: "no-store", referrerPolicy: "no-referrer" }); } catch (e) { return { status: 0, body: {} }; }
  return { status: r.status, body: await r.json().catch(() => ({})) };
}
if (/^fee-\d{4}-\d{2}$/.test(open)) location.replace(fee(open.slice(4))); else start({ box: document.getElementById("app"), call, open, fee });
