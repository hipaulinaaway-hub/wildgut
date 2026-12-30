{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const soft='cubic-bezier(.22,1,.36,1)';
const el=(t,c,h='')=>{const e=document.createElement(t);if(c)e.className=c;e.innerHTML=h;return e};

/* build repeated parts */
const reviews=[
 {img:'rev-a',alt:'A smiling woman in an orange jumper under a blue sky'},
 {q:'Three weeks in and my bloating has almost completely gone. I wish I’d found this years ago.',n:'Sandra, 58'},
 {q:'It’s gentle. No rushing to the toilet. Just less bloating and more comfort every single day.',n:'Zoe, 45'},
 {img:'rev-b',alt:'A blonde woman resting her cheek on her hand'},
 {q:'I take it every morning. My digestion feels more regular, and I’ve got way more energy in the afternoons.',n:'Priya, 54'},
 {q:'I was sceptical at first, but my stomach feels completely different: lighter and calmer.',n:'Rachel, 49'},
 {q:'No more feeling backed up. I’ve been so regular since starting this.',n:'Natalie, 55'},
 {q:'My bloating is down and my energy is up. Everything just feels smoother.',n:'Marie, 51'}];
$('#grid').append(...reviews.map((r,i)=>{const s=el('div','slot up',r.img?`<div class="rv ph"><img src="img/${r.img}.webp" alt="${r.alt}"></div>`:`<div class="rv"><span class="stars" data-stars></span><blockquote>“${r.q}”</blockquote><footer>${r.n}<small>Verified buyer</small></footer></div>`);s.style.setProperty('--d',(i%4)*.1+'s');return s}));
const plants=[['Rhubarb Root','Gently supports regularity'],['Aloe Vera','Soothes and supports regularity'],['Ginger Root','Supports healthy digestion'],['Cayenne Pepper','Supports digestive enzymes'],['Dandelion Root','Traditional herb for the liver'],['Nettle Leaf','Traditional herb for water balance'],['Barberry Bark','Traditional herb for digestion'],['Black Garlic','Aged, mellow garlic extract'],['Sugar Beet Fibre','Feeds friendly gut bacteria'],['Glucomannan','Plant fibre from konjac root']];
$('#plants').innerHTML=plants.map(p=>`<div><dt><button aria-pressed="false">${p[0]}</button></dt><dd>${p[1]}</dd></div>`).join('');
const faqs=[['Will it send me rushing to the toilet?','No. It is made to work gently, without sudden or urgent trips.'],['How soon will I feel a difference?','Most people notice a change within 1 to 3 days, but it varies from person to person.'],['Can I take it on a busy day?','Yes. If you feel unsure, start on a Friday night and see how your body responds.'],['Can I keep taking it after 14 days?','Yes. After 14 days you can stay on 1 to 2 capsules a day. It is optional.'],['What if it is not for me?','Every order is covered by a 60-day money-back guarantee.']];
$('#qs').innerHTML=faqs.map((f,i)=>`<div class="qa${i?'':' on'}"><button aria-expanded="${!i}">${f[0]}<svg><use href="#plus"/></svg></button><div class="ex"><p>${f[1]}</p></div></div>`).join('');
$$('[data-stars]').forEach(s=>{s.innerHTML=[0,1,2,3,4].map(()=>`<svg aria-hidden="true"><use href="#star"/></svg>`).join('');s.setAttribute('role','img');s.setAttribute('aria-label','5 stars')});
$$('.btn').forEach(b=>{const t=b.textContent;b.innerHTML=`<span class="cp" aria-hidden="true"><svg><use href="#arrow"/></svg></span><span class="lb">${t}</span>`});
{const u=$('#run ul'),n=[1,2,3].map(()=>{const c=u.cloneNode(true);c.setAttribute('aria-hidden','true');return c});$('#run').append(...n)}

/* hero: one soft opening */
if(!calm){$('.hero .photo img').animate([{transform:'scale(1.03)'},{transform:'none'}],{duration:2200,easing:soft});
 ['.hero .rate','.lead','.cta'].forEach((s,i)=>$(s).animate([{transform:'translateY(16px)',opacity:0},{transform:'none',opacity:1}],{duration:1000,delay:250+i*120,easing:soft,fill:'backwards'}))}

/* entrances, once each */
const inIO=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting||x.boundingClientRect.top<0){inIO.unobserve(x.target);x.target.classList.add('in')}}),{rootMargin:'0px 0px -10% 0px'});
$$('.lm,.up').forEach(e=>inIO.observe(e));

