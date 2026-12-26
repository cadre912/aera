/* ===== The curtain: Vero flies to the edge, takes hold of the fabric and pulls it across, and the screens swap while it covers everything. =====
   Every position is worked out before the first frame, and only transform and opacity change. The phone's graphics chip then plays it alone, even while the app is busy. */
(function(){
var E=84,G=6,TIP=24,M=40;/* width of the pulled edge, gap between gathered folds, where Vero holds the edge, steps */
function ease(u){return u<=0?0:u>=1?1:u<.5?4*u*u*u:1-Math.pow(2-2*u,3)/2}
function mix(a,b,u){return a+(b-a)*u}
function px(n){return n.toFixed(2)+'px'}
/* o.left: the fabric comes in from the left. o.T: length in ms. o.quick: the short version between screens. o.from, o.to {x,y,s}: Vero's flight, or none if Vero is switched off. o.y: how high Vero pulls. o.swap: [[element, 1 if it is visible now, else 0]]. o.z: layer. o.done(turned back?) */
window.curtain=function(o){
var W=innerWidth,H=innerHeight,q=o.quick,N=LITE?5:q?Math.max(7,Math.min(11,Math.round(W/52))):Math.max(9,Math.min(14,Math.round(W/39))),w=Math.ceil((W+2*E)/N)+8,D=W+2*E+N*G,LAG=.42,T=o.T,y=o.y,A=[],over=false,rev=false,el=document.createElement('div'),h='',i,k,fps,guard,
/* the drawing comes in from the right. For the other direction it is mirrored. */
flip=!!o.left,mx=function(x){return flip?W-x:x};
/* where fold edge i is at time t (0 to 1). Each edge follows the one before it a little later, which bunches and stretches the cloth. */
function edge(i,t){return W+E+i*G-D*ease((t-LAG*i/N)/(1-LAG))}
var f=o.from,g=o.to,fx=f?mx(f.x):0,gx=g?mx(g.x):0,start=f&&W-fx>W/2?.17:.1,land=q?.93:.87,far=start;
function hold(t){var d=edge(0,t)-E+TIP-14-40;return 40+(d>34?d:34*Math.exp((d-34)/34))}/* Vero slows down before the far side */
while(far<.6&&hold(far)>70)far+=.01;
function fly(t){var u=ease(t/start),v=ease((t-far+.04)/(land-far+.04));return{x:mx(mix(mix(fx,hold(t),u),gx,v)),y:mix(mix(f.y,y,u),g.y,v)-Math.sin(Math.PI*u)*8,s:mix(mix(f.s,1,u),g.s,v)}}
/* ---------- drawing ---------- */
var side='C70 '+y*.45+' 42 '+(y-66)+' '+TIP+' '+y+'C42 '+(y+66)+' 70 '+(y+(H-y)*.55)+' 74 '+H,pull='';
[[-190,3],[-96,2.5],[-34,2],[34,2],[96,2.5],[190,3]].forEach(function(l){pull+='<path d="M'+(TIP+6)+' '+(y+l[0]*.08)+'Q58 '+(y+l[0]*.3)+' 87 '+(y+l[0])+'" stroke="#122018" stroke-opacity=".3" stroke-width="'+l[1]+'" fill="none"/>'});
for(i=0;i<N;i++)h+='<i class="fo f'+i%3+'" style="width:'+(w+w*.075).toFixed(1)+'px"></i>';
h+='<i class="tr"></i><svg class="ld" width="'+(E+3)+'" height="'+H+'"><defs><linearGradient id="cug"><stop stop-color="#6A9079"/><stop offset=".45" stop-color="#3E5F4D"/><stop offset="1" stop-color="#182920"/></linearGradient></defs><path transform="translate(-16)" d="M103 0H74'+side+'H103Z" fill="#0A120D" opacity=".13"/><path transform="translate(-8)" d="M95 0H74'+side+'H95Z" fill="#0A120D" opacity=".16"/><path d="M87 0H74'+side+'H87Z" fill="url(#cug)"/>'+pull+'<path d="M74 '+(H-4.5)+'H87" stroke="#C9A86A" stroke-width="9"/>'+'<path d="M74 0'+side+'" fill="none" stroke="#B08E50" stroke-width="6"/><path d="M72 0'+side.replace(/^C70/,'C68')+'" fill="none" stroke="#F1DCA7" stroke-width="1.6"/><circle cx="'+(TIP+2)+'" cy="'+y+'" r="7" fill="none" stroke="#E2C78C" stroke-width="3.5"/></svg>'+(LITE?'':'<i class="rod"></i>');
el.id='cur';el.style.zIndex=o.z||39;if(o.z)el.className='thru';el.setAttribute('aria-hidden','true');el.innerHTML='<div class="cf'+(flip?' m':'')+'">'+h+'</div>'+(f?(LITE?'':new Array(q?5:8).join('<i class="cs"></i>'))+'<span class="cv fly">'+veroSvg('happy')+'</span>':'');document.body.appendChild(el);
/* ---------- motion ---------- */
function go(e,kf){A.push(e.animate(kf,{duration:T,easing:'linear',fill:'both'}))}
function steps(fn){var K=[];for(k=0;k<=M;k++)K.push(fn(k/M));return K}
var folds=el.querySelectorAll('.fo');
[].forEach.call(folds,function(e,i){go(e,steps(function(t){var a=edge(i,t);return{transform:'translateX('+px(a)+') scaleX('+((edge(i+1,t)-a)/w).toFixed(5)+')'}}))});
go(el.querySelector('.ld'),steps(function(t){return{transform:'translateX('+px(edge(0,t)-E)+')'}}));
go(el.querySelector('.tr'),steps(function(t){return{transform:'translateX('+px(edge(N,t)-1)+')'}}));
var rod=el.querySelector('.rod');if(rod)go(rod,[{transform:'translateX('+W+'px)'},{transform:'none',offset:.2,easing:'linear'},{transform:'none',offset:.8,easing:'ease-in'},{transform:'translateX(-'+W+'px)'}]);
if(f){go(el.querySelector('.cv'),steps(function(t){var p=fly(t),v=(fly(Math.min(1,t+.01)).x-fly(Math.max(0,t-.01)).x)*.55;return{transform:'translate('+px(p.x-36)+','+px(p.y-36)+') rotate('+Math.max(-22,Math.min(22,v)).toFixed(2)+'deg) scale('+p.s.toFixed(4)+')'}}));
[].forEach.call(el.querySelectorAll('.cs'),function(e,j){var t=.1+j*(q?.09:.055),p=fly(t),X=p.x-4+(j%3-1)*7,Y=p.y+16+(j*13%20),at=function(d,c){return'translate('+px(X)+','+px(Y+d)+') scale('+c+')'};go(e,[{opacity:0,transform:at(0,.3)},{opacity:0,transform:at(0,.3),offset:t},{opacity:1,transform:at(6,1.5),offset:t+.07},{opacity:0,transform:at(44,.5),offset:t+.32},{opacity:0,transform:at(44,.5)}])})}
/* the swap: fully covered from 36% to 64% */
(o.swap||[]).forEach(function(s){var a=s[1];go(s[0],[{opacity:a},{opacity:a,offset:.5},{opacity:1-a,offset:.5},{opacity:1-a}])});
/* ---------- how smooth was it? Android counts the pictures that really reach the screen. This page only knows how busy it is itself, which says little about the curtain. ---------- */
AeraShell.frames(true);
function end(){if(over)return;over=true;clearTimeout(guard);fps=AeraShell.frames(false);if(fps&&!rev&&!o.first)pace(fps);A.forEach(function(x){x.onfinish=null;x.cancel()});el.remove();o.done(rev)}
A[0].onfinish=end;guard=setTimeout(end,T+700);
function at(){return(A[0].currentTime||0)/T}
return{end:end,
/* true until the curtain has closed and the screens have swapped */
wait:function(){return rev?at()>.5:at()<.5},
/* is there fabric at x? */
hit:function(x){var t=at();x=mx(x);return x>edge(0,t)-E&&x<edge(N,t)},
/* turns around. Returns how long it takes until the screens have swapped back. */
back:function(){if(rev||over)return 0;rev=true;clearTimeout(guard);guard=setTimeout(end,T+700);A.forEach(function(x){x.playbackRate=-1.5});return Math.max(0,(at()-.5)*T/1.5)},
/* the person went on while the last screen (e) was just being shown: the curtain comes back over it, then leaves again */
again:function(e,covered){var a=e.animate([{opacity:1},{opacity:1}],{duration:Math.max(1,(A[0].currentTime-T*.5)/1.7)});clearTimeout(guard);guard=setTimeout(end,T*2+700);A.forEach(function(x){x.playbackRate=-1.7});a.onfinish=function(){if(over)return;A.forEach(function(x){x.currentTime=T*.5+1;x.playbackRate=1});covered()}}}};

/* ---------- a phone that can't keep up gets a lighter curtain after two slow runs in a row, for a week ---------- */
window.calm=function(){window.LITE=Date.now()-S.pace.at<7*864e5;document.documentElement.classList.toggle('lite',LITE)};
function pace(fps){calm();var P=S.pace;P.n=LITE||fps>=50?0:P.n+1;if(P.n>1){S.pace={n:0,at:Date.now()};calm();save()}}
/* nothing here is ever a reason to go without it: two older versions kept a list of slow runs, and then left it out */
delete S.lite;delete S.slow;calm();

/* ---------- every screen arrives behind the curtain ----------
   render() asks for a fresh #app to draw into. The old one stays in front of it, held still, until the curtain covers both. */
var cur=null,panel=false,turning=false,old=null,want=true,next=null,seats=[],
/* going on comes from the right, going back from the left */
RANK={gate:4.05,lock:-9,intro:-3,onb:-2,home:0,discover:.2,cal:.3,caps:.4,capsform:.5,capsletter:.5,goals:1,ideas:1.5,focus:2,progress:3,board:3.3,profile:4,acct:4.1,ach:4.2,news:4.3,about:4.4,priv:4.5,terms:4.5,pin:4.6};
function can(){return !still()&&!document.hidden&&!!document.body.animate}
function bar(){return document.querySelector('nav')}
function rest(){if(window.veroParts)veroParts();bars()}
function finish(){var b=bar();cur=null;[].forEach.call(document.querySelectorAll('.wait'),function(e){e.classList.remove('wait')});turning=false;panel=false;if(old)old.remove();old=null;next=null;seats.forEach(function(e){e.style.opacity=''});seats=[];b.style.opacity='';b.style.display=want?'':'none';rest()}
/* z 29 is behind the tab bar, which then stays in place and can be used at any time */
/* where Vero sits on a screen that has a place for him */
function seat(app){var e=app&&app.querySelector('.gv'),r;if(!e)return null;r=e.getBoundingClientRect();e.style.opacity=0;seats.push(e);return{x:r.left+r.width/2,y:r.top+r.height/2,s:r.width/72}}
function draw(o){var v=window.veroSpot?veroSpot():null,H=innerHeight,s0=o.first?null:seat(old),s1=seat(document.getElementById('app')),out=function(l){return{x:l?-60:innerWidth+60,y:H*.6,s:1}},b=v&&v.on&&!o.first,a=v&&v.will;
cur=curtain({quick:true,first:o.first,T:o.first?900:780,left:o.back,z:o.full?39:29,from:v&&v.off&&!s0&&!s1?null:s0||(b?v:out(o.back)),to:s1||(a?v:out(!o.back)),y:Math.max(130,Math.min(H-150,s0?s0.y+60:b||a?v.y:H*.55)),swap:[[old,1]].concat(o.full?[[bar(),o.shown?1:0]]:[]),done:finish});
if(o.full)bar().style.display='';if(window.veroParts)veroParts();half(o.first?450:390)}
/* the moment the screens swap: the status bar follows, and the new screen's own animations start */
function half(ms){setTimeout(function(){if(cur&&cur.wait())return;[].forEach.call(document.querySelectorAll('.wait'),function(e){e.classList.remove('wait')});bars()},ms+20)}
window.stage={rank:RANK,
live:function(){return !!(cur||next)},
covering:function(){return !!cur&&(turning||cur.wait())},
stop:function(){if(cur)cur.end()},
/* shown: is the tab bar there on the new screen? Once the new screen is drawn, render() calls play(). */
play:function(){var o=next;next=null;if(o)draw(o)},
next:function(app,shown,from,to){
if(panel||!can()||/\b(vo|go)\b/.test(document.body.className)){if(cur&&!panel)cur.end();return null}
if(cur&&old&&stage.covering()){want=shown;return app}/* still closing: only what is behind it changes */
var y=scrollY,n=document.createElement('div'),b=bar(),was=b.style.display!=='none',sun=app.querySelector('.orb'),f=document.activeElement;
if(f&&app.contains(f))f.blur();if(sun&&y){sun.style.transform=getComputedStyle(sun).transform;sun.style.animation='none'}
n.id='app';app.parentNode.insertBefore(n,app);app.className='was';app.style.top=-y+'px';app.style.minHeight=innerHeight+y+'px';app.setAttribute('aria-hidden','true');want=shown;
if(cur){if(old)old.remove();old=app;turning=true;b.style.display=shown?'':'none';cur.again(app,function(){turning=false;if(old)old.remove();old=null;half(-20)})}
else{old=app;next={full:was!==shown,shown:was,back:(RANK[to]||0)<(RANK[from]||0)};if(shown)b.style.display=''}
return n},
/* the first screen, when AERA opens */
open:function(boot){if(!can()||cur)return false;old=boot;boot.style.zIndex=28;want=bar().style.display!=='none';draw({first:true,full:want,shown:false});return true},
/* a full-screen panel (Vero, sign-in) opens or closes. from, to: Vero's flight */
panel:function(box,on,o){if(cur)cur.end();if(!can())return false;panel=true;want=bar().style.display!=='none';
cur=curtain({T:on?1050:900,left:!!o.right!==!!on,from:o.from,to:o.to,y:o.y,swap:[[box,on?0:1]],done:function(rev){finish();o.done(rev?!on:on)}});half(on?525:450);return true},
back:function(){if(cur)half(cur.back())},
/* once across the screen that is there, to show what it looks like. Vero starts from his place and comes back to it. */
wave:function(){if(cur||!can())return;var H=innerHeight,v=veroSpot(),out=function(x){return v.off?null:v.on?v:{x:x,y:H*.6,s:1}};panel=true;want=bar().style.display!=='none';
cur=curtain({T:1100,z:39,left:v.on&&!v.right,from:out(innerWidth+60),to:out(-60),y:v.on?Math.max(130,Math.min(H-150,v.y)):H*.5,done:finish});veroParts()},
/* a panel turns into another screen. at: where Vero sits in it */
flip:function(box,change,at,left){if(cur)cur.end();if(!can()){change();return}
var c=box.cloneNode(true),a=box.querySelectorAll('*'),b=c.querySelectorAll('*'),i;box.parentNode.insertBefore(c,box.nextSibling);for(i=0;i<a.length;i++){if(a[i].value)b[i].value=a[i].value;if(a[i].scrollTop)b[i].scrollTop=a[i].scrollTop;if(a[i].scrollLeft)b[i].scrollLeft=a[i].scrollLeft}
c.setAttribute('aria-hidden','true');panel=true;old=c;want=bar().style.display!=='none';change();box.classList.add('swing');c.classList.add('swing');
half(390);cur=curtain({quick:true,T:780,left:left,from:at,to:at,y:innerHeight*.45,swap:[[c,1]],done:function(){box.classList.remove('swing');finish()}})}};
document.addEventListener('visibilitychange',function(){if(document.hidden)stage.stop()});
/* the phone's animations are off: AERA asks once whether to show its own anyway */
var soon=0;function offer(){soon=0;if(S.mo||!RQ.matches)return;
if(!window.gate||locked||pinSet||sheetKey()||menuOpen||S.tm.run||stage.live()||gate.on||veroOpen())return wait();/* on a slow phone the later files may still be loading */
dlg={title:'Show AERA’s animations?',body:'Animations are turned off on this phone, so AERA stands still. You can see its curtain and moving scenes anyway. Change it any time in Profile.',ok:'Show them',no:'Stay still',a:'mox',safe:1};syncSheet()}
function wait(){if(!soon&&!S.mo&&RQ.matches)soon=setTimeout(offer,1200)}
var rd=window.render;window.render=function(){rd.apply(this,arguments);wait()};
/* what is on its way out, or behind the fabric, can't be tapped. The tab bar always can. */
['pointerdown','click','contextmenu','keydown','input','change'].forEach(function(n){addEventListener(n,function(e){if(!cur||!e.target.closest||e.target.closest('nav'))return;if(old&&old.contains(e.target)||e.clientX>0&&cur.hit(e.clientX)&&e.target.closest('#app')){e.stopPropagation();e.preventDefault()}},true)});
})();
