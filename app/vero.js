/* ===== Vero: AERA's flying helper. Answers simple requests on the phone and uses AI online if the user allows it. ===== */
(function(){
var open=false,moving='',view='chat',busy=0,seq=0,mood='',box,fab,vb,vt,drag=null,moved=false,X=0,Y=0,sayT=0;
function restMood(){var h=new Date().getHours();return h>=23||h<6?'sleep':''}
/* ---------- floating button, on every screen. #vf holds its place, .vb flies, .vt leans. ---------- */
function at(x,y){X=x;Y=y;fab.style.transform='translate('+x+'px,'+y+'px)'}
function right(){return !S.vp||!!S.vp.r}
function place(){if(!fab)return;var p=S.vp||{r:1,y:.79},W=Math.min(innerWidth,480),L=(innerWidth-W)/2;at(p.r?L+W-78:L+12,Math.max(70,Math.min(innerHeight-168,p.y*innerHeight)));fab.classList.toggle('left',!p.r)}
function face(m){if(!fab||fab.dataset.m===m)return;fab.dataset.m=m;vt.innerHTML=veroSvg(m)}
function mount(){fab=document.createElement('button');fab.id='vf';fab.setAttribute('aria-label','Ask Vero');fab.innerHTML='<span class="vb"><span class="vt"></span></span>';vb=fab.firstChild;vt=vb.firstChild;face(restMood());place();document.body.appendChild(fab);box=document.createElement('div');box.id='vero';box.setAttribute('role','dialog');box.setAttribute('aria-label','Vero');document.body.appendChild(box);
fab.addEventListener('pointerdown',function(e){drag={x:e.clientX,y:e.clientY,l:X,t:Y};moved=false;try{fab.setPointerCapture(e.pointerId)}catch(x){}});
fab.addEventListener('pointermove',function(e){if(!drag)return;var dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!moved&&Math.abs(dx)+Math.abs(dy)<9)return;moved=true;hush();fab.classList.add('drag');at(drag.l+dx,drag.t+dy);vt.style.transform='rotate('+Math.max(-24,Math.min(24,e.movementX*3||0))+'deg)'});
var up=function(){if(!drag)return;drag=null;fab.classList.remove('drag');vt.style.transform='';if(moved){S.vp={r:X+33>innerWidth/2?1:0,y:Y/innerHeight};place();setTimeout(save,400)}};
fab.addEventListener('pointerup',up);fab.addEventListener('pointercancel',up);fab.addEventListener('click',function(){if(!moved)act('vopen')});addEventListener('resize',place)}
/* a short hint next to the button */
function hush(){var e=document.querySelector('.vsay');if(e)e.remove()}
window.hushVero=hush;/* a toast needs the same spot */
function hint(t){hush();clearTimeout(sayT);var e=document.createElement('span');e.className='vsay';e.textContent=t;fab.appendChild(e);sayT=setTimeout(hush,9000)}
/* eyes follow the finger */
document.addEventListener('pointerdown',function(e){var L=[].slice.call(document.querySelectorAll('.vero .eyes'));L.forEach(function(g){var r=g.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height*.42,d=Math.hypot(x,y)||1;g.style.transform='translate('+(x/d*2.9).toFixed(1)+'%,'+(y/d*2.5).toFixed(1)+'%)'});setTimeout(function(){L.forEach(function(g){g.style.transform=''})},900)});
/* a finished task: Vero flies to the plant, waters it and comes back */
function water(){var pot=document.querySelector('.pot');face('happy');setTimeout(function(){face(restMood())},3000);if(!pot||FX.rm()||open||stage.live())return;var r=pot.getBoundingClientRect();
if(r.bottom<120||r.top>innerHeight-120){FX.play(vb,[{transform:'none'},{transform:'translateY(-26px) rotate(180deg)',offset:.5},{transform:'rotate(360deg)'}],{d:800});return}
var dx=r.left+r.width/2-X-72,dy=r.top-Y-14,g='translate('+dx+'px,'+dy+'px)',fx=X,fy=Y;
FX.play(vb,[{transform:'none'},{transform:'translate('+dx*.6+'px,'+(dy*.5-50)+'px) rotate(-14deg)',offset:.2},{transform:g+' rotate(0)',offset:.34},{transform:g+' rotate(20deg)',offset:.44},{transform:g+' rotate(20deg)',offset:.68},{transform:g+' rotate(0)',offset:.74},{transform:'none'}],{d:2700,e:'cubic-bezier(.45,.05,.35,1)'});
setTimeout(function(){for(var i=0;i<9;i++){var d=document.createElement('i');d.className='vdrop';d.style.cssText='left:'+(fx+dx+62+i*37%22)+'px;top:'+(fy+dy+52)+'px;animation-delay:'+i*.07+'s';document.body.appendChild(d);setTimeout(function(x){x.remove()},1700,d)}},1150)}
/* ---------- the curtain between AERA and the chat ---------- */
function there(){return S.onboarded&&S.seenIntro>1&&!locked&&!pinSet&&!(window.gate&&gate.on)}
function parts(){var ok=there();box.style.display=(open||moving)&&ok?'':'none';document.body.classList.toggle('vo',open&&ok&&!moving);fab.style.display=ok&&S.von&&!open&&!stage.live()?'':'none'}
window.veroParts=function(){if(fab)parts()};
/* for curtain.js. on: the button is there now. will: it will be there next. off: this person switched it off. */
window.veroSpot=function(){return{on:!!fab&&fab.style.display!=='none',will:there()&&S.von&&!open,off:!S.von,right:right(),x:X+33,y:Y+29,s:1}};
function settled(on){moving='';box.classList.remove('swing');if(!on){box.innerHTML='';box.className=''}parts();bars()}
function face0(){var e=box.querySelector('.vface'),r=e?e.getBoundingClientRect():{left:16,top:13,width:46,height:46};return{x:r.left+r.width/2,y:r.top+r.height/2,s:r.width/72}}
function swing(on){stage.stop();hush();box.style.display='';box.classList.add('swing');var R=right(),q=face0(),p=S.von?{x:X+33,y:Y+29,s:1}:{x:R?innerWidth+60:-60,y:innerHeight*.6,s:1};moving=on?'in':'out';
if(stage.panel(box,on,{right:R,from:on?p:q,to:on?q:p,y:on?Math.max(130,Math.min(innerHeight-130,p.y)):innerHeight*.4,done:settled}))parts();else settled(on)}
/* chat and guide are two screens too */
function turn(v){if(view===v){draw();return}stage.flip(box,function(){view=v;draw()},face0(),v==='chat')}
function show(v){v=v||'chat';stage.stop();if(v==='guide')guide.from=open?'chat':'';if(open){turn(v);return}view=v;open=true;mood='';draw();swing(true);syncBack()}
window.veroOpen=function(){return open};
/* Back: guide, then chat, then AERA. Pressed while the curtain is still opening, the curtain turns around. */
window.veroClose=function(){if(!open)return;if(view==='guide'&&S.gd){S.gd=0;save()}if(view==='guide'&&guide.from==='chat'){turn('chat');return}open=false;if(moving==='in')stage.back();else swing(false);syncBack()};
/* ---------- chat ---------- */
var CHIP=[['Plan my free time','spark'],['Suggest a goal','goals'],['Break down my goal','check'],['How am I doing?','progress']];
function mode(){return S.von&&S.vok?AeraShell.veroMode():''}
function msgHtml(m,i){return '<div class="vm '+m.r+'">'+esc(m.t)+'</div>'+(m.a&&m.a.length?'<div class="va">'+m.a.map(function(a,j){var k={task:['check',a.minutes+' min · '+(a.day?kd(dayKey(a.day)).toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'}):'Today')],goal:['goals',a.days+'-day goal'],focus:['focus',a.minutes+' min of focus']}[a.type];return '<button class="vc'+(a.done?' done':'')+'" data-a="vdo" data-v="'+i+'_'+j+'"'+(a.done?' disabled':'')+'>'+ic(k[0],20)+'<span class="grow"><b>'+esc(a.title)+'</b><small>'+k[1]+'</small></span><em>'+(a.done?'Added':a.type==='focus'?'Start':'Add')+'</em></button>'}).join('')+(m.a.filter(function(a){return !a.done&&a.type!=='focus'}).length>1?'<button class="btn sm full" data-a="vall" data-v="'+i+'">Add all</button>':'')+'</div>':'')+(m.g&&!mode()?'<div class="va"><button class="vc" data-a="vg">'+ic('spark',20)+'<span class="grow"><b>Connect free online AI</b><small>I’ll show you how, step by step</small></span><em>Show me</em></button></div>':'')}
function dayKey(n){var d=new Date();d.setDate(d.getDate()+n);return dk(d)}
function draw(){if(!open)return;box.classList.add('on');if(view==='guide'){box.innerHTML=guide.html();return}var L=S.vc,md=mode(),nm=S.name&&S.name!=='Aera User'?', '+esc(S.name.trim().split(/\s+/)[0]):'',old=document.getElementById('vin'),keep=old?old.value:'';
box.innerHTML='<div class="vh"><span class="vface">'+veroSvg(busy?'think':mood||restMood())+'</span><div class="grow"><b>Vero</b><small>'+(busy?'Thinking…':md?'Online':'On this phone')+'</small></div>'+(L.length?'<button class="x" data-a="vclr" aria-label="Clear chat">'+ic('trash',20)+'</button>':'')+'<button class="x" data-a="vx" aria-label="Close Vero">'+ic('x',22)+'</button></div>'+
'<div class="vl" id="vl" role="log" aria-live="polite">'+(L.length?L.map(msgHtml).join(''):'<div class="vhi">'+veroSvg('happy')+'<h1>Hi'+nm+'. I’m Vero.</h1><p class="mute">Tell me how much time you have, or what you’d like to get better at.</p></div>')+(busy?'<div class="vm v dotz"><i></i><i></i><i></i></div>':'')+'</div>'+
(L.length>1?'':'<div class="vq">'+CHIP.map(function(c){return '<button class="tab" data-a="vask" data-v="'+c[0]+'">'+c[0]+'</button>'}).join('')+'</div>')+
(!md&&!busy?'<button class="vnet" data-a="vg">'+ic('spark',20)+(AeraShell.veroMode()?'<span class="grow"><b>Online AI is off</b><small>I’m answering from this phone</small></span><em>Turn on</em>':'<span class="grow"><b>Make me smarter</b><small>Connect free AI in about 2 minutes</small></span><em>Show me</em>')+'</button>':'')+
'<div class="vi"><input type="text" id="vin" maxlength="500" placeholder="Ask Vero anything" aria-label="Message Vero" data-enter="vsend" autocomplete="off"><button class="plus" data-a="vsend" aria-label="Send">'+ic('up',20)+'</button></div>';
document.getElementById('vin').value=keep;var l=document.getElementById('vl');l.scrollTop=l.scrollHeight}
P.up='<path d="M12 20V5M6 11l6-6 6 6"/>';
function say(t,a,g){S.vc.push({r:'v',t:t,a:a||[],g:g?1:0});S.vc=S.vc.slice(-40);busy=0;mood=a&&a.length?'happy':'';save();draw()}
/* whatever the AI returns, only these three harmless actions exist, and only a tap runs them */
window.veroActs=function(A){return(Array.isArray(A)?A:[]).map(function(a){if(!a||typeof a!=='object')return 0;var t=str(a.title||a.name,80).trim();if(!t)return 0;
if(a.type==='task')return{type:'task',title:t,minutes:Math.round(num(a.minutes,1,600,10)),day:Math.round(num(a.day,0,60,0)),done:a.done===true};
if(a.type==='goal')return{type:'goal',title:t.slice(0,60),days:Math.round(num(a.days,1,3650,30)),done:a.done===true};
if(a.type==='focus')return{type:'focus',title:t,minutes:Math.round(num(a.minutes,1,240,25)),done:false};return 0}).filter(Boolean).slice(0,6)};
function run(a){if(a.done)return;if(a.type==='task'){if(a.day){var k=dayKey(a.day);(S.plan[k]=S.plan[k]||[]).push({t:a.title,m:a.minutes})}else if(!S.tasks.some(function(t){return t.t===a.title}))S.tasks.push({id:S.nid++,t:a.title,m:a.minutes,done:false});a.done=true}
else if(a.type==='goal'){if(!S.goals.some(function(g){return g.n===a.title}))S.goals.push({id:S.nid++,n:a.title,p:0,d:a.days,d0:a.days,c:newC(),log:[],mx:0,tk:false,i:'star'});a.done=true}
else{if(S.tm.run){toast('A focus session is already running.');return}S.pm='single';S.tm.dur=a.minutes;S.tm.left=a.minutes*60000;S.tm.txt=a.title;open=false;swing(false);tab='focus';save();render();act('fs')}}
/* only what's needed to help: never letters, notes, name, email or PIN */
window.veroCtx=function(){var g=S.goals.filter(function(g){return g.p<100}).slice(0,8);return['Time: '+new Date().toLocaleString('en-GB',{weekday:'long',hour:'2-digit',minute:'2-digit'})+' ('+part()+')','Usual free time: '+S.mins+' minutes','Interests: '+S.interests.join(', '),'Today: '+(S.tasks.slice(0,15).map(function(t){return t.t+' ('+t.m+' min'+(t.done?', done':'')+')'}).join('; ')||'nothing yet'),'Goals: '+(g.map(function(g){return g.n+' ('+g.p+'%, '+Math.max(0,g.d0-gAge(g))+' days left)'}).join('; ')||'none'),'Streak: '+streak()+' days'].join('\n')};
/* ---------- on-phone answers ---------- */
function mins(q){var h=q.match(/(\d+(?:[.,]\d+)?)\s*(?:h\b|hr|hour)/),m=q.match(/(\d+)\s*(?:m\b|min)/),t=(h?parseFloat(h[1].replace(',','.'))*60:0)+(m?+m[1]:0);return t?Math.round(Math.max(1,Math.min(600,t))):0}
function pick(m,n,cat){var left=m,o=[];ACT.filter(function(x){return S.skips.indexOf(x.id)<0&&(!cat||x.c===cat)&&!S.tasks.some(function(t){return t.t===x.t})}).map(function(x){return{x:x,s:score(x)+Math.random()}}).sort(function(a,b){return b.s-a.s}).forEach(function(y){if(o.length<n&&y.x.m<=left){o.push({type:'task',title:y.x.t,minutes:y.x.m,day:0});left-=y.x.m}});return o}
function clip(s){s=s.replace(/\b(for|in|of)?\s*\d+(?:[.,]\d+)?\s*(hours?|hrs?|h|minutes?|mins?|m|days?|weeks?|months?)\b/gi,'').replace(/\b(today|tomorrow|please)\b/gi,'').replace(/[.!?,\s]+$/,'').replace(/\s+/g,' ').trim();return s.charAt(0).toUpperCase()+s.slice(1)}
var NET=/\b(groq|chat ?gpt|gemini|openai|api key|online ai|smart ai|ai key|go online|smarter)\b|\b(connect|turn on|activate|enable|set ?up|use|get)\b.{0,24}\bai\b|\b(connect|turn on|activate|enable|set ?up)\b.{0,24}\b(online|internet|smart features?)\b|\bare you (online|offline|smart|an? ai|a bot)\b/;
window.veroLocal=function(t){var q=t.toLowerCase().trim(),m=mins(q),x,g=S.goals.filter(function(g){return g.p<100}),A;
if(/\b(suicid|kill myself|hurt myself|harm myself|end my life|self.?harm)/.test(q))return['I’m really glad you told me. Please contact your local emergency number or someone you trust right now. You don’t have to carry this alone.'];
if(x=t.match(/^\s*(?:please\s+)?(?:add|create|make|new|remind me to)\s+(?:a\s+|an\s+)?(?:new\s+)?(goal|task)?\s*(?:called|named|to|:)?\s*(.+)/i)){var n=clip(x[2]);if(n){if((x[1]||'').toLowerCase()==='goal'){var d=q.match(/(\d+)\s*(day|week|month)/);return['Good one. Shall I add it?',[{type:'goal',title:n,days:d?d[1]*{day:1,week:7,month:30}[d[2]]:30}]]}return['Got it. Tap to add it.',[{type:'task',title:n,minutes:m||10,day:/tomorrow/.test(q)?1:0}]]}}
if(!mode()&&NET.test(q))return[AeraShell.veroMode()?'My online AI is switched off right now. You can turn it on here.':'I can think with a free online AI called Groq. It needs a free key, and I’ll walk you through it.',[],1];
if(/\bfocus\b|pomodoro|concentrat/.test(q)){x=t.match(/\b(?:on|for)\s+(?!\d)(.+)/i);return['Let’s make some quiet time.',[{type:'focus',title:x&&clip(x[1])||(S.tasks.filter(function(t){return !t.done})[0]||{t:'One thing'}).t,minutes:Math.min(240,m||25)}]]}
if(/break.*down|\bsteps?\b|help.*goal|start.*goal|stuck/.test(q)){if(!g.length)return['You don’t have an open goal yet. How about one of these?',ideas()];var o=g.slice().sort(function(a,b){return a.p-b.p})[0];g.forEach(function(k){if(q.indexOf(k.n.toLowerCase())>-1)o=k});var s=o.n.slice(0,40);return['Here’s an easy way into “'+o.n+'”. Small steps, spread out.',[{type:'task',title:'Write the first step for: '+s,minutes:5,day:0},{type:'task',title:'15 minutes on: '+s,minutes:15,day:0},{type:'task',title:'Next small step: '+s,minutes:15,day:1},{type:'task',title:'Look back and log progress: '+s,minutes:5,day:3}]]}
if(/\bgoals?\b|get better|improve|learn to|want to/.test(q)){x=t.match(/(?:want to|like to|learn to|get better at|improve(?: my)?)\s+(.+)/i);if(x&&clip(x[1])){var gd=q.match(/(\d+)\s*(day|week|month)/);return['That’s a goal worth keeping. Shall I add it, with a first step?',[{type:'goal',title:clip(x[1]).slice(0,60),days:gd?gd[1]*{day:1,week:7,month:30}[gd[2]]:30},{type:'task',title:'First step: '+clip(x[1]).slice(0,50),minutes:10,day:0}]]}return['A few that fit what you like:',ideas()]}
if(/how.*(am i|doing)|progress|streak|stats/.test(q)){var wk=0,i,dd;for(i=0;i<7;i++){dd=new Date();dd.setDate(dd.getDate()-i);wk+=hc(dd)}return[wk?'You finished '+wk+' task'+(wk===1?'':'s')+' in the last 7 days, and your streak is '+streak()+' day'+(streak()===1?'':'s')+'.'+(g.length?' Your closest goal is “'+g.slice().sort(function(a,b){return b.p-a.p})[0].n+'”.':'')+' Steady is what counts.':'It’s a fresh start. One small task today gets things moving.',wk?[]:pick(10,1)]}
if(/tired|sad|stress|anxious|overwhelm|lazy|unmotivated|bad day|can.?t/.test(q))return['That sounds heavy. Let’s keep it tiny today. Any one of these is plenty.',pick(12,2,'Mindfulness').concat(pick(5,1,'Wellness'))];
if(m||/plan|free|bored|suggest|\btime\b|what (should|can|to)|idea|something|do\b/.test(q)){m=m||S.mins;A=pick(m,5);return A.length?['Here’s a good way to use '+mlabel(m)+' this '+part()+'.',A]:['Your list already covers that time. Start with the easiest one.']}
if(/^(hi|hey|hello|yo|good (morning|evening|afternoon))\b/.test(q))return['Hi! How much time do you have right now?'];
if(/thank/.test(q))return['Any time. I’ll be floating around.'];
if(/who are you|what are you|what can you/.test(q))return['I’m Vero. I can plan your free time, add tasks and goals, break a goal into steps and start a focus session.'];
return['I didn’t catch that on my own. Try “I have 20 minutes”, “add task call mum” or “break down my goal”.'+(mode()?'':' With free online AI I can answer much more.'),[],1]};
function ideas(){return GP.filter(function(p){return S.interests.indexOf(p.c)>-1&&!S.goals.some(function(g){return g.n===p.n})}).sort(function(){return Math.random()-.5}).slice(0,3).map(function(p){return{type:'goal',title:p.n,days:p.d}})}
function local(t,pre){var r=veroLocal(t);say((pre||'')+r[0],veroActs(r[1]),r[2])}
var asked='',wait=0;
function send(t){t=t.trim().slice(0,500);if(!t||busy)return;var k=t.match(/gsk_[A-Za-z0-9]{20,200}/);if(k){guide.key(k[0]);return}S.vc.push({r:'u',t:t});mood='';busy=++seq;asked=t;var me=seq;save();draw();
if(mode()&&!/suicid|kill myself|hurt myself|harm myself|end my life/i.test(t)){/* short on purpose: the free plan counts every word */var h=S.vc.slice(-8).map(function(m){var t=m.t.slice(0,500);return{role:m.r==='u'?'user':'assistant',content:m.r==='u'?t:JSON.stringify({reply:t,actions:[]})}});AeraShell.ask(me,JSON.stringify({messages:h,context:veroCtx()}));clearTimeout(wait);wait=setTimeout(function(){if(busy===me)local(t,'That took too long, so I’ll help from here. ')},60000)}
else setTimeout(function(){if(busy===me)local(t)},FX.rm()?0:550)}
SHELL.vero=function(j){var r;try{r=JSON.parse(j)}catch(e){return}if(r.id!==busy)return;clearTimeout(wait);if(r.error){local(asked,r.error+' Here’s what I can do on this phone. ');return}var o=null;try{o=JSON.parse(String(r.text).replace(/^[^{]*/,'').replace(/[^}]*$/,''))}catch(e){}
if(!o||typeof o.reply!=='string'||!o.reply.trim()){local(asked);return}say(o.reply.slice(0,1500),veroActs(o.actions))};
/* ---------- wiring ---------- */
window.veroCard=function(){var md=AeraShell.veroMode();return '<div class="grp">Vero</div><div class="list">'+swRow('von','Vero’s button','Show Vero on every screen',S.von)+(md?swRow('vnt','Online AI','Smarter answers. Sends your message, tasks and goals.',S.vok):'<button class="set" data-a="vg"><span><span class="l">Connect free AI</span><small>Vero shows you how, step by step</small></span><span class="mute">Show me</span></button>')+(md==='key'?'<button class="set" data-a="vkx"><span class="l">Remove AI key</span><span class="mute">Remove</span></button>':'')+'</div>'};
/* used by the guide */
window.VERO={show:show,draw:draw,online:function(){S.vok=S.von=true;turn('chat');say('I’m online now. Ask me anything about your day or your goals.');mood='happy';draw()}};
var core=act;window.act=function(a,v){
if(a==='vopen'){vib();show('chat');return}
if(a==='vx'){vib();veroClose();return}
if(a==='vsend'){var i=document.getElementById('vin'),t=i.value;i.value='';send(t);return}
if(a==='vask'){send(v);return}
if(a==='vclr'){S.vc=[];busy=0;save();draw();return}
if(a==='vdo'||a==='vall'){vib();var p=v.split('_'),m=S.vc[+p[0]];if(!m)return;if(a==='vall')m.a.forEach(function(x){if(x.type!=='focus')run(x)});else run(m.a[+p[1]]);if(open){mood='happy';save();render();draw()}return}
if(a==='vnt'){vib();if(S.vok){S.vok=false;save();render()}else act('vg');return}
if(a==='von'){S.von=!S.von;core(a,v);return}
if(a==='vkx'){AeraShell.veroForget();S.vok=false;save();render();return}
if(a==='rsok'){AeraShell.veroForget();open=false;busy=0;stage.stop();core(a,v);place();calm();return}
var before=S.tasks.filter(function(t){return t.done}).length,day=S.day;core(a,v);if(a==='tt'&&S.day===day&&S.tasks.filter(function(t){return t.done}).length>before)water()};
var rn=render,first=true;window.render=function(){rn.apply(this,arguments);if(!fab)mount();var ok=S.onboarded&&S.seenIntro>1;if((!ok||locked||pinSet)&&moving)stage.stop();if(!ok&&open)open=false;if(!open&&!moving&&box.className){box.innerHTML='';box.className=''}parts();
if(!ok||locked||pinSet||!first)return;first=false;
/* Android closed AERA while the browser was open: carry on with the guide */
if(S.gd&&Date.now()-S.gd<18e5&&!AeraShell.veroMode()){guide.back();setTimeout(show,0,'guide');return}
if(S.von&&!S.vt)setTimeout(function tip(){if(open||locked||S.vt)return;if(document.querySelector('#toast.open,#sheet.open')||!S.von||!there()||stage.live()){setTimeout(tip,1500);return}S.vt=1;save();hint(AeraShell.veroMode()?'Hi, I’m Vero. Tap me any time.':'Hi, I’m Vero. Tap me and I’ll show you how to connect free AI.')},2900)};
var cl=window.clean;window.clean=function(R){R=cl(R);R.vc=(Array.isArray(R.vc)?R.vc:[]).filter(function(m){return m&&typeof m.t==='string'}).slice(-40).map(function(m){return{r:m.r==='u'?'u':'v',t:m.t.slice(0,1500),a:veroActs(m.a),g:m.g?1:0}});R.von=R.von!==false;/* about this phone, not about the person */['vok','vp','vt','gd','lite','slow'].forEach(function(k){R[k]=S[k]});return R};
render();
})();
