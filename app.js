(()=>{'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
/* ---------- storage ---------- */
let S={tickets:0,best:{},ach:{},own:['t0','f0','h0','x0'],eq:{t:'t0',f:'f0',h:'h0',x:'x0'},hits:0,golds:0,mu:.5,sf:.8,mute:false,rm:matchMedia('(prefers-reduced-motion:reduce)').matches,cz:{src:'mole',z:1,x:50,y:50}};
try{const o=JSON.parse(localStorage.getItem('fm'));if(o)S={...S,...o,eq:{...S.eq,...o.eq},cz:{...S.cz,...o.cz}}}catch{}
const save=()=>{try{localStorage.setItem('fm',JSON.stringify(S))}catch{}};
const idb=()=>new Promise((r,j)=>{const q=indexedDB.open('fm',1);q.onupgradeneeded=()=>q.result.createObjectStore('k');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});
const dbSet=async(k,v)=>{try{(await idb()).transaction('k','readwrite').objectStore('k').put(v,k)}catch{}};
const dbGet=async k=>{try{const d=await idb();return await new Promise(r=>{const q=d.transaction('k').objectStore('k').get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r()})}catch{}};
/* ---------- audio ---------- */
let AC,mg,sg,mt=0,ms=0;
function au(){if(AC){AC.state==='suspended'&&AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)();mg=AC.createGain();sg=AC.createGain();mg.connect(AC.destination);sg.connect(AC.destination);vol()}catch{}}
const vol=()=>{if(AC){mg.gain.value=S.mute?0:S.mu*.35;sg.gain.value=S.mute?0:S.sf*.6}};
function tone(f,d=.1,ty='square',v=.3,sl=0,at=0,dst){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(sl)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+sl),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(dst||sg);o.start(t);o.stop(t+d+.02)}
const seq=(a,d,ty,v,gap)=>a.forEach((f,i)=>tone(f,d,ty,v,0,i*gap));
const SFX={click:()=>tone(600,.06,'triangle',.3,300),pop:()=>tone(200,.15,'sine',.25,400),hit:()=>{tone(180,.12,'square',.3,-100);tone(900,.08,'triangle',.2,300)},miss:()=>tone(140,.18,'sawtooth',.2,-60),gold:()=>seq([660,880,1320],.15,'triangle',.3,.07),combo:()=>seq([520,780],.1,'square',.2,.06),bad:()=>tone(110,.3,'sawtooth',.35,-50),count:()=>tone(440,.12,'square',.3),go:()=>tone(880,.3,'square',.3),over:()=>seq([400,330,260,180],.25,'triangle',.3,.18),win:()=>seq([523,659,784,1047,1319],.25,'triangle',.3,.1),bonus:()=>seq([700,900,1100],.1,'sine',.3,.06)};
const sfx=n=>{au();SFX[n]()};
function music(){clearInterval(mt);mt=setInterval(()=>{if(document.hidden)return;const b=[110,110,146.8,130.8][(ms>>3)&3],n=b*2*2**([0,3,5,7,10,12,10,7][ms%8]/12);tone(n,.18,'triangle',.25,0,0,mg);if(ms%2==0)tone(b/2,.3,'sine',.4,0,0,mg);if(ms%4==2)tone(2000,.03,'square',.04,0,0,mg);ms++},230)}
const first=()=>{au();if(!mt)music()};addEventListener('pointerdown',first,{once:true});addEventListener('keydown',first,{once:true});
/* ---------- helpers ---------- */
const hash=s=>[...s].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619),2166136261)>>>0;
const mul=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let tt=0;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)};
const today=()=>new Date().toISOString().slice(0,10);
const MOLE='<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#7a4f33"/><circle cx="50" cy="58" r="36" fill="#a9754d"/><circle cx="35" cy="42" r="8" fill="#fff"/><circle cx="65" cy="42" r="8" fill="#fff"/><circle cx="37" cy="44" r="4" fill="#111"/><circle cx="63" cy="44" r="4" fill="#111"/><ellipse cx="50" cy="57" rx="10" ry="7" fill="#ff8aa8"/><rect x="43" y="67" width="6" height="10" rx="2" fill="#fff"/><rect x="51" y="67" width="6" height="10" rx="2" fill="#fff"/></svg>';
let photoURL=null,pend=null,draft=null;

