// 예시 학원 외관 그림(관 선택 맞이 칸 바탕). 실제 사진 대신 그린 그림 — 예시 데이터만.
// 실제 납품에서는 원장이 설정 > 기준 정보 > 관 정보에서 관마다 외관 사진을 올린다.
// require('./photos.cjs') → { main, second } : SVG 문자열 / uri(svg) → CSS url()용 data URI

function building({ sky, sky2, sun, wall, wall2, trim, glass, sign, signInk, label, floors, cols, bw, x, ground, tree }) {
  const W = 960, H = 900, gy = 760;
  const bh = floors * 92 + 70, by = gy - bh;
  let win = '';
  for (let f = 0; f < floors; f++) {
    for (let c = 0; c < cols; c++) {
      const wx = x + 34 + c * ((bw - 68) / cols), wy = by + 96 + f * 92, ww = (bw - 68) / cols - 18;
      if (f === floors - 1 && wx < x + bw / 2 + 80 && wx + ww > x + bw / 2 - 80) continue;   // 1층 출입문 자리는 창 없음
      const lit = (f * 7 + c * 3) % 5 === 0;
      win += `<rect x="${wx.toFixed(1)}" y="${wy}" width="${ww.toFixed(1)}" height="58" rx="3" fill="${lit ? '#F6D98B' : glass}" opacity="${lit ? 0.9 : 1}"/>`;
      win += `<rect x="${wx.toFixed(1)}" y="${wy}" width="${ww.toFixed(1)}" height="6" fill="#FFFFFF" opacity="0.18"/>`;
    }
  }
  const trees = tree.map(([tx, s]) => `<g transform="translate(${tx} ${gy}) scale(${s})"><rect x="-6" y="-70" width="12" height="70" fill="#5A4632"/><circle cx="0" cy="-96" r="46" fill="#3E7A4E"/><circle cx="-30" cy="-74" r="32" fill="#4C8B5C"/><circle cx="30" cy="-76" r="34" fill="#36704A"/></g>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky}"/><stop offset="1" stop-color="${sky2}"/></linearGradient>
<linearGradient id="w" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${wall}"/><stop offset="1" stop-color="${wall2}"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#s)"/>
<circle cx="${sun[0]}" cy="${sun[1]}" r="70" fill="#FFF4D6" opacity="0.55"/>
<rect x="0" y="${gy - 160}" width="${W}" height="160" fill="#FFFFFF" opacity="0.06"/>
<rect x="60" y="${gy - 220}" width="150" height="220" fill="#FFFFFF" opacity="0.07"/><rect x="760" y="${gy - 260}" width="170" height="260" fill="#FFFFFF" opacity="0.07"/>
<rect x="${x}" y="${by}" width="${bw}" height="${bh}" fill="url(#w)"/>
<rect x="${x - 10}" y="${by - 14}" width="${bw + 20}" height="18" fill="${trim}"/>
<rect x="${x + 24}" y="${by + 20}" width="${bw - 48}" height="54" rx="6" fill="${sign}"/>
<text x="${x + bw / 2}" y="${by + 57}" text-anchor="middle" font-family="Noto Sans KR, sans-serif" font-size="28" font-weight="700" fill="${signInk}">${label}</text>
${win}
<rect x="${x + bw / 2 - 60}" y="${gy - 96}" width="120" height="96" fill="#2B3540"/><rect x="${x + bw / 2 - 2}" y="${gy - 96}" width="4" height="96" fill="#5B6B7A"/>
<rect x="${x + bw / 2 - 80}" y="${gy - 112}" width="160" height="16" fill="${trim}"/>
<rect x="0" y="${gy}" width="${W}" height="${H - gy}" fill="${ground}"/><rect x="0" y="${gy}" width="${W}" height="10" fill="#FFFFFF" opacity="0.12"/>
${trees}
</svg>`;
}

const main = building({ sky: '#9EC3E6', sky2: '#E3EEF7', sun: [780, 150], wall: '#F1ECE4', wall2: '#D9D1C4', trim: '#8C7B66', glass: '#5F7E99', sign: '#2F4FA8', signInk: '#FFFFFF', label: '새봄학원 본관', floors: 4, cols: 4, bw: 440, x: 470, ground: '#8A8F95', tree: [[410, 1.0], [925, 1.15]] });
const second = building({ sky: '#F2B38A', sky2: '#F8E2C8', sun: [760, 170], wall: '#E8E3DA', wall2: '#C8BFB1', trim: '#5E6B5A', glass: '#6A7F8C', sign: '#1E6B3A', signInk: '#FFFFFF', label: '새봄학원 2관', floors: 5, cols: 3, bw: 360, x: 540, ground: '#7F8580', tree: [[480, 0.95], [935, 1.1]] });
const uri = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
module.exports = { main, second, uri };
