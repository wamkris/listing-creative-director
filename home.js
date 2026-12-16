(function(){
const D=window.LCD,q=s=>document.querySelector(s);
const t=D.towel,c=t.gallery[1],f=LCDfields(c);
q('#specimen').innerHTML='<div class="sheet a"><div class="bar"><span class="mono" style="color:#77726A">Brief / B0GQ2SGW1M</span><span class="mono" style="color:#D2402E">Image 2 of 8</span></div><div class="mono" style="color:#77726A">Why should I buy it</div><div class="hl">'+f.Headline+'</div><div class="wf">'+LCDwf(c.layout,f)+'</div></div>'+
'<div class="sheet b"><div class="mono" style="color:#77726A;margin-bottom:12px">Top buyer worries</div>'+t.worries.slice(0,3).map((w,i)=>'<div style="display:flex;justify-content:space-between;font-size:14px;padding:7px 0;border-top:1px solid #D8D1C3"><span>'+w[0]+'</span><span style="font-family:var(--mono);font-size:12px;color:'+(i?'#77726A':'#D2402E')+'">'+w[1].toFixed(1)+'%</span></div>').join('')+'<div style="font-family:var(--mono);font-size:10px;letter-spacing:.06em;color:#77726A;margin-top:10px">SAMPLE DATA</div></div>'+
'<div class="anno" style="right:-10px;top:-46px;width:190px;text-align:right">answers worry no. 1<svg width="70" height="50" style="right:150px;top:22px" viewBox="0 0 70 50"><path d="M66 2 C 40 10, 20 20, 6 44" fill="none" stroke="#D2402E" stroke-width="1.5"/><path d="M2 36 L6 46 L14 38" fill="none" stroke="#D2402E" stroke-width="1.5"/></svg></div>';
q('#strip').innerHTML=t.gallery.map(g=>'<div><div class="t">'+LCDwf(g.layout,LCDfields(g))+'</div><span class="sn">0'+g.n+' / '+(g.title.split(' · ')[1]||'')+'</span></div>').join('');
q('#miniStrip').innerHTML=t.gallery.slice(0,8).map(g=>'<div style="border:1px solid #D8D1C3;border-radius:3px;background:#fff">'+LCDwf(g.layout,LCDfields(g))+'</div>').join('');
let cur='towel';
const setAll=k=>{cur=k;LCDdiag(q('#diag'),k)};
LCDpickers(q('#diagPick'),'towel',k=>{setAll(k);q('#asinIn').value=D[k].asin;q('#asinMsg').textContent='Showing the sample check for '+D[k].short+'.'});setAll('towel');
q('#asinForm').onsubmit=e=>{e.preventDefault();const v=q('#asinIn').value.trim().toUpperCase();const m=v.match(/B0[A-Z0-9]{8}/);const k=Object.keys(D).find(k=>m&&D[k].asin==m[0]);
 if(k){setAll(k);[...document.querySelectorAll('#diagPick .pick')].forEach(b=>b.classList.toggle('on',b.dataset.k==k));q('#asinMsg').textContent='Showing the sample check for '+D[k].short+'.'}
 else q('#asinMsg').textContent=m?'That ASIN is not in this demo. Live checks come with your free first look below. Try one of the three sample products.':'Paste an ASIN like B0GQ2SGW1M, or pick a sample product.';return false};
LCDpickers(q('#cardPick'),'board',k=>{LCDcards(q('#cards'),q('#drawer'),k);LCDaplus(q('#aplus'),k)});LCDcards(q('#cards'),q('#drawer'),'board');LCDaplus(q('#aplus'),'board');
LCDpickers(q('#claimPick'),'board',k=>LCDclaims(q('#claims'),k));LCDclaims(q('#claims'),'board');
LCDpickers(q('#testPick'),'towel',k=>LCDtests(q('#testsList'),k));LCDtests(q('#testsList'),'towel');
})();