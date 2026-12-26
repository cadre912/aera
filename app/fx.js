(function(){
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))},SP='cubic-bezier(.34,1.45,.5,1)',EO='cubic-bezier(.22,1,.36,1)';
/* ===== shared motion core: every effect goes through play() so it is interruptible + respects reduced motion ===== */
var FX=window.FX={rm:still,
play:function(el,kf,o){if(!el||!el.animate||FX.rm())return null;if(el._fx)try{el._fx.cancel()}catch(e){}o=o||{};var a=el.animate(kf,{duration:o.d||300,easing:o.e||SP,fill:o.fill||'none',pseudoElement:o.pe});el._fx=a;return a},
/* opens or closes something in the page: everything below it glides from where it was, without laying the page out again on every frame */
flip:function(el,change){var L=[],n=el,app=document.getElementById('app'),s;if(!FX.rm())for(;n&&n!==app&&n.parentNode;n=n.parentNode)for(s=n.nextElementSibling;s;s=s.nextElementSibling)L.push([s,s.getBoundingClientRect().top]);
L.forEach(function(x){if(x[0]._fx)x[0]._fx.cancel()});change(el);L.forEach(function(x){x.push(x[0].getBoundingClientRect().top)});
L.forEach(function(x){var d=x[1]-x[2];if(Math.abs(d)>1&&Math.min(x[1],x[2])<innerHeight+40)FX.play(x[0],[{transform:'translateY('+d+'px)'},{transform:'none'}],{d:320,e:EO})})},
buzz:function(n){if(S.hap)AeraShell.buzz(String(n||10))}};
/* phones with a browser engine from before mid-2020 ignore the space between items in a row, so they get margins instead */
window.oldGaps=function(){var css='';[].forEach.call(document.styleSheets,function(s){[].forEach.call(s.cssRules,function(r){var c=r.style,g=c&&c.columnGap;if(!g||!/flex/.test(c.display)||!(parseFloat(g)>0))return;var w=c.flexWrap==='wrap';var L=r.selectorText.split(',');css+=L.map(function(q){return q+(w?'>*':'>*+*')})+'{margin'+(w?':0 '+g+' '+g+' 0':(c.flexDirection==='column'?'-top:':'-left:')+g)+'}'+L.map(function(q){return q+'>svg:only-child,'+q+'>img:only-child,'+q+'>b:only-child'})+'{margin-right:'+g+'}'})});var e=document.createElement('style');e.textContent=css;document.head.insertBefore(e,document.head.firstChild)};
(function(){var d=document.createElement('div');d.style.cssText='position:absolute;display:flex;flex-direction:column;row-gap:1px';d.innerHTML='<i></i><i></i>';document.body.appendChild(d);if(!d.scrollHeight)oldGaps();d.remove()})();
/* ===== About + legal screens ===== */
var FEAT=[['spark','Vero, your AI helper'],['check','Habit Tracker'],['bolt','Streaks'],['focus','Focus Mode that locks your phone'],['goals','Goal Setting'],['book','Time Capsule'],['progress','Progress (Week / Month / Year)'],['leaf','Calm / Mindfulness']];
/* the same words on the website and in the app */window.NEEDNET='Works offline too, but many features need a connection.';
window.aboutScr=function(){var test=AeraShell.build().match(/test(\d+)/),c=function(t,b){return'<h2>'+t+'</h2><div class="card">'+b+'</div>'};
var tile=function(i,t){return'<div class="abt">'+ic(i,24)+'<b>'+t+'</b></div>'};
return'<div class="top"><h1>About</h1><button class="x" data-a="nav" data-v="profile" aria-label="Back to profile">'+ic('x',22)+'</button></div>'+
'<div class="abc" style="padding:30px 16px"><img class="lg glyph gly-l" src="logo-glyph-dark.webp" width="56" height="56" alt="" loading="lazy" decoding="async"><img class="lg glyph gly-d" src="logo-glyph.webp" width="56" height="56" alt="" loading="lazy" decoding="async"><div style="font-size:22px;font-weight:650;margin-top:12px;letter-spacing:8px">AERA</div><div class="mute">A better you, every day.</div></div>'+
'<p style="margin:18px 0 6px">AERA is a personal growth app that helps you use your time well, build positive habits and reach your goals, all in one place.</p>'+
'<p class="mute" style="margin:0 0 14px">AERA is your daily system to become A Better You, Every Day. Built around streaks, small wins, focus, and showing up every day — even when you don’t feel like it. <b>Discipline &gt; Motivation.</b></p>'+
'<div class="abc" style="padding:26px 18px;margin-bottom:12px"><div class="mute xs-t" style="letter-spacing:4px">MADE BY</div><div style="margin:14px 0 16px">'+cadre(34)+'</div><b>A creative technology company.</b><div class="mute" style="margin:6px 0 16px">Building thoughtful digital products for a better everyday.</div><div class="mute xs-t" style="letter-spacing:4px">BUILDING WITH INTENTION.</div></div>'+
'<div class="abg">'+tile('star','CREATE')+tile('progress','BUILD')+tile('leaf','INSPIRE')+'</div>'+
'<div class="abp"><span>Independent</span><span>Thoughtful</span><span>Forward-looking</span></div>'+
c('Our Mission','<p style="margin:0">Help people stop relying on motivation and build discipline through small daily wins.</p>')+
'<h2>Features</h2><div class="list">'+FEAT.concat(AeraShell.googleReady()?[['star','Leaderboards with friends'],['profile','Your account on every phone']]:[]).map(function(f){return'<div class="li"><div class="ico">'+ic(f[0],22)+'</div><b class="grow" style="font-weight:550">'+f[1]+'</b></div>'}).join('')+'</div>'+
c('How it works',['Add a habit','Show up daily','Build your streak','Watch yourself grow'].map(function(s,i){return'<div class="stp"><b class="n">'+(i+1)+'</b><span>'+s+'</span></div>'}).join(''))+
'<div class="list" style="margin-top:12px"><div class="set"><span><span class="l">Needs internet</span><small>'+NEEDNET+'</small></span></div><div class="set"><span class="l">Version</span><span class="mute">AERA v1.1'+(test?', test '+test[1]:'')+'</span></div>'+(test?'<div class="set"><span><span class="l">Smoothness on this phone</span><small>Measured each time Vero’s curtain moves</small></span><span class="mute">'+(window.smooth?smooth.fps+' fps'+(LITE?', calm mode':''):'Open Vero first')+'</span></div>':'')+'</div>'+
c('Follow CADRE','<div class="mute sm-t" style="margin-bottom:10px">Instagram: @cadre_studios</div><button class="btn full" data-a="fxig">Follow on Instagram</button>')+
'<div class="list" style="margin-top:12px"><button class="set" data-a="fxrep"><span><span class="l">Report a problem</span><small>Shares AERA’s technical diary. It holds nothing you typed.</small></span><span class="mute">Share</span></button></div>'+
'<h2>Legal</h2><div class="list"><button class="set" data-a="nav" data-v="priv"><span class="l">Privacy Policy</span><span class="mute">Read</span></button><button class="set" data-a="nav" data-v="terms"><span class="l">Terms of Use</span><span class="mute">Read</span></button></div>'+
'<div class="row" style="margin-top:14px"><button class="btn ghost grow" data-a="fxrate">Rate AERA</button><button class="btn grow" data-a="fxshare">Share AERA</button></div>'};
var LG={priv:['Privacy Policy',[
['Your data stays with you','Your tasks, goals, streaks, focus history, letters and settings are kept on this phone, encrypted with a key held by Android. Without an account, none of it leaves your phone. AERA shows no ads and sells nothing about you.'],
['Your account','This is optional. When you sign in with Google, AERA gets your name, email and photo from Google and makes an AERA account from them. A copy of your tasks, goals, progress, check-ins, letters, interests, name, photo and settings is then kept with our provider Supabase, on servers in Mumbai, India. That’s how you get everything back on another phone. AERA encrypts the copy before it leaves your phone. The key is part of the app, so this protects the copy from others, but not from CADRE. Up to three earlier versions are kept, so you can go back after a mistake. Your PIN, reminders and Vero’s chat stay on this phone, and nothing is put into your Google account. Delete account, under Profile, removes the account and every copy right away.'],
['Leaderboard','This is optional too. You’re only on it after you join. Everyone there sees a made-up garden name and your points, never your real name or email. Friends you connect with by code also see your first name. The server keeps when your focus sessions start and how long they last, your points, your code and your friends. It never gets your tasks or what you focus on. Leaving the leaderboard removes all of this.'],
['Vero','Vero works on your phone by default. If you turn on Online AI, your message, the recent chat, today’s tasks, your goals, interests, usual free time and streak are sent over a secure connection to write an answer. They go to Groq when you use your own key (Groq accounts are for people 18 and older), or to CADRE’s server and its AI provider when AERA has one. Your letters, notes, name, email and PIN are never sent. Don’t type anything into Vero that you want to keep secret. When you connect a key, AERA reads what you copied only at the moment you tap Paste my key. You can turn Online AI off in Profile.'],
['Permissions','AERA uses the internet for your account, the leaderboard and Online AI. Notifications are off until you turn them on, and are made on your phone. Exact alarms let reminders arrive on the minute, and AERA sets them again after your phone restarts. During a focus session it keeps the timer going while the screen is off, and it can lock your phone to AERA if you agree. AERA also uses vibration. It asks for no access to your contacts, location, camera or microphone.'],
['When something goes wrong','AERA keeps a short technical diary on this phone, for example that a request took two seconds or failed. It holds no names and nothing you typed. It’s only shared if you tap Report a problem in About, and you choose with whom. Our server measures how fast it answers, but not for whom.'],
['Deleting data','Reset app data in Profile removes everything you entered from this phone. To remove the copy in your account as well, use Delete account first.'],
['Links','Links open outside AERA, where those sites’ own policies apply.'],
['Contact','Questions? Message @cadre_studios on Instagram.']]],
terms:['Terms of Use',[
['Using AERA','AERA is a personal habit, focus and self-improvement tool. By using it you agree to these terms. AERA works offline, but your account, the leaderboard and Online AI need the internet.'],
['Your content','What you enter is yours. Sign in with Google if you want to keep it: without an account, AERA cannot recover data you erase or lose with your device.'],
['Focus lock','You decide whether a focus session locks your phone to AERA. Android always leaves you a way out. If your phone rings, AERA lets go so that you can answer. With the sound off it can’t notice calls, and messages wait until the end. So turn the lock off when people must be able to reach you.'],
['Leaderboard','Points come from focus time measured by the server. Accounts that cheat can be removed.'],
['Fair use','Use AERA lawfully and for personal purposes. Do not copy, resell or reverse engineer the app.'],
['No guarantees','AERA is provided as is. Its online services can be interrupted or end. Vero is an AI and can be wrong. Nothing in AERA is medical or professional advice, and results depend on you showing up.'],
['Changes','These terms may be updated as AERA grows. Continued use means you accept the update.']]]};
var from='about',go=window.act;window.act=function(a,v){if(a==='nav'&&(v==='priv'||v==='terms'))from=tab==='profile'?'profile':'about';go(a,v)};
window.legalScr=function(k){var d=LG[k];return'<div class="top"><h1>'+d[0]+'</h1><button class="x" data-a="nav" data-v="'+from+'" aria-label="Back">'+ic('x',22)+'</button></div><div class="card lgl">'+d[1].map(function(s){return'<h3>'+s[0]+'</h3><p class="mute">'+s[1]+'</p>'}).join('')+'</div>'};
/* ===== 1 toggle squash ===== */
var pend=null;function sqToggle(){if(!pend)return;var sw=$$('[role=switch] .sw')[pend.i];pend=null;if(!sw)return;var on=sw.classList.contains('on'),f=on?0:20,t=on?20:0;FX.play(sw,[{transform:'translateX('+f+'px) scale(1,1)'},{transform:'translateX('+(f+(t-f)*.55)+'px) scale(1.4,.8)',offset:.42},{transform:'translateX('+t+'px) scale(.92,1.08)',offset:.78},{transform:'translateX('+t+'px) scale(1,1)'}],{d:340,e:EO,pe:'::after'})}
/* ===== 2 hold to confirm ===== */
function holds(){$$('.btn.danger').forEach(function(b){if(b.dataset.hold)return;var e=/erase|reset/i.test(b.textContent);b.dataset.hold=1;b.classList.add('hold');b.innerHTML='<i class="hf"></i><span>Hold to '+(e?'erase':/end/i.test(b.textContent)?'end':/remove/i.test(b.textContent)?'remove':'delete')+'</span>'})}
var hb=null,ht=0;function hrel(){if(!hb)return;clearTimeout(ht);var f=$('.hf',hb),cur=1;try{cur=new DOMMatrix(getComputedStyle(f).transform).a}catch(e){}if(f._fx)f._fx.cancel();FX.play(f,[{transform:'scaleX('+cur+')'},{transform:'scaleX(0)'}],{d:90+260*cur,e:EO});hb=null}
document.addEventListener('pointerdown',function(e){var b=e.target.closest('.btn.hold');if(!b)return;hb=b;var f=$('.hf',b);FX.play(f,[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{d:900,e:'linear',fill:'forwards'});ht=setTimeout(function(){var x=hb;hb=null;if(!x)return;FX.buzz(30);x.dataset.ok=1;x.click()},900)});
['pointerup','pointercancel'].forEach(function(n){document.addEventListener(n,hrel)});
/* ===== 3 magnetic CTA ===== */
var MS='.btn:not(.sm):not(.ghost):not(.hold),.navplus',mg=null;
function mrel(b){if(!b)return;b.classList.remove('trk');['--mx','--my','--lx','--ly'].forEach(function(p){b.style.removeProperty(p)})}
document.addEventListener('pointermove',function(e){if(FX.rm())return;var b=e.target.closest(MS),act=e.pointerType==='mouse'||e.buttons||e.pressure>0;if(mg&&mg!==b){mrel(mg);mg=null}if(!b||!act)return;if(!$('.fxl',b)){b.innerHTML='<span class="fxl">'+b.innerHTML+'</span>'}b.classList.add('mag','trk');mg=b;var r=b.getBoundingClientRect(),dx=Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/(r.width/2+20))),dy=Math.max(-1,Math.min(1,(e.clientY-r.top-r.height/2)/(r.height/2+20)));b.style.setProperty('--mx',(dx*5).toFixed(1)+'px');b.style.setProperty('--my',(dy*4).toFixed(1)+'px');b.style.setProperty('--lx',(dx*4).toFixed(1)+'px');b.style.setProperty('--ly',(dy*3).toFixed(1)+'px')});
['pointerup','pointercancel'].forEach(function(n){document.addEventListener(n,function(){mrel(mg);mg=null})});
/* ===== 4 pill glide: front edge leads, back edge catches up ===== */
window.animSegs=function(){$$('.seg').forEach(function(el){var id=el.dataset.seg,k=+el.dataset.k,p=segPos[id],i=$('i',el);if(i&&p!==undefined&&p!==k){var d=Math.abs(k-p);i.style.transformOrigin=k>p?'0 50%':'100% 50%';FX.play(i,[{transform:'translateX('+p*100+'%) scaleX(1)'},{transform:'translateX('+p*100+'%) scaleX('+(1+d)+')',offset:.5},{transform:'translateX('+k*100+'%) scaleX(1)'}],{d:400,e:EO})}segPos[id]=k})};
/* ===== 8 search expand ===== */
function srch(){var s=$('.search');if(!s||s.dataset.fx)return;s.dataset.fx=1;s.classList.add('fx');var i=$('input',s);if(i&&(i.value||document.activeElement===i))s.classList.add('open')}
document.addEventListener('focusin',function(e){if(e.target.id==='sq'){var s=e.target.closest('.search');if(s)s.classList.add('open')}});
document.addEventListener('focusout',function(e){if(e.target.id==='sq'){setTimeout(function(){var s=e.target.closest('.search');if(s&&!e.target.value&&document.activeElement!==e.target)s.classList.remove('open')},120)}});
/* ===== 9 velocity tilt bubble ===== */
var B=null,bx=0,bt=0,tg=0,an=0,vl=0,raf=0,rg=null;
function bub(r){if(!B){B=document.createElement('div');B.className='fxb';B.innerHTML='<span></span>';document.body.appendChild(B)}rg=r;B.classList.add('on');bx=0;bt=0;put(r,false);if(!raf)raf=requestAnimationFrame(tick)}
function put(r,mv){var q=r.getBoundingClientRect(),mn=+r.min||0,mx=+r.max||100,p=(r.value-mn)/(mx-mn),x=q.left+14+p*(q.width-28),now=performance.now();if(mv&&bt){tg=Math.max(-34,Math.min(34,(x-bx)/Math.max(8,now-bt)*26))}bx=x;bt=now;B.dataset.x=x;B.dataset.y=q.top-2;$('span',B).textContent=r.id==='msl'?mlabel(+r.value):r.id==='fsl'?r.value+' min':r.value}
function tick(){if(!B)return;if(performance.now()-bt>60)tg*=.85;if(FX.rm()){an=0}else{vl+=(tg-an)*.14;vl*=.78;an+=vl}B.style.transform='translate('+B.dataset.x+'px,'+B.dataset.y+'px) rotate('+an.toFixed(2)+'deg)';raf=(B.classList.contains('on')||Math.abs(an)>.2)?requestAnimationFrame(tick):0}
document.addEventListener('pointerdown',function(e){if(e.target.type==='range')bub(e.target)});
document.addEventListener('input',function(e){if(e.target.type==='range'&&B&&rg===e.target)put(e.target,true)});
['pointerup','pointercancel'].forEach(function(n){document.addEventListener(n,function(){if(B)B.classList.remove('on')})});
/* ===== 10 liquid heart ===== */
var HP='M50 88C8 58 2 34 13 19 23 6 42 10 50 24 58 10 77 6 87 19 98 34 92 58 50 88Z';
function heart(){var wave=function(c,q,o){return '<svg class="'+c+'" viewBox="-100 -10 350 120"><path d="M-100 0q25 '+q+' 50 0t50 0 50 0 50 0 50 0 50 0 50 0v110h-350z" fill="var(--sage)" opacity="'+o+'"/></svg>'},o=document.createElement('div');o.className='fxh';o.setAttribute('role','status');
o.innerHTML='<div class="hb" aria-hidden="true"><svg><clipPath id="fxc" clipPathUnits="objectBoundingBox"><path transform="scale(.01 .01087)" d="'+HP+'"/></clipPath></svg><div class="hm"><i class="bg"></i><div class="lv">'+wave('w1',-9,1)+wave('w2',8,.55)+'</div><i class="sd"></i></div><svg class="ho" viewBox="0 0 100 92"><path d="'+HP+'" fill="none" stroke="var(--hero-ink)" stroke-width="2.5" opacity=".9"/></svg></div><div>All done today</div>';document.body.appendChild(o);void o.offsetWidth;o.classList.add('on');FX.buzz([15,40,25]);
var sd=$('.sd',o);if(FX.rm())sd.style.opacity=1;else{
FX.play($('.lv',o),[{transform:'translateY(150px)'},{transform:'translateY(15px)'}],{d:1100,e:EO,fill:'forwards'});
FX.play($('.w1',o),[{transform:'translateX(0) scaleY(1)'},{transform:'translateX(-75px) scaleY(1.4)',offset:.5},{transform:'translateX(-150px) scaleY(1)'}],{d:1700,e:'ease-out',fill:'forwards'});
FX.play($('.w2',o),[{transform:'translateX(-150px) scaleY(1)'},{transform:'translateX(-75px) scaleY(1.2)',offset:.5},{transform:'translateX(0) scaleY(1)'}],{d:1700,e:'ease-out',fill:'forwards'});
FX.play(sd,[{opacity:0},{opacity:0,offset:.7},{opacity:1}],{d:1700,e:'linear',fill:'forwards'})}
var dn=function(){o.classList.remove('on');setTimeout(function(){o.remove()},260)};setTimeout(dn,2300);o.addEventListener('click',dn)}
FX.heart=heart;
/* ===== ripple ===== */
document.addEventListener('pointerdown',function(e){var el=e.target.closest('.btn:not(.hold),.set,.tab,.li,#menu button');if(!el||!el.animate)return;var r=el.getBoundingClientRect(),d=Math.max(r.width,r.height)*2,s=document.createElement('span');s.className='rip';s.style.cssText='width:'+d+'px;height:'+d+'px;left:'+(e.clientX-r.left-d/2)+'px;top:'+(e.clientY-r.top-d/2)+'px';el.appendChild(s);if(FX.rm()){setTimeout(function(){s.remove()},150);return}var a=s.animate([{transform:'scale(0)',opacity:.16},{transform:'scale(1)',opacity:0}],{duration:520,easing:EO});a.onfinish=function(){s.remove()}});
/* ===== wiring: capture-phase handlers + wrapped render ===== */
document.addEventListener('click',function(e){var h=e.target.closest('.btn.hold');if(h){if(h.dataset.ok){delete h.dataset.ok}else if(e.detail>0){e.stopPropagation();e.preventDefault();return}}
var sw=e.target.closest('[role=switch]');if(sw)pend={i:$$('[role=switch]').indexOf(sw)};
var b=e.target.closest('[data-a^=fx]');if(!b||S.tm.run&&!S.tm.isb)return;e.stopPropagation();var a=b.dataset.a;
if(a==='fxig')AeraShell.openUrl('https://www.instagram.com/cadre_studios');
else if(a==='fxrate')toast('Thank you! Rating opens when AERA launches on Google Play.');
else if(a==='fxshare')AeraShell.share();else if(a==='fxrep')AeraShell.report();},true);
var R0=window.render,was=null;
window.render=function(){R0.apply(this,arguments);try{sqToggle();holds();srch();var all=!!(S.tasks&&S.tasks.length&&S.tasks.every(function(t){return t.done}));if(all&&was===false&&tab==='home')heart();was=all}catch(e){}};
new MutationObserver(function(){holds()}).observe(document.getElementById('sheet'),{childList:true,subtree:true});
window.render();
})();
