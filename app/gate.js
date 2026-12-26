/* ===== Sign in with Google. The person's own plant stands under glass at night, and their tasks, goals and progress circle it. =====
   Signing in draws everything into the glass. What the account holds comes back out of it. */
(function(){
var s='idle',why='',kind='',drawn='',line='',after='',O=[],TURN=30000,RX=128,RY=52,TILT=-.16,CX=195,CY=228,drag=null,ease=0;/* s: idle, open (Google's window), busy, ask, joined (too late to cancel), done */
function N(n,a,b){return n+' '+(n===1?a:b||a+'s')}
function cut(t){t=t.trim();return esc(t.length>17?t.slice(0,16).trim()+'…':t)}
/* five things that are really theirs. A new phone shows what will be kept instead. */
function items(){var L=[],k=streak(),b=Object.keys(S.ach).length,f=fmin(),g=S.goals.filter(function(g){return g.p<100}),add=function(i,t){L.push([i,t])};
if(S.tasks[0])add('check',cut(S.tasks[0].t));if(g[0])add('goals',cut(g[0].n)+' · '+g[0].p+'%');if(k>1)add('bolt',k+'-day streak');if(g[1])add('goals',cut(g[1].n)+' · '+g[1].p+'%');if(b)add('star',N(b,'badge'));if(S.caps.length)add('book',N(S.caps.length,'letter'));if(f>=60)add('focus',fmt(f)+' of focus');if(S.tasks[1])add('check',cut(S.tasks[1].t));
[['check','Your tasks'],['goals','Your goals'],['bolt','Streaks'],['star','Badges'],['book','Letters'],['focus','Focus time']].forEach(function(x){if(L.length<5&&!L.some(function(y){return y[0]===x[0]}))L.push(x)});return L.slice(0,5)}
function pot(){var c=S.classic,o;S.classic=false;o=plant();S.classic=c;return o.svg}
function chips(){return items().map(function(x){return '<span class="dm-c">'+ic(x[0],16)+x[1]+'</span>'}).join('')}
function half(front){var a=[],i,t;for(i=0;i<=24;i++){t=(front?0:Math.PI)+i/24*Math.PI;a.push(spot(t))}return '<svg class="dm-o" viewBox="0 0 390 400"><path d="M'+a.map(function(p){return (CX+p.x).toFixed(1)+' '+(CY+p.y).toFixed(1)}).join('L')+'" fill="none" stroke="#F1DCA7" stroke-opacity="'+(front?.55:.25)+'" stroke-width="1.6" stroke-linecap="round" stroke-dasharray=".1 8"/></svg>'}
function spot(t){var a=RX*Math.cos(t),b=RY*Math.sin(t);return{x:a*Math.cos(TILT)-b*Math.sin(TILT),y:a*Math.sin(TILT)+b*Math.cos(TILT)}}
function scene(){var i,st=['','',''],ry='',D='M22 214V104C22 54 56 20 100 20s78 34 78 84v110z';
for(i=0;i<66;i++)st[i%3]+='<circle cx="'+(i*137.5%390).toFixed(0)+'" cy="'+((i*i*31+i*47)%418+4)+'" r="'+(.6+i%4*.36).toFixed(2)+'"/>';
for(i=0;i<14;i++)ry+='<path d="M0 0L-'+(9+i%3*5)+' -210H'+(9+i%3*5)+'Z" transform="rotate('+i*360/14+')"/>';
return '<div class="gt-sky">'+st.map(function(c,j){return '<svg class="st s'+j+'" viewBox="0 0 390 430" preserveAspectRatio="xMidYMin slice" fill="#FDFBF3">'+c+'</svg>'}).join('')+'<svg class="gt-m" viewBox="-60 -60 120 120"><circle r="58" fill="#EAF2E3" opacity=".08"/><circle r="40" fill="#EAF2E3" opacity=".07"/><path d="M.5-23A23 23 0 1 0 21.4 8.4 19 19 0 1 1 .5-23Z" fill="#F3F0DF"/></svg><i class="gt-s"></i></div>'+
'<div class="brand">'+logo(26)+'AERA</div><div class="gt-w"><div class="dm" id="dm">'+
'<svg class="dm-r" viewBox="-210 -210 420 420"><defs><radialGradient id="gry" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="205"><stop offset=".1" stop-color="#F1DCA7" stop-opacity="0"/><stop offset=".42" stop-color="#F1DCA7" stop-opacity=".34"/><stop offset="1" stop-color="#F1DCA7" stop-opacity="0"/></radialGradient></defs><g fill="url(#gry)">'+ry+'</g></svg><i class="dm-h"></i>'+
'<svg class="dm-g" viewBox="0 0 1600 150" preserveAspectRatio="none"><path d="M0 62Q400 0 800 40T1600 30V150H0z" fill="#1E3B2C"/><path d="M0 96Q380 40 800 66T1600 78V150H0z" fill="#12211A"/></svg>'+
half(0)+'<div class="dm-k" id="dmb"></div><i class="dm-u"></i><div class="dm-p" id="dmp"></div>'+
'<svg class="dm-d" viewBox="0 0 200 262"><defs><linearGradient id="gd1" x1="0" x2="1"><stop stop-color="#fff" stop-opacity=".26"/><stop offset=".22" stop-color="#fff" stop-opacity=".05"/><stop offset=".72" stop-color="#fff" stop-opacity=".02"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/></linearGradient><linearGradient id="gd2" x1="0" x2="1"><stop stop-color="#8A6F3D"/><stop offset=".3" stop-color="#F6E6BC"/><stop offset=".55" stop-color="#C9A86A"/><stop offset="1" stop-color="#7E663A"/></linearGradient><linearGradient id="gd3" x1="0" x2="1"><stop stop-color="#13261C"/><stop offset=".35" stop-color="#3E5F4D"/><stop offset="1" stop-color="#0F1E16"/></linearGradient></defs>'+
'<path d="'+D+'" fill="url(#gd1)" stroke="#fff" stroke-opacity=".5" stroke-width="1.6"/><path d="M36 198V110c0-36 16-58 40-70" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/><path d="M49 196v-70" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="3" stroke-linecap="round"/><path d="M165 118v74" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="7" stroke-linecap="round"/><path d="M122 33c14 6 24 16 31 28" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="3" stroke-linecap="round"/>'+
'<circle cx="100" cy="11" r="8" fill="url(#gd2)"/><rect x="91" y="17" width="18" height="5" rx="2.500" fill="url(#gd2)"/><rect x="10" y="211" width="180" height="12" rx="6" fill="url(#gd2)"/><path d="M18 223h164l-7 18a8 8 0 0 1-8 6H33a8 8 0 0 1-8-6z" fill="url(#gd3)"/><path d="M27 236h146" stroke="#C9A86A" stroke-width="1.6"/></svg><span class="dm-l"><i id="dmg"></i></span>'+
half(1)+'<div class="dm-k" id="dmf"></div>'+(S.von?'<span class="gv">'+veroSvg('happy')+'</span>':'')+'</div></div>'}
function first(){var n=S.name&&S.name!=='Aera User'?S.name.trim().split(/\s+/)[0]:'';return n?', '+esc(n):''}
/* what signing in is good for, in this person's own numbers. Written once, when the screen opens. */
function pitch(){var t=S.tasks.length,g=S.goals.length,k=streak(),W=[];if(t)W.push(N(t,'task'));if(g)W.push(N(g,'goal'));if(k>1)W.push(k+'-day streak');
line=W.length?'Save your '+(W.length>1?W.slice(0,-1).join(', ')+' and ':'')+W[W.length-1]+', and find them on any phone you sign in to.':'Save your tasks, goals and progress. If you already use AERA, sign in and it all comes back.'}
function panel(){var h=function(a,b){return '<h1>'+a+'</h1><p>'+b+'</p>'},L;
if(s==='ask')return h('This phone already has data','It was saved by another account. What should happen with it?')+'<button class="gt-o" data-a="gas" data-v="1">'+ic('plus',22)+'<span><b>Add it to my account</b><small>Tasks, goals and progress are combined</small></span></button><button class="gt-o" data-a="gas" data-v="0">'+ic('trash',22)+'<span><b>Remove it from this phone</b><small>'+(account.unsaved()?'Parts of it were never saved to that account':'It’s still saved in the other account')+'</small></span></button><button class="gt-l" data-a="gnx">Cancel</button>';
if(s==='done'){L=[[S.tasks.length,'task'],[S.goals.length,'goal'],[Object.keys(S.hist).length,'active day'],[Object.keys(S.ach).length,'badge']].filter(function(x){return x[0]});
return (kind==='back'?h('Welcome back'+first(),'Your garden is just as you left it.'):kind==='new'?h('You’re all set'+first(),'From now on, AERA keeps a copy of all this in your account.'):h('Hello'+first(),'Your account is ready. Let’s plan your first day.'))+
(kind!=='empty'&&L.length?'<div class="gt-n">'+L.map(function(x){return '<span><b>'+x[0]+'</b>'+x[1]+(x[0]===1?'':'s')+'</span>'}).join('')+'</div>':'')+
(account.wants()&&S.onboarded?'<button class="gt-o" data-a="rmt">'+ic('focus',22)+'<span><b>Turn on your '+account.wants()+' reminder</b><small>Each phone asks for this once</small></span></button>':'')+'<button class="btn full gt-c" data-a="gcn">Continue</button>'}
var b=s==='open'||s==='busy'||s==='joined';
return h('Keep what you grow',line)+(why?'<p class="gt-e" role="alert">'+esc(why)+'</p>':'')+
'<button class="gt-b" data-a="gin"'+(b&&s!=='open'?' disabled':'')+'>'+(b?'<span class="spin"></span>':GLOGO)+'<span>'+(b&&s!=='open'?'Signing you in':'Continue with Google')+'</span></button><button class="gt-l" data-a="gnx">'+(b?'Cancel':'Not now')+'</button><small class="gt-f">An encrypted copy is kept in your account. You can delete it any time.</small>'}
/* ---------- the circle. Each label exists twice, behind the glass and in front of it, and only one of the two is visible. ---------- */
function ring(){var L=items().length,F=['dmb','dmf'].map(function(id){var e=document.getElementById(id);e.innerHTML=chips();return e});O=[];document.getElementById('dmp').innerHTML=pot();
F.forEach(function(e,f){[].forEach.call(e.children,function(c,i){var K=[],j,t,d,p,o,at=function(t){p=spot(t);d=Math.sin(t);return 'translate(-50%,-50%) translate('+p.x.toFixed(1)+'px,'+p.y.toFixed(1)+'px) scale('+(.86+d*.14).toFixed(3)+')'};
if(FX.rm()){t=(i+.35)/L*2*Math.PI;c.style.transform=at(t);c.style.opacity=(d>=0)===!!f?1:0;return}
for(j=0;j<=48;j++){t=j/48*2*Math.PI;p=at(t);o=(.8+(d>0?.2:.42)*d).toFixed(3);
/* at the sides the two copies change places */if(j===24)K.push({offset:.5,transform:p,opacity:f?o:0},{offset:.5,transform:p,opacity:f?0:o});else K.push({offset:j/48,transform:p,opacity:(j<24)===!!f?o:0})}
var A=c.animate(K,{duration:TURN,iterations:Infinity,iterationStart:i/L});A.currentTime=TURN*500;O.push(A)})})}
function speed(r){O.forEach(function(a){a.updatePlaybackRate(r)})}
function spin(from,to){clearInterval(ease);var r=from;speed(r);ease=setInterval(function(){r+=(to-r)*.3;if(Math.abs(to-r)<.08){r=to;clearInterval(ease)}speed(r)},120)}
/* everything goes into the glass, or comes out of it */
function pull(inn,d){return ['dmb','dmf'].map(function(id){return document.getElementById(id).animate(inn?[{transform:'none',opacity:1},{transform:'scale(.06) rotate(-40deg)',opacity:.2}]:[{transform:'scale(.06) rotate(50deg)',opacity:0},{transform:'none',opacity:1}],{duration:inn?640:1000,delay:d||0,easing:inn?'cubic-bezier(.6,0,.9,.5)':'cubic-bezier(.16,1.1,.3,1)',fill:'both'})})[0]}
function flash(){var gs=document.getElementById('dm'),i,e;
gs.querySelector('.dm-u').animate([{transform:'scale(.3)',opacity:0},{transform:'scale(.8)',opacity:1,offset:.3},{transform:'scale(.88)',opacity:0}],{duration:1300,easing:'ease-out'});
document.getElementById('dmg').animate([{transform:'translateX(-150%) skewX(-18deg)'},{transform:'translateX(260%) skewX(-18deg)'}],{duration:1100,delay:150,easing:'cubic-bezier(.4,0,.3,1)',fill:'both'});
document.getElementById('dmp').animate([{transform:'scale(.7,.55)'},{transform:'scale(1.06,1.16)',offset:.45},{transform:'scale(.98,.96)',offset:.7},{transform:'none'}],{duration:950,easing:'ease-out'});
if(!LITE)for(i=0;i<16;i++){e=document.createElement('i');e.className='dm-x';gs.appendChild(e);var t=i/16*2*Math.PI,r=120+i%3*36,x=Math.cos(t)*r,y=Math.sin(t)*r*.9;e.animate([{transform:'translate(0,0) scale(.3)',opacity:1},{transform:'translate('+(x*.8).toFixed(0)+'px,'+(y*.8).toFixed(0)+'px) scale(1.2)',opacity:1,offset:.5},{transform:'translate('+x.toFixed(0)+'px,'+(y+26).toFixed(0)+'px) scale(.2)',opacity:0}],{duration:900+i%4*140,easing:'cubic-bezier(.1,.7,.3,1)',fill:'both'}).onfinish=function(e){return function(){e.remove()}}(e)}
var v=gs.querySelector('.gv .bob');if(v)v.parentNode.parentNode.animate([{transform:'none'},{transform:'translateY(-22px) rotate(-180deg)',offset:.5},{transform:'rotate(-360deg)'}],{duration:900,easing:'ease-in-out'})}
function finish(k){kind=k;s='joined';if(FX.rm()||!document.getElementById('dm')||document.hidden){s='done';if(document.getElementById('dm'))ring();render();return}
spin(4,8);pull(true);setTimeout(function(){s='done';if(!document.getElementById('dm')){render();return}ring();flash();vib();render();spin(7,1);pull(false,120)},620)}
function to(x,w){s=x;why=w||'';render()}
function tell(k,t){if(k==='no'){spin(3,1);to('idle',t)}else if(k==='ask'){spin(3,1);to('ask')}else finish(k)}
window.gate={on:false,
html:function(){drawn=panel();return '<section class="gt"><div class="gt-in"><div class="gt-a" aria-hidden="true">'+scene()+'</div><div class="gt-p" id="gtp">'+drawn+'</div></div></section>'},
/* once it is on the page */
wire:function(){fit();ring();if(!FX.rm())pull(false,stage.live()?420:80);if(s==='busy')spin(3,3)},
/* only the words change. The scene keeps moving. */
sync:function(){var h=panel(),e=document.getElementById('gtp'),n=document.createElement('div'),dm=document.getElementById('dm'),y,L;if(!e||h===drawn)return;drawn=h;n.innerHTML=h;y=dm.getBoundingClientRect().bottom;L=[].slice.call(e.children);
/* what stays the same stays put. Only new words come in. */
[].slice.call(n.children).forEach(function(x,i){var o=L.filter(function(o){return o.tagName===x.tagName&&o.dataset.a===x.dataset.a&&o.dataset.v===x.dataset.v&&(x.dataset.a||o.innerHTML===x.innerHTML)})[0];if(o){L.splice(L.indexOf(o),1);if(x.dataset.a){o.innerHTML=x.innerHTML;o.disabled=x.disabled}x=o}else{x.classList.add('nw');x.style.animationDelay=i*.06+'s'}e.appendChild(x)});L.forEach(function(o){o.remove()});
fit();y-=dm.getBoundingClientRect().bottom;if(y&&!FX.rm())dm.animate([{translate:'0 '+y+'px'},{translate:'0 0'}],{duration:620,easing:'cubic-bezier(.22,1,.36,1)'})},
open:function(){if(!AeraShell.googleReady()){toast('Google sign-in isn’t set up in this build yet.');return false}s='idle';why='';pitch();after=tab==='board'?'board':'home';gate.on=true;stage.rank.gate=S.onboarded?4.05:-2.5;render();return true},
/* Back, Cancel or Not now */
back:function(){if(s==='joined')return;if(s==='done'){leave(true);return}if(s==='busy'||s==='ask'){account.drop();spin(3,1);to('idle');return}leave()}};
function leave(home){gate.on=false;s='idle';clearInterval(ease);O=[];if(home&&S.onboarded)tab=after;render();if(home&&tab==='board')act('nav','board')}
SHELL.google=function(j){var g;try{g=JSON.parse(j)}catch(e){}if(!g)return;
var here=gate.on&&(s==='open'||s==='busy');
if(g.k==='no'){if(here){spin(3,1);to('idle',str(g.why,200))}}
else if(!here){if(g.k==='in')account.drop()}/* the person left before Google answered */
else if(g.k==='chosen'){spin(1,3);to('busy')}
else if(g.k==='in'){s='busy';account.start(g,tell);render()}};
/* ---------- turning the circle by hand ---------- */
document.addEventListener('pointerdown',function(e){if(gate.on&&O.length&&e.target.closest('.gt-w')){clearInterval(ease);drag={x:e.clientX,t:performance.now(),v:0};speed(0)}});
document.addEventListener('pointermove',function(e){if(!drag)return;var d=e.clientX-drag.x,n=performance.now(),m=-d*TURN/(2*Math.PI*RX);if(!d)return;O.forEach(function(a){a.currentTime+=m});drag.v=drag.v*.6+m/Math.max(4,n-drag.t)*.4;drag.x=e.clientX;drag.t=n});
function drop(){if(!drag)return;var v=performance.now()-drag.t<90?drag.v:0;drag=null;spin(Math.max(-14,Math.min(14,v)),s==='busy'?3:1)}document.addEventListener('pointerup',drop);document.addEventListener('pointercancel',drop);
/* the scene fills the space above the text */
function fit(){var w=document.querySelector('#app .gt-w');if(!w)return;var d=document.getElementById('dm'),z=Math.max(.4,Math.min(1.3,w.offsetWidth/390,w.offsetHeight/352));d.style.setProperty('--gz',z.toFixed(3));d.style.bottom=Math.max(0,(w.offsetHeight-400*z)*.34)-1+'px'}
addEventListener('resize',function(){if(gate.on)fit()});
/* the dialog that asks before unsaved data goes */
var core=act;window.act=function(a,v){
if(a==='gopn'){vib();gate.open();return}
if(a==='gin'){if(s!=='idle'&&s!=='open')return;vib();to('open');AeraShell.googleIn();return}
if(a==='gnx'){vib();gate.back();return}
if(a==='gcn'){vib();leave(true);return}
if(a==='gas'){vib();if(v==='0'&&account.unsaved()){dlg={title:'Remove this phone’s data?',body:'Parts of it were never saved to the other account. They’ll be gone for good.',ok:'Remove',a:'gask'};render();return}account.answer(v==='1');return}
if(a==='gask'){dlg=null;render();account.answer(false);return}
if(a==='wnc'&&!S.onboarded&&AeraShell.googleReady()&&!cloudOn()){S.seenIntro=2;save();gate.open();return}
if(a==='rsok')gate.on=false;
core(a,v)}
})();