/* footer */
{const foot=$('.foot'),k=$('#kind'),t=k.textContent;let n=0;k.setAttribute('role','heading');k.setAttribute('aria-level','2');k.setAttribute('aria-label',t);
 $('.lm>span',k).innerHTML=t.split(' ').map(w=>`<span aria-hidden="true" style="white-space:nowrap">${[...w].map(c=>`<span class="lt" style="--i:${n++}">${c}</span>`).join('')}</span>`).join(' ');
 new IntersectionObserver((es,o)=>es.forEach(x=>{if(x.isIntersecting){foot.classList.add('in');o.disconnect()}}),{rootMargin:'0px 0px -45% 0px'}).observe(foot);
 if(!calm&&matchMedia('(hover:hover) and (pointer:fine)').matches){let x=0,y=0,X=0,Y=0,q=0;const step=()=>{x+=(X-x)*.06;y+=(Y-y)*.06;foot.style.setProperty('--px',x.toFixed(4));foot.style.setProperty('--py',y.toFixed(4));q=Math.abs(X-x)+Math.abs(Y-y)>.002?requestAnimationFrame(step):0},go=()=>q||(q=requestAnimationFrame(step));
  foot.addEventListener('pointermove',e=>{const b=foot.getBoundingClientRect();X=(e.clientX-b.left)/b.width*2-1;Y=(e.clientY-b.top)/b.height*2-1;go()});foot.addEventListener('pointerleave',()=>{X=Y=0;go()})}}

/* products menu */
const top=$('.top'),pb=$('#prodBtn'),menu=$('#menu');
/* the logo gets slightly smaller once the page scrolls */
{const slim=()=>top.classList.toggle('slim',scrollY>(top.classList.contains('slim')?8:40));addEventListener('scroll',slim,{passive:true});slim()}
let mt;const openMenu=o=>{clearTimeout(mt);top.classList.toggle('open',o);menu.inert=!o;pb.setAttribute('aria-expanded',o)};
[pb,menu].forEach(e=>{e.addEventListener('pointerenter',ev=>ev.pointerType==='mouse'&&openMenu(true));e.addEventListener('pointerleave',ev=>{if(ev.pointerType==='mouse'){clearTimeout(mt);mt=setTimeout(()=>openMenu(false),180)}})});
let byMouse=false;pb.addEventListener('pointerdown',e=>byMouse=e.pointerType==='mouse');
pb.addEventListener('click',e=>{openMenu(e.detail&&byMouse?true:!top.classList.contains('open'));byMouse=false});
document.addEventListener('pointerdown',e=>{if(!top.contains(e.target))openMenu(false)});
top.addEventListener('focusout',e=>{if(e.relatedTarget&&!menu.contains(e.relatedTarget)&&e.relatedTarget!==pb)openMenu(false)});

/* pop-up plants: pointing at a name draws that plant in fine lines over the flower photo */
{const keys=['rhubarb','aloe','ginger','cayenne','dandelion','nettle','barberry','garlic','beet','konjac'],pf=$('#pf'),name=$('figcaption',pf),rows=$$('#plants>div');let now=-1,t;
 const show=i=>{if(i===now)return;now=i;pf.classList.add('drawn');rows.forEach((r,j)=>{r.classList.toggle('on',i===j);$('button',r).setAttribute('aria-pressed',i===j)});
  $$('svg',pf).forEach(o=>{o.classList.add('off');setTimeout(()=>o.remove(),350)});
  const b=el('div','',`<svg viewBox="0 0 420 500" aria-hidden="true">${PL[keys[i]].map(([o,w,d],n,a)=>`<path pathLength="1" d="${d}"${w<1?' class="fine"':''} style="--w:${Math.round(o*110+n/a.length*450)}ms"/>`).join('')}</svg>`);name.before(b.firstChild);
  name.textContent=plants[i][0];if(!calm)name.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:600,delay:120,easing:soft,fill:'backwards'})};
 rows.forEach((r,i)=>{r.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){clearTimeout(t);t=setTimeout(()=>show(i),90)}});r.addEventListener('pointerleave',()=>clearTimeout(t));r.addEventListener('click',()=>show(i));$('button',r).addEventListener('focus',e=>e.target.matches(':focus-visible')&&show(i))});
 new IntersectionObserver((es,o)=>es.forEach(x=>{if(x.isIntersecting){o.disconnect();if(now<0)t=setTimeout(()=>show(0),500)}}),{threshold:.6}).observe(pf)}

