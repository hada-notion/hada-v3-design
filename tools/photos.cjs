// 예시 학원 외관 그림(관 선택 맞이 칸 바탕). 실제 사진 대신 그린 그림 — 예시 데이터만(실제 학원·상호 없음).
// 실제 납품에서는 원장이 설정 > 기준 정보 > 관 정보에서 관마다 외관 사진을 올린다.
// 맞이 칸 왼쪽은 짙은 덮개가 덮으므로 건물은 오른쪽(x 420~960)에 둔다. 해 질 녘(하늘 노을 + 불 켜진 교실).
// require('./photos.cjs') → { main, second } : SVG 문자열 / uri(svg) → CSS url()용 data URI

const W = 960, H = 900;
const F = "font-family=\"Noto Sans KR, Pretendard, sans-serif\"";

// 같은 그림이 늘 나오도록 고정 난수
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// 겨울 나무 실루엣(가지를 재귀로)
function tree(x, y, len, seed, color, op) {
  const r = rng(seed), lv = {}, wd = {}, q = (v) => Math.round(v);
  const grow = (x0, y0, l, a, w, n) => {
    const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l;
    const mx = (x0 + x1) / 2 + (r() - 0.5) * l * 0.25, my = (y0 + y1) / 2 + (r() - 0.5) * l * 0.25;
    lv[n] = (lv[n] || '') + `M${q(x0)} ${q(y0)}Q${q(mx)} ${q(my)} ${q(x1)} ${q(y1)}`; wd[n] = w;   // 같은 굵기 가지는 path 하나로
    if (n === 0 || l < 6) return;
    const k = n > 5 ? 2 : 2 + (r() < 0.45 ? 1 : 0);
    for (let i = 0; i < k; i++) grow(x1, y1, l * (0.68 + r() * 0.16), a + (i - (k - 1) / 2) * (0.42 + r() * 0.35) + (r() - 0.5) * 0.2, Math.max(w * 0.66, 0.6), n - 1);
  };
  grow(x, y, len, -Math.PI / 2 + (r() - 0.5) * 0.12, len / 9, 8);
  return `<g stroke="${color}" stroke-linecap="round" fill="none" opacity="${op}">${Object.keys(lv).map((n) => `<path d="${lv[n]}" stroke-width="${wd[n].toFixed(1)}"/>`).join('')}</g>`;
}

const cloud = (cx, cy, s, fill, o) => `<g transform="translate(${cx} ${cy}) scale(${s})" opacity="${o}" filter="url(#soft)"><ellipse cx="0" cy="0" rx="130" ry="30" fill="${fill}"/><ellipse cx="-80" cy="8" rx="90" ry="22" fill="${fill}"/><ellipse cx="90" cy="6" rx="100" ry="24" fill="${fill}"/><ellipse cx="10" cy="-16" rx="70" ry="24" fill="${fill}"/></g>`;

const COMMON = `
<filter id="soft" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="9"/></filter>
<filter id="glow" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur in="SourceGraphic" stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14254F"/><stop offset="0.38" stop-color="#2E4C8C"/><stop offset="0.66" stop-color="#8A86B4"/><stop offset="0.84" stop-color="#E9A985"/><stop offset="1" stop-color="#F6C99B"/></linearGradient>
<linearGradient id="lit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE7BE"/><stop offset="1" stop-color="#F4B66E"/></linearGradient>
<linearGradient id="vig" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="#0B1230" stop-opacity="0"/><stop offset="1" stop-color="#0B1230" stop-opacity="0.55"/></linearGradient>`;