function face(){return`<img src="assets/char.jpg" draggable="false" alt="موشتهدی" style="object-position:50% 40%;transform-origin:50% 40%;transform:scale(2)">`}
/* ---------- items ---------- */
const ITEMS=[['t','t0','شب کارناوال',0],['t','t1','نمایشگاه غروب',40],['t','t2','شب زمردی',60],['f','f0','قاب طلایی',0],['f','f1','قاب نئون',30],['f','f2','قاب صورتی',30],['h','h0','سوراخ چوبی',0],['h','h1','سوراخ فلزی',50],['h','h2','سوراخ نئون',70],['x','x0','جرقه ✨',0],['x','x1','قلب 💖',25],['x','x2','سکه 🪙',40]];
const KN={t:'پس‌زمینه‌ها',f:'قاب شخصیت',h:'طرح سوراخ‌ها',x:'افکت‌ها'},FX={x0:'✨',x1:'💖',x2:'🪙'};
const ACH={first:['🔨','اولین ضربه'],combo:['🔥','استاد کمبو'],gold:['🌟','شکارچی طلا'],perfect:['🎯','دقت کامل'],champ:['👑','قهرمان آرکید']};
const board=$('#board');
function theme(){document.body.className=S.eq.t+(S.rm?' rm':'');board.className='mach '+S.eq.f+' '+S.eq.h}
/* ---------- screens ---------- */
const sel={mode:'classic',diff:'normal'};
const DIFF={easy:{up:1.6,gap:1.1,max:2},normal:{up:1.15,gap:.8,max:3},hard:{up:.85,gap:.55,max:3}};
const MODES={classic:{n:'کلاسیک',t:60}};const DN={easy:'آسان',normal:'متوسط',hard:'سخت'};
const keyOf=(m,d)=>m==='daily'?'daily'+today():m+'_'+d;
function go(n){$$('.scr').forEach(s=>s.classList.toggle('on',s.id===n));({menu:rMenu,mode:rMode,scores:rScores,shop:rShop,set:rSet})[n]?.()}
function rMenu(){$('#tk').textContent=S.tickets;$('#mface').innerHTML=face()}
function rMode(){$('#mface2').innerHTML=face();$('#diffs').innerHTML=Object.keys(DIFF).map(d=>`<button class="btn alt ${d===sel.diff?'sel':''}" data-d="${d}">${DN[d]}</button>`).join('');$('#mbest').textContent='بهترین امتیاز: '+(S.best[keyOf('classic',sel.diff)]||0)}
function rScores(){$('#stbl').innerHTML='<table><tr><th>حالت</th><th>آسان</th><th>متوسط</th><th>سخت</th></tr><tr><td>کلاسیک</td>'+Object.keys(DIFF).map(d=>`<td>${S.best[keyOf('classic',d)]||0}</td>`).join('')+'</tr></table>';$('#ach').innerHTML=Object.entries(ACH).map(([k,[e,n]])=>`<div class="badge ${S.ach[k]?'on':''}">${e} ${n}</div>`).join('')}
function rShop(){$('#tk2').textContent=S.tickets;$('#shopl').innerHTML=Object.entries(KN).map(([k,n])=>`<h3>${n}</h3>`+ITEMS.filter(i=>i[0]===k).map(([,id,nm,c])=>{const own=S.own.includes(id),on=S.eq[k]===id;return`<div class="item"><button class="btn ${on?'':'alt'}" data-id="${id}">${nm}<br>${on?'✔ انتخاب شده':own?'انتخاب':'🎟 '+c}</button></div>`}).join('')).join('')}
function rSet(){$('#mu').value=S.mu;$('#sf').value=S.sf;$('#mute').checked=S.mute;$('#rm').checked=S.rm}
/* ---------- fx ---------- */
function burst(el,n,e){if(S.rm)n=Math.min(n,3);const r=el.getBoundingClientRect(),l=$('#fx');for(let i=0;i<n;i++){const s=document.createElement('span');s.textContent=e||FX[S.eq.x];s.style.left=r.left+r.width/2+'px';s.style.top=r.top+r.height*.4+'px';l.appendChild(s);const a=Math.random()*6.28,d=40+Math.random()*60;s.animate([{transform:'translate(0,0) scale(.5)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d-30}px) scale(1.2)`,opacity:0}],{duration:600+Math.random()*300}).onfinish=()=>s.remove()}}
function confetti(){const l=$('#fx'),em=['🎉','✨','⭐','🎊','💖'];for(let i=0;i<(S.rm?10:50);i++){const s=document.createElement('span');s.textContent=em[i%5];s.style.left=Math.random()*100+'vw';s.style.top='-30px';l.appendChild(s);s.animate([{transform:'translateY(0) rotate(0)'},{transform:`translateY(${innerHeight+40}px) rotate(${Math.random()*720}deg)`}],{duration:1800+Math.random()*1500,delay:Math.random()*500,fill:'backwards'}).onfinish=()=>s.remove()}}
function shake(){if(S.rm)$('#game').animate([{filter:'brightness(1.6)'},{filter:'none'}],{duration:200});else board.animate([{transform:'translate(0)'},{transform:'translate(-7px,3px)'},{transform:'translate(6px,-4px)'},{transform:'translate(0)'}],{duration:240})}
function big(t){const b=$('#big');b.textContent=t;b.animate([{transform:'scale(.4)',opacity:0},{transform:'scale(1.1)',opacity:1,offset:.3},{transform:'scale(1)',opacity:0}],{duration:S.rm?600:900})}
function pop(H,t,c){const e=document.createElement('div');e.className='ft';e.textContent=t;e.style.color=c;H.el.appendChild(e);e.onanimationend=()=>e.remove()}
/* ---------- game ---------- */
const Hs=[];for(let i=0;i<9;i++){const el=document.createElement('div');el.className='hole';el.dataset.i=i;el.innerHTML='<div class="well"></div><div class="clip"><div class="mole"></div></div>';board.appendChild(el);Hs.push({el,m:el.querySelector('.mole'),s:'idle',t:0})}
let G=null,last=0,cache={};
const setT=(id,v)=>{if(cache[id]!==v){cache[id]=v;$('#'+id).textContent=v}};
const mult=()=>G.combo>=10?4:G.combo>=6?3:G.combo>=3?2:1;
function hud(){setT('hs',G.score);setT('ht',G.M.lives?Math.floor(G.el)+'ث ♥'+G.lives:Math.max(0,Math.ceil(G.time)));setT('hl',G.lv);setT('hc',G.combo+' · ×'+mult());setT('hb',Math.max(G.best,G.score))}
function start(){au();const M=MODES[sel.mode],dk=sel.mode==='daily'?'hard':sel.diff;
 G={M,dk,D:DIFF[dk],key:keyOf(sel.mode,sel.diff),R:sel.mode==='daily'?mul(hash(today())):Math.random,score:0,combo:0,max:0,hits:0,miss:0,bad:0,golds:0,time:M.lives?1e9:M.t||60,el:0,lives:M.lives||0,lv:1,sp:.7,ph:'count',cd:3,cn:-1};
 G.best=S.best[G.key]||0;cache={};
 Hs.forEach(H=>{H.a&&H.a.cancel();H.s='idle';H.m.className='mole';H.m.innerHTML=`<div class="face">${face()}</div><b class="bd"></b>`});
 $('#pause').classList.remove('on');go('game');hud()}
function emerge(H,type){H.a&&H.a.cancel();H.s='em';H.t=0;H.type=type;const up=G.up;H.life=up*({speed:.45,gold:.9,bonus:.9}[type]||1);
 H.m.className='mole m-'+type;H.m.lastChild.textContent={gold:'★',speed:'⚡',bonus:'+۵ث',decoy:'💣'}[type]||'';
 H.a=H.m.animate(S.rm?[{transform:'translateY(106%)'},{transform:'translateY(0)'}]:[{transform:'translateY(106%) scale(.9,1.15)'},{transform:'translateY(-6%) scale(1.06,.94)',offset:.7},{transform:'translateY(0) scale(1)'}],{duration:170,easing:'ease-out',fill:'forwards'});sfx('pop')}
function leave(H,hit){H.a&&H.a.cancel();H.s=hit?'hit':'down';H.t=0;
 H.a=H.m.animate(hit&&!S.rm?[{transform:'translateY(0)'},{transform:'translateY(8%) scale(1.25,.7) rotate(-8deg)',offset:.4},{transform:'translateY(106%) scale(.9,1.1)'}]:[{transform:'translateY(0)'},{transform:'translateY(106%)'}],{duration:hit?320:200,easing:'ease-in',fill:'forwards'})}
function tap(i){if(!G||G.ph!=='play')return;const H=Hs[i],M=G.M;
 if(H.s==='idle'){G.miss++;G.combo=0;if(M.pen)G.score=Math.max(0,G.score-M.pen);sfx('miss');pop(H,M.pen?'-'+M.pen:'ریدی برار','#ccd');hud();return}
 if(H.s!=='up')return;const ty=H.type;leave(H,true);
 if(ty==='decoy'){G.score=Math.max(0,G.score-15);G.combo=0;G.bad++;sfx('bad');pop(H,'سر توپ خوردی','#ff5a5a');shake();burst(H.el,5,'💥')}
 else{G.hits++;G.combo++;G.max=Math.max(G.max,G.combo);
  if(ty==='bonus'){G.time+=5;pop(H,'+۵ث','#6dff9a');sfx('bonus')}
  else{const p=(ty==='gold'?50:ty==='speed'?20:10)*mult();G.score+=p;pop(H,'+'+p,ty==='gold'?'#ffd700':'#fff');if(ty==='gold'){G.golds++;sfx('gold');shake()}else sfx('hit')}
  burst(H.el,ty==='gold'?9:4);if([3,6,10].includes(G.combo))setTimeout(()=>sfx('combo'),120)}
 hud()}
function frame(ts){requestAnimationFrame(frame);const dt=Math.min(.1,(ts-last)/1000||0);last=ts;if(!G||G.ph==='pause'||G.ph==='end')return;
 if(G.ph==='count'){G.cd-=dt;const n=Math.max(0,Math.ceil(G.cd));if(n!==G.cn){G.cn=n;if(n>0){big(n);sfx('count')}else{big('برو!');sfx('go');G.ph='play'}}return}
 const M=G.M,D=G.D;G.time-=dt;G.el+=dt;
 G.lv=1+Math.floor(G.score/150)+(M.lives?Math.floor(G.el/25):0);const k=Math.max(.5,1-(G.lv-1)*.05)*(M.sp||1);G.up=D.up*k;
 for(const H of Hs){H.t+=dt;
  if(H.s==='em'&&H.t>=.17)H.s='up';
  if(H.s==='up'&&H.t>=H.life+.17){if(H.type==='normal'||H.type==='gold'||H.type==='speed'){G.miss++;G.combo=0;if(M.lives){G.lives--;shake()}}leave(H,false)}
  if((H.s==='hit'&&H.t>=.34)||(H.s==='down'&&H.t>=.22))H.s='idle'}
 G.sp-=dt;const act=Hs.filter(h=>h.s!=='idle').length;
 if(G.sp<=0&&act<D.max){const free=Hs.filter(h=>h.s==='idle'),H=free[Math.floor(G.R()*free.length)];
  if(H){const r=G.R();emerge(H,r<.05?'gold':r<.12?'speed':r<.17&&!M.lives?'bonus':r<.27&&G.lv>=2?'decoy':'normal')}
  G.sp=D.gap*k*(.6+G.R()*.8)}
 hud();if(G.time<=0||(M.lives&&G.lives<=0))end()}
requestAnimationFrame(frame);
function end(){G.ph='end';Hs.forEach(H=>{if(H.s==='em'||H.s==='up')leave(H,false)});
 const tries=G.hits+G.miss+G.bad,acc=tries?Math.round(G.hits/tries*100):0,prev=S.best[G.key]||0,rec=G.score>prev&&G.score>0,tk=Math.floor(G.score/20)+(acc>=80?3:0)+1;
 if(rec)S.best[G.key]=G.score;S.tickets+=tk;S.hits+=G.hits;S.golds+=G.golds;
 const ok={first:S.hits>=1,combo:G.max>=10,gold:S.golds>=10,perfect:acc===100&&G.hits>=15,champ:G.score>=800},nw=[];
 for(const k in ok)if(ok[k]&&!S.ach[k]){S.ach[k]=1;nw.push(ACH[k].join(' '))}save();
 const row=(a,b)=>`<span>${a}</span><b>${b}</b>`;
 $('#mface3').innerHTML=face();$('#ot').textContent='زمان تمام شد!';
  $('#ostats').innerHTML=row('امتیاز نهایی',G.score)+row('بیشترین کمبو',G.max)+row('دقت',acc+'%')+row('ضربه‌های موفق',G.hits)+row('هدف‌های از دست رفته',G.miss)+row('درجه سختی',DN[G.dk])+row('بهترین امتیاز',Math.max(prev,G.score))+row('بلیت دریافتی','🎟 '+tk);
 $('#orec').classList.toggle('on',rec);
 setTimeout(()=>{go('over');if(rec){confetti();sfx('win')}else sfx('over');if(nw.length)setTimeout(()=>toast('دستاورد جدید: '+nw.join(', ')),700)},500)}
function pause(){if(G&&(G.ph==='play'||G.ph==='count')){G.pp=G.ph;G.ph='pause';$('#pause').classList.add('on')}}
function resume(){if(G&&G.ph==='pause'){G.ph=G.pp;$('#pause').classList.remove('on')}}
$('#pbtn').onclick=pause;$('#resume').onclick=resume;
$('#quit').onclick=()=>{G.ph='end';$('#pause').classList.remove('on');go('menu')};
document.addEventListener('visibilitychange',()=>document.hidden&&pause());
board.addEventListener('pointerdown',e=>{e.preventDefault();const h=e.target.closest('.hole');if(h)tap(+h.dataset.i)});
const KEYS={7:0,8:1,9:2,4:3,5:4,6:5,1:6,2:7,3:8,q:0,w:1,e:2,a:3,s:4,d:5,z:6,x:7,c:8};
addEventListener('keydown',e=>{const k=e.key.toLowerCase();
 if($('#game').classList.contains('on')){if(k==='escape'){G?.ph==='pause'?resume():pause();return}if(k in KEYS&&!e.repeat){e.preventDefault();tap(KEYS[k])}}
 else if(k==='escape'&&!$('#menu').classList.contains('on'))go('menu')});
/* ---------- wiring ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('.btn');if(b)sfx('click');const g=e.target.closest('[data-go]');
 if(g){go(g.dataset.go)}
 const m=e.target.closest('[data-m]');if(m){sel.mode=m.dataset.m;rMode()}
 const d=e.target.closest('[data-d]');if(d){sel.diff=d.dataset.d;rMode()}
 const it=e.target.closest('[data-id]');if(it){const[k,id,,c]=ITEMS.find(i=>i[1]===it.dataset.id);
  if(!S.own.includes(id)){if(S.tickets<c)return toast('بلیت کافی نداری — به بازی ادامه بده!');S.tickets-=c;S.own.push(id)}S.eq[k]=id;save();theme();rShop()}});
$('#start').onclick=start;$('#again').onclick=start;
$('#mu').oninput=e=>{S.mu=+e.target.value;vol();save()};$('#sf').oninput=e=>{S.sf=+e.target.value;vol();save()};
$('#mute').onchange=e=>{S.mute=e.target.checked;vol();save()};$('#rm').onchange=e=>{S.rm=e.target.checked;theme();save()};
$('#fs').onclick=()=>{try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}catch{}};
/* ---------- boot ---------- */
for(let i=0;i<26;i++){const s=document.createElement('i'),z=3+Math.random()*6;s.style.cssText=`left:${Math.random()*100}%;width:${z}px;height:${z}px;animation-duration:${8+Math.random()*12}s;animation-delay:-${Math.random()*15}s`;$('#bg').appendChild(s)}
theme();rMenu();

})();
