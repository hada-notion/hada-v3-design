C = (function(){ 
class Component extends DCLogic {
  static { __HM(this,[0,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,266,267,268,269,270,271,272,273,274,275,276,277,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297,298,299,300,301,302,303,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,322,323,324,325,326,327,328,329,330,331,332,333,334,335,336,337,338,339,340,341,342,343,344,345,346,347,348,349,350,351,352,353,354,355,356,357,358,359,360,361,362,363,364,365,366,367,368,369,370,371,372,373,374,375,376,377,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,396,397,398,399,400,401,402,403,404,405,406,407,408,409,410,411,412,413,414,415,416,417,418,419,420,421,422,423,424,425,426,427,428,429,430,431,432,433,434,435,436,437,438,439,440,441,442,443,444,445,446,447,448,449,450,451,452,453,454,455,456,457,458,459,460,461,462,463,464,465,466,467,468,469,470,471,472,473,474,475,476,477,478,479,480,481,482,483,484,485,486,487,488,489,490,491,492,493,494,495,496,497,498,499,500,501,502,503,504,505,506,508,509,510,511,512,513,514,515,516,517,518,519,520,521,522,523,524,525,526,527,528,529,530,531,532,533,534,535,536,537,538,539,540,541,542,543,544,545,546,547,548,549,550,551,552,553,554,555,556,557,558,559,560,561,562,563,564,565,566,567,568,569,570,571,572,573,574,575,576,577,578,579,580,581,582,583,584,585,586,587,588,589,590,591,592,593,594,595,596,597,598,599,600,601,602,603,604,605,606,607,608,609,610,611,612,613,614,615,616,617,618,619,620,621,622,623,624,625,626,627,628,629,630,631,632,633,634,635,636,637,638,639,640,641,642,643,644,645,646,647,648,649,650,651,652,653,654,655,656,657,658,659,660,661,662,663,664,665,666,667,668,669,670,671,672,673,674,675,676,677,678,679,680,681,682,683,684,685,686,687,688,689,690,691,692,693,694,695,696,697,698,699,700,701,702,703,704,705,706,707,708,709,710,711,712,713,714,715,716,717,718,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735,736,737,738,739,740,741,742,743,744,745,746,747,748,749,750,751,752,753,754,755,756,757,758,759,760,761,762,763,764,765,766,767,768,769,770,771,772,773,774,775,776,777,778,779,780,781,782,783,784,785,786,787,788,789,790,791,792,793,794,795,796,797,798,799,800,801,802,803,804,805,806,807,808,809,810,811,812,813,814,815,816,817,818,819,820,821,822,823,824,825,826,827,828,829,830,831,832,833,834,835,836,837,838,839,840,841,842,843,844,845,846,847,848,849,850,851,852,853,854,855,856,857,858,859,860,861,862,863,864,865,866,867,868,869,870,871,872,873,874,875,876,877,878,879,880,881,882,883,884,885,886,887,888,889,890,891,892,893,894,895,896,897,898,899,900,901,902,903,904,905,906,907,908,909,910,911,912,913,914,915,916,917,918,919,920,921,922,923,924,925,926,927,928,929,930,931,932,933,934,935,936,937,938,939,940,941,942,943,944,945,946,947,948,949,950,951,952,953,954,955,956,957,958,959,960,961,962,963,964,965,966,967,968,969,970,971,972,973,974,975,976,977,978,979,980,981,982,983,984,985,986,987,988,989,990,991,992,993,994,995,996,997,998,999,1000,1001,1002,1003,1004,1005,1006,1007,1008,1009,1010,1011,1012,1013,1014,1015,1016,1017,1018,1019,1020,1021,1022,1023,1024,1025,1026,1027,1028,1029,1030,1031,1032,1033,1034,1035,1036,1037,1038,1039,1040,1041,1042,1043,1044,1045,1046,1047,1048,1049,1050,1051,1052,1053,1054,1055,1056,1057,1058,1059,1060,1061,1062,1063,1064,1065,1066,1067,1068,1069,1070,1071,1072,1073,1074,1075,1076,1077,1078,1079,1080,1081,1082,1083,1084,1085,1086,1087,1088,1089,1090,1091,1092,1093,1094,1095,1096,1097,1098,1099,1100,1101,1102,1103,1104,1105,1106,1107,1108,1109,1110,1111,1112,1113,1114,1115,1116,1117,1118,1119,1120,1121,1122,1123,1124,1125,1126,1127,1128,1129,1130,1131,1132,1133,1134,1135,1136,1137,1138,1139,1140,1141,1142,1143,1144,1145,1146,1147,1148,1149,1150,1151,1152,1153,1154,1155,1156,1157,1158,1159,1160,1161,1162,1163,1164,1165,1166,1167,1168,1169,1170,1171,1172,1173,1174,1175,1176,1177,1178,1179,1180,1181,1182,1183,1184,1185,1186,1187,1188,1189,1190,1191,1192,1193,1194,1195,1196,1197,1198,1199,1200,1201,1202,1203,1204,1205,1206,1207,1208,1209,1210,1211,1212,1213,1214,1215,1216,1217,1218,1219,1220,1221,1222,1223,1224,1225,1226,1227,1228,1229,1230,1231,1232,1233,1234,1235,1236,1237,1238,1239,1240,1241,1242,1243,1244,1245,1246,1247,1248,1249,1250,1251,1252,1253,1254,1255,1256,1257,1258,1259,1260,1261,1262,1263,1264,1265,1266,1267,1268,1269,1270,1271,1272,1273,1274,1275,1276,1277,1278,1279,1280,1281,1282,1283,1284,1285,1286,1287,1288,1289,1290,1291,1292,1293,1294,1295,1296,1297,1298,1299,1300,1301,1302,1303,1304,1305,1306,1307,1308,1309,1310,1311,1312,1313,1314,1427,1428,1337,1338,1339,1340,1341,1342,1343,1344,1345,1346,1347,1348,1349,1350,1351,1352,1353,1354,1355,1356,1357,1358,1359,1360,1429,1430,1431,1432,1433,1434,1435,1436,1437,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,1315,1316,1317,1318,1319,1320,1321,1322,1323,1324,1325,1326,1327,1328,1438,1439,1440,1441,1442,1443,1444,1445,1446,1447,1448,1449,1450,1451,1452,1453,1454,1455,1456,1457,1458,1459,1460,1461,1462,1463,1464,1465,1466,1467,1468,1469,1470,1471,1472,1473,1474,1475,1476,1477,1478,1479,1480,1481,1482,1483,1484,1485,1486,1487,1488,1489,1490,1491,1492,1493,1494,1495,1496,1497,1498,1499]); }
  constructor(props) { super(props); this.state = Object.assign({ wide: true, rf: 0 }, { tab: 0, row: 0, dtab: 0 });  this.frameInit(5, 1); }
  optGroup(a, x) { return typeof this.optGrpDecl === 'function' ? this.optGrpDecl(a, x) : ''; }
  calOpsKind(k, name) { if (this.kindNew) return this.kindNew(k, name); const m = { '행사': '학원 행사', '학원': '학원 행사', '휴원': '학원 휴원', '회의': '직원 회의', '할 일': '할일', '기타': '할일', '학사': '학원 행사', '수업': '학원 행사' }, n = String(name || ''); if (/휴원|휴무/.test(n) && !k) return '학원 휴원'; return m[k] || k || '할일'; }
  calSrc_운영() {
    const X = this.calLx('cal') || {}, del = X.del || {}, ED = X.ed || {}, D = this.calOpsSeed(); (X.add || []).forEach((a) => { if (a && !a.draft) D.push(Object.assign({}, a)); }); if (this.dupFix) this.dupFix(D, X);
    const hm = (t) => { const m = String(t || '').match(/(\d{1,2}):(\d{2})/); return m ? +m[1] + (+m[2]) / 60 : null; }, out = [];
    D.forEach((r0) => { if (this.isDel && this.isDel(r0, del)) return; const r = Object.assign({}, r0, ED[this.rowKey ? this.rowKey(r0) : r0.k0] || {}), kd = this.calOpsKind(r.kind, r.name); if (kd === '테스트') return; const p = this.calPd(r.date); if (!p) return; const q = this.calPd(r.end), s = hm(r.st), e = hm(r.et);
      out.push({ t: r.name, d0: p.d, d1: q && q.d > p.d ? q.d : null, s, e: s != null && e != null && e > s ? e : null, key: this.rowKey ? this.rowKey(r0) : r.k0, who: r.who || '', room: r.place || '', scope: {}, imp: /휴원/.test(kd), sb: kd, col: '날짜', sum: this.calSum(r.memo || '') }); }); return out; }
  calSrc_공지() { return this.calScr('notestd', { date: '날짜', rec: true, ok: (a, v) => v('종류') === '공지', who: '작성자', sum: '내용' }); }
  calSrc_시즌() { return this.calScr('seasonstd', { date: '시작일', end: '끝일', title: (a) => a.name + ' 시즌' }); }
  calSrc_기록장() { return this.calScr('notestd', { date: '날짜', rec: true, ok: (a, v) => v('종류') !== '공지', who: '작성자', stu: '관련 학생', sb: (a, v) => v('종류') || '기타', sum: '내용' }); }
  calSrc_휴가결재() { return this.calScr('leavestd', { date: '결재한 때', rec: true, who: '결재자', title: (a, v) => (v('직원') || a.name) + ' ' + (v('종류') || '휴가') + ' ' + (a.status || '결재') }); }
  calSrc_입사() { return this.calScr('staffstd', { date: '입사일', rec: true, title: (a) => a.name + ' 입사' }); }
  calSrc_과제() { const sum = (a, v) => [v('클래스'), v('범위')].filter(Boolean).join(' · '); return [].concat(this.calScr('taskstd', { date: '출제일', title: (a) => a.name + ' 출제', sum }), this.calScr('taskstd', { date: '마감일', title: (a) => a.name + ' 마감', sum })); }
  calSrc_학습기록() { return this.calScr('slogstd', { date: '날짜', rec: true, stu: '학생', title: (a, v) => (v('학생') || '') + ' 학습기록', sum: '내용' }); }
  calSrc_청구() { if (this.calFin('청구서') < 1) return []; const out = []; this.calBills().forEach((x) => { const p = x && this.calPd(x.at); if (!p) return; out.push({ t: (x.name || '') + ' 청구' + (x.mon ? ' · ' + x.mon : ''), d0: p.d, d1: null, s: null, e: null, key: x.id, who: '', scope: x.name ? { 학생: [x.name] } : {}, imp: false, rec: true, col: '청구일', sum: [x.cls, x.amt ? this.calWon(x.amt) : '', x.st].filter(Boolean).join(' · ') }); }); return out; }
  calSrc_납부전() {
    if (this.calFin('청구서') < 1) return []; const out = []; this.calBills().forEach((b) => { if (!b || !b.name || b.st !== '확정') return; const p = this.calPd(b.at); if (!p) return; out.push({ t: b.name + ' 납부 전 · ' + this.calWon(b.amt), d0: p.d, d1: null, s: null, e: null, key: b.id, who: '', scope: { 학생: [b.name] }, imp: true, sb: '납부 전', col: '청구일', sum: [b.cls, b.mon].filter(Boolean).join(' · ') }); }); return out; }
  calSrc_수입() {
    if (this.calFin('결제') < 1) return []; return this.calScr('paystd', { date: '결제일', rec: true, who: '처리자', ok: (a, v) => v('종류') === '결제 완료' || v('종류') === '환불', title: (a, v) => (a.name || '학생') + (v('종류') === '환불' ? ' 환불 · ' : ' 입금 · ') + this.calWon(v('금액')), sum: (a, v) => [v('청구서'), v('결제 방법')].filter(Boolean).join(' · ') }).map((x) => Object.assign(x, { scope: { 학생: [x.t.split(' ')[0]] } })); }
  calSrc_지출() { if (this.calFin('비용') < 1) return []; return this.calScr('coststd', { date: '지출일', rec: true, who: '담당', title: (a, v) => a.name + ' · ' + this.calWon(v('금액')), sum: (a, v) => [v('구분'), v('결제 수단')].filter(Boolean).join(' · ') }); }
  calSrc_보낼보고서() {
    return this.calScr('reportstd', { date: '기간', ok: (a, v) => (a.status === '주간' || a.status === '월간') && v('진행') !== '발송 완료', who: '작성자', stu: '학생', title: (a, v) => (v('학생') || a.name || '보고서') + ' ' + a.status + ' 보고서 (' + (v('진행') || '') + ')' }).map((x, i, L) => { const d = x.d0, u = /주간/.test(x.t) ? 'w' : 'm'; return Object.assign(x, { d0: u === 'w' ? new Date(d.getFullYear(), d.getMonth(), d.getDate() + 6) : new Date(d.getFullYear(), d.getMonth() + 1, 0), col: '기간' }); }); }
  calSrc_보낼통신문() { const out = []; (this.calLxRows('letterstd') || []).forEach((r) => { if (r.status === '발송됨') return; let v = (n) => { try { return this.calCol('letterstd', r, n); } catch (e) { return ''; } }; const m = /^(\d{4})[.-](\d{1,2})/.exec(String(v('달') || '')); if (!m) return; out.push({ t: (r.name || '가정통신문') + ' (' + (v('대상') || '전체') + ')', d0: new Date(+m[1], +m[2] - 1, 1), d1: null, s: null, e: null, key: r.nid, who: v('작성자') || '', scope: {}, imp: false, col: '달', sum: '' }); }); return out; }
  calSrc_보낼계획() { return this.calScr('planstd', { date: '기간', ok: (a) => a.status !== '공개', who: '강사', title: (a, v) => (v('클래스') || '') + ' 학습계획 ' + (v('주차') || '') }); }
  calSrc_보낼수료() { return this.calScr('certstd', { date: '수료일', ok: (a) => a.status === '발송 전', who: '작성자', title: (a) => (a.name || '학생') + ' 수료보고서' }); }
  calSrc_보고서() { return this.calScr('reportstd', { date: '발송일', rec: true, stu: '학생', who: '작성자', sum: '내용' }); }
  calSrc_발송기록() { const L = this.calLs('hada-v3-sent') || [], out = []; (Array.isArray(L) ? L : []).forEach((x) => { const p = x && this.calPd(x.at); if (!p) return; const stu = (x.stu || []).filter(Boolean); out.push({ t: (stu[0] || x.to || '받는 사람 없음') + ' ' + (x.kind || '발송') + (x.ok === false ? ' 실패' : ''), d0: p.d, d1: null, s: p.s, e: null, key: x.id, who: x.by || '', scope: { 학생: stu }, imp: false, rec: true, col: '발송일시', sum: this.calSum(x.body), c: x.ok === false ? this.optClr('빨강') : null }); }); return out; }
  calSchKinds() { let L = []; try { L = this.optRows('학사일정 구분', true).map((x) => String(x.n)); } catch (e) { L = []; } return L.length ? L : ['시험', '방학', '학교 행사', '학교 휴업']; }
  calSrc_학사() {
    let L = []; try { L = JSON.parse(localStorage.getItem('hada-v3-schools') || '[]') || []; } catch (e) { L = []; } const out = [], IMP = /시험|방학|소풍|휴무|축제|학교 행사|단축|개교기념/;
    const K = this.calSchKinds();
    L.filter((sc) => sc && sc.inUse !== false).forEach((sc) => (sc.events || []).forEach((ev) => { const d0 = this.dParse(ev.on), d1 = this.dParse(ev.end); if (!d0) return; const kd = K.includes(ev.kind) ? ev.kind : '학교 행사'; out.push({ t: sc.name + ' ' + ev.name, d0, d1: d1 && d1 > d0 ? d1 : null, s: null, e: null, key: 'sc:' + sc.id + ':' + ev.id, scope: { 학교: [sc.name] }, ek: kd, sb: kd, imp: IMP.test(kd) || IMP.test(ev.name || '') }); })); return out; }
  calSrc_상담() {
    let L = []; try { const o = JSON.parse(localStorage.getItem('hada-v3-rec') || 'null'); L = (o && o.L) || []; } catch (e) { L = []; } const out = [];
    L.forEach((x) => { if (!x || x.kind !== '상담' || x.st === '취소') return; const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{1,2}):(\d{2})/.exec(x.at || ''); if (!m) return; const stu = (x.stu || []).filter(Boolean), s0 = +m[4] + (+m[5]) / 60;
      const stp = (y) => (y.step === '수강 예정' ? '오리엔테이션' : (y.step || '')); out.push({ t: (stu[0] || '학생 없음') + ' ' + (stp(x) || (x.sub === '학부모 상담' ? '학부모 상담' : '상담')), d0: new Date(+m[1], +m[2] - 1, +m[3]), d1: null, s: s0, e: null, key: x.id, who: x.by || '', scope: { 학생: stu }, imp: false, tp: x.step ? '신규문의' : '', stage: stp(x), sb: stp(x) || (x.sub === '학부모 상담' ? '학부모 상담' : '학생 상담') }); }); return out; }
  calSrc_테스트() {
    const pd = (s) => { const m = /^(\d{4})[.-](\d{1,2})[.-](\d{1,2})/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
    const v = (a, n) => this.calCol('examstd', a, n);
    return this.calLxRows('examstd').filter((a) => a && a.name && pd(v(a, '날짜'))).map((a) => ({ t: a.name + (a.status === '채점 중' ? ' 채점 중' : ''), d0: pd(v(a, '날짜')), d1: null, s: null, e: null, key: a.nid, who: '', scope: { 클래스: v(a, '대상 클래스') ? [v(a, '대상 클래스')] : [] }, imp: false, sb: v(a, '대상 클래스') || '테스트' })); }
  calSrc_수업() {
    if (typeof localStorage === 'undefined') return []; const hm = (t) => { const m = String(t || '').match(/(\d{1,2}):(\d{2})/); return m ? +m[1] + (+m[2]) / 60 : null; }, f2 = (n) => (n < 10 ? '0' : '') + n, ymd = (d) => d.getFullYear() + '-' + f2(d.getMonth() + 1) + '-' + f2(d.getDate()), n0 = new Date(), T = new Date(n0.getFullYear(), n0.getMonth(), n0.getDate()), DW = '일월화수목금토', out = [];
    let NM = {}, TT = []; try { NM = JSON.parse(localStorage.getItem('hada-v3-cls') || '{}') || {}; } catch (e) { NM = {}; } TT = this.calTT();
    const CP = ['파랑', '주황', '초록', '보라', '분홍', '갈색', '노랑'].map((n) => this.optClr(n)).filter(Boolean), hs = (t) => { let h = 0; String(t || '').split('').forEach((ch) => { h = (h * 31 + ch.charCodeAt(0)) >>> 0; }); return h; };
    const tch = {}, ccl = {}; try { this.calLxRows('clsstd').forEach((c) => { tch[c.nid || c.name] = c.tch || ''; const nm = NM[c.nid] || c.name; ccl[c.nid || c.name] = (c.colorN && this.optClr(c.colorN)) || (nm ? [this.clsFill(nm), this.valMake('dot', nm).cdot] : null); }); } catch (e) { }
    let ENR = [], SID = {}; try { ENR = this.attEnr ? this.attEnr() : []; SID = this.attStuIds ? this.attStuIds() : {}; } catch (e) { ENR = []; }
    for (let o = -60; o <= 120; o++) { const d = new Date(T.getFullYear(), T.getMonth(), T.getDate() + o), k = ymd(d);
      TT.forEach((x) => { if (!x || DW[d.getDay()] !== x.day || (x.from && k < x.from) || (x.to && k > x.to)) return; const s = hm(x.s), e = hm(x.e); if (s == null) return; const sk = (x.skip || []).includes(k.replace(/-/g, '.'));
        out.push(Object.assign({ t: (sk ? '휴강 · ' : '') + (NM[x.cls] || x.cls) + ((x.tch || tch[x.cls]) ? ' · ' + (x.tch || tch[x.cls]) : ''), skip: sk, sb: NM[x.cls] || x.cls, d0: d, d1: null, s, e: e != null && e > s ? e : s + 1, key: x.k || x.cls, who: x.tch || tch[x.cls] || '', room: x.room || '', c: ccl[x.cls] || (NM[x.cls] ? [this.clsFill(NM[x.cls]), this.valMake('dot', NM[x.cls]).cdot] : (CP.length ? CP[hs(x.cls) % CP.length] : null)), scope: {}, imp: false }, (o <= 0 && !sk ? { student: ENR.filter((r) => r.f['클래스'] === x.cls && (!this.attInSlot || this.attInSlot(r, x)) && this.attOnDay(r.f, k, r.pz)).map((r) => SID[r.f['학생']]).filter((v, i, L) => v && L.indexOf(v) === i) } : {}))); }); }
    return out; }
  calSrc_근무() {
    if (typeof localStorage === 'undefined') return []; const f2 = (n) => (n < 10 ? '0' : '') + n, hm = (t) => { const m = String(t || '').match(/(\d{1,2}):(\d{2})/); return m ? +m[1] + (+m[2]) / 60 : null; }, pk = (t) => { const m = /^(\d{4})[.-](\d{1,2})[.-](\d{1,2})/.exec(t || ''); return m ? m[1] + '-' + f2(+m[2]) + '-' + f2(+m[3]) : ''; }, DW = '일월화수목금토', n0 = new Date(), T = new Date(n0.getFullYear(), n0.getMonth(), n0.getDate()), out = [];
    let SH = [], LV = []; try { SH = ((JSON.parse(localStorage.getItem('hada-v3-shift') || '{}') || {}).L) || []; } catch (e) { SH = []; } LV = this.calLeaveL();
    for (let o = -60; o <= 120; o++) { const d = new Date(T.getFullYear(), T.getMonth(), T.getDate() + o), k = d.getFullYear() + '-' + f2(d.getMonth() + 1) + '-' + f2(d.getDate());
      SH.forEach((x) => { if (!x || DW[d.getDay()] !== x.day) return; const f0 = pk(x.from), t0 = pk(x.to); if ((f0 && k < f0) || (t0 && k > t0)) return; const s = hm(x.s), e = hm(x.e); if (s == null) return;
        if (LV.some((l) => l.who === x.who && pk(l.s) && pk(l.s) <= k && k <= (pk(l.e) || pk(l.s)))) return;
        out.push({ t: (x.who || '직원') + ' ' + (x.s || '') + (x.e ? '–' + x.e : ''), d0: d, d1: null, s, e: e != null && e > s ? e : s + 1, key: x.k || x.who, who: x.who || '', room: '', scope: {}, imp: false, sb: '근무' }); }); }
    return out; }
  calSrc_할일() {
    return this.calScr('todostd', { date: '마감일', who: '담당', stu: '관련 학생', title: (a) => a.name + (a.status === '완료' ? ' (완료)' : ''), sb: (a) => (a.status === '완료' ? '완료' : '진행 중'), sum: '내용' }); }
  calSrc_휴가() {
    const L = this.calLeaveL(); const out = [], pd = (t) => { const m = /^(\d{4})[.-](\d{1,2})[.-](\d{1,2})/.exec(t || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
    L.forEach((x) => { const d0 = pd(x.s); if (!d0) return; const d1 = pd(x.e);
      out.push({ t: (x.who || '직원') + (x.kind ? ' ' + x.kind : ' 휴가'), d0, d1: d1 && d1 > d0 ? d1 : null, s: null, e: null, key: x.id, who: x.who || '', scope: {}, imp: false, sb: x.kind || '휴가' }); }); return out; }
  calSrc_휴원() {
    let L = []; try { L = ((JSON.parse(localStorage.getItem('hada-v3-enrrows') || '{}') || {}).L) || []; } catch (e) { L = []; } const out = [], pd = (t) => { const m = /^(\d{4})[.\/-](\d{1,2})[.\/-](\d{1,2})/.exec(t || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }, T0 = new Date(), TD = new Date(T0.getFullYear(), T0.getMonth(), T0.getDate());
    L.forEach((x) => { if (!x || !x.who || !Array.isArray(x.pz)) return; x.pz.forEach((q, i) => { const d0 = pd(q && q.from); if (!d0) return; let d1 = pd(q.to); if (!d1) d1 = TD > d0 ? TD : null; out.push({ t: x.who + ' 휴원', d0, d1: d1 && d1 > d0 ? d1 : null, s: null, e: null, key: String(x.id || '') + '#' + i, who: '', scope: { 학생: [x.who] }, imp: false, sb: x.cls ? '휴원 · ' + x.cls : '휴원' }); }); }); return out; }
  calSrc_문의() {
    let L = []; try { const o = JSON.parse(localStorage.getItem('hada-v3-inq') || 'null'); L = (o && o.L) || []; } catch (e) { L = []; } const out = [], pd = (t) => { const m = /^(\d{4})[.-](\d{1,2})[.-](\d{1,2})/.exec(t || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
    L.forEach((x) => { if (!x || !x.name) return; const d0 = pd(x.date); if (!d0) return; out.push({ t: x.name + (x.st === '등록예정' ? ' 등록예정' : ' 문의'), d0, d1: null, s: null, e: null, key: x.id, who: x.who || '', scope: { 학생: [x.name] }, imp: false, sb: x.st === '등록예정' ? '등록예정' : '문의일' }); }); return out; }
  calSrc_등록() {
    const o = this.calLs('hada-v3-enr'), L = (o && o.lx && o.lx.bx) || [], out = [];
    L.forEach((x) => { const f = (x && x.f) || {}; if (!f['학생']) return; const nm = f['학생'] + (f['클래스'] ? ' · ' + f['클래스'] : ''), st = { 학생: [f['학생']] }, a = this.calPd(f['수강 시작일']), b = this.calPd(f['퇴원일']);
      if (a) out.push({ t: nm + ' 수강 시작', d0: a.d, d1: null, s: null, e: null, key: x.id, who: '', scope: st, imp: false, sb: '등록', rec: true, col: '수강 시작일', sum: '' });
      if (b) out.push({ t: nm + ' 수강 종료', d0: b.d, d1: null, s: null, e: null, key: x.id, who: '', scope: st, imp: false, sb: '종료', rec: true, col: '퇴원일', sum: f['퇴원 사유'] || '' }); }); return out; }
  srvCss(extra) { if (typeof document === 'undefined' || !document.head) return; let el = document.getElementById('srv-css'); if (!el) { el = document.createElement('style'); el.id = 'srv-css'; document.head.appendChild(el); }
    const t = '[role="status"] button:empty{display:none!important}' + (extra || ''); if (el.textContent !== t) el.textContent = t; }
  static { this.srvWrap({ dataLoading(o) { return this.srvLoading ? this.srvLoading() : this.state.srvRows === undefined; } }); }
  static srvWrap(map) {
    const P = this.prototype;
    Object.keys(map).forEach((k) => { const o = P[k], f = map[k]; if (typeof o !== 'function') throw new Error('srvWrap: ' + k + ' 없음');
      P[k] = function (...a) { return this.srvOn() ? f.apply(this, [o].concat(a)) : o.apply(this, a); }; });
  }
  static srvCommon() {
    return {
      brName(o, i) { const b = this.srvBrs()[i]; return b ? b.name : undefined; },
      libAct(o, act, list, opt) {
        const R = this.srvActRows(list), names = R.map((r) => r.name);
        if (act === 'del') { if (!(opt && opt.cf) && this.actAsk && this.actAsk(act, list, R)) return; const sp = this.srvTrashRows ? this.srvTrashRows(names, R) : null;
          if (!sp) { this.setState({ mm: null }); this.notice('이 화면은 아직 서버에서 휴지통으로 옮기지 않습니다 · 인자 확인 필요'); return; }
          if (!sp.ids.length) return o.call(this, act, list, opt);
          const sel = Object.assign({}, this.state.sel || {}); names.forEach((nm) => { delete sel[nm]; }); R.forEach((r) => { delete sel[this.rowKey(r)]; });
          this.setState({ mm: null, sel, row: -1, none: true, aside: false }); this.srvTrash(sp.t, sp.ids, (names.length === 1 ? "'" + names[0] + "'" : names.length + '개') + ' · 휴지통으로 이동했습니다'); return; }
        if (act === 'dup') { this.setState({ mm: null }); if (this.srvDupRows && this.srvDupRows(names, R)) return; this.notice('이 화면은 아직 서버에서 복제하지 않습니다 · 인자 확인 필요'); return; }
        return o.call(this, act, list, opt); },
      renderVals(o) { return this.srvEmpty(o.call(this)); },
    };
  }

  libSrvFlush(msg) {
    if (!this.srvOn() || this._libFl) return null;
    const X = this.libLx() || {}, ED = X.ed || {}, MV = X.mv || {}, DEL = X.del || {}, ADD = (X.add || []).filter((a) => a && a.nid && !DEL['nid:' + a.nid] && !DEL[a.nid]), DUP = X.dup || [], isS = (k) => String(k).indexOf('srv:') === 0;
    if (!Object.keys(ED).length && !Object.keys(MV).length && !Object.keys(DEL).length && !ADD.length && !DUP.length) return null;
    const base = {}; (this.state.srvRows || []).forEach((x) => { base['srv:' + x.row] = x; });
    const SJ = this.libSrvSubj(), jobs = [], steps = [], skip = [], no = (t) => { if (skip.indexOf(t) < 0) skip.push(t); }, tx = (v) => String(v == null ? '' : v).trim();
    const subj = (id, name, old) => { const sid = name ? SJ[name] : null; if (name && !sid) { no('과목(서버 과목 목록에 없는 이름)'); return; } steps.push(() => this.srvCall({ op: 'edit', src: { t: 'books', id, c: 'subject_id' }, value: sid, expect: old || null })); };
    const extra = (e) => { if (tx(e.grade)) no('학년'); if (this.libClsIds(e.cls).length) no('사용 클래스'); if ((Array.isArray(e.sch) ? e.sch : this.libSchIds(e.sch)).length) no('사용 학교'); if (this.libBrIds(e.br).length) no('관'); if ('unitNames' in e && !e.nid) no('목차'); };
    Object.keys(ED).concat(Object.keys(MV).filter((k) => !ED[k])).filter(isS).forEach((k) => { const x = base[k]; if (!x) return; const K = x.cells || {}, T = (c) => this.srvT(K[c]), e = ED[k] || {};
      const put = (col, val) => { if (K[col] && K[col].src) jobs.push({ c: K[col], col, val }); else no(col); };
      if ('name' in e && tx(e.name) && tx(e.name) !== T('이름')) put('이름', tx(e.name));
      if ('bk' in e && this.libSrvKind(e.bk) !== this.libSrvKind(T('종류'))) put('종류', this.libSrvKind(e.bk));
      if ('units' in e && tx(e.units) !== T('전체단원')) put('전체단원', tx(e.units) === '' ? null : tx(e.units));
      if ('unit' in e && tx(e.unit) && tx(e.unit) !== (T('단위') || 'n단원') && tx(e.unit).replace(/^n(?=.)/, '') !== T('단위')) put('단위', tx(e.unit).replace(/^n(?=.)/, ''));
      if ('pub' in e && tx(e.pub) !== T('출판사')) put('출판사', tx(e.pub) || null);
      if ('isbn' in e && tx(e.isbn) !== T('ISBN13')) put('ISBN13', tx(e.isbn) || null);
      if ('kind' in e && tx(e.kind) !== T('유형')) put('유형', tx(e.kind) || null);
      if ('subject' in e && tx(e.subject) !== T('과목')) subj(x.row, tx(e.subject), T('과목id'));
      if (Number(e.price) > 0) no('정가'); extra(e);
      if (MV[k]) { const on = MV[k] !== '보관'; if (on !== (T('사용') !== 'false')) put('사용', on ? 'true' : 'false'); } });
    const ids = Object.keys(DEL).filter(isS).map((k) => k.slice(4)); if (DUP.length) no('복제');
    if (ids.length) { this.setState({ srvRows: (this.state.srvRows || []).filter((x) => ids.indexOf(String(x.row)) < 0) }); steps.push(() => this.srvCall({ op: 'trash', items: ids.map((id) => ({ t: 'books', id })) })); }
    const done = {}, U = (u) => { u = tx(u); return u.indexOf('n') === 0 && u.length > 1 ? u.slice(1) : u; };
    ADD.forEach((a0) => { const a = Object.assign({}, a0, ED[a0.nid] || {}, MV[a0.nid] ? { status: MV[a0.nid] } : {}), nm = tx(a.name); if (!nm) return; extra(a);
      const names = (a.unitNames || []).map(tx).filter(Boolean), v = { title: nm, kind: this.libSrvKind(a.bk) }, u = U(a.unit), sj = tx(a.subject);
      if (tx(a.isbn)) v.isbn13 = tx(a.isbn); if (tx(a.pub)) v.publisher = tx(a.pub); if (u) v.unit = u; if (!names.length && tx(a.units) !== '') v.units = tx(a.units); if (tx(a.kind)) v.book_type = tx(a.kind); if (a.status === '보관') v.in_use = 'false';
      if (sj) { if (SJ[sj]) v.subject_id = SJ[sj]; else no('과목(서버 과목 목록에 없는 이름)'); }
      if (Number(a.charge) > 0) no('교재비 항목'); if (Number(a.price) > 0) no('정가');
      const items = [{ t: 'books', as: 'b', values: v }].concat((!u || u === '단원') ? names.map((n, i) => ({ t: 'book_units', values: { book_id: '$b', ord: String(i + 1), name: n.slice(0, 100) } })) : []);
      steps.push(() => this.srvCall({ op: 'create', items }).then((r) => { if (r && r.ok) done[a0.nid] = 1; return r; })); });
    const after = (r) => { if (r && r.ok) return; const lost = ADD.filter((x) => !done[x.nid]); if (!lost.length) return; const L = JSON.parse(JSON.stringify(this.libLx() || {})); L.add = (L.add || []).concat(lost); this.setState({ lx: L }); };
    const L2 = Object.assign({}, X, { ed: {}, mv: {}, del: {}, dup: [], add: [] }), tail = skip.length ? ' · ' + skip.join(' · ') + ' 값은 아직 서버에 저장하지 않습니다' : '';
    if (!jobs.length && !steps.length) { this.setState({ lx: L2 }); return { t: skip.length ? skip.join(' · ') + ' 값은 아직 서버에 저장하지 않습니다' : msg, undo: null }; }
    this._libFl = 1;
    try { this.setState({ lx: L2 }); this.srvEdits(jobs, (msg || '서버에 저장했습니다') + tail, steps, after); } finally { this._libFl = 0; }
    return { undo: null };
  }
  static { this.srvWrap({ libData0() { return this.libSrvRows(); }, libCat() { return []; }, libClsL() { return []; }, noticeHook(o, t, undo) { return (String(t || '').indexOf('저장하지 못했습니다') === 0 ? null : this.libSrvFlush(t)) || o.call(this, t, undo); }, renderVals(o) { return this.srvEmpty(o.call(this)); } }); }
  setState(o, ...a) { if (o && o.lx !== undefined) this.tbSet(o.lx); return super.setState(o, ...a); }


  optGroup(a, x) { if (a !== '과목') return ''; const r = this.subjRows().find((y) => y[0] === x); return r ? (r[1] || '영역 없음') : '그 밖'; }
}
; return Component; })();
comp = new C({}); if (comp.componentDidMount) setTimeout(()=>comp.componentDidMount(),0);
