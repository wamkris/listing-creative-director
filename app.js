(function(){
const D=window.LCD;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
let uid=0;const trimW=(t,n)=>{if(t.length<=n)return t;const c=t.slice(0,n);return c.slice(0,c.lastIndexOf(' ')>0?c.lastIndexOf(' '):n)};
function wrap(t,max){const w=String(t).split(' ');const L=[];let c='';w.forEach(x=>{if((c+' '+x).trim().length>max){if(c)L.push(c);c=x}else c=(c+' '+x).trim()});if(c)L.push(c);return L}
function txt(x,y,t,size,max,anchor,cls){const L=wrap(t,max).slice(0,3);return L.map((l,i)=>'<text x="'+x+'" y="'+(y+i*size*1.08)+'" font-family="Instrument Serif,Georgia,serif" font-size="'+size+'" fill="#141310" text-anchor="'+(anchor||'start')+'">'+esc(l)+'</text>').join('')}
function lines(x,y,w,n,gap){let s='';for(let i=0;i<n;i++)s+='<rect x="'+x+'" y="'+(y+i*(gap||9))+'" width="'+(i==n-1?w*.6:w)+'" height="3.5" rx="1.75" fill="#CFC8B9"/>';return s}
function prod(x,y,w,h,id,lbl){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="6" fill="url(#h'+id+')" stroke="#141310" stroke-width="1.2"/>'+(lbl!==false?'<text x="'+(x+w/2)+'" y="'+(y+h/2+3)+'" font-family="JetBrains Mono,monospace" font-size="8" letter-spacing="1" fill="#77726A" text-anchor="middle">'+(lbl||'PRODUCT')+'</text>':'')}
function photo(x,y,w,h,id,lbl){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="url(#p'+id+')" stroke="#141310" stroke-width="1"/><text x="'+(x+w/2)+'" y="'+(y+h/2+3)+'" font-family="JetBrains Mono,monospace" font-size="8" letter-spacing="1" fill="#77726A" text-anchor="middle">'+(lbl||'REAL PHOTO')+'</text>'}
function defs(id,ghost){return '<defs><pattern id="h'+id+'" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="'+(ghost?'#F4F1EA':'#F7F4EE')+'"/><line x1="0" y1="0" x2="0" y2="7" stroke="#D8D1C3" stroke-width="1.2"/></pattern><pattern id="p'+id+'" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#EEEAE1"/><circle cx="5" cy="5" r=".9" fill="#CFC8B9"/></pattern></defs>'}
function icon(x,y,lbl){return '<circle cx="'+x+'" cy="'+y+'" r="9" fill="none" stroke="#141310" stroke-width="1.1"/><circle cx="'+x+'" cy="'+y+'" r="2.5" fill="#D2402E"/>'+(lbl?'<text x="'+(x+16)+'" y="'+(y+3.5)+'" font-family="Inter Tight,sans-serif" font-size="10" fill="#3A3833">'+esc(lbl)+'</text>':'')}
function wf(layout,card,opt){opt=opt||{};const id=++uid;const h=card.Headline&&!/^None/.test(card.Headline)?card.Headline:'';const g=opt.ghost;
 if(layout.indexOf('aplus')==0){let s='<svg viewBox="0 0 488 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Layout sketch">'+defs(id,g)+'<rect width="488" height="200" fill="#fff"/>';
  if(layout=='aplus-hero'){s+=photo(0,0,488,200,id,'WIDE REAL PHOTO');s+='<rect x="18" y="30" width="170" height="140" fill="#fff" opacity=".92"/>'+(h?txt(32,70,h,22,16):lines(32,64,120,2,14))+lines(32,128,140,3)}
  else if(layout=='aplus-3col'){s+=(h?txt(244,32,h,20,40,'middle'):lines(164,24,160,1));for(let i=0;i<3;i++){const x=24+i*152;s+=photo(x,52,136,92,id+''+i,'PHOTO');s+=lines(x,156,136,3)}}
  else if(layout=='aplus-banner'){s+=photo(0,0,488,200,id,'');s+='<rect x="94" y="62" width="300" height="76" fill="#fff" opacity=".93"/>'+(h?txt(244,96,h,22,30,'middle'):lines(184,88,120,1))+lines(160,116,168,1)}
  else if(layout=='aplus-steps'){s+=(h?txt(24,36,h,20,40):lines(24,28,160,1));for(let i=0;i<3;i++){const x=24+i*152;s+='<text x="'+x+'" y="68" font-family="JetBrains Mono" font-size="10" fill="#D2402E">0'+(i+1)+'</text>'+photo(x,76,136,76,id+''+i,'STEP');s+=lines(x,164,120,2)}}
  else if(layout=='aplus-table'){s+=(h?txt(24,36,h,20,40):lines(24,28,160,1));for(let r=0;r<5;r++){s+='<line x1="24" x2="464" y1="'+(62+r*26)+'" y2="'+(62+r*26)+'" stroke="#D8D1C3"/>'+lines(30,72+r*26,120,1)+lines(250,72+r*26,180,1)}}
  return s+'</svg>'}
 let s='<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Layout sketch">'+defs(id,g)+'<rect width="300" height="300" fill="#fff"/>';
 const ic=card.Icons||[];const lb=card.Labels||[];
 switch(layout){
 case 'hero':s+=prod(48,52,204,196,id,'PRODUCT ON WHITE');s+='<text x="150" y="282" font-family="JetBrains Mono" font-size="8" fill="#D2402E" text-anchor="middle" letter-spacing="1">RGB 255 WHITE, NO TEXT</text>';break;
 case 'icons-left':s+=txt(20,40,h,22,22);for(let i=0;i<3;i++)s+=icon(30,128+i*40,'');for(let i=0;i<3;i++)s+='<text x="46" y="'+(132+i*40)+'" font-family="Inter Tight" font-size="9.5" fill="#3A3833">'+esc(trimW(ic[i]||'',17))+'</text>';s+=photo(156,100,128,160,id,'IN USE');s+=lines(20,276,110,1);break;
 case 'closeup':s+=txt(20,40,h,22,24);s+='<circle cx="150" cy="178" r="88" fill="url(#p'+id+')" stroke="#141310"/><circle cx="150" cy="178" r="88" fill="none" stroke="#D2402E" stroke-dasharray="3 4" transform="scale(1.0)"/><text x="150" y="181" font-family="JetBrains Mono" font-size="8" fill="#77726A" text-anchor="middle" letter-spacing="1">CLOSE UP</text>';break;
 case 'two-col':s+=txt(20,40,h,22,24);s+=photo(20,90,124,150,id,'LEFT');s+=photo(156,90,124,150,id,'RIGHT');s+=lines(20,256,124,2)+lines(156,256,124,2);break;
 case 'grid-3':s+=txt(20,40,h,22,24);for(let i=0;i<3;i++){s+=prod(20+i*90,104,80,110,id,false);s+='<text x="'+(60+i*90)+'" y="232" font-family="Inter Tight" font-size="9" fill="#3A3833" text-anchor="middle">'+esc((lb[i]||'Item').slice(0,14))+'</text>'}s+=lines(20,258,200,2);break;
 case 'steps':s+=txt(20,40,h,22,24);for(let i=0;i<2;i++){s+='<text x="'+(20+i*136)+'" y="100" font-family="JetBrains Mono" font-size="10" fill="#D2402E">0'+(i+1)+'</text>'+photo(20+i*136,108,124,124,id+''+i,'STEP')}s+=lines(20,250,260,2);break;
 case 'checklist':s+=txt(20,40,h,22,24);for(let i=0;i<4;i++){s+='<rect x="20" y="'+(98+i*36)+'" width="14" height="14" rx="2" fill="none" stroke="#141310"/>'+(i<3?'<path d="M23 '+(105+i*36)+' l3 3 l6 -7" stroke="#D2402E" stroke-width="1.6" fill="none"/>':'<path d="M23 '+(101+i*36)+' l8 8 M31 '+(101+i*36)+' l-8 8" stroke="#D2402E" stroke-width="1.4"/>')+lines(44,103+i*36,120,1)}s+=prod(190,100,92,130,id,false);break;
 default:s+=txt(20,40,h,22,24);s+=photo(20,90,260,170,id)}
 return s+'</svg>'}
function fieldsObj(c){const o={};c.fields.forEach(f=>o[f[0]]=f[1]);return o}
window.LCDwf=wf;window.LCDfields=fieldsObj;
function q(s,r){return (r||document).querySelector(s)}
function qa(s,r){return [...(r||document).querySelectorAll(s)]}
function pickers(root,cur,cb,dark){root.innerHTML=Object.keys(D).map(k=>'<button class="pick'+(k==cur?' on':'')+'" data-k="'+k+'"><small>'+D[k].asin+'</small>'+esc(D[k].short)+'</button>').join('');qa('.pick',root).forEach(b=>b.onclick=()=>{qa('.pick',root).forEach(x=>x.classList.remove('on'));b.classList.add('on');cb(b.dataset.k)})}
window.LCDpickers=pickers;
/* diagnosis */
function renderDiag(el,k){const p=D[k];const top=p.worries[0][1];
 el.innerHTML='<div class="panel"><div class="prodhead"><div><div class="mono" style="color:#8E887D;margin-bottom:8px">'+esc(p.cat)+' / '+p.asin+'</div><h3>'+esc(p.short)+'</h3></div><div class="meta">'+p.rivals[0].rating+' stars<br>'+p.rivals[0].ratings+' ratings<br>'+(p.rivals.length-1)+' rivals read</div></div><h5><span>What is weak</span><span>vs rivals</span></h5><ul class="weak">'+p.weak.map(w=>'<li><b>'+esc(w[0])+'</b><span>'+esc(w[1])+'</span></li>').join('')+'</ul><div style="margin-top:26px" class="position">'+esc(p.position)+'</div></div>'+
 '<div style="display:flex;flex-direction:column;gap:28px"><div class="panel"><h5><span>Top buyer worries, ranked</span><span>share</span></h5><div class="bars">'+p.worries.map((w,i)=>'<div class="barrow"><span class="i">0'+(i+1)+'</span><div><span class="lbl">'+esc(w[0])+'</span><div class="track"><div class="fill" style="width:0" data-w="'+(w[1]/top*100)+'"></div></div></div><span class="v">'+w[1].toFixed(1)+'%</span></div>').join('')+'</div></div>'+
 '<div class="panel"><h5><span>Rivals at a glance</span><span>public page</span></h5><table class="riv"><tr><th>Brand</th><th>Images</th><th>A+ pics</th><th>Stars</th></tr>'+p.rivals.map(r=>'<tr class="'+(r.me?'me':'')+'"><td>'+esc(r.me?r.brand+' (this listing)':r.brand)+'</td><td class="n">'+r.imgs+'</td><td class="n">'+(r.aplus||'none')+'</td><td class="n">'+r.rating+'</td></tr>').join('')+'</table><h5 style="margin-top:26px"><span>Angles rivals use</span><span>rivals</span></h5><div class="angles">'+p.angles.map(a=>'<span>'+esc(a[0])+'<i>'+a[1]+' of '+a[2]+'</i></span>').join('')+'</div></div></div>';
 requestAnimationFrame(()=>setTimeout(()=>qa('.fill',el).forEach(f=>f.style.width=f.dataset.w+'%'),40))}
window.LCDdiag=renderDiag;
/* cards */
function renderCards(el,drawer,k){const p=D[k];el.innerHTML=p.gallery.map((c,i)=>{const f=fieldsObj(c);const qn=c.title.split(' · ')[1]||'';return '<div class="card" data-i="'+i+'"><div class="wfb">'+wf(c.layout,f)+'</div><div class="body"><span class="q">Image '+c.n+' / '+esc(qn)+'</span><span class="h">'+esc(/^None/.test(f.Headline)?'No text. Product only.':f.Headline)+'</span><span class="s">'+esc((f['We see']||'').slice(0,96))+(f['We see']&&f['We see'].length>96?'...':'')+'</span></div></div>'}).join('');
 const open=i=>{const c=p.gallery[i];const f=fieldsObj(c);drawer.innerHTML='<div class="wfb">'+wf(c.layout,f)+'<div class="mono" style="margin-top:16px;color:var(--mute)">Layout sketch, not a final design</div></div><div class="fields"><div class="mono red" style="margin-bottom:12px">'+esc(c.title)+'</div>'+c.fields.map(x=>'<div class="field'+(x[0]=='Headline'?' hl':'')+'"><b>'+esc(x[0])+'</b><span>'+(Array.isArray(x[1])?'<ul>'+x[1].map(y=>'<li>'+esc(y)+'</li>').join('')+'</ul>':esc(x[1]))+'</span></div>').join('')+'</div>';qa('.card',el).forEach(x=>x.style.outline=x.dataset.i==i?'2px solid #D2402E':'')};
 qa('.card',el).forEach(c=>c.onclick=()=>{open(+c.dataset.i);drawer.scrollIntoView({behavior:'smooth',block:'nearest'})});open(1)}
window.LCDcards=renderCards;
/* A+ compare */
function renderAplus(el,k){const p=D[k];const mods=p.aplus.modules;
 const draw=i=>{const m=mods[i];const f=fieldsObj(m);const st=m.status;const now=f.Now;
  const left=now?'<div class="col now"><span class="tag">Now on the listing</span><div class="wfb">'+wf(m.layout,{Headline:''},{ghost:1})+'</div><p>'+esc(now)+'</p></div>':'<div class="col now"><span class="tag">Now on the listing</span><div class="wfb" style="display:flex;align-items:center;justify-content:center;aspect-ratio:488/200;color:var(--mute);font-family:var(--mono);font-size:12px;letter-spacing:.08em">NOTHING HERE TODAY</div><p>'+(p.aplus.mode=='plan'?'This listing has no A+ content. Rivals use it to answer worries below the bullets.':'New module. It does not exist on the listing yet.')+'</p></div>';
  const right='<div class="col"><span class="tag '+(st=='New'?'new':st=='Keep'?'':'red')+'">Planned / '+esc(st)+'</span><div class="wfb">'+wf(m.layout,f)+'</div>'+(f.Change?'<p><b>Change:</b> '+esc(f.Change)+'</p>':'')+(f.Headline?'<p style="margin-top:8px"><b>Headline:</b> '+esc(f.Headline)+'</p>':'')+'</div>';
  q('.compare',el).innerHTML=left+right;qa('.modpick button',el).forEach((b,j)=>b.classList.toggle('on',j==i))};
 el.innerHTML='<div class="modpick">'+mods.map((m,i)=>'<button>Module '+(i+1)+' / '+esc(m.status)+'</button>').join('')+'</div><div class="compare"></div>';
 qa('.modpick button',el).forEach((b,i)=>b.onclick=()=>draw(i));draw(0)}
window.LCDaplus=renderAplus;
function renderClaims(el,k){const p=D[k];el.innerHTML='<div><div class="mono" style="color:var(--green);margin-bottom:14px">Kept, the label supports it</div>'+p.kept.map(c=>'<div class="claim ok"><span class="mk">OK</span><span>'+esc(c)+'</span></div>').join('')+'</div><div><div class="mono red" style="margin-bottom:14px">Dropped before it reaches your designer</div>'+p.dropped.map(c=>'<div class="claim no"><span class="mk">X</span><div><span>'+esc(c[0])+'</span><small>'+esc(c[1])+'</small></div></div>').join('')+'</div>'}
window.LCDclaims=renderClaims;
function renderTests(el,k){const p=D[k];el.innerHTML=p.tests.map((t,i)=>'<div class="test"><div class="rk">0'+(i+1)+'<small>RANK</small></div><h4>'+esc(t[0])+'</h4><p>'+esc(t[1])+'</p><div class="how">How to run it<br>'+esc(t[2])+'</div></div>').join('')}
window.LCDtests=renderTests;
})();