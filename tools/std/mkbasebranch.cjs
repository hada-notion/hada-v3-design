// 기준정보 › 학원정보 = 설정 › 학원정보와 같은 폼 한 장(설정 묶음 화면 Settings.dc.html을 그대로 가져와 처음 칸만 기준정보 0,0으로).
// 원본 저장은 설정(hada-v3-screen-set) 한 곳 — 화면 선언 store:'set'(tools/menus/base/index.cjs). 폼 값·직원 아이콘은 tools/gen-settings-vals.js 한 곳에서.
const fs = require('fs'), path = require('path'), SC = process.argv[2], OUT = process.argv[3];
// 설정 화면은 gen-settings가 만듦 — merge-in은 Std 다시 만들기 뒤에 gen-settings를 돌려 복사본이 낡을 수 있으므로, 같은 생성기를 먼저 돌려 최신 Settings를 읽음(같은 결과를 쓰는 것이라 부작용 없음)
require('child_process').execFileSync(process.execPath, [path.join(__dirname, '..', 'gen-settings.cjs')], { stdio: 'ignore' });
let s = fs.readFileSync(path.join(path.dirname(SC), 'Settings.dc.html'), 'utf8');
if (!/frameInit\(12, 4\)/.test(s)) throw new Error('Settings frameInit 못 찾음');
s = s.replace('frameInit(12, 4)', 'frameInit(0, 0)').replace(/<title>[^<]*<\/title>/, '<title>기준정보 › 학원정보</title>');
fs.writeFileSync(OUT, s); console.log('ok', s.length);
