/* Квест «Клубочек исполнения желаний». Без регистрации, без сбора данных, 18 пожеланий в quest-data.js */
(function(){
'use strict';
var st=document.getElementById('qs');
if(!st||!window.QWISH)return;
var $=function(s,r){return(r||st).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||st).querySelectorAll(s))};
var P='quest/',rnd=function(a,b){return a+Math.random()*(b-a)};
var CAT=[
{card:'card-zhar',hero:'hero-zhar',hh:'86%',q:'«Я храню свет далёких звёзд и знаю, что даже самая смелая мечта однажды может стать реальностью».'},
{card:'card-emelya',hero:'hero-emelya',hh:'92%',q:'«Говорят, удача любит тех, кто умеет ждать. А я добавлю: и тех, кто не боится действовать!»'},
{card:'card-snegurochka',hero:'hero-snegurochka',hh:'92%',q:'«Самые драгоценные подарки не всегда можно завернуть в красивую бумагу. Иногда они живут в наших сердцах».'},
{card:'card-koschei',hero:'hero-koschei',hh:'92%',q:'«Многие ищут золото в сундуках. Но я знаю: настоящее богатство гораздо интереснее и дороже».',ex:1},
{card:'card-shchuka',hero:'hero-shchuka',hh:'72%',q:'«Я исполняю желания, но самые удивительные чудеса порой случаются совершенно неожиданно!»'},
{card:'card-moroz',hero:'hero-moroz',hh:'90%',q:'«За долгие годы я повидал немало чудес и знаю: самое большое волшебство начинается с доброго сердца».'}
].map(function(c,i){c.n=QWISH[i].name;c.t=QWISH[i].tag.charAt(0).toUpperCase()+QWISH[i].tag.slice(1);c.w=QWISH[i].w;return c});

/* ---------- служебное ---------- */
var timers=[],Q={cat:null,found:0,seenMem:{}};
function later(fn,ms){var t=setTimeout(fn,ms);timers.push(t);return t}
function clearT(){timers.forEach(clearTimeout);timers=[]}
var bgs=[$('#qb1'),$('#qb2')],bgi=0,curBg='';
function setBg(n){if(!n||n===curBg)return;curBg=n;var nx=bgs[bgi^1],pv=bgs[bgi];nx.style.backgroundImage='url('+P+n+'.webp)';nx.classList.add('on');pv.classList.remove('on');bgi^=1}
function go(id,bg){setBg(bg);$$('.qsc').forEach(function(e){e.classList.toggle('on',e.id==='s-'+id)})}
function burst(x,y,s){var fx=$('#qfx'),im=new Image();im.src=P+'i-sparks.webp';im.className='qsp';im.style.left=x+'%';im.style.top=y+'%';if(s)im.style.width='calc(var(--u)*'+s+')',im.style.margin='calc(var(--u)*'+(-s/2)+') 0 0 calc(var(--u)*'+(-s/2)+')';fx.appendChild(im);setTimeout(function(){im.remove()},1400)}

/* ---------- загрузка ---------- */
var IMGS=['bg-start','bg-choose','bg-game','bg-hero','bg-final'].concat(
 CAT.map(function(c){return c.card}),CAT.map(function(c){return c.hero}),
 ['i-sparks','i-star','i-flake','i-clubok','i-parchment','i-envelope','i-key','i-frame','i-chest','i-globe']);
var loading=0;
function preload(){
 if(loading)return;loading=1;var n=0,t0=Date.now();
 function done(){n++;$('#q-pr').textContent=Math.round(n/IMGS.length*100)+'%';
  if(n>=IMGS.length){$$('img[data-src]').forEach(function(i){i.src=i.getAttribute('data-src')});
   setTimeout(function(){go('start','bg-start')},Math.max(0,900-(Date.now()-t0)))}}
 IMGS.forEach(function(f){var i=new Image();i.onload=i.onerror=done;i.src=P+f+'.webp'});
 setTimeout(function(){if(n<IMGS.length){n=IMGS.length-1;done()}},20000);
}
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){preload();io.disconnect()}},{rootMargin:'900px'});io.observe(st)}else preload();

/* ---------- старт ---------- */
$('#q-go').onclick=function(){go('choose','bg-choose');buildCards()};

/* ---------- выбор желания ---------- */
function buildCards(){
 var box=$('#q-cards');box.className='cards';box.innerHTML='';
 CAT.forEach(function(c,i){
  var b=document.createElement('button');b.className='cd';b.type='button';b.setAttribute('aria-label',c.n+': '+c.t);
  b.innerHTML='<img src="'+P+c.card+'.webp" alt=""><span class="lb"><b>'+c.n+'</b><small>'+c.t+'</small></span>';
  b.onclick=function(){choose(i,b)};box.appendChild(b)});
}
function choose(i,btn){
 if($('#q-cards').classList.contains('done'))return;
 Q.cat=i;$('#q-cards').classList.add('done');btn.classList.add('sel');
 var r=$('#q-roll');r.classList.remove('go');void r.offsetWidth;r.classList.add('go');
 later(function(){go('game','bg-game');initGame()},2400);
}