/* coming soon: products without a page yet */
$$('[data-goto]').forEach(b=>b.addEventListener('click',()=>{openMenu(false);$('#'+b.dataset.goto).scrollIntoView({block:'center'})}));
/* always open at the top: whatever moves the page in the first moments, before the visitor does, is undone */
{let mine=false;const ev=['wheel','touchstart','pointerdown','keydown'],free=()=>{mine=true;ev.forEach(n=>removeEventListener(n,free,true));removeEventListener('scroll',hold)},hold=()=>{if(!mine&&scrollY)scrollTo({top:0,behavior:'instant'})};
 ev.forEach(n=>addEventListener(n,free,{capture:true,passive:true}));addEventListener('scroll',hold);hold();setTimeout(free,2500)}
/* links inside the page scroll without adding #section to the address, so a refresh always starts at the top */
$$('a[href^="#"]:not([data-later])').forEach(a=>a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;const id=a.getAttribute('href').slice(1),t=document.getElementById(id);if(!t)return;e.preventDefault();if(id==='top')return scrollTo(0,0);t.scrollIntoView();t.tabIndex=-1;t.style.outline='none';t.focus({preventScroll:true})}));
$$('[data-later]').forEach(a=>a.addEventListener('click',e=>e.preventDefault()));
$('#allrev').addEventListener('click',()=>$('#grid').scrollIntoView({block:'center'}));

/* Meet WildGut fills from 20% to 100% while it scrolls in, and is full before Transform covers it */
if(!calm){const say=$('.say'),over=$('.over'),meet=$('.meet');$$('.t',say).forEach(t=>t.innerHTML=t.textContent.split(' ').map(w=>`<span class="wd">${w}</span>`).join(' '));
 const parts=$$('.wd,.cap',say),soft=5;let last=-1,q=0;
 const fill=()=>{q=0;const top=over.getBoundingClientRect().top+scrollY,off=say.offsetTop,a=top+off-innerHeight*.74,b=Math.max(a+160,Math.min(top+meet.offsetHeight-innerHeight,top-66)-24),p=Math.min(1,Math.max(0,(scrollY-a)/(b-a)));if(p===last)return;last=p;parts.forEach((e,i)=>e.style.opacity=(.2+.8*Math.min(1,Math.max(0,(p*(parts.length+soft)-i)/soft))).toFixed(3))};
 const ask=()=>q||(q=requestAnimationFrame(fill));addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);fill()}

/* overlap: Meet WildGut holds only once all of it has been on screen */
{const m=$('.meet'),t=$('.trans');new ResizeObserver(()=>m.parentElement.style.setProperty('--mh',m.offsetHeight+'px')).observe(m);
 if(!calm&&!CSS.supports('animation-timeline:view()')){const f=()=>{if(innerWidth<=900)return t.style.transform=t.style.borderRadius='';const p=Math.min(1,Math.max(0,((innerHeight-(t.parentElement.getBoundingClientRect().bottom-t.offsetHeight))/Math.min(t.offsetHeight,innerHeight-66)-.25)/.75));t.style.transform=p<1?`scale(${.95+.05*p})`:'';t.style.borderRadius=28*(1-p)+'px'};addEventListener('scroll',f,{passive:true});addEventListener('resize',f);f()}}

