
const $=s=>document.querySelector(s),W='917736734778';
const track=(ev,params)=>{try{if(typeof window.gtag==='function')window.gtag('event',ev,params||{})}catch{}};
const fmtInr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const y=$('#y');if(y)y.textContent='© '+new Date().getFullYear();
const nv=$('#nv'),mb=$('#mb');if(mb&&nv)mb.onclick=()=>{mb.setAttribute('aria-expanded',String(nv.classList.toggle('open')))};
let ticking=false;const hd=$('#hd'),bar=$('#bar'),dl=$('#days'),li=dl?[...dl.querySelectorAll('li')]:[];
const onScroll=()=>{
ticking=false;
const s=scrollY,max=document.documentElement.scrollHeight-innerHeight;
if(bar&&max>0)bar.style.transform='scaleX('+Math.min(1,Math.max(0,s/max))+')';
if(hd)hd.classList.toggle('scrolled',s>12);
if(dl){
const r=dl.getBoundingClientRect(),p=Math.min(1,Math.max(0,(innerHeight*.6-r.top)/r.height));
dl.style.setProperty('--p',p.toFixed(4));
li.forEach((l,i)=>l.classList.toggle('on',p>(i/li.length)-.02));
}
};
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});
onScroll();
const R={s:['Shopify is likely your best fit.','A custom ready-to-order Shopify store costs ₹15,000 (about US$180) to ₹25,000 (about US$300) and typically takes about 7 days to launch.','Hi Jishnu, I would like a free quote for a Shopify store.'],w:['WordPress or WooCommerce fits well.','A ready-to-order WordPress business website or WooCommerce store costs ₹15,000 (about US$180) to ₹25,000 (about US$300), and single landing pages cost ₹3,000 to ₹8,000.','Hi Jishnu, I would like a free quote for a WordPress website.'],a:['White-label agency partnership fits well.','Send your scope and Figma files. I sign an NDA, join client meetings as your teammate, and deliver builds for ₹15,000 (about US$180) to ₹25,000 (about US$300).','Hi Jishnu, I run an agency and want to share a project brief.']};
document.querySelectorAll('.opts button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.opts button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));const d=R[b.dataset.k];
track('fit_quiz_select',{selection:b.dataset.k,page_path:location.pathname});
$('#res').innerHTML='<h3 class="gold">'+d[0]+'</h3><p>'+d[1]+'</p><div class="cta"><a class="btn" href="/contact">Get a free quote</a><a class="btn ghost" href="mailto:jishnuk100@gmail.com?subject=Project%20Enquiry">Email Jishnu</a><a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/'+W+'?text='+encodeURIComponent(d[2])+'">WhatsApp</a></div>'});
const cf=$('#cf');if(cf)cf.onsubmit=e=>{
e.preventDefault();
const chan=e.submitter?.dataset?.channel||'whatsapp';
const role=$('#role')?.value||'',budget=$('#budget')?.value||'',em=$('#em')?.value.trim()||'',mob=$('#m')?.value.trim()||'',msg=$('#t')?.value.trim()||'';
track('quote_form_submit',{channel:chan,role,budget,page_path:location.pathname});
const lines=['Hi Jishnu, I found My WorkShop and would like a quote.'];
if(role)lines.push('Who I am: '+role);
if(budget)lines.push('Project type: '+budget);
if(em)lines.push('Email: '+em);
if(mob)lines.push('Phone / WhatsApp: '+mob);
lines.push('Brief: '+msg);
const body=lines.join('\n');
const target=chan==='email'
?'mailto:jishnuk100@gmail.com?subject='+encodeURIComponent('Project Quote Request — '+(role||'My WorkShop'))+'&body='+encodeURIComponent(body)
:'https://wa.me/'+W+'?text='+encodeURIComponent(body);
try{sessionStorage.setItem('mw_last_enquiry',JSON.stringify({channel:chan,target}))}catch{}
const a=document.createElement('a');
a.href=target;
if(chan==='whatsapp'){a.target='_blank';a.rel='noopener';}
document.body.appendChild(a);a.click();a.remove();
setTimeout(()=>{location.href='/thank-you?channel='+encodeURIComponent(chan)},250);
};
if(location.pathname==='/thank-you'||location.pathname==='/thank-you.html'){
const p=new URLSearchParams(location.search);
const chan=p.get('channel')||'direct';
track('conversion_thank_you',{channel:chan,page_path:'/thank-you'});
try{
const raw=sessionStorage.getItem('mw_last_enquiry');
if(raw){
const info=JSON.parse(raw);
const retry=$('#ty-retry'),tyMsg=$('#ty-msg');
if(retry&&info.target){
retry.href=info.target;
retry.textContent=info.channel==='whatsapp'?'Re-open WhatsApp Message':'Re-open Email Draft';
if(info.channel==='whatsapp'){retry.target='_blank';retry.rel='noopener';}
}
if(tyMsg){
tyMsg.textContent=info.channel==='email'
?'Your pre-filled email draft to jishnuk100@gmail.com is ready. Send it from your mail app, or use the quick button below if it did not open automatically.'
:'Your pre-filled WhatsApp message to +91 77367 34778 is ready. Hit send in WhatsApp, or use the quick button below if the tab did not open.';
}
}
}catch{}
}
document.querySelectorAll('[data-copy-target]').forEach(btn=>{
btn.onclick=async()=>{
const el=$(btn.dataset.copyTarget);
if(!el)return;
try{await navigator.clipboard.writeText(el.textContent.trim());const orig=btn.textContent;btn.textContent='Copied to clipboard';setTimeout(()=>{btn.textContent=orig},2000);}catch{}
};
});
const hs=$('#hero-slider');
if(hs){
const slides=[...hs.querySelectorAll('.hero-slide')];
const tabs=[...hs.querySelectorAll('.hero-tab')];
const prev=$('#hero-prev'),next=$('#hero-next');
const pend=$('#hero-pendulum'),arm=$('#pendulum-arm');
hs.querySelectorAll('img').forEach(img=>img.addEventListener('error',()=>{img.style.opacity='0'}));
const PERIOD=6400;
const HALF_PI=Math.PI/2,TWO_PI=Math.PI*2;
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
let cur=0,incoming=-1,sweeping=false,tabSwitched=false,paused=false,tx=0;
let phase=Math.PI,lastTs=0,heroW=hs.clientWidth||1200,heroH=hs.clientHeight||640;
const warmSlide=idx=>{
const slide=slides[(idx+slides.length)%slides.length];
if(!slide)return;
slide.querySelectorAll('source[data-srcset]').forEach(s=>{s.srcset=s.dataset.srcset;s.removeAttribute('data-srcset')});
const img=slide.querySelector('img');
if(img){
if(img.dataset.src){img.src=img.dataset.src;img.removeAttribute('data-src')}
if(img.loading==='lazy')img.loading='eager';
}
};
const syncMetrics=()=>{
heroW=hs.clientWidth||1200;
heroH=hs.clientHeight||640;
const len=heroW>860?Math.min(heroH*0.76,heroW*0.44):Math.min(heroH*0.42,heroW*0.42);
hs.style.setProperty('--pendulum-len',Math.round(len)+'px');
};
syncMetrics();
if(typeof ResizeObserver==='function'){new ResizeObserver(syncMetrics).observe(hs)}
else{addEventListener('resize',syncMetrics,{passive:true})}
const clipForAngle=phiRad=>{
if(phiRad<=-HALF_PI+0.002)return 'polygon(50% 0%, 0% 0%, 0% 0%)';
if(phiRad>=HALF_PI-0.002)return 'polygon(50% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%)';
const cx=heroW*0.5,corner=Math.atan2(cx,heroH);
if(phiRad<=-corner){
const yPct=Math.min(100,Math.max(0,(cx/Math.tan(-phiRad)/heroH)*100));
return 'polygon(50% 0%, 0% '+yPct.toFixed(2)+'%, 0% 0%)';
}
if(phiRad<corner){
const xPct=Math.min(100,Math.max(0,((cx+heroH*Math.tan(phiRad))/heroW)*100));
return 'polygon(50% 0%, '+xPct.toFixed(2)+'% 100%, 0% 100%, 0% 0%)';
}
const yPct=Math.min(100,Math.max(0,(cx/Math.tan(phiRad)/heroH)*100));
return 'polygon(50% 0%, 100% '+yPct.toFixed(2)+'%, 100% 100%, 0% 100%, 0% 0%)';
};
const setTabs=idx=>{
tabs.forEach((el,i)=>{
const on=i===idx;
el.classList.toggle('is-active',on);
el.setAttribute('aria-current',String(on));
if(!on)el.style.setProperty('--prog','0');
});
};
const syncSlideA11y=activeIdx=>{
slides.forEach((el,i)=>{
const on=i===activeIdx;
el.setAttribute('aria-hidden',String(!on));
el.inert=!on;
});
};
const pulseTrigger=()=>{
if(!pend)return;
pend.classList.add('is-trigger');
setTimeout(()=>pend.classList.remove('is-trigger'),460);
};
const commitReveal=()=>{
if(incoming<0)return;
slides.forEach((el,i)=>{
el.classList.remove('is-revealing');
el.style.clipPath='';
el.classList.toggle('is-active',i===incoming);
});
cur=incoming;
syncSlideA11y(cur);
if(!tabSwitched)setTabs(cur);
incoming=-1;
sweeping=false;
tabSwitched=false;
if(pend)pend.classList.remove('is-sweeping');
};
const beginSweep=targetIdx=>{
const nextIdx=(targetIdx+slides.length)%slides.length;
if(nextIdx===cur&&!sweeping)return;
if(sweeping&&incoming>=0){
slides[incoming].classList.remove('is-revealing');
slides[incoming].style.clipPath='';
}
incoming=nextIdx;
sweeping=true;
tabSwitched=false;
warmSlide(incoming);
warmSlide(incoming+1);
slides.forEach((el,i)=>{
el.classList.toggle('is-active',i===cur);
el.classList.toggle('is-revealing',i===incoming);
if(i===incoming)el.style.clipPath='polygon(50% 0%, 0% 0%, 0% 0%)';
else el.style.clipPath='';
});
if(pend)pend.classList.add('is-sweeping');
pulseTrigger();
};
const showInstant=idx=>{
const nextIdx=(idx+slides.length)%slides.length;
cur=nextIdx;incoming=-1;sweeping=false;tabSwitched=false;
warmSlide(cur);warmSlide(cur+1);
slides.forEach((el,i)=>{el.classList.remove('is-revealing');el.style.clipPath='';el.classList.toggle('is-active',i===cur)});
syncSlideA11y(cur);
setTabs(cur);
tabs[cur]?.style.setProperty('--prog','1');
};
const jumpTo=idx=>{
const target=(idx+slides.length)%slides.length;
if(reduceMotion){showInstant(target);return}
if(sweeping&&incoming>=0)commitReveal();
if(target===cur)return;
paused=false;hs.classList.remove('is-paused');lastTs=0;
phase=0.001;
beginSweep(target);
};
tabs.forEach(t=>t.onclick=()=>jumpTo(Number(t.dataset.go)));
if(prev)prev.onclick=()=>jumpTo((sweeping&&incoming>=0?incoming:cur)-1);
if(next)next.onclick=()=>jumpTo((sweeping&&incoming>=0?incoming:cur)+1);
hs.addEventListener('focusin',e=>{if(e.target&&typeof e.target.matches==='function'&&e.target.matches(':focus-visible')){paused=true;hs.classList.add('is-paused')}});
hs.addEventListener('focusout',e=>{if(!hs.contains(e.relatedTarget)){paused=false;hs.classList.remove('is-paused');lastTs=0}});
hs.addEventListener('keydown',e=>{
if(e.key==='ArrowLeft')jumpTo((sweeping&&incoming>=0?incoming:cur)-1);
else if(e.key==='ArrowRight')jumpTo((sweeping&&incoming>=0?incoming:cur)+1);
});
hs.addEventListener('touchstart',e=>{tx=e.changedTouches[0].clientX},{passive:true});
hs.addEventListener('touchend',e=>{
const dx=e.changedTouches[0].clientX-tx;
if(Math.abs(dx)>45)jumpTo((sweeping&&incoming>=0?incoming:cur)+(dx<0?1:-1));
},{passive:true});
document.addEventListener('visibilitychange',()=>{lastTs=0});
warmSlide(0);
const deferWarm=()=>setTimeout(()=>warmSlide(1),1600);
if(document.readyState==='complete')deferWarm();else addEventListener('load',deferWarm,{once:true});
syncSlideA11y(0);
if(reduceMotion){
showInstant(0);
}else{
const frame=ts=>{
if(!lastTs)lastTs=ts;
const dt=Math.min(64,Math.max(0,ts-lastTs));
lastTs=ts;
if(!paused&&!document.hidden){
const prevPhase=phase;
phase+=dt/PERIOD*TWO_PI;
if(phase>=TWO_PI){
phase%=TWO_PI;
if(sweeping)commitReveal();
beginSweep(cur+1);
}else if(prevPhase<Math.PI&&phase>=Math.PI&&sweeping){
commitReveal();
}
}
const u=(1-Math.cos(phase))*0.5;
const phiDeg=-90+u*180;
const rodDeg=Math.max(-86,Math.min(86,phiDeg));
if(arm)arm.style.transform='rotate('+(-rodDeg).toFixed(3)+'deg)';
if(sweeping&&incoming>=0){
slides[incoming].style.clipPath=clipForAngle(phiDeg*Math.PI/180);
if(!tabSwitched&&u>=0.42){
setTabs(incoming);
tabSwitched=true;
}
}
const activeIdx=(sweeping&&tabSwitched&&incoming>=0)?incoming:cur;
const prog=Math.min(1,Math.max(0,phase/TWO_PI));
if(tabs[activeIdx])tabs[activeIdx].style.setProperty('--prog',prog.toFixed(4));
requestAnimationFrame(frame);
};
requestAnimationFrame(frame);
}
}
const calc=$('#cost-calc');
if(calc){
const totalEl=$('#calc-total'),splitEl=$('#calc-split'),daysEl=$('#calc-days'),saveEl=$('#calc-save'),listEl=$('#calc-breakdown'),waEl=$('#calc-wa');
const fmtUsd=n=>'about US$'+Math.round(n/83.33);
const updateCalc=()=>{
const clientBtn=calc.querySelector('[data-group="client"] .calc-opt[aria-pressed="true"]');
const designBtn=calc.querySelector('[data-group="design"] .calc-opt[aria-pressed="true"]');
const catalogBtn=calc.querySelector('[data-group="catalog"] .calc-opt[aria-pressed="true"]');
const addonBtns=[...calc.querySelectorAll('[data-group="addons"] .calc-opt[aria-pressed="true"]')];
let total=Number(clientBtn?.dataset.base||15000);
let days=Number(clientBtn?.dataset.days||7);
total+=Number(designBtn?.dataset.add||0)+Number(catalogBtn?.dataset.add||0);
days+=Number(designBtn?.dataset.daysAdd||0)+Number(catalogBtn?.dataset.daysAdd||0);
addonBtns.forEach(b=>{total+=Number(b.dataset.add||0)});
total=Math.max(15000,Math.min(25000,total));
const half=Math.round(total/2);
const daysText=days>9?'10 to 12 days':'about 7 days';
if(totalEl)totalEl.textContent=fmtInr(total)+' ('+fmtUsd(total)+')';
if(splitEl)splitEl.textContent=fmtInr(half)+' upfront · '+fmtInr(total-half)+' handover';
if(daysEl)daysEl.textContent=daysText;
if(saveEl)saveEl.innerHTML='Fixed upfront scope — <b>2–3 revision rounds included</b>, and larger scopes are phased cleanly instead of exceeding ₹25,000.';
const clientLabel=clientBtn?.dataset.val==='agency'?'White-label agency Shopify build (NDA available)':clientBtn?.dataset.val==='revamp'?'Existing Shopify store redesign and speed cleanup':'Custom mobile-first Shopify Online Store 2.0 theme';
const items=[clientLabel,designBtn?.dataset.val||'Custom layout from references','Catalogue: '+(catalogBtn?.dataset.val||'1–15 products'),...addonBtns.map(b=>b.dataset.val).filter(Boolean),'Launch handover and walkthrough'];
if(listEl)listEl.innerHTML=items.map(i=>'<li>'+i.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</li>').join('');
if(waEl){
const msg='Hi Jishnu, I used your Shopify Cost Calculator:\n- Project: '+(clientBtn?.dataset.val||'founder')+'\n- Design: '+(designBtn?.dataset.val||'')+'\n- Catalogue: '+(catalogBtn?.dataset.val||'')+'\n- Features: '+(addonBtns.map(b=>b.dataset.val).join(', ')||'Standard')+'\n- Estimate: '+fmtInr(total)+' ('+fmtUsd(total)+', '+daysText+')\nCan we discuss my scope and timeline?';
waEl.href='https://wa.me/'+W+'?text='+encodeURIComponent(msg);
}
};
calc.querySelectorAll('.calc-group').forEach(group=>{
const multi=group.dataset.multi==='true';
group.querySelectorAll('.calc-opt').forEach(btn=>{
btn.onclick=()=>{
if(multi){btn.setAttribute('aria-pressed',String(btn.getAttribute('aria-pressed')!=='true'))}
else{group.querySelectorAll('.calc-opt').forEach(o=>o.setAttribute('aria-pressed',String(o===btn)))}
updateCalc();
track('calculator_use',{calculator_name:'shopify_cost_calculator',group:group.dataset.group||'',value:btn.dataset.val||'',page_path:location.pathname});
};
});
});
updateCalc();
}
const bGrid=$('#blog-grid');
if(bGrid){
const searchIn=$('#blog-search'),filters=$('#blog-filters'),countEl=$('#blog-count');
const cards=[...bGrid.querySelectorAll('article')];
let activeCat='all';
const applyFilter=()=>{
const q=(searchIn?.value||'').trim().toLowerCase();
let shown=0;
cards.forEach(c=>{
const cats=(c.dataset.cat||'').split(/\s+/);
const hay=(c.dataset.search||c.textContent||'').toLowerCase();
const matchCat=activeCat==='all'||cats.includes(activeCat);
const matchQ=!q||hay.includes(q);
const ok=matchCat&&matchQ;
c.style.display=ok?'':'none';
if(ok)shown++;
});
let empty=bGrid.querySelector('.blog-empty');
if(shown===0){
if(!empty){empty=document.createElement('p');empty.className='blog-empty muted';empty.style.gridColumn='1/-1';bGrid.appendChild(empty)}
empty.textContent='No matching guides yet. Try another keyword or message Jishnu on WhatsApp with your question.';
}else if(empty){empty.remove()}
if(countEl)countEl.textContent='Showing '+shown+' of '+cards.length+' published guides';
};
if(searchIn)searchIn.addEventListener('input',applyFilter);
if(filters){
filters.querySelectorAll('.filter-btn').forEach(btn=>{
btn.onclick=()=>{
activeCat=btn.dataset.cat||'all';
filters.querySelectorAll('.filter-btn').forEach(x=>x.setAttribute('aria-pressed',String(x===btn)));
applyFilter();
};
});
}
applyFilter();
}
const rto=$('#rto-calc');
if(rto){
const g=id=>Number($('#'+id)?.value||0);
const outProfit=$('#rto-profit'),outLoss=$('#rto-loss'),outPerOrder=$('#rto-per-order'),outGain=$('#rto-gain'),outList=$('#rto-breakdown'),rtoWa=$('#rto-wa');
const codVal=$('#rto-cod-val'),rateVal=$('#rto-rate-val');
const calcProfit=(orders,price,cogs,ad,ship,codPct,rtoPct,upiDisc)=>{
const codOrders=orders*(codPct/100);
const preOrders=orders-codOrders;
const codDel=codOrders*(1-rtoPct/100);
const codRet=codOrders*(rtoPct/100);
const preDel=preOrders*0.98;
const preRet=preOrders*0.02;
const rev=codDel*price+preDel*(price-upiDisc);
const prodCost=(codDel+preDel)*cogs;
const adCost=orders*ad;
const fwdShip=orders*ship;
const revShip=(codRet+preRet)*ship*0.85;
const pgFee=preOrders*(price-upiDisc)*0.02;
const codFee=codDel*25;
const net=rev-prodCost-adCost-fwdShip-revShip-pgFee-codFee;
const rtoBurn=codRet*(ad+ship*1.85);
return{net,rtoBurn,codDel,codRet,preDel};
};
const updateRto=()=>{
const price=Math.max(100,g('rto-price')),cogs=Math.max(0,g('rto-cogs')),ad=Math.max(0,g('rto-ad')),ship=Math.max(0,g('rto-ship')),orders=Math.max(10,g('rto-orders')),codPct=g('rto-cod'),rtoPct=g('rto-rate'),upiDisc=Math.max(0,g('rto-disc'));
if(codVal)codVal.textContent=codPct+'%';
if(rateVal)rateVal.textContent=rtoPct+'%';
const cur=calcProfit(orders,price,cogs,ad,ship,codPct,rtoPct,upiDisc);
const betterCod=Math.max(15,codPct-20);
const better=calcProfit(orders,price,cogs,ad,ship,betterCod,Math.max(8,rtoPct-4),upiDisc);
const upside=Math.max(0,better.net-cur.net);
const perDelivered=cur.net/Math.max(1,cur.codDel+cur.preDel);
if(outProfit)outProfit.textContent=(cur.net<0?'-':'')+fmtInr(Math.abs(cur.net));
if(outLoss)outLoss.textContent=fmtInr(cur.rtoBurn);
if(outPerOrder)outPerOrder.textContent=(perDelivered<0?'-':'')+fmtInr(Math.abs(perDelivered));
if(outGain)outGain.innerHTML='Shifting 20% of COD orders to Prepaid UPI adds roughly <b>'+fmtInr(upside)+'/month</b> in net profit.';
if(outList){
outList.innerHTML=[
'Delivered orders/mo: '+Math.round(cur.codDel+cur.preDel)+' of '+orders,
'Estimated COD RTO returns/mo: '+Math.round(cur.codRet)+' orders',
'Monthly cash burned on RTO ads & two-way shipping: '+fmtInr(cur.rtoBurn),
'Projected profit at '+betterCod+'% COD share: '+(better.net<0?'-':'')+fmtInr(Math.abs(better.net))+'/mo'
].map(s=>'<li>'+s+'</li>').join('');
}
if(rtoWa){
const msg='Hi Jishnu, I used your COD vs Prepaid RTO Calculator:\n- Price: '+fmtInr(price)+' | Monthly Orders: '+orders+'\n- COD Share: '+codPct+'% | RTO Rate: '+rtoPct+'%\n- Monthly RTO Loss: '+fmtInr(cur.rtoBurn)+'\nI want to set up custom Prepaid UPI discounts & COD rules on Shopify.';
rtoWa.href='https://wa.me/'+W+'?text='+encodeURIComponent(msg);
}
};
let rtoTrackTimer=0;
rto.querySelectorAll('input').forEach(inp=>inp.addEventListener('input',()=>{
updateRto();
clearTimeout(rtoTrackTimer);
rtoTrackTimer=setTimeout(()=>{track('calculator_use',{calculator_name:'cod_rto_profit_calculator',field:inp.id||'',page_path:location.pathname})},700);
}));
updateRto();
}
const bb=$('#brief-builder');
if(bb){
const out=$('#brief-output'),waLink=$('#brief-wa'),emLink=$('#brief-email');
const updateBrief=()=>{
const pick=g=>bb.querySelector('[data-bgroup="'+g+'"] .calc-opt[aria-pressed="true"]')?.dataset.val||'';
const feats=[...bb.querySelectorAll('[data-bgroup="features"] .calc-opt[aria-pressed="true"]')].map(b=>b.dataset.val).filter(Boolean);
const name=($('#bb-name')?.value||'').trim();
const region=($('#bb-region')?.value||'').trim();
const url=($('#bb-url')?.value||'').trim();
const notes=($('#bb-notes')?.value||'').trim();
const lines=[
'PROJECT BRIEF — MY WORKSHOP (JISHNU)',
'------------------------------------',
'Client Type: '+pick('client'),
'Platform / Scope: '+pick('platform'),
'Design Status: '+pick('design'),
'Catalogue / Size: '+pick('catalog'),
'Key Features: '+(feats.length?feats.join(', '):'Standard setup')
];
if(name)lines.push('Name / Brand / Agency: '+name);
if(region)lines.push('Country / Time Zone: '+region);
if(url)lines.push('Website / Figma / Reference: '+url);
if(notes)lines.push('Timeline / Notes: '+notes);
lines.push('------------------------------------');
lines.push('Hi Jishnu, please confirm fixed price (₹15,000–₹25,000 cap for full builds) and earliest start date.');
const text=lines.join('\n');
if(out)out.textContent=text;
if(waLink)waLink.href='https://wa.me/'+W+'?text='+encodeURIComponent(text);
if(emLink)emLink.href='mailto:jishnuk100@gmail.com?subject='+encodeURIComponent('Project Brief — '+(name||pick('platform')))+'&body='+encodeURIComponent(text);
};
bb.querySelectorAll('[data-bgroup]').forEach(group=>{
const multi=group.dataset.multi==='true';
group.querySelectorAll('.calc-opt').forEach(btn=>{
btn.onclick=()=>{
if(multi){btn.setAttribute('aria-pressed',String(btn.getAttribute('aria-pressed')!=='true'))}
else{group.querySelectorAll('.calc-opt').forEach(o=>o.setAttribute('aria-pressed',String(o===btn)))}
updateBrief();
track('calculator_use',{calculator_name:'project_brief_builder',group:group.dataset.bgroup||'',value:btn.dataset.val||'',page_path:location.pathname});
};
});
});
bb.querySelectorAll('input,textarea').forEach(el=>el.addEventListener('input',updateBrief));
updateBrief();
}
const fva=$('#fva-calc');
if(fva){
const RATE=83.33;
let cur='INR';
const fmtMoney=inr=>cur==='USD'?'US$'+Math.round(inr/RATE).toLocaleString('en-US'):fmtInr(inr);
const syms=[...fva.querySelectorAll('.fva-sym')];
const inBuild=$('#fva-agency-build'),inDays=$('#fva-agency-days'),inRet=$('#fva-agency-retainer'),inApps=$('#fva-apps');
const elDiff=$('#fva-diff'),elAgYr=$('#fva-agency-yr'),elMwYr=$('#fva-mw-yr'),elTime=$('#fva-time'),elList=$('#fva-breakdown'),elWa=$('#fva-wa');
const updateFva=()=>{
const mult=cur==='USD'?RATE:1;
const agBuildInr=Math.max(0,Number(inBuild?.value||0))*mult;
const agDays=Math.max(1,Number(inDays?.value||35));
const agRetInr=Math.max(0,Number(inRet?.value||0))*mult;
const appsInr=Math.max(0,Number(inApps?.value||0))*mult;
const tierBtn=fva.querySelector('[data-fvagroup="tier"] .calc-opt[aria-pressed="true"]');
const maintBtn=fva.querySelector('[data-fvagroup="maint"] .calc-opt[aria-pressed="true"]');
const mwBuildInr=Number(tierBtn?.dataset.inr||20000);
const mwDays=Number(tierBtn?.dataset.days||8);
const mwMaintInr=Number(maintBtn?.dataset.maint||0);
const agYear1=agBuildInr+agRetInr*12+appsInr*12;
const mwYear1=mwBuildInr+mwMaintInr*12;
const diffInr=agYear1-mwYear1;
const daysFaster=agDays-mwDays;
if(elDiff)elDiff.textContent=(diffInr>=0?fmtMoney(diffInr)+' lower':fmtMoney(Math.abs(diffInr))+' higher');
if(elAgYr)elAgYr.textContent=fmtMoney(agYear1);
if(elMwYr)elMwYr.textContent=fmtMoney(mwYear1);
if(elTime){
elTime.textContent=daysFaster>0
?'Modeled launch timeline is roughly '+daysFaster+' days faster ('+mwDays+' days vs '+agDays+' days entered).'
:'Compare both quotes side by side based on your own agency timeline ('+agDays+' days vs ~'+mwDays+' days).';
}
if(elList){
elList.textContent='';
[
'Entered agency build + 12-mo retainer: '+fmtMoney(agBuildInr+agRetInr*12),
'Entered paid apps avoided (12 mo): '+fmtMoney(appsInr*12),
'My WorkShop fixed build: '+fmtMoney(mwBuildInr)+' (50/50 payment)',
'My WorkShop optional maintenance (12 mo): '+fmtMoney(mwMaintInr*12)
].forEach(txt=>{const li=document.createElement('li');li.textContent=txt;elList.appendChild(li)});
}
if(elWa){
const msg='Hi Jishnu, I used your Freelancer vs Agency Cost Calculator:\n- Entered Agency Year-1 Total: '+fmtMoney(agYear1)+'\n- My WorkShop Year-1 Total: '+fmtMoney(mwYear1)+'\n- Selected Build: '+fmtMoney(mwBuildInr)+' (~'+mwDays+' days)\nCan we review my store scope?';
elWa.href='https://wa.me/'+W+'?text='+encodeURIComponent(msg);
}
};
fva.querySelectorAll('[data-fvagroup="currency"] .calc-opt').forEach(btn=>{
btn.onclick=()=>{
const nextCur=btn.dataset.cur||'INR';
if(nextCur===cur)return;
const factor=nextCur==='USD'?(1/RATE):RATE;
[inBuild,inRet,inApps].forEach(inp=>{if(inp)inp.value=String(Math.round(Number(inp.value||0)*factor))});
cur=nextCur;
syms.forEach(s=>{s.textContent=cur==='USD'?'US$':'₹'});
fva.querySelectorAll('[data-fvagroup="currency"] .calc-opt').forEach(o=>o.setAttribute('aria-pressed',String(o===btn)));
updateFva();
track('calculator_use',{calculator_name:'freelancer_vs_agency_calculator',group:'currency',value:cur,page_path:location.pathname});
};
});
fva.querySelectorAll('[data-fvagroup="tier"] .calc-opt,[data-fvagroup="maint"] .calc-opt').forEach(btn=>{
btn.onclick=()=>{
const grp=btn.closest('[data-fvagroup]');
grp.querySelectorAll('.calc-opt').forEach(o=>o.setAttribute('aria-pressed',String(o===btn)));
updateFva();
track('calculator_use',{calculator_name:'freelancer_vs_agency_calculator',group:grp.dataset.fvagroup||'',value:btn.dataset.inr||btn.dataset.maint||'',page_path:location.pathname});
};
});
let fvaTimer=0;
fva.querySelectorAll('input').forEach(inp=>inp.addEventListener('input',()=>{
updateFva();
clearTimeout(fvaTimer);
fvaTimer=setTimeout(()=>{track('calculator_use',{calculator_name:'freelancer_vs_agency_calculator',field:inp.id||'',page_path:location.pathname})},700);
}));
updateFva();
}
document.addEventListener('click',e=>{
const a=e.target.closest('a');
if(!a)return;
const href=a.getAttribute('href')||'';
const label=(a.textContent||'').trim().slice(0,60);
if(a.id==='calc-wa'){
track('calculator_use',{calculator_name:'shopify_cost_calculator',action:'send_estimate',estimate:$('#calc-total')?.textContent||'',page_path:location.pathname});
}
if(a.id==='rto-wa'){
track('calculator_use',{calculator_name:'cod_rto_profit_calculator',action:'send_estimate',monthly_rto_loss:$('#rto-loss')?.textContent||'',page_path:location.pathname});
}
if(a.id==='brief-wa'||a.id==='brief-email'){
track('calculator_use',{calculator_name:'project_brief_builder',action:a.id,page_path:location.pathname});
}
if(a.id==='fva-wa'){
track('calculator_use',{calculator_name:'freelancer_vs_agency_calculator',action:'send_comparison',page_path:location.pathname});
}
if(href.includes('wa.me')){
track('whatsapp_click',{link_text:label,page_path:location.pathname});
if(a.closest('.cta-mid'))track('blog_cta_click',{link_text:label,page_path:location.pathname});
}else if(href.startsWith('mailto:')){
track('email_click',{link_text:label,page_path:location.pathname});
}else if(href.startsWith('tel:')){
track('call_click',{link_text:label,page_path:location.pathname});
}
});
const pourSec=$('#pour-theater');
if(pourSec&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
const vessel=$('#pour-vessel'),stream=$('#pour-stream-path'),core=$('#pour-stream-core');
const phone=$('#pour-phone'),fill=$('#phone-fill'),wave=$('#phone-wave'),order=$('#phone-order');
const orbA=$('#pour-orb-a'),orbB=$('#pour-orb-b'),gridBg=$('#pour-grid-bg'),railFill=$('#pour-rail-fill');
const steps=[...pourSec.querySelectorAll('.pour-step')];
const dots=[...pourSec.querySelectorAll('.pour-dot')];
const orbits=[$('#po-1'),$('#po-2'),$('#po-3')];
const clamp01=v=>Math.min(1,Math.max(0,v));
let targetP=0,smoothP=0,pourRaf=0;
const applyPour=p=>{
if(orbA)orbA.style.transform='translate3d('+(-p*120).toFixed(1)+'px,'+(p*90).toFixed(1)+'px,0) scale('+(1+p*0.25).toFixed(3)+')';
if(orbB)orbB.style.transform='translate3d('+(p*140).toFixed(1)+'px,'+(-p*80).toFixed(1)+'px,0) scale('+(0.95+p*0.35).toFixed(3)+')';
if(gridBg)gridBg.style.transform='scale('+(1+p*0.14).toFixed(3)+') rotate('+(p*6).toFixed(2)+'deg)';
if(railFill)railFill.style.transform='scaleY('+p.toFixed(4)+')';
const stepIdx=p<0.24?0:p<0.56?1:p<0.82?2:3;
steps.forEach((el,i)=>el.classList.toggle('is-active',i===stepIdx));
dots.forEach((el,i)=>el.classList.toggle('is-on',i<=stepIdx));
if(vessel){
const tilt=-6-clamp01(p/0.22)*30-clamp01((p-0.22)/0.4)*4;
const lift=clamp01((p-0.62)/0.22);
const vY=clamp01(p/0.22)*18-lift*72;
const vOp=1-lift;
vessel.style.transform='translate(-64%,'+vY.toFixed(1)+'px) rotate('+tilt.toFixed(2)+'deg)';
vessel.style.opacity=vOp.toFixed(3);
}
const streamIn=clamp01((p-0.08)/0.16);
const streamOut=clamp01((p-0.66)/0.14);
const offset=streamOut>0?-streamOut*260:(1-streamIn)*260;
const sOp=streamIn*(1-streamOut);
if(stream){stream.style.strokeDashoffset=offset.toFixed(1);stream.style.opacity=sOp.toFixed(3)}
if(core){core.style.strokeDashoffset=offset.toFixed(1);core.style.opacity=(sOp*0.9).toFixed(3)}
const fillP=clamp01((p-0.16)/0.56);
const topPct=(1-fillP)*100;
if(fill)fill.style.clipPath='inset('+topPct.toFixed(2)+'% 0 0 0)';
if(wave){
wave.style.top=topPct.toFixed(2)+'%';
wave.style.opacity=(fillP>0.02&&fillP<0.98?0.9:0).toFixed(2);
}
if(phone){
const ry=(-14+p*14).toFixed(2),rx=(6-p*6).toFixed(2),ty=(-p*28).toFixed(1),sc=(0.95+p*0.07).toFixed(3);
phone.style.transform='perspective(1100px) rotateY('+ry+'deg) rotateX('+rx+'deg) translateY('+ty+'px) scale('+sc+')';
phone.classList.toggle('is-live',p>=0.78);
}
if(orbits[0])orbits[0].classList.toggle('is-show',p>=0.48);
if(orbits[1])orbits[1].classList.toggle('is-show',p>=0.58);
if(orbits[2])orbits[2].classList.toggle('is-show',p>=0.68);
if(order)order.classList.toggle('is-show',p>=0.80);
};
const tickPour=()=>{
smoothP+=(targetP-smoothP)*0.14;
if(Math.abs(targetP-smoothP)<0.0008){smoothP=targetP;applyPour(smoothP);pourRaf=0;return}
applyPour(smoothP);
pourRaf=requestAnimationFrame(tickPour);
};
const syncPourTarget=()=>{
const rect=pourSec.getBoundingClientRect();
const span=Math.max(1,pourSec.offsetHeight-innerHeight);
targetP=clamp01(-rect.top/span);
if(!pourRaf)pourRaf=requestAnimationFrame(tickPour);
};
applyPour(0);
addEventListener('scroll',syncPourTarget,{passive:true});
addEventListener('resize',syncPourTarget,{passive:true});
}
const reveals=[...document.querySelectorAll('[data-reveal]')];
if(reveals.length){
if(matchMedia('(prefers-reduced-motion: reduce)').matches||typeof IntersectionObserver!=='function'){
reveals.forEach(el=>el.classList.add('is-in'));
}else{
const io=new IntersectionObserver(entries=>{
entries.forEach(en=>{if(en.isIntersecting){en.target.classList.add('is-in');io.unobserve(en.target)}});
},{threshold:0.08,rootMargin:'0px 0px -36px 0px'});
reveals.forEach(el=>io.observe(el));
}
}
(function(){
const KEY='mw_consent';
const CLARITY_ID=''; // [FILL: Microsoft Clarity Project ID]
let clarityLoaded=false;
const loadClarity=()=>{
if(clarityLoaded||!CLARITY_ID)return;
clarityLoaded=true;
(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,'clarity','script',CLARITY_ID);
};
const applyConsent=state=>{
try{localStorage.setItem(KEY,state)}catch{}
if(typeof window.gtag==='function'){
window.gtag('consent','update',{analytics_storage:state==='granted'?'granted':'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
}
if(state==='granted')loadClarity();
};
let saved='';
try{saved=localStorage.getItem(KEY)||''}catch{}
if(saved==='granted')loadClarity();
const bar=document.createElement('aside');
bar.className='consent-bar';
bar.setAttribute('role','dialog');
bar.setAttribute('aria-label','Cookie and analytics preferences');
bar.innerHTML='<p><strong>Cookie &amp; analytics notice:</strong> My WorkShop uses essential storage and optional privacy-friendly analytics (GA4) to understand which guides and calculators help visitors. No ad tracking is used.</p><div class="consent-actions"><button type="button" class="btn primary" data-consent-choice="granted">Accept analytics</button><button type="button" class="btn ghost" data-consent-choice="denied">Essential only</button></div>';
if(saved==='granted'||saved==='denied')bar.hidden=true;
document.body.appendChild(bar);
bar.addEventListener('click',e=>{
const btn=e.target.closest('[data-consent-choice]');
if(!btn)return;
applyConsent(btn.dataset.consentChoice);
bar.hidden=true;
});
document.addEventListener('click',e=>{
if(e.target.closest('[data-consent-open]')){bar.hidden=false;bar.querySelector('button')?.focus();}
});
})();


