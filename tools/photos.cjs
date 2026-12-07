// 예시 학원 외관 그림(관 선택 맞이 칸 바탕) — 웹툰 풍 그림(대표 261208), 원본 파일 project/img/branch-*.webp.
// 예시 데이터만: 간판은 "새봄학원", 다른 가게 간판 글자는 흐리게 처리함.
// 실제 납품에서는 원장이 설정 > 기준 정보 > 관 정보에서 관마다 외관 사진을 올린다.
// require('./photos.cjs') → { main, second } : data URI / uri(x) → 그대로(이전 호출 모양 유지)
const fs = require("fs"), path = require("path");
const img = (n) => "data:image/webp;base64," + fs.readFileSync(path.join(__dirname, "..", "project", "img", n)).toString("base64");
const main = img("branch-main.webp");
const second = img("branch-2.webp");
const uri = (x) => x;
module.exports = { main, second, uri };
