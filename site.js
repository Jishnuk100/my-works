
const $=s=>document.querySelector(s),W='917736734778';
const y=$('#y');if(y)y.textContent='© '+new Date().getFullYear();
const nv=$('#nv'),mb=$('#mb');mb.onclick=()=>{mb.setAttribute('aria-expanded',nv.classList.toggle('open'))};
let ly=0;const hd=$('#hd'),bar=$('#bar'),dl=$('#days'),li=dl?[...dl.querySelectorAll('li')]:[];
addEventListener('scroll',()=>{const s=scrollY;bar.style.width=s/(document.documentElement.scrollHeight-innerHeight)*100+'%';
hd.classList.toggle('hide',s>ly&&s>200&&!nv.classList.contains('open'));ly=s;
if(dl){const r=dl.getBoundingClientRect(),p=Math.min(1,Math.max(0,(innerHeight*.6-r.top)/r.height));dl.style.setProperty('--h',p*100+'%');li.forEach((l,i)=>l.classList.toggle('on',p>(i/li.length)-.02))}},{passive:true});
const R={s:['Shopify is your fit.','You sell products, so a custom Shopify store gives you checkout, payments and inventory in one place. Development is ₹10,000 to ₹25,000 and takes about 7 days.','Hi Jishnu, I want a Shopify store.'],w:['WordPress is your fit.','For a business site, blog or lead generation, WordPress gives you control over content and SEO at a lower running cost.','Hi Jishnu, I need a WordPress website.'],a:['White-label is your fit.','You handle the client and I build the Shopify or WordPress site as your hidden dev team, monthly or per project.','Hi Jishnu, I run an agency and need a development partner.']};
document.querySelectorAll('.opts button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.opts button').forEach(x=>x.setAttribute('aria-pressed',x===b));const d=R[b.dataset.k];
$('#res').innerHTML='<h3 class="gold">'+d[0]+'</h3><p>'+d[1]+'</p><a class="btn" target="_blank" rel="noopener" href="https://wa.me/'+W+'?text='+encodeURIComponent(d[2])+'">Chat about it on WhatsApp</a>'});
const cf=$('#cf');if(cf)cf.onsubmit=e=>{e.preventDefault();location.href='https://wa.me/'+W+'?text='+encodeURIComponent('Hi Jishnu, I found your portfolio.\nMy mobile: '+$('#m').value.trim()+'\nMessage: '+$('#t').value.trim())};
