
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
const R={s:['Shopify is your fit.','You sell products, so a custom Shopify store gives you checkout, payments and inventory in one place. Development is ₹15,000 to ₹25,000 (flexible to your budget) and takes about 7 days.','Hi Jishnu, I want a Shopify store.'],w:['WordPress is your fit.','For a business site, blog or lead generation, WordPress gives you control over content and SEO at a lower running cost.','Hi Jishnu, I need a WordPress website.'],a:['White-label is your fit.','You handle the client and I build the Shopify or WordPress site as your hidden dev team, monthly or per project.','Hi Jishnu, I run an agency and need a development partner.']};
document.querySelectorAll('.opts button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.opts button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));const d=R[b.dataset.k];
track('fit_quiz_select',{selection:b.dataset.k,page_path:location.pathname});
$('#res').innerHTML='<h3 class="gold">'+d[0]+'</h3><p>'+d[1]+'</p><a class="btn" target="_blank" rel="noopener" href="https://wa.me/'+W+'?text='+encodeURIComponent(d[2])+'">Chat about it on WhatsApp</a>'});
const cf=$('#cf');if(cf)cf.onsubmit=e=>{e.preventDefault();const role=$('#role')?.value||'',budget=$('#budget')?.value||'';track('lead_form_submit',{role,budget,page_path:location.pathname});const lines=['Hi Jishnu, I found your portfolio.'];if(role)lines.push('Who I am: '+role);if(budget)lines.push('Target budget: '+budget);lines.push('My mobile: '+$('#m').value.trim(),'Message: '+$('#t').value.trim());location.href='https://wa.me/'+W+'?text='+encodeURIComponent(lines.join('\n'))};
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
const img=slides[(idx+slides.length)%slides.length]?.querySelector('img');
if(img&&img.loading==='lazy')img.loading='eager';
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
warmSlide(0);warmSlide(1);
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
const totalEl=$('#calc-total'),agencyEl=$('#calc-agency'),daysEl=$('#calc-days'),saveEl=$('#calc-save'),listEl=$('#calc-breakdown'),waEl=$('#calc-wa');
const updateCalc=()=>{
const clientBtn=calc.querySelector('[data-group="client"] .calc-opt[aria-pressed="true"]');
const designBtn=calc.querySelector('[data-group="design"] .calc-opt[aria-pressed="true"]');
const catalogBtn=calc.querySelector('[data-group="catalog"] .calc-opt[aria-pressed="true"]');
const addonBtns=[...calc.querySelectorAll('[data-group="addons"] .calc-opt[aria-pressed="true"]')];
let total=Number(clientBtn?.dataset.base||15000);
let agency=Number(clientBtn?.dataset.agency||55000);
let days=Number(clientBtn?.dataset.days||7);
total+=Number(designBtn?.dataset.add||0)+Number(catalogBtn?.dataset.add||0);
agency+=Number(designBtn?.dataset.agencyAdd||0)+Number(catalogBtn?.dataset.agencyAdd||0);
days+=Number(designBtn?.dataset.daysAdd||0)+Number(catalogBtn?.dataset.daysAdd||0);
addonBtns.forEach(b=>{total+=Number(b.dataset.add||0);agency+=Number(b.dataset.agencyAdd||0)});
total=Math.min(25000,total);
const saved=Math.max(0,agency-total);
if(totalEl)totalEl.textContent=fmtInr(total);
if(agencyEl)agencyEl.textContent=fmtInr(agency);
if(daysEl)daysEl.textContent='~'+days+' days';
if(saveEl)saveEl.innerHTML='You save roughly <b>'+fmtInr(saved)+'</b> compared to traditional Indian agencies.';
const clientLabel=clientBtn?.dataset.val==='agency'?'White-label agency Shopify build (NDA protected)':clientBtn?.dataset.val==='revamp'?'Existing Shopify store redesign & speed cleanup':'Custom mobile-first Shopify Online Store 2.0 theme';
const items=[clientLabel,designBtn?.dataset.val||'Custom from references','Catalogue: '+(catalogBtn?.dataset.val||'1–15 products'),...addonBtns.map(b=>b.dataset.val).filter(Boolean),'Launch support & handover video'];
if(listEl)listEl.innerHTML=items.map(i=>'<li>'+i.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</li>').join('');
if(waEl){
const msg='Hi Jishnu, I used your Shopify Cost Calculator:\n- Project: '+(clientBtn?.dataset.val||'founder')+'\n- Design: '+(designBtn?.dataset.val||'')+'\n- Catalogue: '+(catalogBtn?.dataset.val||'')+'\n- Features: '+(addonBtns.map(b=>b.dataset.val).join(', ')||'Standard')+'\n- Estimate: '+fmtInr(total)+' (~'+days+' days)\nLet us discuss my exact budget and timeline.';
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
rto.querySelectorAll('input').forEach(inp=>inp.addEventListener('input',updateRto));
updateRto();
}
document.addEventListener('click',e=>{
const a=e.target.closest('a');
if(!a)return;
const href=a.getAttribute('href')||'';
if(a.id==='calc-wa'){
track('calculator_quote_click',{estimate:$('#calc-total')?.textContent||'',page_path:location.pathname});
}
if(a.id==='rto-wa'){
track('rto_calc_quote_click',{monthly_rto_loss:$('#rto-loss')?.textContent||'',page_path:location.pathname});
}
if(href.includes('wa.me')){
track('whatsapp_click',{link_text:(a.textContent||'').trim().slice(0,60),page_path:location.pathname});
if(a.closest('.cta-mid'))track('blog_cta_click',{link_text:(a.textContent||'').trim().slice(0,60),page_path:location.pathname});
}
});
