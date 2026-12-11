  // ○값표시
  // ── 값 표시 공통(총괄 261212 직렬 1 · 설계 입력칸-공용부품-설계 2~3장): 칩 · 색 점 · 아바타 · 여러 값 칩을 한 함수에서 만든다. 이 파일이 원본, Screens 의 이 구간은 assemble 이 만든 결과 ──
  //   valMake(kind, …) → 표 칸 템플릿이 받는 값 한 조각. kind = 'chip'(text, [바탕,글자]) · 'dot'(text, 색) · 'av'(이름들, 크기, 옵션) · 'msel'(옵션목록, 고른 id들).
  //   표 칸(mkCell) · 보조창 · 카드가 같은 함수를 부르면 모양이 한 곳에서만 바뀐다. 모양(높이 24 · 점 9px · 아바타 크기)은 템플릿 쪽에서 그대로.
  valChip(text, c) { const g = c || ['#EFEEEB', '#6B6962']; return { isG: true, text, gbg: g[0], gink: g[1] }; }
  valDot(text, color) { return { isC: true, text, cdot: color || this.clsColor(text) }; }
  valAvatars(t, sz, opt) { return { isP: true, pp: this.staffPp(t, sz, opt) }; }
  /* 여러 개 선택(msel): opts = [{id,name,inUse,c?}] · ids = 고른 id 배열(없으면 빈 칸). 사용 중지·없어진 옵션은 이미 고른 값이면 회색 칩으로 남김 */
  valMsel(opts, ids) { const L = Array.isArray(opts) ? opts : [], I = (Array.isArray(ids) ? ids : String(ids == null ? '' : ids).split(/\s*,\s*/)).filter((x) => x !== '' && x != null); const chips = I.map((id) => { const o = L.find((x) => String(x.id) === String(id)) || L.find((x) => String(x.name) === String(id)), c = o && o.inUse !== false ? (o.c ? this.optClr(o.c) : null) : null, g = c || (o && o.inUse !== false ? ['#E8EDF8', '#2F4FA8'] : ['#EFEEEB', '#9A978F']); return { t: o ? String(o.name) : String(id), bg: g[0], ink: g[1], gone: !o || o.inUse === false }; }); return { isM: true, chips, text: chips.map((x) => x.t).join(', ') }; }
  valMselPick(opts, ids) { const sel = new Set((Array.isArray(ids) ? ids : []).map(String)); return (Array.isArray(opts) ? opts : []).filter((o) => o.inUse !== false || sel.has(String(o.id))); }   /* 고르는 목록 = 사용 중지는 숨김(이미 고른 것만 남김) */
  valMake(kind, a, b, c) { if (kind === 'chip') return this.valChip(a, b); if (kind === 'dot') return this.valDot(a, b); if (kind === 'av') return this.valAvatars(a, b, c); if (kind === 'msel') return this.valMsel(a, b); return null; }
  // ●값표시