// 본관: 올려다본 7층 건물 — 짙은 사선 패널 몸체 + 흰 테 유리 커튼월(노을이 비치고 교실 불이 켜짐) + 나무색 층 띠
function mainBuilding() {
  const r = rng(7);
  let cells = '';
  for (let f = 0; f < 3; f++) {
    const y0 = 349 + f * 175;
    for (let c = 0; c < 6; c++) for (let k = 0; k < 3; k++) {
      const x = 586 + c * 37, y = y0 + 6 + k * 42;
      const on = (f === 0 && c > 0) || (f === 1 && (c + k) % 4 !== 0) || (f === 2 && c < 4 && k > 0);
      if (on && r() < 0.88) cells += `<rect x="${x}" y="${y}" width="37" height="42" fill="url(#lit)" opacity="${(0.55 + r() * 0.4).toFixed(2)}"/>`;
    }
    cells += `<rect x="586" y="${y0 + 8}" width="218" height="3" fill="#FFF6E2" opacity="0.55"/>`;
  }
  let mull = '';
  for (let i = 1; i < 6; i++) mull += `<rect x="${585 + i * 37}" y="303" width="2.5" height="597" fill="#E9E5DE"/>`;
  for (let f = 0; f < 3; f++) for (let k = 1; k < 3; k++) mull += `<rect x="583" y="${355 + f * 175 + k * 42}" width="224" height="2" fill="#E9E5DE" opacity="0.9"/>`;
  const slot = (y, on) => `<rect x="498" y="${y}" width="58" height="12" rx="1" fill="${on ? 'url(#lit)' : '#7E93B8'}" stroke="#D9D3CB" stroke-width="2"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
<defs>${COMMON}
<linearGradient id="wall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2D2C33"/><stop offset="0.85" stop-color="#3A3739"/><stop offset="1" stop-color="#55493F"/></linearGradient>
<linearGradient id="side" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C98E62"/><stop offset="0.5" stop-color="#8E6650"/><stop offset="1" stop-color="#4B3D39"/></linearGradient>
<linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1C3265"/><stop offset="0.45" stop-color="#4C64A0"/><stop offset="0.8" stop-color="#C98F86"/><stop offset="1" stop-color="#5B4C5E"/></linearGradient>
<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9B7356"/><stop offset="1" stop-color="#5E4536"/></linearGradient>
<pattern id="diag" width="34" height="34" patternUnits="userSpaceOnUse"><path d="M0 34 L34 0 M-8 8 L8 -8 M26 42 L42 26" stroke="#FFFFFF" stroke-opacity="0.06" stroke-width="1.5"/></pattern>
<pattern id="slat" width="6" height="40" patternUnits="userSpaceOnUse"><rect width="6" height="40" fill="url(#wood)"/><rect x="5" width="1" height="40" fill="#000000" opacity="0.22"/></pattern>
<radialGradient id="sun" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFE3B0" stop-opacity="0.95"/><stop offset="0.25" stop-color="#FFC27E" stop-opacity="0.55"/><stop offset="1" stop-color="#FF9E6A" stop-opacity="0"/></radialGradient>
<linearGradient id="shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="0.5" stop-color="#FFFFFF" stop-opacity="0.22"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>
<linearGradient id="rim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFC891" stop-opacity="0"/><stop offset="1" stop-color="#FFC891" stop-opacity="0.55"/></linearGradient>
<clipPath id="cw"><rect x="583" y="303" width="224" height="597"/></clipPath>
</defs>
<rect width="${W}" height="${H}" fill="url(#dusk)"/>
<circle cx="900" cy="560" r="300" fill="url(#sun)"/>
${cloud(380, 200, 1.1, '#C7A3B8', 0.5)}${cloud(900, 140, 1.0, '#E7B5A4', 0.55)}${cloud(300, 470, 1.4, '#F2BE9E', 0.45)}
<rect x="830" y="470" width="140" height="430" fill="#4F4650"/><rect x="830" y="470" width="140" height="8" fill="#6C5E62"/>
${[505, 575, 645, 715, 785].map((y, i) => `<rect x="848" y="${y}" width="104" height="38" fill="${i % 2 ? 'url(#lit)' : '#6A6E92'}" opacity="${i % 2 ? 0.7 : 0.6}"/>`).join('')}
<polygon points="760,150 830,178 830,900 760,900" fill="url(#side)"/>
<polygon points="760,150 830,178 830,190 760,164" fill="#FFD9AA" opacity="0.7"/>
<polygon points="470,110 760,80 760,900 470,900" fill="url(#wall)"/>
<polygon points="470,110 760,80 760,900 470,900" fill="url(#diag)"/>
<polygon points="752,81 760,80 760,900 752,900" fill="url(#rim)"/>
<rect x="666" y="130" width="40" height="36" fill="url(#lit)" stroke="#E6E1DA" stroke-width="3"/><rect x="714" y="128" width="40" height="38" fill="#7E93B8" stroke="#E6E1DA" stroke-width="3"/>
<rect x="666" y="236" width="40" height="36" fill="#7E93B8" stroke="#E6E1DA" stroke-width="3"/><rect x="714" y="236" width="40" height="36" fill="url(#lit)" stroke="#E6E1DA" stroke-width="3"/>
<g filter="url(#glow)"><text x="502" y="200" ${F} font-size="66" font-weight="700" fill="#FFF7EA" letter-spacing="2">새봄</text>
<rect x="504" y="214" width="60" height="5" fill="#FFF7EA"/><text x="572" y="221" ${F} font-size="13" font-weight="700" fill="#FFF7EA" letter-spacing="3">ACADEMY</text></g>
${slot(272, true)}${slot(390, false)}${slot(560, true)}${slot(740, true)}
<g clip-path="url(#cw)">
<rect x="583" y="303" width="224" height="597" fill="url(#glass)"/>
${cloud(640, 420, 0.7, '#E7B5A4', 0.35)}${cloud(760, 610, 0.8, '#F2BE9E', 0.3)}
<polygon points="583,520 700,470 700,900 583,900" fill="#2A2440" opacity="0.35"/>
${cells}
<polygon points="600,303 660,303 590,900 583,900 583,420" fill="url(#shine)" opacity="0.8"/>
<polygon points="720,303 762,303 702,900 660,900" fill="url(#shine)" opacity="0.5"/>
</g>
${mull}
<rect x="583" y="303" width="224" height="46" fill="url(#slat)"/>
<rect x="583" y="478" width="224" height="40" fill="url(#slat)"/><rect x="583" y="653" width="224" height="40" fill="url(#slat)"/>
<rect x="583" y="828" width="224" height="40" fill="url(#slat)"/>
${[349, 518, 693, 868].map((y) => `<rect x="583" y="${y - 2}" width="224" height="3" fill="#FFE0B0" opacity="0.8"/>`).join('')}
<rect x="580" y="300" width="230" height="600" fill="none" stroke="#EEEAE3" stroke-width="5"/>
<g filter="url(#glow)"><text x="695" y="504" ${F} font-size="15" font-weight="700" fill="#FFFFFF" text-anchor="middle" letter-spacing="4">SAEBOM ACADEMY</text>
<text x="695" y="681" ${F} font-size="24" font-weight="700" fill="#FFFFFF" text-anchor="middle" letter-spacing="2">새봄학원 본관</text></g>
<circle cx="812" cy="300" r="60" fill="url(#sun)" opacity="0.8"/><circle cx="740" cy="420" r="10" fill="#FFE3B0" opacity="0.35"/><circle cx="700" cy="500" r="18" fill="#FFE3B0" opacity="0.12"/>
${tree(420, 920, 100, 11, '#161A2C', 0.92)}${tree(950, 930, 92, 23, '#1B1F31', 0.9)}${tree(340, 910, 78, 5, '#1E2337', 0.6)}
<rect width="${W}" height="${H}" fill="url(#vig)"/>
</svg>`;
}

