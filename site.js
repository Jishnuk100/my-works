
const $=s=>document.querySelector(s),W='917736734778';
const y=$('#y');if(y)y.textContent='© '+new Date().getFullYear();
const nv=$('#nv'),mb=$('#mb');if(mb&&nv)mb.onclick=()=>{mb.setAttribute('aria-expanded',String(nv.classList.toggle('open')))};
let ly=0,ticking=false;const hd=$('#hd'),bar=$('#bar'),dl=$('#days'),li=dl?[...dl.querySelectorAll('li')]:[];
const onScroll=()=>{
ticking=false;
const s=scrollY,max=document.documentElement.scrollHeight-innerHeight;
if(bar&&max>0)bar.style.transform='scaleX('+Math.min(1,Math.max(0,s/max))+')';
if(hd&&nv)hd.classList.toggle('hide',s>ly&&s>200&&!nv.classList.contains('open'));
ly=s;
if(dl){
const r=dl.getBoundingClientRect(),p=Math.min(1,Math.max(0,(innerHeight*.6-r.top)/r.height));
dl.style.setProperty('--p',p.toFixed(4));
li.forEach((l,i)=>l.classList.toggle('on',p>(i/li.length)-.02));
}
};
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});
const R={s:['Shopify is your fit.','You sell products, so a custom Shopify store gives you checkout, payments and inventory in one place. Development is ₹10,000 to ₹25,000 and takes about 7 days.','Hi Jishnu, I want a Shopify store.'],w:['WordPress is your fit.','For a business site, blog or lead generation, WordPress gives you control over content and SEO at a lower running cost.','Hi Jishnu, I need a WordPress website.'],a:['White-label is your fit.','You handle the client and I build the Shopify or WordPress site as your hidden dev team, monthly or per project.','Hi Jishnu, I run an agency and need a development partner.']};
document.querySelectorAll('.opts button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.opts button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));const d=R[b.dataset.k];
$('#res').innerHTML='<h3 class="gold">'+d[0]+'</h3><p>'+d[1]+'</p><a class="btn" target="_blank" rel="noopener" href="https://wa.me/'+W+'?text='+encodeURIComponent(d[2])+'">Chat about it on WhatsApp</a>'});
const cf=$('#cf');if(cf)cf.onsubmit=e=>{e.preventDefault();location.href='https://wa.me/'+W+'?text='+encodeURIComponent('Hi Jishnu, I found your portfolio.\nMy mobile: '+$('#m').value.trim()+'\nMessage: '+$('#t').value.trim())};
const hs=$('#hero-slider');
if(hs){
const bgs=[...hs.querySelectorAll('.hero-slide-bg')];
const copies=[...hs.querySelectorAll('.hero-copy')];
const tabs=[...hs.querySelectorAll('.hero-tab')];
const prev=$('#hero-prev'),next=$('#hero-next');
hs.querySelectorAll('img').forEach(img=>img.addEventListener('error',()=>{img.style.opacity='0'}));
const DUR=6000;
let cur=0,timer=null,paused=false,tx=0;
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const warmSlide=idx=>{
const img=bgs[(idx+bgs.length)%bgs.length]?.querySelector('img');
if(img&&img.loading==='lazy')img.loading='eager';
};
const show=idx=>{
cur=(idx+bgs.length)%bgs.length;
warmSlide(cur);
warmSlide(cur+1);
bgs.forEach((el,i)=>el.classList.toggle('is-active',i===cur));
copies.forEach((el,i)=>{const on=i===cur;el.classList.toggle('is-active',on);el.setAttribute('aria-hidden',String(!on))});
tabs.forEach((el,i)=>{
const on=i===cur;
el.classList.toggle('is-active',on);
el.classList.remove('is-running');
el.setAttribute('aria-current',String(on));
if(on&&!reduceMotion)requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('is-running')));
});
};
const start=()=>{
if(reduceMotion)return;
clearInterval(timer);
timer=setInterval(()=>{if(!paused)show(cur+1)},DUR);
};
tabs.forEach(t=>t.onclick=()=>{show(Number(t.dataset.go));start()});
if(prev)prev.onclick=()=>{show(cur-1);start()};
if(next)next.onclick=()=>{show(cur+1);start()};
hs.addEventListener('mouseenter',()=>{paused=true;hs.classList.add('is-paused')});
hs.addEventListener('mouseleave',()=>{paused=false;hs.classList.remove('is-paused')});
hs.addEventListener('focusin',()=>{paused=true;hs.classList.add('is-paused')});
hs.addEventListener('focusout',e=>{if(!hs.contains(e.relatedTarget)){paused=false;hs.classList.remove('is-paused')}});
hs.addEventListener('keydown',e=>{
if(e.key==='ArrowLeft'){show(cur-1);start()}
else if(e.key==='ArrowRight'){show(cur+1);start()}
});
hs.addEventListener('touchstart',e=>{tx=e.changedTouches[0].clientX},{passive:true});
hs.addEventListener('touchend',e=>{
const dx=e.changedTouches[0].clientX-tx;
if(Math.abs(dx)>45){show(cur+(dx<0?1:-1));start()}
},{passive:true});
start();
}