/* Meet WildGut capsules */
const facts={plants:['--peach','Colon Reset blends 10 botanicals, including aloe vera, ginger and dandelion root.',-2.39],enzymes:['--lime','Digestive Enzymes combines 8 enzymes with minerals for heavy meals. Coming soon.',0],bacteria:['--lavender','3-in-1 Biotic brings pre, pro and postbiotics together, with 65 billion CFU. Coming soon.',-.115],vegan:['#a9d79f','All three formulas are vegan and formulated in the UK.',-.115],gentle:['#ed9a6a','Colon Reset is made without harsh laxatives, so there is no rush to the toilet.',-2.87]};
const say=$('#say');
const caps=$$('.cap').map(c=>{const k=c.dataset.c,[col,txt]=facts[k],b=el('button','',`<i style="--c:${col[0]==='#'?col:`var(${col})`}"><svg><use href="#plus"/></svg></i><span aria-hidden="true">${txt}</span><img src="img/c-${k}.webp" alt="">`);c.append(b);b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','Show a fact about '+k);return{c,b,k,txt}});
/* measure each pill and its open card, so the window can glide between the two */
const fit=()=>{const em=parseFloat(getComputedStyle(say).fontSize),vw=document.documentElement.clientWidth,phone=vw<=900,w=Math.min(570,vw-32),sw=w-(phone?200:210);
 caps.forEach(p=>{const s=p.c.style;s.setProperty('--sw',sw+'px');const r=p.c.getBoundingClientRect(),h=Math.max(phone?92:86,$('span',p.b).offsetHeight+28),l=Math.max(16,Math.min(r.left+facts[p.k][2]*em,vw-w-16))-r.left,x=-l;
  Object.entries({w,h,l,t:(r.height-h)/2,ct:(h-r.height)/2,cl:x,cr:w-x-r.width,ix:x+r.width/2-72,sx:36-r.width/4,mx:x+r.width*.75-(w-49)}).forEach(([k,v])=>s.setProperty('--'+k,v.toFixed(2)+'px'));s.setProperty('--ms',Math.max(r.height/h,(r.width/2+2)/98).toFixed(4))})};
new ResizeObserver(fit).observe(say);addEventListener('resize',fit);document.fonts?.ready.then(fit);fit();
let cur=null,ct;const setCap=o=>{clearTimeout(ct);if(o===cur)return;const was=cur;cur=o;say.classList.toggle('has',!!o);
 caps.forEach(p=>{const on=p===o;if(on){clearTimeout(p.t);p.c.classList.remove('out')}else if(p===was){p.c.classList.add('out');clearTimeout(p.t);p.t=setTimeout(()=>p.c.classList.remove('out'),720)}
  p.c.classList.toggle('on',on);p.b.setAttribute('aria-expanded',on);p.b.setAttribute('aria-label',on?p.txt:'Show a fact about '+p.k)})};
caps.forEach(p=>{p.b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){clearTimeout(ct);if(cur!==p)ct=setTimeout(()=>setCap(p),cur?140:80)}});
 p.b.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){clearTimeout(ct);ct=setTimeout(()=>setCap(null),160)}});
 p.b.addEventListener('click',()=>setCap(cur===p?null:p))});
document.addEventListener('pointerdown',e=>{if(cur&&!cur.c.contains(e.target))setCap(null)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(top.classList.contains('open')){openMenu(false);pb.focus()}setCap(null)}});

/* benefits */
const bens=$$('.ben');const openBen=b=>bens.forEach(x=>{const on=x===b;x.classList.toggle('on',on);$('button',x).setAttribute('aria-expanded',on)});
bens.forEach(b=>{b.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&openBen(b));$('button',b).addEventListener('click',()=>openBen(b));$('button',b).addEventListener('focus',e=>e.target.matches(':focus-visible')&&openBen(b))});

/* pop-up */
const pop=$('#pop'),sheet=$('.sheet'),sc=$('#scroll'),track=$('#track'),thumb=$('#thumb'),bbar=$('#bbar');let closing=false,from=null;
const openPop=(where,src)=>{if(pop.open)return;openMenu(false);from=src||null;const gap=innerWidth-document.documentElement.clientWidth;document.documentElement.style.overflow='hidden';document.body.style.paddingRight=gap+'px';top.style.paddingRight=`calc(var(--side) + ${gap}px)`;top.style.marginRight=-gap+'px';
 pop.showModal();sc.style.scrollBehavior='auto';sc.scrollTop=where==='faq'?$('#faq').offsetTop:0;bars();buyIO.disconnect();buyIO.observe($('#buy'));
 if(!calm){sheet.animate([{transform:'translateY(14px)',opacity:0},{transform:'none',opacity:1}],{duration:450,easing:soft})}};