// 2관: 정면에서 본 4층 상가 건물 — 짙은 세로 줄눈 패널 + 유리창(몇 칸 교실 불) + 나무색 곡선 옥상 + 1층 따뜻한 상가 + 눈 온 길 · 자동차 불빛
function secondBuilding() {
  let win = '';
  const cols = [470, 530, 600, 660, 740, 800, 870];
  cols.forEach((x, i) => {
    const on = i % 2 === 0;
    win += `<rect x="${x}" y="372" width="34" height="${i % 3 === 1 ? 70 : 92}" fill="${on ? 'url(#lit)' : 'url(#tl)'}" opacity="${on ? 0.92 : 1}" stroke="#E9EEEC" stroke-width="2"/><rect x="${x + 2}" y="374" width="30" height="6" fill="#FFFFFF" opacity="0.3"/>`;
  });
  let store = '';
  for (let i = 0; i < 8; i++) {
    const x = 430 + i * 66, dark = i % 3 === 2;
    store += `<rect x="${x}" y="726" width="60" height="86" fill="${dark ? '#2B3442' : 'url(#warm)'}"/><rect x="${x}" y="726" width="60" height="4" fill="#FFFFFF" opacity="0.6"/>`;
    if (!dark) store += `<ellipse cx="${x + 30}" cy="836" rx="48" ry="12" fill="#FFC77E" opacity="0.4" filter="url(#soft)"/>`;
  }
  const bollard = (x) => `<rect x="${x}" y="842" width="9" height="34" rx="2" fill="#15161A"/><rect x="${x}" y="848" width="9" height="6" fill="#E9C22B"/><rect x="${x}" y="862" width="9" height="5" fill="#E9C22B"/>`;
  const trail = (y, c, o, w) => `<path d="M-20 ${y} C 300 ${y - 6} 640 ${y + 4} 980 ${y - 3}" stroke="${c}" stroke-width="${w}" fill="none" opacity="${o}" filter="url(#glow)"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
<defs>${COMMON}
<linearGradient id="wall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#36343B"/><stop offset="1" stop-color="#2B2A30"/></linearGradient>
<pattern id="rib" width="9" height="20" patternUnits="userSpaceOnUse"><rect width="9" height="20" fill="url(#wall)"/><rect x="8" width="1" height="20" fill="#FFFFFF" opacity="0.07"/><rect x="0" width="1" height="20" fill="#000000" opacity="0.18"/></pattern>
<linearGradient id="tl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8FA6CF"/><stop offset="1" stop-color="#40557E"/></linearGradient>
<linearGradient id="dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3C4A66"/><stop offset="1" stop-color="#1D2534"/></linearGradient>
<linearGradient id="warm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0CC"/><stop offset="1" stop-color="#F0B061"/></linearGradient>
<linearGradient id="woodr" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#B98455"/><stop offset="0.6" stop-color="#E2B37C"/><stop offset="1" stop-color="#F3CC92"/></linearGradient>
<linearGradient id="shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="0.5" stop-color="#FFFFFF" stop-opacity="0.18"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>
<linearGradient id="snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3EEF0"/><stop offset="1" stop-color="#C9C4D2"/></linearGradient>
<radialGradient id="lamp" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFE7B8" stop-opacity="0.9"/><stop offset="1" stop-color="#FFE7B8" stop-opacity="0"/></radialGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#dusk)"/>
${cloud(560, 210, 1.5, '#D6A9B6', 0.7)}${cloud(840, 170, 1.3, '#EDB9A6', 0.75)}${cloud(320, 250, 1.2, '#B79BB8', 0.55)}${cloud(980, 250, 1.2, '#F2C3A3', 0.7)}
<rect x="300" y="380" width="110" height="460" fill="#3E3B48"/>${[410, 470, 530, 590, 650].map((y, i) => `<rect x="314" y="${y}" width="82" height="30" fill="${i % 2 ? 'url(#lit)' : '#5C6384'}" opacity="0.75"/>`).join('')}
<path d="M520 318 C 600 280 680 300 760 282 C 820 270 860 284 905 292 L 905 340 L 520 340 Z" fill="url(#woodr)"/>
${[560, 620, 680, 740, 800, 860].map((x) => `<rect x="${x}" y="296" width="2" height="44" fill="#7A5634" opacity="0.4"/>`).join('')}
<path d="M520 336 L905 336" stroke="#FFE2B0" stroke-width="3" opacity="0.85" filter="url(#glow)"/>
<rect x="415" y="330" width="290" height="14" fill="#1F1E23"/><circle cx="470" cy="344" r="10" fill="#FFE2B0" filter="url(#glow)"/>
<rect x="420" y="340" width="540" height="270" fill="url(#rib)"/>
<rect x="420" y="340" width="540" height="6" fill="#B08A5E"/>
${win}
<rect x="470" y="486" width="34" height="92" fill="url(#tl)" stroke="#E9EEEC" stroke-width="2"/><rect x="530" y="486" width="34" height="92" fill="url(#lit)" opacity="0.9" stroke="#E9EEEC" stroke-width="2"/>
<rect x="620" y="500" width="200" height="66" fill="url(#lit)" opacity="0.88" stroke="#E9EEEC" stroke-width="2"/>${[660, 700, 740, 780].map((x) => `<rect x="${x}" y="500" width="2" height="66" fill="#E9EEEC"/>`).join('')}
<rect x="620" y="508" width="200" height="2" fill="#FFFFFF" opacity="0.5"/>
<rect x="870" y="486" width="34" height="92" fill="url(#tl)" stroke="#E9EEEC" stroke-width="2"/>
<rect x="420" y="610" width="540" height="106" fill="url(#dark)"/>
${[480, 560, 640, 720, 800, 880].map((x) => `<rect x="${x}" y="610" width="2" height="106" fill="#9FB0C6" opacity="0.4"/>`).join('')}
<rect x="420" y="660" width="540" height="2" fill="#9FB0C6" opacity="0.4"/>
<polygon points="470,610 520,610 470,716 440,716" fill="url(#shine)"/><polygon points="760,610 800,610 760,716 730,716" fill="url(#shine)"/>
<g filter="url(#glow)"><text x="930" y="646" ${F} font-size="14" font-weight="500" fill="#FFFFFF" text-anchor="end" letter-spacing="3" opacity="0.95">SAEBOM ACADEMY</text>
<text x="930" y="696" ${F} font-size="42" font-weight="700" fill="#FFFFFF" text-anchor="end" letter-spacing="1">새봄학원 2관</text></g>
<rect x="420" y="716" width="540" height="10" fill="#EDE8E1"/>
${store}
<rect x="420" y="812" width="540" height="10" fill="#E2DCD3"/>
<rect x="0" y="822" width="${W}" height="26" fill="url(#snow)"/><rect x="0" y="822" width="${W}" height="3" fill="#FFFFFF"/>
<rect x="0" y="848" width="${W}" height="52" fill="#2A2C36"/><rect x="0" y="872" width="${W}" height="2" fill="#E9E6DF" opacity="0.35"/>
${trail(860, '#FFE9C4', 0.85, 2.5)}${trail(866, '#FFFFFF', 0.6, 1.5)}${trail(888, '#FF5A4A', 0.8, 2.5)}${trail(894, '#FF7B5E', 0.55, 1.5)}
${[420, 500, 580, 660, 740, 820, 900].map(bollard).join('')}
<rect x="404" y="560" width="5" height="280" fill="#1B1C22"/><path d="M406 562 C 406 548 420 546 432 548" stroke="#1B1C22" stroke-width="4" fill="none"/><rect x="424" y="548" width="18" height="6" rx="2" fill="#1B1C22"/>
<circle cx="433" cy="560" r="40" fill="url(#lamp)"/><ellipse cx="433" cy="836" rx="70" ry="10" fill="#FFE7B8" opacity="0.35" filter="url(#soft)"/>
${tree(455, 832, 82, 31, '#17192A', 0.9)}${tree(330, 840, 74, 9, '#1C1F31', 0.65)}
<rect width="${W}" height="${H}" fill="url(#vig)"/>
</svg>`;
}

const main = mainBuilding();
const second = secondBuilding();
// 가볍게: 큰따옴표 → 작은따옴표, 꼭 필요한 글자만 %로(빈칸·한글은 그대로 — url("…") 안이라 안전)
const uri = (svg) => 'data:image/svg+xml;charset=utf-8,' + svg.replace(/"/g, "'").replace(/\s+/g, ' ').replace(/[%#<>{}&?]/g, encodeURIComponent);
module.exports = { main, second, uri };