/* ---------- испытание: три звезды ---------- */
var hintT=0;
function initGame(){
 var f=$('#g-field');f.innerHTML='';Q.found=0;
 $$('.g-slots span').forEach(function(s){s.classList.remove('lit')});$('#g-msg').classList.remove('on');
 var W=st.clientWidth,H=st.clientHeight,i;
 for(i=0;i<18;i++){var im=new Image();im.src=P+'i-flake.webp';im.className='fk';im.alt='';
  im.style.cssText='width:calc(var(--u)*'+rnd(5,10).toFixed(1)+');left:'+rnd(2,92).toFixed(1)+'%;top:'+rnd(24,94).toFixed(1)+'%;--d:'+rnd(7,15).toFixed(1)+'s;animation-delay:-'+rnd(0,8).toFixed(1)+'s;opacity:'+rnd(.55,.95).toFixed(2);f.appendChild(im)}
 var pts=[],tries=0;
 while(pts.length<3){var p=[rnd(10,88),rnd(32,86)];tries++;
  if(tries>400||pts.every(function(q){return Math.hypot((q[0]-p[0])*W/100,(q[1]-p[1])*H/100)>Math.min(W,H)*.25}))pts.push(p)}
 pts.forEach(function(p){var b=document.createElement('button');b.type='button';b.className='gs';b.setAttribute('aria-label','Золотая звезда');
  b.style.left=p[0]+'%';b.style.top=p[1]+'%';b.style.animationDelay='-'+rnd(0,2).toFixed(1)+'s';
  b.innerHTML='<img src="'+P+'i-star.webp" alt="">';b.onclick=function(){found(b)};f.appendChild(b)});
 armHint();
}
function armHint(){clearTimeout(hintT);hintT=later(function(){$$('.gs').forEach(function(s){s.classList.add('hint')})},9000)}
function found(b){
 if(b.getAttribute('data-f'))return;b.setAttribute('data-f','1');
 var sl=$$('.g-slots span')[Q.found];Q.found++;
 var br=b.getBoundingClientRect(),sr=sl.getBoundingClientRect(),sb=st.getBoundingClientRect();
 var dx=sr.left+sr.width/2-(br.left+br.width/2),dy=sr.top+sr.height/2-(br.top+br.height/2);
 burst((br.left+br.width/2-sb.left)/sb.width*100,(br.top+br.height/2-sb.top)/sb.height*100,12);
 b.style.animation='none';void b.offsetWidth;b.style.transform='translate('+dx+'px,'+dy+'px) scale(.7)';
 later(function(){b.remove();sl.classList.add('lit')},880);
 $$('.gs').forEach(function(s){s.classList.remove('hint')});
 if(Q.found>=3){clearTimeout(hintT);later(function(){$('#g-msg').classList.add('on');burst(50,50,28)},950);later(enterHero,4300)}else armHint();
}

/* ---------- встреча с героем ---------- */
function enterHero(){
 var c=CAT[Q.cat],fg=$('#hr-fig');
 fg.classList.remove('in','kosh');
 var im=$('#hr-img');im.src=P+c.hero+'.webp';im.alt=c.n;
 $('#hr-w').style.setProperty('--hh',c.hh);fg.style.setProperty('--hh',c.hh);
 if(c.ex)fg.classList.add('kosh');
 $('#hr-name').textContent=c.n;$('#hr-q').textContent=c.q;
 go('hero','bg-hero');
 later(function(){fg.classList.add('in');burst(26,56,22)},450);
}
$('#hr-go').onclick=function(){openEnvelope()};

/* ---------- конверт ---------- */
function pickWish(k){
 var seen={};try{seen=JSON.parse(sessionStorage.getItem('qseen')||'{}')}catch(e){seen=Q.seenMem}
 var s=seen[k]||[],left=[0,1,2].filter(function(i){return s.indexOf(i)<0});
 if(!left.length){s=[];left=[0,1,2]}
 var i=left[Math.floor(Math.random()*left.length)];s.push(i);seen[k]=s;Q.seenMem=seen;
 try{sessionStorage.setItem('qseen',JSON.stringify(seen))}catch(e){}
 return i;
}
function openEnvelope(){
 var c=CAT[Q.cat],w=c.w[pickWish(Q.cat)];Q.wish=w;
 var env=$('#q-env');env.className='env';void env.offsetWidth;
 go('env','bg-hero');
 later(function(){env.classList.add('on','in')},300);
 later(function(){env.classList.remove('in');env.classList.add('shake','keyin')},1400);
 later(function(){env.classList.remove('shake');env.classList.add('glow')},2500);
 later(function(){env.classList.add('open');burst(50,46,22)},3200);
 later(function(){env.classList.add('rise')},3900);
 later(function(){showFinal(w)},5600);
}

/* ---------- финал ---------- */
var fwT=0;
function showFinal(w){
 $('#f-t').textContent=w.t;$('#f-x').textContent=w.x;
 go('final','bg-final');
 clearInterval(fwT);var k=0;
 function pop(){burst(rnd(12,88),rnd(8,38),rnd(14,24))}
 later(pop,900);fwT=setInterval(pop,1700);
}
$('#f-again').onclick=function(){clearInterval(fwT);clearT();go('choose','bg-choose');buildCards()};

/* пауза салюта, когда квест не на экране */
if('IntersectionObserver' in window){new IntersectionObserver(function(es){if(!es[0].isIntersecting)clearInterval(fwT)}).observe(st)}
})();