const closePop=()=>{if(!pop.open||closing)return;closing=true;const end=()=>{pop.close();pop.classList.remove('bye');closing=false;const h=document.documentElement;h.style.overflow='';document.body.style.paddingRight=top.style.paddingRight=top.style.marginRight='';from?.focus({preventScroll:true})};if(calm)return end();pop.classList.add('bye');sheet.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(8px)'}],{duration:240,easing:'ease-in',fill:'forwards'}).onfinish=e=>{end();e.target.cancel()}};
$$('[data-shop]').forEach(b=>b.addEventListener('click',()=>openPop(b.dataset.shop,b)));
$('#popx').addEventListener('click',closePop);pop.addEventListener('cancel',e=>{e.preventDefault();closePop()});
let down=null;pop.addEventListener('pointerdown',e=>down=e.target);pop.addEventListener('click',e=>{if(e.target===pop&&down===pop)closePop()});
const bars=()=>{const H=track.clientHeight,r=sc.clientHeight/sc.scrollHeight,h=Math.max(48,H*Math.min(1,r)),m=sc.scrollHeight-sc.clientHeight;thumb.style.height=h+'px';thumb.style.transform=`translateY(${m>0?(H-h)*sc.scrollTop/m:0}px)`};
sc.addEventListener('scroll',()=>{bars();sheet.classList.toggle('moved',sc.scrollTop>4)},{passive:true});new ResizeObserver(bars).observe(sc);addEventListener('resize',bars);sc.querySelectorAll('img').forEach(i=>i.addEventListener('load',bars));
{let g=null;track.addEventListener('pointerdown',e=>{e.preventDefault();const t=track.getBoundingClientRect(),h=thumb.offsetHeight,m=sc.scrollHeight-sc.clientHeight;if(!thumb.contains(e.target))sc.scrollTop=(e.clientY-t.top-h/2)/(t.height-h)*m;g={y:e.clientY,s:sc.scrollTop,k:m/(t.height-h)};track.setPointerCapture(e.pointerId);track.classList.add('drag')});track.addEventListener('pointermove',e=>{if(g)sc.scrollTop=g.s+(e.clientY-g.y)*g.k});['pointerup','pointercancel'].forEach(n=>track.addEventListener(n,()=>{g=null;track.classList.remove('drag')}))}
const buyIO=new IntersectionObserver(es=>{const x=es[es.length-1],on=!x.isIntersecting&&pop.open;bbar.classList.toggle('on',on);bbar.inert=!on},{root:sc,threshold:.6});buyIO.observe($('#buy'));
const shots=[['main','Colon Reset jar'],['hold','Hands holding a Colon Reset jar'],['water','A woman drinking water'],['flower','Orange flower'],['ritual','A woman smiling with a capsule between her teeth']];
$('#th').append(...shots.map(([s,a],i)=>{const b=el('button','',`<img src="img/${s}.webp" alt="${a}">`);b.setAttribute('aria-pressed',!i);b.addEventListener('click',()=>{if(b.getAttribute('aria-pressed')==='true')return;$$('#th button').forEach(x=>x.setAttribute('aria-pressed',x===b));const old=$('#main img:last-of-type'),n=el('img');n.src=`img/${s}.webp`;n.alt=a;old.after(n);const done=()=>$$('#main img').forEach(x=>x!==n&&n.isConnected&&n===$('#main img:last-of-type')&&x.remove());calm?done():n.animate([{opacity:0,transform:'scale(1.025)'},{opacity:1,transform:'none'}],{duration:700,easing:soft}).onfinish=done});return b}));
$$('[name=plan]').forEach(r=>r.addEventListener('change',()=>{$('#bplan').textContent=r.value;$('#bprice').textContent=$('b',r.parentElement).firstChild.textContent.trim()}));
$$('.qa').forEach(q=>$('button',q).addEventListener('click',()=>{const on=!q.classList.contains('on');$$('.qa').forEach(x=>{x.classList.toggle('on',x===q&&on);$('button',x).setAttribute('aria-expanded',x===q&&on)});setTimeout(bars,480)}));
}
