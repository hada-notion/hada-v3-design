// 단축키 표기(C-P0B): 키마다 상자, 사이 "+" — KS("Ctrl","K")
const K=(k)=>`<kbd style="display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;box-sizing:border-box;padding:0 5px;border:1px solid #D3D1CA;border-bottom-width:2px;border-radius:⟦값:모서리-작은⟧px;background:⟦값:회색-1⟧;color:⟦값:회색-7⟧;font-family:inherit;font-size:11px;font-weight:⟦값:굵기-500⟧;line-height:1">${k}</kbd>`;
const KS=(...ks)=>`<span style="display:inline-flex;align-items:center;gap:3px;vertical-align:middle">${ks.map(K).join('<span style="font-size:11px;color:#A3A099">+</span>')}</span>`;
module.exports={K,KS};
