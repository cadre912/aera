var P={home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',goals:'<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',discover:'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',progress:'<path d="M5 20V12M12 20V5M19 20v-9"/>',profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',plus:'<path d="M12 5v14M5 12h14"/>',spark:'<path d="M12 3l2 6 6 3-6 3-2 6-2-6-6-3 6-3z"/>',focus:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 3h6"/>',book:'<path d="M4 5c3-1 6-1 8 1v14c-2-2-5-2-8-1zM20 5c-3-1-6-1-8 1v14c2-2 5-2 8-1z"/>',dumbbell:'<path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12"/>',star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',bolt:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',cap:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',leaf:'<path d="M5 19C5 10 10 5 20 4c0 10-5 15-14 15zM5 19l7-7"/>',check:'<path d="M5 12l5 5 9-10"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>'};
function ic(n,s){s=s||22;return '<svg viewBox="0 0 24 24" width="'+s+'" height="'+s+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+P[n]+'</svg>'}
var sqT=0;function logo(s){return'<img class="lg" src="logo.webp" width="'+s+'" height="'+s+'" alt="" aria-hidden="true">'}
function defaults(){return{name:'Aera User',theme:'system',interests:['Learning','Wellness','Productivity'],
tasks:[],goals:[],hist:{},skips:[],mins:15,remind:'',rma:'',onboarded:false,tag:'Aiming higher.',photo:'',ref:{},saved:{},tokens:0,focus:{},tm:{dur:25,run:false,end:0,left:1500000,txt:'',away:0},fn:0,fl:'',sess:[],ach:{},chs:{},plan:{},hg:0,ht:0,chn:0,ch30:0,acc:'sage',hap:true,hold:true,pin:'',snd:'keys',pm:'single',pc:0,day:dk(new Date()),nid:10,rmq:0,seenIntro:0,classic:false,eb:0,no:0,bv:1,nst:true,nca:true,gm:'',von:true,vok:false,vc:[],vp:null,vt:0,gd:0,mo:0,pace:{n:0,at:0}}}
var S,RAW=null,CORRUPT=0,saveErr=0;try{RAW=DB.get('aera');S=JSON.parse(RAW)}catch(e){S=null;if(RAW){CORRUPT=1;DB.set('aera_bad',RAW)}}
if(!S||!S.tasks)S=defaults();else{fixIds(S);var D0=defaults();for(var kk in D0)if(S[kk]===undefined)S[kk]=D0[kk]}
S.goals.forEach(fixGoal);uniqC(S.goals);
/* the PIN itself lives in Android's secure storage. S.pin only says that there is one. */
var oldPin=S.pin;if(typeof oldPin==='string'&&oldPin)AeraShell.pinImport(oldPin);S.pin=AeraShell.pinOn();
var LED=ledLoad();
if(S.day!==dk(new Date())){S.tasks.forEach(function(t){t.done=false});S.day=dk(new Date());applyPlan()}
/* badge IDs are permanent: the first 1.1 draft reused a58-a60, so move those back to their 1.0 meaning */
function fixIds(o){if(o.bv)return;if(o.caps&&o.seenIntro===undefined&&o.ach){var a=o.ach,x=a.a58,y=a.a59,z=a.a60;delete a.a58;delete a.a59;delete a.a60;if(x)a.a60=x;if(y)a.a61=y;if(z)a.a62=z}o.bv=1}
function fixGoal(g){if(!g.log){g.log=[];g.mx=0;g.c=Date.now();g.d0=g.d||30;g.tk=g.p>=100}}
/* creation time identifies a goal in the ledger, so it must be unique */
function uniqC(L){var u={};L.forEach(function(g){while(u[g.c])g.c++;u[g.c]=1})}
function newC(){var c=Date.now();while(S.goals.some(function(g){return g.c===c})||LED.g.indexOf(c)>-1)c++;return c}
/* token ledger: g goals that have already earned their token. They can't earn another one, also after the goal was changed or removed. */
function tokN(v){v=Math.floor(+v);return v>0?Math.min(3,v):0}
function ledLoad(){var x=null;try{x=JSON.parse(DB.get('aera_ledger'))}catch(e){}
if(x&&Array.isArray(x.g))return{g:x.g};
return{g:S.goals.filter(function(g){return g.tk}).map(function(g){return g.c})}}
function setTok(n){S.tokens=tokN(n)}
function rollover(){if(S.day===dk(new Date()))return false;S.tasks.forEach(function(t){t.done=false});S.day=dk(new Date());applyPlan();autoSave();return true}
if(['system','light','dark'].indexOf(S.theme)<0)S.theme='system';
/* u: a task's identity on every phone (id is only for this one). dd: the last day it was done. */
function newU(){return Math.random().toString(36).slice(2,10)}
function stamp(){S.tasks.forEach(function(t){if(!t.u)t.u=newU();if(t.done)t.dd=S.day;else if(t.dd===S.day)t.dd=''});for(var k in S.plan)S.plan[k].forEach(function(x){if(!x.u)x.u=newU()})}
function save(){try{checkAch()}catch(e){}stamp();S.sv=(S.sv||0)+1;/* see cloud.js */if(DB.set('aera',JSON.stringify(S))&&DB.set('aera_ledger',JSON.stringify(LED)))saveErr=0;else if(!saveErr){saveErr=1;toast('Couldn’t save on this device. Free some storage space.')}if(window.remSync)remSync();if(window.cloudSoon)cloudSoon()}
function dk(d){return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function hc(d){return S.hist[dk(d)]||0}
function streak(){var d=new Date(),n=0,f=1,i;for(i=0;i<800;i++){if(hc(d)>0)n++;else if(!S.saved[dk(d)]&&!f)break;d.setDate(d.getDate()-1);f=0}return n}
function part(){var h=new Date().getHours();return h<12?'morning':h<18?'afternoon':'evening'}
function pref(){return{morning:'Productivity',afternoon:'Learning',evening:'Wellness'}[part()]}
function score(a){return(S.interests.indexOf(a.c)>-1?2:0)+(pref()===a.c?1:0)+(a.m<=S.mins?1:0)}
function cadre(s){return '<span role="img" aria-label="Cadre" style="letter-spacing:.3em;font-weight:500;font-size:'+s+'px;color:var(--ink)">CΛDRE</span>'}
function rset(k,v){var d=dk(new Date());S.ref[d]=S.ref[d]||{};S.ref[d][k]=v}
function kd(k){var p=k.split('-');return new Date(+p[0],+p[1]-1,+p[2])}
var RL=['Rough','Okay','Great'],tdone=0;
var wtr=0;
function plant(){var t=0,k,T=[0,3,10,25,50],st=0;for(k in S.hist)t+=S.hist[k];T.forEach(function(x,i){if(t>=x)st=i});var nx=T[st+1],g=Math.min(1,t/50),sk=streak(),d=S.tasks.filter(function(x){return x.done}).length,n=S.tasks.length,thirsty=!d&&n>0&&new Date().getHours()>=12,rec=Date.now()-wtr<2300,h=t?14+g*116:0,top=172-h,s='',i;
if(sk>=2)s+='<circle cx="100" cy="'+(172-h/2)+'" r="'+(44+Math.min(sk,30)*2)+'" fill="var(--gold)" opacity="'+(.08+Math.min(sk,30)*.004).toFixed(3)+'"/>';
s+='<path d="M62 180h76l-7 34a8 8 0 0 1-8 7H77a8 8 0 0 1-8-7z" fill="var(--gold)"/><rect x="56" y="170" width="88" height="14" rx="7" fill="var(--gold)"/><ellipse cx="100" cy="171" rx="39" ry="5" fill="#5C4B3A"/>';
if(!t)s+='<ellipse cx="100" cy="168" rx="6" ry="4" fill="var(--sage)"/>';
else{s+='<path d="M100 172Q'+(106)+' '+(172-h*.5)+' 100 '+top+'" stroke="var(--sage)" stroke-width="'+(3+g*3).toFixed(1)+'" stroke-linecap="round" fill="none"/>';
var L=Math.max(2,Math.round(2+g*8)),nb=Math.min(3,Math.floor(sk/7));
for(i=0;i<L;i++){var sd=i%2?1:-1,y=172-h*(.2+.7*i/L),sz=(6+g*13)*(1-i/(L+3)*.5),x=100+sd*3,ang=sd*-28+(thirsty?sd*24:0);
s+='<g transform="rotate('+ang+' '+x+' '+y.toFixed(1)+')"><ellipse cx="'+(x+sd*sz*.9).toFixed(1)+'" cy="'+y.toFixed(1)+'" rx="'+sz.toFixed(1)+'" ry="'+(sz*.42).toFixed(1)+'" fill="var(--sage)" opacity="'+(i%2?.7:.92)+'"/>';
if(i<nb)s+='<circle cx="'+(x+sd*sz*1.7).toFixed(1)+'" cy="'+y.toFixed(1)+'" r="4.5" fill="var(--gold)"/>';s+='</g>'}
s+='<ellipse cx="100" cy="'+(top-4)+'" rx="'+(4+g*5).toFixed(1)+'" ry="'+(7+g*8).toFixed(1)+'" fill="var(--sage)"/>';
if(st>=4){for(i=0;i<6;i++)s+='<ellipse cx="100" cy="'+(top-20)+'" rx="6" ry="11" transform="rotate('+i*60+' 100 '+(top-4)+')" fill="var(--gold)" opacity=".95"/>';s+='<circle cx="100" cy="'+(top-4)+'" r="6" fill="var(--bg)"/>'}}
var fall='';
if(rec&&(S.classic||!S.von||still())){s+='<g transform="rotate(-22 150 30)"><rect x="140" y="18" width="34" height="24" rx="6" fill="var(--sage)"/><path d="M140 26l-18 10" stroke="var(--sage)" stroke-width="5" stroke-linecap="round"/><path d="M152 18a10 10 0 0 1 12 0" stroke="var(--sage)" stroke-width="3" fill="none"/></g>';for(i=0;i<5;i++)fall+='<i class="dr" style="left:'+(54.5-i*2.5)+'%;animation-delay:'+(i*.18)+'s"></i>'}
var dr='',m=Math.min(n,8);for(i=0;i<m;i++)dr+='<svg viewBox="0 0 14 14" width="16" height="16" aria-hidden="true"><path d="M7 1C7 1 1.5 7.5 1.5 10.5a5.5 5.5 0 0 0 11 0C12.5 7.5 7 1 7 1z" fill="'+(i<d?'var(--sage)':'none')+'" stroke="'+(i<d?'var(--sage)':'var(--mute)')+'" stroke-width="1.2"/></svg>';
var o={svg:'<span class="plw"><svg class="pl'+(rec?' pg':'')+'" viewBox="0 0 200 225" width="200" height="225" role="img" aria-label="Your plant, '+['seed','sprout','seedling','growing','flourishing'][st]+'">'+s+'</svg>'+fall+'</span>',stage:['Seed','Sprout','Seedling','Growing','Flourishing'][st],next:nx?(nx-t)+' more tasks to grow':'Fully grown',note:n?(thirsty?'Your plant is thirsty. A task will water it.':d+' of '+n+' drops today'):'Add a task to water your plant',bar:bar(nx?(t-T[st])/(nx-T[st])*100:100)};
return S.classic?'<div class="plantp">'+o.svg+'<div class="row" style="justify-content:center;gap:5px;min-height:20px">'+dr+'</div><div class="mute" style="font-size:13px;margin:4px 0 8px">'+o.note+'</div><b>'+o.stage+'</b><div class="mute" style="font-size:13px">'+o.next+(sk>=2?' · '+sk+'-day streak':'')+'</div>'+o.bar+'</div>':o}
function fmtT(l){var s=Math.ceil(l/1000),m=Math.floor(s/60),r=s%60;return(m<10?'0':'')+m+':'+(r<10?'0':'')+r}
function tmLeft(){var T=S.tm;return T.run?Math.max(0,T.end-Date.now()):T.left}
/* the day it ended, even if the screen was off and the phone is only picked up later */
function finishTm(){var T=S.tm,y=new Date(Math.min(Date.now(),T.end)),d=dk(y);y.setDate(y.getDate()-1);S.focus[d]=(S.focus[d]||0)+T.dur;S.fn=S.fl===d?S.fn:S.fl===dk(y)?S.fn+1:1;S.fl=d;S.sess.unshift({t:T.txt||'',m:T.dur,d:d});S.sess=S.sess.slice(0,20);tdone=T.dur;fmsg='';T.run=false;T.left=T.dur*60000;if(S.pm!=='pomo')T.txt='';T.away=0;giveUp=0;chime();sndStop();AeraShell.buzz('300');if(S.pm==='pomo'){S.pc=(S.pc||0)+1;var br=(S.pc%4===0?15:5)*60000;T.isb=true;T.run=true;T.left=br;T.end=Date.now()+br}hold();if(document.hidden)AeraShell.note('focus','Focus session complete',tdone+' minutes done.'+(T.isb?' Take a break of '+br/60000+' minutes.':' Nice work.'));save();render()}
function endBreak(){var T=S.tm;T.isb=false;T.run=false;T.left=T.dur*60000;chime();hold();if(document.hidden)AeraShell.note('focus','Your break is over','Ready for the next 25 minutes?');save();render()}
var AC=null,aud=null,PENT=[523.25,587.33,659.25,783.99,880],CH=[[130.81,196,246.94,329.63],[110,164.81,196,261.63],[87.31,130.81,174.61,220],[98,146.83,196,293.66]];
function rc(f){var c=0,k;for(k in S.ref)if(f(S.ref[k]))c++;return c}
function pc(){var c=0,k;for(k in S.plan)c+=S.plan[k].length;return c}
var tokMsg='',tokNote='';
function mid(x){var t=new Date(x);return new Date(t.getFullYear(),t.getMonth(),t.getDate())}
function gAge(g){return Math.round((mid(Date.now())-mid(g.c))/864e5)}
function typ(g){var o=S.goals.filter(function(x){return x.id!==g.id}),s=0;o.forEach(function(x){s+=x.d0});return Math.max(14,o.length?Math.round(s/o.length):0)}
function isHard(g){return gAge(g)>=7&&g.log.length>=5&&g.mx<=40&&g.d0>=typ(g)}
function lvl(g){return isHard(g)?'Hard':(gAge(g)>=3&&g.log.length>=3&&g.mx<=60)?'Medium':'Easy'}
function hint(g){if(g.p>=100)return g.tk?'Token earned':'';if(g.mx>40)return 'A big jump was logged, so no token for this goal';var m=[];if(gAge(g)<7)m.push((7-gAge(g))+' more days');if(g.log.length<5)m.push((5-g.log.length)+' more days of progress');if(g.d0<typ(g))m.push('a plan of '+typ(g)+'+ days');return m.length?'Hard needs '+m.join(', '):'On track to earn a token'}
function gUpd(g,np){var dl=np-g.p;if(dl>0){var k=dk(new Date());if(g.log.indexOf(k)<0)g.log.push(k);if(dl>g.mx)g.mx=dl}g.p=np;if(np>=100&&!g.tk){if(LED.g.indexOf(g.c)>-1){g.tk=true;tokMsg='Goal completed. It already earned its token before.'}else if(isHard(g)){g.tk=true;LED.g.push(g.c);S.hg=(S.hg||0)+1;if(S.tokens<3){setTok(S.tokens+1);tokMsg='You earned a streak token for finishing a Hard goal.'}else tokMsg='Hard goal completed. You already hold 3 tokens, so none was added.'}else tokMsg='Goal completed. It wasn’t long or steady enough to count as Hard, so no token this time.'}}
function autoSave(){var d=new Date(),gap=[],i,anc=false;for(i=0;i<30;i++){d.setDate(d.getDate()-1);var k=dk(d);if(hc(d)>0||S.saved[k]){anc=true;break}gap.push(k)}if(!anc||!gap.length)return;if(S.tokens>=gap.length){setTok(S.tokens-gap.length);gap.forEach(function(k){S.saved[k]=true});tokNote='A streak token covered '+gap.length+' missed day'+(gap.length>1?'s':'')+'. Your streak is safe.';save()}}
var fmsg='',giveUp=0,heldK=null,pinned=false,freed=0,ring=false;/* giveUp: when the person asked to stop. pinned: Android has kept the phone on AERA. freed: when it let go before the time was up. ring: a call is on */
var MC=['#C79A7B','#B9BFA9','var(--sage)'];
function recapVis(){if(fr==='week')return weekVis(new Date());var n=new Date();return fr==='month'?monthVis(n.getFullYear(),n.getMonth(),n):yearVis(n.getFullYear(),n)}
function monthVis(Y,M,n){var dim=new Date(Y,M+1,0).getDate(),off=(new Date(Y,M,1).getDay()+6)%7,el=n.getDate(),cnt=[],mx=1,tot=0,act=0,best=0,fm=0,i,k,hasM=false,cells='',mood='';
for(i=1;i<=dim;i++){k=Y+'-'+(M+1)+'-'+i;var c=S.hist[k]||0;cnt.push(c);tot+=c;if(c>0)act++;if(c>best)best=c;if(c>mx)mx=c;fm+=S.focus[k]||0}
for(i=0;i<dim;i++){var cc=cnt[i],x=((off+i)%7)*40+4,y=Math.floor((off+i)/7)*40+4,rf=S.ref[Y+'-'+(M+1)+'-'+(i+1)];cells+='<rect x="'+x+'" y="'+y+'" width="34" height="34" rx="9" fill="'+(cc>0?'var(--sage)':'var(--sage2)')+'" fill-opacity="'+(cc>0?(.3+.7*cc/mx).toFixed(2):(i+1>el?.4:1))+'"'+(i+1===el?' stroke="var(--ink)" stroke-width="2"':'')+'/><text x="'+(x+17)+'" y="'+(y+22)+'" text-anchor="middle" font-size="12" fill="'+(cc/mx>.4?'var(--bg)':'var(--ink)')+'" fill-opacity="'+(cc?1:.6)+'">'+(i+1)+'</text>';if(rf&&rf.r){hasM=true;mood+='<circle cx="'+(i*10+6)+'" cy="6" r="4.5" fill="'+MC[rf.r-1]+'"/>'}else mood+='<circle cx="'+(i*10+6)+'" cy="6" r="2" fill="var(--sage2)"/>'}
return '<div class="card"><div class="row"><b class="grow">'+n.toLocaleString(undefined,{month:'long'})+' recap</b><span class="mute" style="font-size:12px">'+act+' of '+el+' days active</span></div><svg viewBox="0 0 284 '+(Math.ceil((off+dim)/7)*40+4)+'" width="100%" role="img" aria-label="Calendar of your activity this month" style="margin-top:10px">'+cells+'</svg>'+(hasM?'<div class="mute" style="font-size:12px;margin:10px 0 4px">How your days felt</div><svg viewBox="0 0 '+dim*10+' 12" width="100%" role="img" aria-label="Mood by day">'+mood+'</svg>':'')+'</div><div class="stats">'+tile('check',tot,'Activities')+tile('star',best,'Best day')+tile('focus',fmt(fm),'Focus')+'</div>'}
function yearVis(Y,n){var off=(new Date(Y,0,1).getDay()+6)%7,days=Math.round((new Date(Y+1,0,1)-new Date(Y,0,1))/864e5),cnt=[],mx=1,tot=0,act=0,run=0,br=0,fm=0,i,cells='',lab='';
for(i=0;i<days;i++){var d=new Date(Y,0,1+i),c=hc(d);cnt.push(c);tot+=c;if(c>0){act++;run++;if(run>br)br=run}else run=0;if(c>mx)mx=c;fm+=S.focus[dk(d)]||0}
var td=Math.round((new Date(n.getFullYear(),n.getMonth(),n.getDate())-new Date(Y,0,1))/864e5);
for(i=0;i<days;i++){var cc=cnt[i];cells+='<rect x="'+(Math.floor((off+i)/7)*7.6+1).toFixed(1)+'" y="'+(((off+i)%7)*7.6+1).toFixed(1)+'" width="6.4" height="6.4" rx="1.6" fill="'+(cc>0?'var(--sage)':'var(--sage2)')+'" fill-opacity="'+(cc>0?(.3+.7*cc/mx).toFixed(2):(i>td?.35:1))+'"/>'}
for(i=0;i<12;i++){var fd=Math.round((new Date(Y,i,1)-new Date(Y,0,1))/864e5);lab+='<text x="'+(Math.floor((off+fd)/7)*7.6+1).toFixed(1)+'" y="64" font-size="6" fill="var(--mute)">'+'JFMAMJJASOND'.charAt(i)+'</text>'}
return '<div class="card"><div class="row"><b class="grow">'+Y+' in review</b><span class="mute" style="font-size:12px">'+act+' active days</span></div><svg viewBox="0 0 '+(Math.ceil((off+days)/7)*7.6+2).toFixed(0)+' 68" width="100%" role="img" aria-label="Every day of the year, darker means more activity" style="margin-top:10px">'+cells+lab+'</svg></div><div class="stats">'+tile('check',tot,'Activities')+tile('progress',act,'Active days')+tile('bolt',br,'Longest run')+'</div>'}
function weekVis(n){var ti=(n.getDay()+6)%7,cnt=[],mx=1,tot=0,best=0,i,cells='',L='MTWTFSS';
for(i=0;i<7;i++){var c=hc(new Date(n.getFullYear(),n.getMonth(),n.getDate()-ti+i));cnt.push(c);tot+=c;if(c>best)best=c;if(c>mx)mx=c}
for(i=0;i<7;i++){var k=dk(new Date(n.getFullYear(),n.getMonth(),n.getDate()-ti+i)),cc=cnt[i],x=i*40+4,rf=S.ref[k],has=rf&&rf.r;cells+='<rect x="'+x+'" y="4" width="34" height="34" rx="9" fill="'+(cc>0?'var(--sage)':'var(--sage2)')+'" fill-opacity="'+(cc>0?(.3+.7*cc/mx).toFixed(2):(i>ti?.4:1))+'"'+(i===ti?' stroke="var(--ink)" stroke-width="2"':'')+'/><text x="'+(x+17)+'" y="26" text-anchor="middle" font-size="13" font-weight="650" fill="'+(cc/mx>.4?'var(--bg)':'var(--ink)')+'">'+(cc>0?cc:'')+'</text><text x="'+(x+17)+'" y="54" text-anchor="middle" font-size="11" fill="var(--mute)">'+L.charAt(i)+'</text><circle cx="'+(x+17)+'" cy="68" r="'+(has?4.5:2)+'" fill="'+(has?MC[rf.r-1]:'var(--sage2)')+'"/>'}
return '<div class="card"><b>This week</b><svg viewBox="0 0 284 78" width="100%" role="img" aria-label="Your activity this week" style="margin-top:10px">'+cells+'</svg><div class="row" style="margin-top:10px"><span class="mute grow" style="font-size:12px">Dots show how each day felt.</span></div></div><div class="stats">'+tile('check',tot,'Activities')+tile('star',best,'Best day')+tile('bolt',streak(),'Day streak')+'</div>'}
function taskChips(f){f=(f||'').trim().toLowerCase();var r=TP.filter(function(p){return!S.tasks.some(function(t){return t.t===p[0]})&&(!f||(p[0]+' '+p[2]).toLowerCase().indexOf(f)>-1)}).sort(function(a,b){return(S.interests.indexOf(b[2])>-1)-(S.interests.indexOf(a[2])>-1)}).slice(0,40);return r.length?r.map(function(p){return '<button class="tab" data-a="qt" data-v="'+esc(p[0])+'">'+esc(p[0])+'<span class="mute sm-t" style="margin-left:6px">'+p[1]+'m</span></button>'}).join(''):'<span class="mute sm-t" style="line-height:48px">'+(f?'No suggestion matches. Add it as your own.':'You’ve added them all.')+'</span>'}
var locked=!!S.pin,pinBuf='',pinErr=false,hidAt=0,lastTab='',calO=0,calSel='';
function vib(){if(S.hap)AeraShell.buzz('8')}
function lvT(m){return m<=10?'Easy':m<=30?'Medium':'Hard'}
function lockNow(){locked=true;pinSet=0;pinBuf='';pinFirst='';pinErr=false;forgot=false;closeMenu();hideTip();showTask=showForm=false;rnT=dlg=null;var a=document.activeElement;if(a&&a.blur)a.blur();render();syncSheet()}
function tot(){var t=0,k;for(k in S.hist)t+=S.hist[k];return t}
function fmin(){var t=0,k;for(k in S.focus)t+=S.focus[k];return t}
function bestRun(){var ks=Object.keys(S.hist);if(!ks.length)return 0;var mn=Math.min.apply(null,ks.map(function(k){return kd(k).getTime()})),d=new Date(mn),n=new Date(),run=0,b=0,g=0;while(d<=n&&g++<1500){var k2=dk(d);if(hc(d)>0)run++;else if(!S.saved[k2])run=0;if(run>b)b=run;d.setDate(d.getDate()+1)}return b}
var ACH=[{id:'a1',n:'First step',d:'Complete your first task',i:'check',t:function(){return tot()>=1}},
{id:'a2',n:'On a roll',d:'Reach a 3-day streak',i:'bolt',t:function(){return bestRun()>=3}},
{id:'a3',n:'Week warrior',d:'Reach a 7-day streak',i:'bolt',t:function(){return bestRun()>=7}},
{id:'a4',n:'Unstoppable',d:'Reach a 30-day streak',i:'bolt',t:function(){return bestRun()>=30}},
{id:'a5',n:'Getting things done',d:'Complete 50 tasks',i:'check',t:function(){return tot()>=50}},
{id:'a6',n:'Task master',d:'Complete 200 tasks',i:'check',t:function(){return tot()>=200}},
{id:'a7',n:'Heavy lifter',d:'Complete 10 Hard tasks',i:'dumbbell',t:function(){return(S.ht||0)>=10}},
{id:'a8',n:'Goal getter',d:'Finish 1 Hard goal',i:'star',t:function(){return(S.hg||0)>=1}},
{id:'a9',n:'Relentless',d:'Finish 3 Hard goals',i:'star',t:function(){return(S.hg||0)>=3}},
{id:'a10',n:'Deep focus',d:'Focus for 5 hours in total',i:'focus',t:function(){return fmin()>=300}},
{id:'a11',n:'Challenge accepted',d:'Complete a 7 or 30-day challenge',i:'goals',t:function(){return(S.chn||0)>=1}},
{id:'a12',n:'Legend',d:'Complete a 30-day challenge',i:'star',t:function(){return(S.ch30||0)>=1}}];
(function(){var A2=function(){return Object.keys(S.hist).filter(function(k){return S.hist[k]>0}).length},H=function(n){return n<60?n+' minutes':n/60+' hours'};
var R=[[bestRun,[14,21,50,60,100,180,365],['Fortnight','Three weeks in','Half-century','Two months','Centurion','Half a year','A full year'],'Reach a {n}-day streak','bolt'],
[tot,[10,25,100,300,500,1000],['Ten down','Quarter century','Hundred club','Steady hands','Five hundred','A thousand tasks'],'Complete {n} tasks','check'],
[function(){return S.ht||0},[1,5,25,50],['Rising to it','Pushing harder','Strong and steady','Iron will'],'Complete {n} Hard tasks','dumbbell'],
[function(){return S.hg||0},[5,10],['Goal crusher','Summit'],'Finish {n} Hard goals','star'],
[fmin,[30,60,600,1200,3000],['Warm up','Locked in','Ten hours','Deep diver','Flow state'],'Focus for {n} in total','focus',H],
[function(){return S.fn||0},[3,7,14,30],['Focus habit','Focus week','Fortnight of focus','Focus month'],'Reach a {n}-day focus streak','focus'],
[function(){return Object.keys(S.focus).length},[1,7,30],['First session','Seven focus days','Focus regular'],'Focus on {n} different days','focus'],
[function(){return S.chn||0},[2,4],['Double challenger','Challenge champion'],'Complete {n} challenges','goals'],
[function(){return S.goals.filter(function(g){return g.p>=100}).length},[1,5,10],['Goal reached','Five finished','Ten finished'],'Finish {n} goals','star'],
[function(){return S.goals.length},[1,5],['Dream big','Planner'],'Have {n} goals in your list','goals'],
[A2,[7,30,100,365],['Seven active days','Thirty active days','Hundred active days','A year of days'],'Be active on {n} different days','progress'],
[function(){return S.tokens},[3],['Token keeper'],'Hold 3 streak tokens','star']],c=13;
R.forEach(function(r){r[1].forEach(function(n,i){ACH.push({id:'a'+(c++),n:r[2][i],d:r[3].replace('{n}',r[5]?r[5](n):n),i:r[4],t:function(){return r[0]()>=n}})})});
/* a58 and a59 belonged to 1.0 features that were removed. Never reuse them. */
[['a56','Make it yours','Add a profile photo',function(){return!!S.photo}],['a57','Locked in safely','Set an app lock',function(){return!!S.pin}],['a60','Well rounded','Pick 5 interests',function(){return S.interests.length>=5}],['a61','Your theme','Choose light or dark mode',function(){return S.theme!=='system'}],['a62','Planner','Plan a task for a future day',function(){return Object.keys(S.plan).length>0}]].forEach(function(x){ACH.push({id:x[0],n:x[1],d:x[2],i:'profile',t:x[3]})})})();
var CHL=[{id:'t7',n:'7-day task streak',days:7,k:'task'},{id:'t30',n:'30-day task streak',days:30,k:'task'},{id:'f7',n:'7-day focus streak',days:7,k:'focus'},{id:'f30',n:'30-day focus streak',days:30,k:'focus'}];
function chSt(c){var d=new Date(kd(c.start)),td=mid(Date.now()),m=0,fail=false,i;for(i=0;i<c.days;i++){var k=dk(d);if(d>td)break;var ok=(c.k==='task'?hc(d)>0:(S.focus[k]||0)>0)||S.saved[k];if(ok)m++;else if(d<td)fail=true;d.setDate(d.getDate()+1)}return{m:m,fail:fail,done:m>=c.days}}
function checkAch(){var nw=[];CHL.forEach(function(c){var a=S.chs[c.id];if(a&&!a.done&&chSt(Object.assign({},c,a)).done){a.done=true;S.chn=(S.chn||0)+1;if(c.days===30)S.ch30=(S.ch30||0)+1;nw.push(c.n)}});ACH.forEach(function(a){if(!S.ach[a.id]&&a.t()){S.ach[a.id]=dk(new Date());nw.push(a.n)}});if(nw.length&&!quiet)setTimeout(function say(){if(document.querySelector('#toast.open'))return setTimeout(say,300);later(nw.length>3?nw.length+' badges unlocked':'Unlocked: '+nw.join(', '));vib()},60)}
function applyPlan(){var k=dk(new Date()),p=S.plan[k];if(p){p.forEach(function(x){if(!x.u||!S.tasks.some(function(t){return t.u===x.u}))S.tasks.push({id:S.nid++,t:x.t,m:x.m,done:false,u:x.u})});delete S.plan[k]}}
var DK=/^\d{4}-\d{1,2}-\d{1,2}$/;
function num(v,lo,hi,d){v=+v;return isFinite(v)?Math.max(lo,Math.min(hi,v)):d}
function str(v,n,d){return typeof v==='string'?v.slice(0,n):d||''}
function byDate(o,f){var r={},k;if(o&&typeof o==='object')for(k in o)if(DK.test(k)){var v=f(o[k]);if(v)r[k]=v}return r}
/* an account copy is outside data: check every field before it becomes S. ahead: how far in the future a date may be. Account copies get two days, because another phone may be in a time zone further east. */
var ahead=0;
function clean(R){var D=defaults(),k,id=1,now=Date.now()+ahead,seen={},uq=function(u){u=/^\w{4,16}$/.test(u)&&!seen[u]?u:newU();seen[u]=1;return u},arr=function(a){return Array.isArray(a)?a.filter(function(x){return x&&typeof x==='object'}):[]},txt=function(a){return Array.isArray(a)?a.filter(function(x){return typeof x==='string'}):[]},cnt=function(v){return Math.round(num(v,0,1e5,0))};
for(k in D)if(R[k]===undefined||R[k]===null)R[k]=D[k];
if(['system','light','dark'].indexOf(R.theme)<0)R.theme='system';if(typeof R.photo!=='string'||R.photo.indexOf('data:image/')!==0)R.photo='';
R.name=str(R.name,60)||D.name;R.tag=str(R.tag,40)||D.tag;R.interests=txt(R.interests).filter(function(c,i,a){return CATS.indexOf(c)>-1&&a.indexOf(c)===i});R.skips=txt(R.skips);R.mins=num(R.mins,5,600,15);
R.tasks=arr(R.tasks).map(function(t){return{id:id++,t:str(t.t,200,'Task'),m:num(t.m,1,600,10),done:!!t.done,u:uq(t.u),dd:DK.test(t.dd)?t.dd:''}});
R.goals=arr(R.goals).map(function(g){var had=Array.isArray(g.log),p=Math.round(num(g.p,0,100,0)),d=Math.round(num(g.d,1,3650,30)),c=Math.floor(num(g.c,1,now,now)),q={id:id++,n:str(g.n,80,'Goal'),i:P[g.i]?g.i:'star',p:p,d:d,d0:Math.round(num(g.d0,1,3650,d)),c:had?c:now,log:had?g.log.filter(function(x){return DK.test(x)}):[],mx:num(g.mx,0,100,0),tk:had?!!g.tk:p>=100};return q});
uniqC(R.goals);R.nid=Math.max(id,cnt(R.nid));
var past=function(o,f){o=byDate(o,f);for(var k in o)if(kd(k)>now)delete o[k];return o};R.hist=past(R.hist,cnt);R.focus=past(R.focus,cnt);R.saved=past(R.saved,function(v){return !!v});
R.plan=byDate(R.plan,function(a){a=arr(a).map(function(x){return{t:str(x.t,200,'Task'),m:num(x.m,1,600,10),u:uq(x.u)}});return a.length?a:0});
R.ref=byDate(R.ref,function(x){return x&&typeof x==='object'?{i:str(x.i,80),r:Math.round(num(x.r,0,3,0)),n:str(x.n,80)}:0});
R.sess=arr(R.sess).slice(0,20).map(function(x){return{t:str(x.t,80),m:num(x.m,1,240,25),d:str(x.d,10)}});
var a={};for(k in R.ach)if(R.ach[k])a[k]=DK.test(R.ach[k])?R.ach[k]:dk(new Date());R.ach=a;
var cs={};CHL.forEach(function(c){var x=R.chs[c.id];if(x&&DK.test(x.start))cs[c.id]={start:x.start,done:!!x.done}});R.chs=cs;
['hg','ht','chn','ch30','fn','pc','eb','no'].forEach(function(f){R[f]=cnt(R[f])});R.fl=DK.test(R.fl)?R.fl:'';
var T=R.tm||{},du=Math.round(num(T.dur,1,240,25));R.tm={dur:du,run:false,isb:false,end:0,left:du*60000,txt:str(T.txt,80),away:0};
if(['keys','rain','waves','brown','hum','off'].indexOf(R.snd)<0)R.snd='keys';if(R.pm!=='pomo')R.pm='single';
R.pin=S.pin;R.gm=S.gm;R.sv=S.sv;R.cm=S.cm;R.rmq=S.rmq;R.nst=R.nst!==false;R.nca=R.nca!==false;R.rma=/^\d\d:\d\d$/.test(R.rma)?R.rma:'';R.remind=/^\d\d:\d\d$/.test(R.remind)&&AeraShell.canNotify()?R.remind:'';R.day=DK.test(R.day)?R.day:dk(new Date());R.hap=!!R.hap;R.hold=R.hold!==false;R.classic=!!R.classic;R.onboarded=!!R.onboarded;return R}
function chord(fs){if(!aud||!aud.bus)return;var t=AC.currentTime;fs.forEach(function(fr,i){var o=AC.createOscillator(),g=AC.createGain();o.type=i%2?'triangle':'sine';o.frequency.value=fr;o.detune.value=(Math.random()-.5)*8;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.07,t+3);g.gain.linearRampToValueAtTime(0,t+9);o.connect(g);g.connect(aud.bus);o.start(t);o.stop(t+9.5)})}
function bell(){if(!aud||!aud.bus)return;var t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=PENT[Math.floor(Math.random()*5)];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+.05);g.gain.exponentialRampToValueAtTime(.0005,t+4);o.connect(g);g.connect(aud.bus);o.start(t);o.stop(t+4.2)}
function sndStart(){sndStop();if(S.snd==='off')return;try{var Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;AC=AC||new Ctx();if(AC.resume)AC.resume();var out=AC.createGain();out.gain.setValueAtTime(0,AC.currentTime);out.gain.linearRampToValueAtTime(.6,AC.currentTime+4);out.connect(AC.destination);var a={out:out};aud=a;
if(S.snd==='rain'){var n=AC.sampleRate*2,buf=AC.createBuffer(1,n,AC.sampleRate),d=buf.getChannelData(0),i,l=0;for(i=0;i<n;i++){l=(l+.04*(Math.random()*2-1))/1.04;d[i]=l*12}var s=AC.createBufferSource();s.buffer=buf;s.loop=true;var f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=1800;var g=AC.createGain();g.gain.value=.5;s.connect(f);f.connect(g);g.connect(out);s.start();a.src=s}
else if(S.snd==='brown'||S.snd==='waves'){var n2=AC.sampleRate*3,b2=AC.createBuffer(1,n2,AC.sampleRate),d2=b2.getChannelData(0),l2=0,j;for(j=0;j<n2;j++){l2=(l2+.02*(Math.random()*2-1))/1.02;d2[j]=l2*14}var s2=AC.createBufferSource();s2.buffer=b2;s2.loop=true;var f2=AC.createBiquadFilter();f2.type='lowpass';f2.frequency.value=S.snd==='waves'?700:500;var g2=AC.createGain();g2.gain.value=S.snd==='waves'?.4:.7;if(S.snd==='waves'){var lf=AC.createOscillator(),lg=AC.createGain();lf.frequency.value=.1;lg.gain.value=.3;lf.connect(lg);lg.connect(g2.gain);lf.start();a.lf=lf}s2.connect(f2);f2.connect(g2);g2.connect(out);s2.start();a.src=s2}
else if(S.snd==='hum'){[110,164.81,220].forEach(function(fr,i){var o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=fr;g.gain.value=.08/(i+1);o.connect(g);g.connect(out);o.start();(a.os=a.os||[]).push(o)})}
else{var bus=AC.createGain(),lp=AC.createBiquadFilter(),dl=AC.createDelay(1),fbk=AC.createGain();lp.type='lowpass';lp.frequency.value=1200;dl.delayTime.value=.45;fbk.gain.value=.4;bus.connect(lp);lp.connect(out);lp.connect(dl);dl.connect(fbk);fbk.connect(dl);dl.connect(out);a.bus=bus;var k=0;chord(CH[0]);a.iv=setInterval(function(){k=(k+1)%4;chord(CH[k])},8000);var nb=function(){if(aud!==a)return;bell();a.bt=setTimeout(nb,4000+Math.random()*4000)};a.bt=setTimeout(nb,3000)}}catch(e){}}
function sndStop(){if(!aud)return;var a=aud;aud=null;try{clearInterval(a.iv);clearTimeout(a.bt);a.out.gain.cancelScheduledValues(AC.currentTime);a.out.gain.setValueAtTime(a.out.gain.value,AC.currentTime);a.out.gain.linearRampToValueAtTime(0,AC.currentTime+1.5);setTimeout(function(){try{if(a.src)a.src.stop();if(a.lf)a.lf.stop();if(a.os)a.os.forEach(function(o){o.stop()});a.out.disconnect()}catch(e){}},1800)}catch(e){}}
function chime(){try{if(!AC||S.snd==='off')return;var t=AC.currentTime;[523.25,659.25,783.99].forEach(function(f,i){var o=AC.createOscillator(),g=AC.createGain(),s=t+i*.35;o.frequency.value=f;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(.12,s+.05);g.gain.exponentialRampToValueAtTime(.001,s+2);o.connect(g);g.connect(AC.destination);o.start(s);o.stop(s+2.1)})}catch(e){}}
/* tells Android what the timer is doing: screen on, phone kept on AERA, and a call when time is up */
function hold(){var T=S.tm,f=T.run&&!T.isb,k=T.run?T.end+(f?'f':'b'):'';if(k===heldK)return;heldK=k;pinned=ring=false;freed=0;AeraShell.awake(f);AeraShell.session(T.run?T.end:0,f&&S.hold)}
/* a call never costs a session. The phone is free as long as it lasts, then there are 15 seconds to come back. */
SHELL.call=function(on){var T=S.tm;if(!T.run||T.isb)return;ring=!!on;pinned=false;freed=0;T.away=!on&&document.hidden?Date.now():0;if(!on&&S.hold&&!document.hidden)AeraShell.session(T.end,true);save();render()};
/* locked, open (never locked), freed (let go by the person) or call */
function grip(){return ring?'call':!S.hold?'off':AeraShell.held()?'on':freed?'freed':'open'}
function gripHtml(k){var t=new Date(S.tm.end).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});
return k==='call'?'<div class="grip call"><span class="grip-i">'+ic('phone',20)+'</span><span class="grow" role="status"><b>Take your call</b><small>Swipe down from the top if you don’t see it. The timer goes on until you’re back.</small></span></div>':k==='off'?'<div class="mute xs-t" style="text-align:center;margin:0 0 14px">Stay in AERA until the timer ends.</div>':'<div class="grip '+k+'"><span class="grip-i">'+ic('lock',20)+'</span><span class="grow" role="status"><b>'+(k==='on'?'Your phone is locked to AERA':k==='freed'?'Lock your phone again':'Your phone isn’t locked')+'</b><small id="hdt">'+(k==='on'?'Until '+t+'. Home and other apps wait.':k==='freed'?'':'If you leave AERA for 15 seconds, the session ends.')+'</small></span>'+(k==='on'?'':'<button class="btn sm" data-a="hdl">Lock</button>')+'</div>'}
/* called twice a second, and by Android at the very moment when time is up */
function tick(){var T=S.tm,l,e,k,w;if(!T.run)return;l=T.end-Date.now();e=document.getElementById('tm');
if(T.isb){if(l<=0)endBreak();else if(e)e.textContent=fmtT(l);return}
if(T.away&&Date.now()-T.away>15000){failTm('You left AERA during the session.');return}
if(l<=0){finishTm();return}
if(S.hold&&!ring&&!document.hidden){if(AeraShell.held()){pinned=true;freed=0}else if(pinned&&!freed){freed=Date.now();tab='focus';render()}
if(freed&&Date.now()-freed>15000){failTm('You unlocked your phone during the session.');return}}
if(e){e.textContent=fmtT(l);w=document.getElementById('trg');if(w)w.setAttribute('stroke-dashoffset',(2*Math.PI*52*(1-l/(T.dur*60000))).toFixed(1))}
if(w=document.getElementById('grip')){k=grip();if(w.dataset.k!==k){w.dataset.k=k;w.innerHTML=gripHtml(k)}if(k==='freed')document.getElementById('hdt').textContent='Or this session ends in '+Math.max(1,Math.ceil((freed+15000-Date.now())/1000))+' seconds.'}
if(w=document.getElementById('gvb')){k=Math.ceil((giveUp+1e4-Date.now())/1000);w.disabled=k>0;(w.querySelector('span')||w).textContent='Hold to end'+(k>0?' ('+k+')':'')}}
SHELL.over=tick;
function fstreak(){var y=new Date();y.setDate(y.getDate()-1);return S.fl===dk(new Date())||S.fl===dk(y)?S.fn:0}
function failTm(m){var T=S.tm,had=fstreak()>0;S.fn=0;S.fl='';fmsg=m+(had?' Your focus streak was reset.':'');T.isb=false;T.run=false;T.left=T.dur*60000;T.txt='';T.away=0;giveUp=0;tdone=0;hold();sndStop();save();render()}
ACH=ACH.concat([{id:'b1',n:'Fortnight flame',d:'Reach a 14-day streak',i:'bolt',t:function(){return bestRun()>=14}},
{id:'b2',n:'Two months strong',d:'Reach a 60-day streak',i:'bolt',t:function(){return bestRun()>=60}},
{id:'b3',n:'Centurion',d:'Reach a 100-day streak',i:'bolt',t:function(){return bestRun()>=100}},
{id:'b4',n:'Century',d:'Complete 100 tasks',i:'check',t:function(){return tot()>=100}},
{id:'b5',n:'Thousand club',d:'Complete 1,000 tasks',i:'check',t:function(){return tot()>=1000}},
{id:'b6',n:'Green thumb',d:'Grow your plant past the seed stage',i:'leaf',t:function(){return tot()>=3}},
{id:'b7',n:'Full bloom',d:'Grow your plant to its final stage',i:'leaf',t:function(){return tot()>=50}},
{id:'b8',n:'Early bird',d:'Finish 10 tasks before 8am',i:'star',t:function(){return(S.eb||0)>=10}},
{id:'b9',n:'Night owl',d:'Finish 10 tasks after 10pm',i:'star',t:function(){return(S.no||0)>=10}},
{id:'b10',n:'Iron will',d:'Complete 50 Hard tasks',i:'dumbbell',t:function(){return(S.ht||0)>=50}},
{id:'b11',n:'Goal finisher',d:'Complete your first goal',i:'star',t:function(){return S.goals.some(function(g){return g.p>=100})}},
{id:'b12',n:'Goal crusher',d:'Complete 5 goals',i:'star',t:function(){return S.goals.filter(function(g){return g.p>=100}).length>=5}},
{id:'b13',n:'Dreamer',d:'Have 5 goals at once',i:'goals',t:function(){return S.goals.length>=5}},
{id:'b14',n:'Safety net',d:'Earn a streak token',i:'star',t:function(){return(S.hg||0)>=1||S.tokens>=1}},
{id:'b15',n:'Warm up',d:'Focus for 1 hour in total',i:'focus',t:function(){return fmin()>=60}},
{id:'b16',n:'Marathon mind',d:'Focus for 25 hours in total',i:'focus',t:function(){return fmin()>=1500}},
{id:'b17',n:'Locked in',d:'Reach a 3-day focus streak',i:'focus',t:function(){return S.fn>=3}},
{id:'b18',n:'Zen master',d:'Reach a 7-day focus streak',i:'focus',t:function(){return S.fn>=7}},
{id:'b19',n:'Ten sessions',d:'Finish 10 focus sessions',i:'focus',t:function(){return S.sess.length>=10}},
{id:'b23',n:'Triple threat',d:'Complete 3 challenges',i:'goals',t:function(){return(S.chn||0)>=3}},
{id:'b25',n:'Locked down',d:'Set an app PIN',i:'check',t:function(){return!!S.pin}},
{id:'b26',n:'Say cheese',d:'Add a profile photo',i:'star',t:function(){return!!S.photo}}]);
var pinSet=0,pinFirst='';
var showTask=false;
var tab='home',gtab='active',fr='week',cat='All',q='',showForm=false,plan=[];
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function theme(){var r=document.documentElement;if(S.theme==='system')r.removeAttribute('data-theme');else r.setAttribute('data-theme',S.theme);r.classList.toggle('still',still());bars()}
function fmt(m){return m>=60?(m/60).toFixed(1).replace('.0','')+'h':m+'m'}
function bar(p){return '<div class="bar"><i style="width:'+Math.min(100,p)+'%"></i></div>'}
function act(a,v){
if(rollover()){save();if(a==='tt'){render();return}}
var id=+v;vib();tokMsg='';if(a==='nav')tokNote='';
if(a==='thm'){S.theme=v;theme()}
else if(a==='mr'){rnT={k:'task',id:id}}
else if(a==='mgr'){rnT={k:'goal',id:id}}
else if(a==='rnx'){rnT=null}
else if(a==='rnok'){var rv=document.getElementById('rnv'),rx=rv?rv.value.trim():'';if(!rx){if(rv)rv.focus();return}if(rnT&&rnT.k==='task')S.tasks.forEach(function(t){if(t.id===rnT.id)t.t=rx});else if(rnT)S.goals.forEach(function(g){if(g.id===rnT.id)g.n=rx});rnT=null}
else if(a==='mf'){var mt=S.tasks.filter(function(t){return t.id===id})[0];if(mt){if(!S.tm.run)S.tm.txt=mt.t;tab='focus'}}
else if(a==='mdn'){act('tt',v);return}
else if(a==='mdl'){act('dt',v);return}
else if(a==='mgd'){var mg=S.goals.filter(function(g){return g.id===id})[0];if(mg)dlg={title:'Delete this goal?',body:'“'+mg.n+'” and its progress will be removed. This can’t be undone.',ok:'Delete',a:'gdok',v:id}}
else if(a==='gdok'){S.goals=S.goals.filter(function(g){return g.id!==id});dlg=null}
else if(a==='dlgx'){if(dlg&&dlg.a==='mox')S.mo=2;dlg=null}
else if(a==='rs'){dlg={title:'Erase all AERA data?',body:'Your tasks, goals, progress and settings will be removed from this device. '+(AeraShell.googleReady()?'Sign in with Google first if you want to keep them.':'They can’t be brought back.'),ok:'Erase everything',a:'rsok'};if(window.cloudOn&&cloudOn())dlg.body='Your tasks, goals, progress and settings will be removed from this phone, and you’ll be signed out. The copy in your account stays. To delete that too, use Delete account first.'}
else if(a==='rsok'){sndStop();var si=S.seenIntro;S=defaults();LED={g:[]};S.seenIntro=si;tdone=0;fmsg='';tokNote='';q='';OPEN={};DB.set('aera_bad','');AeraShell.pinClear();dlg=null;tab='home';plan=[];theme()}
else if(a==='af'){achF=v}
else if(a==='nav'){tab=v}
else if(a==='tt'){S.tasks.forEach(function(t){if(t.id===id){t.done=!t.done;if(t.done){justDone=t.id;wtr=Date.now();setTimeout(function(){var e=document.getElementById('wtr');if(e)e.remove()},2400)}var kd=dk(new Date());S.hist[kd]=Math.max(0,(S.hist[kd]||0)+(t.done?1:-1));if(lvT(t.m)==='Hard')S.ht=Math.max(0,(S.ht||0)+(t.done?1:-1));if(t.done){var hr=new Date().getHours();if(hr<8)S.eb=(S.eb||0)+1;if(hr>=22)S.no=(S.no||0)+1}else{var hu=new Date().getHours();if(hu<8)S.eb=Math.max(0,(S.eb||0)-1);if(hu>=22)S.no=Math.max(0,(S.no||0)-1)}}})}
else if(a==='dt'){S.tasks=S.tasks.filter(function(t){return t.id!==id})}
else if(a==='atn'){showTask=true;setTimeout(function(){var i=document.getElementById('nt');if(i)i.focus()},320)} else if(a==='stk'){showTask=false} else if(a==='at'){var i=document.getElementById('nt'),x=i.value.trim();if(!x){i.focus();return}S.tasks.push({id:S.nid++,t:x,m:Math.max(1,Math.min(600,parseInt(document.getElementById('ntm').value,10)||10)),done:false});showTask=false}
else if(a==='gt'){gtab=v}
else if(a==='gp'||a==='gm'||a==='gs'){var gi=document.getElementById('gp'+id),amt=parseFloat(gi.value);if(isNaN(amt)||amt<0||(a!=='gs'&&amt===0)){gi.focus();return}S.goals.forEach(function(g){if(g.id===id)gUpd(g,Math.max(0,Math.min(100,Math.round(a==='gp'?g.p+amt:a==='gm'?g.p-amt:amt))))})}
else if(a==='sf'){showForm=!showForm;if(showForm)setTimeout(function(){var i=document.getElementById('gn');if(i)i.focus()},320)}
else if(a==='ag'){var n=document.getElementById('gn'),dd=Math.max(1,Math.min(3650,parseInt(document.getElementById('gd').value,10)||30));if(!n.value.trim()){n.focus();return}S.goals.push({id:S.nid++,n:n.value.trim(),p:0,d:dd,d0:dd,c:newC(),log:[],mx:0,tk:false,i:'star'});showForm=false;gtab='active'}
else if(a==='cat'){cat=v}
else if(a==='mn'){S.mins=id;plan=[]}
else if(a==='cm'){var ci=document.getElementById('cm'),cv=parseFloat(ci.value);if(!(cv>0)){ci.focus();return}S.mins=Math.max(5,Math.min(600,Math.round(cv*60)));plan=[]}
else if(a==='sk'){S.skips.push(v);plan=plan.filter(function(x){return x!==v})}
else if(a==='pl'){var L2=ACT.filter(function(x){return S.skips.indexOf(x.id)<0&&!S.tasks.some(function(t){return t.t===x.t})}).sort(function(x,y){return score(y)-score(x)}),left=S.mins;plan=[];L2.forEach(function(x){if(x.m<=left){plan.push(x.id);left-=x.m}});if(!plan.length)toast('Nothing new fits that time. Try longer, or add your own tasks.')}
else if(a==='pa'){plan.forEach(function(pid){var A=ACT.filter(function(x){return x.id===pid})[0];if(!S.tasks.some(function(t){return t.t===A.t}))S.tasks.push({id:S.nid++,t:A.t,m:A.m,done:false})});plan=[];tab='home'}
else if(a==='ob'){S.onboarded=true;ACT.slice().sort(function(x,y){return score(y)-score(x)}).slice(0,3).forEach(function(x){S.tasks.push({id:S.nid++,t:x.t,m:x.m,done:false})});tab='home'}
else if(a==='rp'){S.photo=''}
else if(a==='si'){var ii=document.getElementById('in'),iv=ii.value.trim();if(!iv){ii.focus();return}rset('i',iv)}
else if(a==='ci'){rset('i','')}
else if(a==='rf'){var rn=document.getElementById('rn');rset('r',id);rset('n',rn?rn.value.trim():'')}
else if(a==='fd'){var f0=document.getElementById('ftx');if(f0)S.tm.txt=f0.value;S.tm.dur=id;S.tm.left=id*60000}
else if(a==='fcu'){var fi=document.getElementById('fc'),fv=parseInt(fi.value,10);if(!(fv>0)){fi.focus();return}var f1=document.getElementById('ftx');if(f1)S.tm.txt=f1.value;S.tm.dur=Math.min(240,fv);S.tm.left=S.tm.dur*60000}
else if(a==='fs'){var fe=document.getElementById('ftx'),fx=fe?fe.value.trim():'';if(!fx){if(fe)fe.focus();return}S.tm.txt=fx;if(S.pm==='pomo')S.tm.dur=25;S.tm.left=S.tm.dur*60000;tdone=0;fmsg='';giveUp=0;S.tm.run=true;S.tm.away=0;S.tm.end=Date.now()+S.tm.left;sndStart()}
else if(a==='fp'){giveUp=Date.now()}
else if(a==='fk'){giveUp=0}
else if(a==='hds'){S.hold=!S.hold}
else if(a==='hdl'){AeraShell.session(S.tm.end,true);return}
else if(a==='pmo'){var f3=document.getElementById('ftx');if(f3)S.tm.txt=f3.value;S.pm=v;if(v==='pomo'){S.tm.dur=25;S.tm.left=1500000}}
else if(a==='sb'){S.tm.isb=false;S.tm.run=false;S.tm.left=S.tm.dur*60000}
else if(a==='pst'){pinSet=1;pinBuf='';pinErr=false}
else if(a==='pcx'){pinSet=0;pinBuf='';pinErr=false}
else if(a==='chs'){S.chs[v]={start:dk(new Date()),done:false}}
else if(a==='cd'){calSel=v}
else if(a==='cmo'){calO+=id;calSel=''}
else if(a==='cpa'){var cpi=document.getElementById('cpt'),cpx=cpi?cpi.value.trim():'';if(!cpx){if(cpi)cpi.focus();return}if(calSel===dk(new Date()))S.tasks.push({id:S.nid++,t:cpx,m:10,done:false});else(S.plan[calSel]=S.plan[calSel]||[]).push({t:cpx,m:10})}
else if(a==='cpx'){if(S.plan[calSel]){S.plan[calSel].splice(id,1);if(!S.plan[calSel].length)delete S.plan[calSel]}}
else if(a==='hp'){S.hap=!S.hap}
else if(a==='mo'||a==='mox'){S.mo=a==='mox'||still()?1:RQ.matches?2:3;dlg=null;theme();if(!still())setTimeout(stage.wave,350)}
else if(a==='pr'){AeraShell.pinClear();S.pin=false}
else if(a==='pk'){if(!pinSet&&AeraShell.pinWait()){toast('Too many tries. Please wait a moment.');return}if(pinBuf.length<4){pinBuf+=v;pinErr=false;if(pinBuf.length===4){var pb=pinBuf;pinBuf='';
if(pinSet===1){pinFirst=pb;pinSet=2}else if(pinSet===2){if(pb!==pinFirst){pinSet=1;pinErr=true}else{pinSet=0;pinFirst='';if(AeraShell.pinSet(pb)){S.pin=true;toast('App lock is on')}else toast('App lock couldn’t be set on this phone.')}}
else if(AeraShell.pinTry(pb)){locked=false;if(lateT){toast(lateT);lateT=''}}else pinErr=true}}}
else if(a==='pfg'){forgot=true;pinBuf='';pinErr=false}
else if(a==='pfx'){forgot=false}
else if(a==='pd'){pinBuf=pinBuf.slice(0,-1)}
else if(a==='sn'){var f2=document.getElementById('ftx');if(f2)S.tm.txt=f2.value;S.snd=v}
else if(a==='smu'){if(aud)sndStop();else if(S.tm.run&&S.snd!=='off')sndStart()}
else if(a==='qt'){var P1=TP.filter(function(p){return p[0]===v})[0];if(P1&&!S.tasks.some(function(t){return t.t===P1[0]})){S.tasks.push({id:S.nid++,t:P1[0],m:P1[1],done:false});toast('Added to today');var ts=document.getElementById('tsg'),tq=document.getElementById('nt');if(tq&&tq.value&&v.toLowerCase().indexOf(tq.value.trim().toLowerCase())>-1)tq.value='';if(ts)ts.innerHTML=taskChips(tq?tq.value:'')}}
else if(a==='ga'){var G1=GP[id];if(G1&&!S.goals.some(function(x){return x.n===G1.n}))S.goals.push({id:S.nid++,n:G1.n,p:0,d:G1.d,d0:G1.d,c:newC(),log:[],mx:0,tk:false,i:G1.i});gtab='active'}
else if(a==='fend'){if(giveUp&&Date.now()-giveUp>=1e4)failTm('You ended the session early.');return}
else if(a==='aa'){var A=ACT.filter(function(x){return x.id===v})[0];if(!S.tasks.some(function(t){return t.t===A.t}))S.tasks.push({id:S.nid++,t:A.t,m:A.m,done:false})}
else if(a==='fr'){fr=v}
else if(a==='int'){var k=S.interests.indexOf(v);if(k>-1)S.interests.splice(k,1);else S.interests.push(v)}
save();render();if(a==='nav')scrollTo(0,0);if(a==='fp')tick();
}
/* ===== AERA UI layer (views, motion, overlays) ===== */
/* A phone's own animations can be switched off, for comfort or to save power. AERA then stands still as well, unless the person wants its animations anyway.
   S.mo: 0 not asked yet, 1 always show them, 2 asked, do as the phone does, 3 never */
var RQ=matchMedia('(prefers-reduced-motion: reduce)');function still(){return S.mo!==1&&(S.mo===3||RQ.matches)}
var OPEN={},rnT=null,dlg=null,lastTrig=null,achF='all',justDone=0,segPos={},pillX=null,pillAnim=null,tipT=null,toastT=null,sheetT=null,menuOpen=false,firstR=true,navBuilt=false,photoBusy=false,forgot=false;
P.more='<path stroke-width="3" d="M5 12h.01M12 12h.01M19 12h.01"/>';
P.search='<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>';
P.chev='<path d="M6 9l6 6 6-6"/>';
P.info='<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path stroke-width="2.6" d="M12 7.7h.01"/>';
P.edit='<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>';
P.trash='<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3"/>';
P.lock='<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>';
P.phone='<path d="M5 4h4l1.8 4.7-2.4 1.6a11.5 11.5 0 0 0 5.3 5.3l1.6-2.4L20 15v4a1.8 1.8 0 0 1-1.9 1.9A15.6 15.6 0 0 1 3.1 5.9 1.8 1.8 0 0 1 5 4z"/>';
P.cal='<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>';
var TIPS={lvl:'AERA rates difficulty from the length of your plan and how steadily you log progress. It can’t be picked.',pomo:'25 minutes of focus, then a 5-minute break. Every fourth break lasts 15.',fstk:'Finish one focus session a day to grow it. Leaving AERA mid-session resets it, and tokens can’t save it.'};
/* ---------- small builders ---------- */
function tabs(arr,cur,act){return '<div class="tabs">'+arr.map(function(a){return '<button class="tab'+(a[0]===cur?' on':'')+'" aria-pressed="'+(a[0]===cur)+'" data-a="'+act+'" data-v="'+a[0]+'">'+a[1]+'</button>'}).join('')+'</div>'}
function seg(id,arr,cur,act){var k=-1;arr.forEach(function(a,i){if(a[0]===cur)k=i});return '<div class="seg'+(k<0?' none':'')+'" data-seg="'+id+'" data-k="'+Math.max(0,k)+'" style="--n:'+arr.length+';--k:'+Math.max(0,k)+'" role="group"><i></i>'+arr.map(function(a){return '<button class="'+(a[0]===cur?'on':'')+'" aria-pressed="'+(a[0]===cur)+'" data-a="'+act+'" data-v="'+a[0]+'">'+a[1]+'</button>'}).join('')+'</div>'}
function acc(id,title,body){var o=OPEN[id];return '<div class="acc'+(o?' open':'')+'" data-acc="'+id+'"><button class="hd" data-a="ac" data-v="'+id+'" aria-expanded="'+!!o+'"><span>'+title+'</span>'+ic('chev',20)+'</button><div class="bd2"><div>'+body+'</div></div></div>'}
function tipBtn(k){return '<button class="i-btn" data-a="tip" data-v="'+k+'" aria-label="What does this mean?">'+ic('info',18)+'</button>'}
function swRow(a,label,sub,on,v){return '<button class="set" role="switch" aria-checked="'+!!on+'" data-a="'+a+'"'+(v?' data-v="'+v+'"':'')+'><span><span class="l">'+label+'</span>'+(sub?'<small>'+sub+'</small>':'')+'</span><span class="sw'+(on?' on':'')+'"></span></button>'}
function mlabel(m){return m<60?m+' min':(m%60?Math.floor(m/60)+' hr '+(m%60)+' min':(m/60)+' hr')}
function sec(t,r){return '<div class="row" style="margin:26px 0 10px"><h2 class="grow" style="margin:0">'+t+'</h2>'+(r||'')+'</div>'}
function mchips(){var P2=[5,10,15,30,45,60,90,120],v=Math.max(5,Math.min(180,S.mins)),cu=P2.indexOf(S.mins)<0;
return '<div class="row" style="margin:12px 0 0"><b class="grow" id="mlab" style="font-size:22px;letter-spacing:-.3px">'+mlabel(S.mins)+'</b></div><input type="range" id="msl" min="5" max="180" step="5" value="'+v+'" style="--p:'+((v-5)/175*100).toFixed(1)+'%" aria-label="Free time in minutes">'+acc('mc','Longer than 3 hours?','<div class="row" style="padding:4px 0 8px"><input type="number" id="cm" min="0.1" max="10" step="any" placeholder="Hours, e.g. 4.5" data-enter="cm" value="'+(cu?+(S.mins/60).toFixed(2):'')+'" aria-label="Custom hours"><button class="btn sm'+(cu?'':' ghost')+'" data-a="cm">Set</button></div>')}
function ichips(){return '<div class="tabs wrap" style="margin:12px 0 26px">'+CATS.map(function(c){return '<button class="tab'+(S.interests.indexOf(c)>-1?' on':'')+'" aria-pressed="'+(S.interests.indexOf(c)>-1)+'" data-a="int" data-v="'+c+'">'+c+'</button>'}).join('')+'</div>'}
function tile(i,v,l){return '<div class="stat">'+ic(i,20)+'<strong>'+v+'</strong><span>'+l+'</span></div>'}
function missRow(){return streak()===0&&Object.keys(S.hist).length?'<div class="note"><span class="sm-t">Missed a day? That’s okay. One small thing starts a fresh run.</span></div>':''}
/* ---------- onboarding & planner ---------- */
function planner(){return '<div>'+mchips()+'<button class="btn full" style="margin-top:8px" data-a="pl">Plan my '+part()+'</button>'+(plan.length?'<div style="margin-top:14px">'+plan.map(function(id){var a=ACT.filter(function(x){return x.id===id})[0];return '<div class="li" style="min-height:52px;padding:8px 0"><div class="ico">'+ic(a.i)+'</div><div class="grow"><b>'+esc(a.t)+'</b><div class="mute sm-t">'+a.m+' min</div></div></div>'}).join('')+'<button class="btn ghost full" style="margin-top:8px" data-a="pa">Add all to today</button></div>':'')+'</div>'}
function onb(){return '<div class="brand" style="margin-top:34px">'+logo(30)+'AERA</div><h1 style="font-size:34px">Got 15 minutes?</h1><div class="mute" style="margin-bottom:30px;font-size:17px">AERA picks something worth doing.</div><b>What interests you?</b>'+ichips()+'<b>How much free time do you usually have?</b><div style="margin-bottom:28px">'+mchips()+'</div><button class="btn full" data-a="ob">Start my first day</button>'+(window.cloudOn&&!cloudOn()&&AeraShell.googleReady()?'<button class="btn ghost full gg" style="margin-top:10px" data-a="gopn">'+GLOGO+'Sign in with Google</button>':'')+'<div class="mute xs-t" style="text-align:center;margin-top:28px">Made by '+cadre(12)+'</div>'}
/* ---------- home ---------- */
function home(){
var d=S.tasks.filter(function(t){return t.done}).length,n=S.tasks.length,p=n?Math.round(d/n*100):0,h=new Date().getHours(),sk=streak(),all=n>0&&d===n,k=dk(new Date()),r=S.ref[k]||{};
var g=h<12?'Good morning':h<18?'Good afternoon':'Good evening',nm=S.name&&S.name!=='Aera User'?S.name.trim().split(/\s+/)[0]:'';
var sub=!n?'Nothing planned yet. Add a task, or let AERA suggest one.':all?'Everything for today is done.':d+' of '+n+' done'+(sk>1?' · '+sk+'-day streak':'');
var rows=n?S.tasks.map(function(t){return '<div class="task'+(t.done?' done':'')+'" data-menu="task" data-id="'+t.id+'"><button class="chk'+(t.done?' on':'')+(t.done&&t.id===justDone?' pop':'')+'" role="checkbox" aria-checked="'+t.done+'" data-a="tt" data-v="'+t.id+'" aria-label="'+esc(t.t)+'">'+ic('check',16)+'</button><div class="grow"><span class="tt">'+esc(t.t)+'</span><span class="meta">'+t.m+' min · '+lvT(t.m)+'</span></div><button class="x" data-a="tm" data-v="'+t.id+'" aria-haspopup="menu" aria-label="Options for '+esc(t.t)+'">'+ic('more',20)+'</button></div>'}).join(''):'<div class="empty"><div class="ico">'+ic('check',22)+'</div><b>No tasks for today</b>Add one with the + button.</div>';
if(all)rows+='<div class="row" style="padding:14px 0 12px;border-top:1px solid var(--line)"><svg class="donering'+(justDone?' draw':'')+'" viewBox="0 0 36 36" width="30" height="30" fill="none" stroke="var(--gold)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="18" r="16"/><path d="M11 18.5l5 5 9-10"/></svg><b>Day complete</b></div>';
var ci='<div class="card">'+(r.i?'<div class="row"><div class="grow"><div class="mute xs-t">Today’s intention</div><b>'+esc(r.i)+'</b></div><button class="x" data-a="ci" aria-label="Clear intention">'+ic('x',18)+'</button></div>':'<div class="row"><input type="text" id="in" maxlength="80" placeholder="One intention for today" data-enter="si" aria-label="Today’s intention"><button class="plus" data-a="si" aria-label="Save intention">'+ic('check',20)+'</button></div>')+'<div class="sep" style="margin:16px 0 12px"></div><div class="mute xs-t" style="margin-bottom:8px">How is today feeling?</div>'+seg('rf',[[1,RL[0]],[2,RL[1]],[3,RL[2]]],r.r||0,'rf')+(r.r?'<div class="row"><input type="text" id="rn" maxlength="80" value="'+esc(r.n||'')+'" placeholder="Add a note (optional)" data-enter="rf" data-v="'+r.r+'" aria-label="Note about today"><button class="btn sm ghost" data-a="rf" data-v="'+r.r+'">Save</button></div>':'')+'</div>';
var head='<div class="brand">'+logo(26)+'AERA<span class="grow"></span><button class="rb" data-a="nav" data-v="discover" aria-label="Search activities in Discover">'+ic('search',20)+'</button><button class="rb" data-a="nav" data-v="profile" aria-label="Profile">'+ic('profile',20)+'</button></div><h1>'+g+(nm?', '+esc(nm):'')+'.</h1><div class="sub'+(S.classic?' mute':'')+'" style="margin-bottom:20px">'+sub+'</div>';
return (S.classic?head:sceneHtml(head,plant()))+(tokNote?'<div class="note"><div><b>Streak saved</b><div class="mute sm-t">'+tokNote+'</div></div></div>':'')+(window.remOffer?remOffer():'')+missRow()+
sec('Today','<button class="badge" data-a="nav" data-v="cal">'+ic('cal',18)+'Calendar</button>')+'<div class="list">'+rows+'</div>'+(S.classic?plant():'')+acc('pln','Got time? Plan it',planner())+acc('ci','Daily check-in',ci)}
/* ---------- goals ---------- */
function chalCard(){return acc('ch','Challenges','<div>'+CHL.map(function(c){var a=S.chs[c.id],st=a&&!a.done?chSt(Object.assign({},c,a)):null;return '<div class="li" style="flex-wrap:wrap"><div class="grow"><b>'+c.n+'</b><div class="mute sm-t">'+(c.k==='task'?'Complete a task':'Finish a focus session')+' every day</div></div>'+(a&&a.done?'<button class="btn sm ghost" data-a="chs" data-v="'+c.id+'">Completed · Again</button>':st&&!st.fail?'':'<button class="btn sm" data-a="chs" data-v="'+c.id+'">'+(st?'Restart':'Start')+'</button>')+(st&&!st.fail?'<div style="width:100%;margin-top:-2px">'+bar(st.m/c.days*100)+'<div class="mute xs-t" style="margin-top:6px">'+st.m+' of '+c.days+' days</div></div>':st?'<div class="mute xs-t" style="width:100%">You missed a day. Tokens help, so try again.</div>':'')+'</div>'}).join('')+'</div>')}
function goalIdeas(){var r=GP.filter(function(g){return!S.goals.some(function(x){return x.n===g.n})}).sort(function(a,b){return(S.interests.indexOf(b.c)>-1)-(S.interests.indexOf(a.c)>-1)}).slice(0,3);if(!r.length)return '';return sec('Goal ideas')+'<div class="list">'+r.map(function(g){return '<div class="li"><div class="ico">'+ic(g.i)+'</div><div class="grow"><b>'+esc(g.n)+'</b><div class="mute sm-t">'+g.d+' days</div></div><button class="btn sm" data-a="ga" data-v="'+GP.indexOf(g)+'" aria-label="Add goal '+esc(g.n)+'">Add</button></div>'}).join('')+'</div><button class="btn ghost full" data-a="nav" data-v="ideas">See all '+GP.length+' goal ideas</button>'}
function goals(){
var L=S.goals.filter(function(g){return gtab==='all'||(gtab==='done'?g.p>=100:g.p<100)}),pips='';for(var i=0;i<3;i++)pips+='<span style="width:12px;height:12px;border-radius:50%;background:'+(i<S.tokens?'var(--gold)':'var(--sage2)')+'"></span>';
return '<div class="top"><h1>Goals</h1><button class="btn sm" data-a="sf">'+ic('plus',18)+'New goal</button></div>'+(tokMsg?'<div class="note"><b>'+tokMsg+'</b></div>':'')+
'<div class="card"><div class="row"><div class="grow"><b>Streak tokens</b><div class="mute sm-t">'+S.tokens+' of 3 held</div></div><div class="row" style="gap:6px" aria-hidden="true">'+pips+'</div></div>'+acc('tok','How tokens work','<p class="mute sm-t" style="margin:2px 0 6px">Finish a Hard goal to earn one. AERA rates difficulty from the time and steady effort you put in, so it can’t be picked. A token automatically covers a missed day.</p>')+'</div>'+
seg('gt',[['active','Active'],['done','Completed'],['all','All']],gtab,'gt')+
(L.length?L.map(function(g){return '<div class="card" data-menu="goal" data-id="'+g.id+'"><div class="row"><div class="ico">'+ic(g.i)+'</div><div class="grow"><b>'+esc(g.n)+'</b><div class="mute sm-t">'+(g.p>=100?'Completed':'Due in '+Math.max(0,g.d0-gAge(g))+' days')+'</div></div><b style="font-size:18px">'+g.p+'%</b><button class="x" data-a="gmn" data-v="'+g.id+'" aria-haspopup="menu" aria-label="Options for '+esc(g.n)+'">'+ic('more',20)+'</button></div>'+bar(g.p)+'<div class="row" style="margin-top:10px;gap:4px"><span class="badge" style="min-height:0">'+lvl(g)+'</span>'+tipBtn('lvl')+'<span class="mute xs-t grow" style="margin-left:4px">'+hint(g)+'</span></div>'+acc('g'+g.id,'Log progress','<div style="padding:4px 0 2px"><input type="number" id="gp'+g.id+'" min="0" max="100" placeholder="Percent, e.g. 15" data-enter="gp" data-v="'+g.id+'" aria-label="Percent"><div class="row" style="margin-top:10px"><button class="btn sm" data-a="gp" data-v="'+g.id+'">Add</button><button class="btn sm ghost" data-a="gm" data-v="'+g.id+'">Remove</button><button class="btn sm ghost" data-a="gs" data-v="'+g.id+'">Set to</button></div></div>')+'</div>'}).join(''):'<div class="empty"><div class="ico">'+ic('goals',22)+'</div><b>'+(gtab==='done'?'Nothing completed yet':'No goals here yet')+'</b>'+(gtab==='done'?'Finish a goal and it will show up here.':'Start with something small. You can change it later.')+(gtab==='done'?'':'<div style="margin-top:14px"></div>')+'</div>')+chalCard()+goalIdeas()}
/* ---------- discover ---------- */
function actList(){
var L=ACT.filter(function(a){return S.skips.indexOf(a.id)<0&&(cat==='All'||a.c===cat)&&(!q||(a.t+' '+a.s+' '+a.c).toLowerCase().indexOf(q.toLowerCase())>-1)});
L.sort(function(a,b){return score(b)-score(a)});
if(!L.length)return '<div class="empty"><div class="ico">'+ic('search',22)+'</div><b>No matches</b>Try another word or category.</div>';
function added(a){return S.tasks.some(function(t){return t.t===a.t})}
var f=L[0],rest=L.slice(1);
return '<div class="hero"><span class="sub">'+(q?'Best match':'Top pick for this '+part())+'</span><b>'+esc(f.t)+'</b><div class="more" style="margin-top:12px"><span class="sub" style="font-weight:500">'+f.m+' min · '+f.c+'</span><button class="btn sm" data-a="aa" data-v="'+f.id+'">'+(added(f)?'Added':'Add to today')+'</button></div></div>'+
(rest.length?sec(q?'More matches':'Recommended for you')+'<div class="list">'+rest.map(function(a){return '<div class="li"><div class="ico">'+ic(a.i)+'</div><div class="grow"><b>'+esc(a.t)+'</b><div class="mute sm-t">'+esc(a.s)+' · '+a.m+' min</div></div><button class="x" data-a="sk" data-v="'+a.id+'" aria-label="Not for me: '+esc(a.t)+'">'+ic('x',18)+'</button><button class="btn sm'+(added(a)?' ghost':'')+'" data-a="aa" data-v="'+a.id+'" aria-label="'+(added(a)?'Added':'Add')+' '+esc(a.t)+'">'+(added(a)?'Added':'Add')+'</button></div>'}).join('')+'</div>':'')}
/* Discover and Profile are tabs in the 1.0 look and open from Home in 1.1 */
function subTop(t){return '<div class="top"><h1>'+t+'</h1>'+(S.classic?'':'<button class="x" data-a="nav" data-v="home" aria-label="Back to Home">'+ic('x',22)+'</button>')+'</div>'}
function discover(){return subTop('Discover')+'<div class="search">'+ic('search',20)+'<input type="text" id="sq" placeholder="Search activities" value="'+esc(q)+'" aria-label="Search activities"><button class="x" data-a="sqc" aria-label="Clear search"'+(q?'':' hidden')+'>'+ic('x',18)+'</button></div><div class="scroll">'+tabs([['All','All']].concat(CATS.map(function(c){return[c,c]})),cat,'cat')+'</div><div id="dl">'+actList()+'</div>'}
/* ---------- progress ---------- */
function progress(){
var mins=0,now=new Date(),ti=(now.getDay()+6)%7,mo=now.getMonth(),lab,val;
var fin=S.goals.filter(function(g){return g.p>=100}).length,overall=S.goals.length?Math.round(S.goals.reduce(function(s,g){return s+Math.min(100,g.p)},0)/S.goals.length):0;
if(fr==='week'){lab=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];val=lab.map(function(_,i){var x=new Date();x.setDate(x.getDate()-ti+i);return hc(x)})}
else if(fr==='month'){lab=['W1','W2','W3','W4'];val=[3,2,1,0].map(function(w){var s=0;for(var j=0;j<7;j++){var x=new Date();x.setDate(x.getDate()-w*7-j);s+=hc(x)}return s})}
else{lab='JFMAMJJASOND'.split('');val=lab.map(function(_,i){var s=0;for(var key in S.hist){var p2=key.split('-');if(+p2[0]===now.getFullYear()&&+p2[1]===i+1)s+=S.hist[key]}return s})}
for(var fk in S.focus){var fd=kd(fk),w0=new Date(now.getFullYear(),mo,now.getDate()-ti);if(fr==='week'?fd>=w0:fd.getFullYear()===now.getFullYear()&&(fr==='year'||fd.getMonth()===mo))mins+=S.focus[fk]}
var mx=Math.max.apply(null,val)||1,cur=fr==='week'?ti:fr==='month'?3:mo,C=2*Math.PI*40;
return '<div class="top"><h1>Progress</h1></div>'+seg('fr',[['week','This week'],['month','This month'],['year','This year']],fr,'fr')+recapVis()+(window.boardCard?boardCard():'')+
'<div class="card"><div class="row" style="gap:16px"><div style="position:relative;width:96px;height:96px;flex:none"><svg viewBox="0 0 96 96" width="96" height="96" style="transform:rotate(-90deg)" role="img" aria-label="Goal progress '+overall+' percent"><circle cx="48" cy="48" r="40" fill="none" stroke="var(--sage2)" stroke-width="8"/><circle cx="48" cy="48" r="40" fill="none" stroke="var(--sage)" stroke-width="8" stroke-linecap="round" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+(C*(1-overall/100)).toFixed(1)+'"/></svg><strong style="position:absolute;top:0;right:0;bottom:0;left:0;display:grid;place-items:center;font-size:22px">'+overall+'%</strong></div><div class="grow"><b>Goal progress</b><div class="mute sm-t">'+(S.goals.length?fin+' of '+S.goals.length+' goals finished':'Add a goal to track it here.')+'</div></div></div></div>'+
'<div class="stats">'+tile('bolt',streak(),'Day streak')+tile('check',hc(new Date()),'Done today')+tile('focus',fmt(mins),'Focus this '+fr)+'</div>'+
'<div class="card"><b>Your growth</b><div class="mute xs-t">Activities completed</div>'+(!val.some(Boolean)?'<div class="empty"><div class="ico">'+ic('leaf')+'</div><b>Nothing this '+fr+' yet</b>Finish one small thing and it starts to grow here.<br><button class="btn sm" style="margin-top:14px" data-a="nav" data-v="discover">Find something to do</button></div></div>':'<div class="chart">'+val.map(function(v,i){return '<div class="'+(i===cur?'now':'')+'"><i style="height:'+Math.round(v/mx*85)+'%;--i:'+i+'"></i>'+lab[i]+'</div>'}).join('')+'</div></div>')+refList()}
function refList(){var K=Object.keys(S.ref).filter(function(k){return S.ref[k].r}).sort(function(a,b){return kd(b)-kd(a)}).slice(0,5);if(!K.length)return '';return sec('Reflections')+'<div class="list">'+K.map(function(k){var r=S.ref[k];return '<div class="li" style="align-items:flex-start"><span class="mute sm-t" style="width:52px;padding-top:2px">'+kd(k).toLocaleDateString(undefined,{month:'short',day:'numeric'})+'</span><div class="grow"><b>'+RL[r.r-1]+'</b>'+(r.i||r.n?'<div class="mute sm-t">'+esc([r.i,r.n].filter(Boolean).join(', '))+'</div>':'')+'</div></div>'}).join('')+'</div>'}
/* ---------- profile ---------- */
function profile(){
var ph=photoBusy?'<span class="spin" aria-label="Updating photo"></span>':S.photo?'<img src="'+esc(S.photo)+'" alt="Profile photo" style="width:100%;height:100%;object-fit:cover">':logo(44);
return subTop('Profile')+'<div style="text-align:center;margin-bottom:8px"><label style="display:block;cursor:pointer;width:88px;margin:0 auto 6px"><div class="ico" style="width:88px;height:88px;border-radius:50%;color:var(--ink);overflow:hidden">'+ph+'</div><input type="file" id="ph" accept="image/*" style="display:none" aria-label="Change profile photo"></label><div class="row" style="justify-content:center;margin-bottom:12px"><span class="mute sm-t">Tap the photo to change it</span>'+(S.photo?'<button class="badge" data-a="rp">Remove</button>':'')+'</div><input type="text" id="nm" value="'+esc(S.name)+'" maxlength="60" aria-label="Your name" style="text-align:center;font-weight:650;font-size:18px;max-width:260px"><input type="text" id="tg" value="'+esc(S.tag)+'" maxlength="40" aria-label="Tagline" style="text-align:center;max-width:260px;margin-top:8px;font-size:15px"></div>'+
acc('int','Interests','<div class="card"><div class="tabs wrap" style="margin:0">'+CATS.map(function(c){return '<button class="tab'+(S.interests.indexOf(c)>-1?' on':'')+'" aria-pressed="'+(S.interests.indexOf(c)>-1)+'" data-a="int" data-v="'+c+'">'+c+'</button>'}).join('')+'</div><div class="mute xs-t" style="margin-top:10px">Discover shows these first.</div></div>')+
(window.acctCard?acctCard():'')+(window.veroCard?veroCard():'')+(window.remCard?remCard():'')+
'<div class="grp">Appearance</div><div class="card">'+seg('th',[['light','Light'],['dark','Dark'],['system','System']],S.theme,'thm')+'</div>'+
'<div class="grp">Preferences</div><div class="list">'+swRow('hp','Haptic feedback','A light tap on actions',S.hap)+swRow('mo','Animations','The curtain, Vero’s flights and moving scenes',!still())+'</div>'+
'<div class="grp">Privacy</div><div class="list">'+swRow(S.pin?'pr':'pst','App lock',S.pin?'A 4-digit PIN protects AERA when you open it or come back to it.':'Protect AERA with a 4-digit PIN.',!!S.pin)+(S.pin?'<button class="set" data-a="pst"><span class="l">Change PIN</span><span class="mute">Set a new one</span></button>':'')+'</div>'+
'<div class="grp">Your progress</div><div class="list"><button class="set" data-a="nav" data-v="ach"><span class="l">Achievements</span><span class="mute">'+ACH.filter(function(a){return S.ach[a.id]}).length+' / '+ACH.length+'</span></button>'+(window.boardRow?boardRow():'')+'</div>'+
'<div class="list" style="margin-top:12px"><button class="set" data-a="nav" data-v="about"><span class="l">About CADRE and AERA</span><span class="mute">Read</span></button><button class="set" data-a="nav" data-v="priv"><span class="l">Privacy Policy</span><span class="mute">Read</span></button><button class="set" data-a="nav" data-v="terms"><span class="l">Terms of Use</span><span class="mute">Read</span></button><button class="set" data-a="rs" style="color:#B3503F"><span class="l">Reset app data</span></button></div><div class="mute xs-t" style="text-align:center;margin-top:26px">Made by '+cadre(12)+'</div>'}
/* ---------- achievements & calendar ---------- */
function achScr(){var u=ACH.filter(function(a){return S.ach[a.id]}).length,L=ACH.filter(function(a){var on=!!S.ach[a.id];return achF==='all'||(achF==='on'?on:!on)});if(achF==='all')L=L.filter(function(a){return S.ach[a.id]}).concat(L.filter(function(a){return!S.ach[a.id]}));
return '<div class="top"><h1>Achievements</h1><button class="x" data-a="nav" data-v="profile" aria-label="Back to profile">'+ic('x',22)+'</button></div><div class="row"><b class="grow">'+u+' of '+ACH.length+' unlocked</b></div>'+bar(u/ACH.length*100)+'<div style="height:18px"></div>'+seg('af',[['all','All'],['on','Unlocked'],['off','Locked']],achF,'af')+
(L.length?'<div class="list">'+L.map(function(a){var on=S.ach[a.id],dt='';try{if(on)dt=kd(on).toLocaleDateString(undefined,{month:'short',day:'numeric'})}catch(e){}return '<div class="li"><div class="ico" style="'+(on?'background:var(--sage);color:var(--on)':'')+'">'+ic(a.i,22)+'</div><div class="grow"><b>'+a.n+'</b><div class="mute sm-t">'+a.d+'</div></div>'+(on?'<span class="mute xs-t">'+(dt||'Done')+'</span>':'<span class="mute xs-t">Locked</span>')+'</div>'}).join('')+'</div>':'<div class="empty"><div class="ico">'+ic('star',22)+'</div><b>Nothing here yet</b>Complete tasks and focus sessions to unlock your first.</div>')}
function calScr(){var n=new Date(),b=new Date(n.getFullYear(),n.getMonth()+calO,1),Y=b.getFullYear(),M=b.getMonth(),dim=new Date(Y,M+1,0).getDate(),off=(b.getDay()+6)%7,td=dk(n),cells='',i;if(!calSel)calSel=td;
for(i=0;i<7;i++)cells+='<div class="dw">'+'MTWTFSS'.charAt(i)+'</div>';for(i=0;i<off;i++)cells+='<div></div>';
for(i=1;i<=dim;i++){var k=Y+'-'+(M+1)+'-'+i,c=S.hist[k]||0,pl=(S.plan[k]||[]).length;cells+='<button class="cd'+(c>0?' act':'')+(k===td?' td':'')+(k===calSel?' sel':'')+'" data-a="cd" data-v="'+k+'" aria-pressed="'+(k===calSel)+'" aria-label="'+kd(k).toLocaleDateString(undefined,{month:'long',day:'numeric'})+(c?', '+c+' done':'')+(pl?', '+pl+' planned':'')+'">'+i+(pl?'<i></i>':'')+'</button>'}
var sd=calSel,r=S.ref[sd]||{},pls=S.plan[sd]||[],fut=kd(sd)>=mid(Date.now());
return '<div class="top"><h1>Calendar</h1><button class="x" data-a="nav" data-v="home" aria-label="Close calendar">'+ic('x',22)+'</button></div><div class="row" style="margin-bottom:12px"><button class="x" style="width:44px;height:44px" data-a="cmo" data-v="-1" aria-label="Previous month">'+ic('back',22)+'</button><b class="grow" style="text-align:center;font-size:17px">'+b.toLocaleString(undefined,{month:'long',year:'numeric'})+'</b><button class="x" style="width:44px;height:44px" data-a="cmo" data-v="1" aria-label="Next month">'+ic('arrow',22)+'</button></div><div class="cal">'+cells+'</div><div class="card"><b>'+kd(sd).toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})+'</b><div class="mute sm-t" style="margin-top:4px">'+(S.hist[sd]||0)+' tasks done, '+fmt(S.focus[sd]||0)+' of focus'+(r.r?', felt '+RL[r.r-1].toLowerCase():'')+'</div>'+(r.i?'<div class="mute sm-t">Intention: '+esc(r.i)+'</div>':'')+(r.n?'<div class="mute sm-t">Note: '+esc(r.n)+'</div>':'')+pls.map(function(p,j){return '<div class="li" style="min-height:48px;padding:6px 0"><span class="grow">'+esc(p.t)+'</span><button class="x" data-a="cpx" data-v="'+j+'" aria-label="Remove '+esc(p.t)+'">'+ic('x',16)+'</button></div>'}).join('')+(fut?'<div class="row" style="margin-top:12px"><input type="text" id="cpt" maxlength="80" placeholder="Plan a task for this day" data-enter="cpa" aria-label="Plan a task"><button class="plus" data-a="cpa" aria-label="Add planned task">'+ic('plus',20)+'</button></div>':'')+'</div>'}
P.back='<path d="M15 5l-7 7 7 7"/>';
/* ---------- focus ---------- */
function breakScr(){var T=S.tm;return '<div class="top"><h1>Focus</h1></div><div class="note"><div><b>Break time</b><div class="mute sm-t">Stand up, stretch, breathe. Leaving AERA is fine now.</div></div></div><div class="ring" style="height:120px;margin:24px auto"><div><strong id="tm">'+fmtT(Math.max(0,T.end-Date.now()))+'</strong><span class="mute sm-t">Pomodoro '+(S.pc||0)+' done</span></div></div><button class="btn ghost full" data-a="sb">Skip break</button>'}
function durPicker(T){var v=Math.max(5,Math.min(120,T.dur)),cu=[10,15,25,45,60].indexOf(T.dur)<0;return '<div class="card" style="margin-bottom:14px"><div class="row" style="justify-content:space-between"><button class="step" data-a="fd" data-v="'+Math.max(5,T.dur-5)+'" aria-label="5 minutes shorter">\u2212</button><div style="text-align:center"><b id="fdl" style="font-size:34px;letter-spacing:-1px;line-height:1">'+T.dur+'</b><span class="mute"> min</span><div class="mute xs-t">Focus length</div></div><button class="step" data-a="fd" data-v="'+Math.min(240,T.dur+5)+'" aria-label="5 minutes longer">+</button></div><input type="range" id="fsl" min="5" max="120" step="5" value="'+v+'" style="--p:'+((v-5)/115*100).toFixed(1)+'%;margin-top:8px" aria-label="Focus length in minutes"><div class="tabs wrap" style="margin:4px 0 0">'+[10,15,25,45,60].map(function(m){return '<button class="tab'+(T.dur===m?' on':'')+'" aria-pressed="'+(T.dur===m)+'" data-a="fd" data-v="'+m+'">'+m+'</button>'}).join('')+'</div>'+acc('fcm','Custom length','<div class="row" style="padding:4px 0 6px"><input type="number" id="fc" min="1" max="240" placeholder="Minutes, 1 to 240" aria-label="Custom minutes" data-enter="fcu" value="'+(cu?T.dur:'')+'"><button class="btn sm ghost" data-a="fcu">Set</button></div>')+'</div>'}
function focusScr(){if(S.tm.run&&S.tm.isb)return breakScr();var T=S.tm,full=T.dur*60000,l=tmLeft(),C=2*Math.PI*52,fs=fstreak(),h='<div class="top"><h1>Focus</h1><div class="row" style="gap:2px"><span class="badge"><span class="gold">'+ic('bolt',18)+'</span>'+fs+'-day streak</span>'+tipBtn('fstk')+'</div></div>';
if(tdone)h+='<div class="note"><div><b>Session complete</b><div class="mute sm-t">'+tdone+' min of focus logged. Nice work.</div></div></div>';
if(fmsg)h+='<div class="note"><b>'+fmsg+'</b></div>';
h+='<div class="ring"><svg viewBox="0 0 120 120" width="216" height="216" style="transform:rotate(-90deg)" role="img" aria-label="Timer"><circle cx="60" cy="60" r="52" fill="none" stroke="var(--sage2)" stroke-width="7"/><circle id="trg" cx="60" cy="60" r="52" fill="none" stroke="var(--sage)" stroke-width="7" stroke-linecap="round" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+(C*(1-l/full)).toFixed(1)+'"/></svg><div><strong id="tm">'+fmtT(l)+'</strong><span class="mute sm-t">'+(T.run?'Stay with it':'Ready')+'</span></div></div>';
if(!T.run){h+='<input type="text" id="ftx" maxlength="80" placeholder="What will you focus on?" aria-label="What will you focus on" value="'+esc(T.txt||'')+'" data-enter="fs" style="margin-bottom:14px">'+(S.pm==='pomo'?'<div class="card flat"><b>25 min focus, 5 min break</b><div class="mute sm-t">Every fourth break lasts 15 minutes.</div></div>':durPicker(T))+'<button class="btn full" data-a="fs">Start focus</button><div class="mute xs-t" style="text-align:center;margin:8px 0 18px">'+(S.hold?'Your phone stays locked to AERA until the timer ends.'+(AeraShell.quiet()?' Its sound is off, so calls stay hidden until then.':'')+'':'Stay in AERA until the timer ends.')+'</div><div class="row" style="margin-bottom:8px"><span class="mute sm-t">Mode</span>'+tipBtn('pomo')+'</div>'+seg('pm',[['single','Single'],['pomo','Pomodoro 25/5']],S.pm,'pmo')+
'<div class="list" style="padding:0 16px">'+acc('snd','Sound while you focus · <span class="mute" style="font-weight:500">'+({keys:'Calm keys',rain:'Soft rain',waves:'Ocean waves',brown:'Brown noise',hum:'Night hum',off:'Silent'}[S.snd]||'')+'</span>','<div class="tabs wrap" style="padding:2px 0 10px;margin:0">'+[['keys','Calm keys'],['rain','Soft rain'],['waves','Ocean waves'],['brown','Brown noise'],['hum','Night hum'],['off','Silent']].map(function(s){return '<button class="tab'+(S.snd===s[0]?' on':'')+'" aria-pressed="'+(S.snd===s[0])+'" data-a="sn" data-v="'+s[0]+'">'+s[1]+'</button>'}).join('')+'</div>')+'</div><div class="list">'+swRow('hds','Lock my phone to AERA','Home, other apps and notifications wait until the timer ends. If your phone rings, you can answer.',S.hold)+'</div>'}
else{h+='<div class="card" style="text-align:center"><span class="mute sm-t">Focusing on</span><br><b>'+esc(T.txt||'')+'</b></div><div id="grip" data-k="'+grip()+'">'+gripHtml(grip())+'</div>'+(window.boardNote?boardNote():'');
if(!giveUp)h+='<div class="row" style="justify-content:center"><button class="btn ghost" data-a="fp">Give up</button>'+(S.snd==='off'?'':'<button class="btn ghost" data-a="smu">'+(aud?'Mute':'Sound on')+'</button>')+'</div>';
else h+='<div class="card flat"><b>End this session?</b><div class="mute sm-t" style="margin:4px 0 12px">Take three slow breaths first. If you still want to stop, your focus streak starts over, and tokens can’t save it.</div><div class="row"><button class="btn danger" id="gvb" data-a="fend"'+(Date.now()-giveUp<1e4?' disabled':'')+'>Hold to end</button><button class="btn ghost" data-a="fk">Keep going</button></div></div>'}
h+='<div class="mute sm-t" style="text-align:center;margin-top:18px">Today: '+fmt(S.focus[dk(new Date())]||0)+' of focus</div>';
if(S.sess.length)h+=sec('Recent focus')+'<div class="list">'+S.sess.slice(0,3).map(function(s){return '<div class="li" style="min-height:52px"><span class="grow">'+esc(s.t||'Focus session')+'</span><span class="mute sm-t">'+s.m+' min</span></div>'}).join('')+'</div>';
return h}
/* ---------- lock ---------- */
function lockScr(){var wait=pinSet?0:AeraShell.pinWait();
if(forgot)return '<div style="margin-top:72px;text-align:center"><div class="lockic">'+ic('lock',28)+'</div><h1 style="font-size:25px">Forgot your PIN?</h1><p class="mute" style="margin:8px 6px 28px">Your PIN never leaves this phone, so a forgotten one can’t be recovered. The only way back in is to clear AERA’s storage in Android Settings, which erases everything on this phone.'+(S.gm?' Then sign in with Google again, and what’s in your account comes back.':'')+'</p><button class="btn full" data-a="pfx">Back to PIN</button></div>';
var title=pinSet===1?'Create a PIN':pinSet===2?'Confirm your PIN':'Welcome back',msg=wait?'Too many tries. Try again in '+wait+'s.':pinErr?(pinSet?'Those didn\u2019t match. Start again.':'That PIN isn\u2019t right.'):pinSet===1?'Choose 4 digits to protect AERA.':pinSet===2?'Enter the same 4 digits again.':'Enter your PIN to continue.';
return '<div style="margin-top:52px;text-align:center"><div class="lockic">'+(pinSet?ic('lock',28):'<span style="color:var(--ink)">'+logo(30)+'</span>')+'</div><h1 style="font-size:25px;margin-bottom:6px">'+title+'</h1><div class="mute'+(pinErr||wait?' lerr':'')+'" role="status" style="min-height:24px;margin-bottom:26px">'+msg+'</div></div><div class="dots'+(pinErr?' err':'')+'" role="img" aria-label="'+pinBuf.length+' of 4 digits entered">'+[0,1,2,3].map(function(i){return '<span class="'+(i<pinBuf.length?'f':'')+'"></span>'}).join('')+'</div><div class="keys">'+[1,2,3,4,5,6,7,8,9,'',0,'Del'].map(function(k){return k===''?'<span></span>':k==='Del'?'<button class="key t" data-a="pd" aria-label="Delete last digit">'+ic('back',24)+'</button>':'<button class="key" data-a="pk" data-v="'+k+'"'+(wait?' disabled':'')+'>'+k+'</button>'}).join('')+'</div>'+(pinSet===1?'<div class="note" style="margin-top:22px"><div class="sm-t"><b>A forgotten PIN can’t be recovered.</b> '+(S.gm?'Your account keeps a copy of your data, so you can always get it back.':AeraShell.googleReady()?'Sign in with Google first, so you can get your data back.':'Choose one that you’ll remember.')+'</div></div>':'')+'<div style="text-align:center;margin-top:'+(pinSet===1?10:26)+'px">'+(pinSet?'<button class="linkb" data-a="pcx">Cancel</button>':'<button class="linkb" data-a="pfg">Forgot PIN?</button>')+'</div>'}
/* ---------- overlays: sheets, dialogs, menus, tips, toast ---------- */
function sheetKey(){return dlg?'dlg':rnT?'rn':showTask?'task':(showForm&&tab==='goals')?'goal':''}
function sheetClose(k){return{dlg:'dlgx',rn:'rnx',task:'stk',goal:'sf'}[k]}
function taskSheet(){return '<div class="bd" data-a="stk"></div><div class="sh" role="dialog" aria-modal="true" aria-labelledby="sht"><div class="gr"></div><b id="sht" class="gh" style="font-size:19px">Add task</b><input type="text" id="nt" maxlength="80" placeholder="What would you like to do?" aria-label="Task" data-enter="at" style="margin:14px 0 10px"><input type="number" id="ntm" min="1" max="600" placeholder="Minutes (default 10)" aria-label="Minutes" data-enter="at" style="margin-bottom:10px"><div class="tabs" style="margin-bottom:16px">'+[5,10,15,30].map(function(m){return '<button class="tab" data-a="tmn" data-v="'+m+'">'+m+' min</button>'}).join('')+'</div><button class="btn full" data-a="at">Add task</button><div class="mute sm-t" style="margin:18px 0 8px">Or pick a suggestion</div><div class="scroll tsg"><div class="tabs" id="tsg">'+taskChips()+'</div></div></div>'}
function goalSheet(){return '<div class="bd" data-a="sf"></div><div class="sh" role="dialog" aria-modal="true" aria-labelledby="sht"><div class="gr"></div><b id="sht" class="gh" style="font-size:19px">New goal</b><input type="text" id="gn" maxlength="60" placeholder="What do you want to achieve?" aria-label="Goal" data-enter="ag" style="margin:14px 0 10px"><input type="number" id="gd" min="1" placeholder="Days to finish" value="30" aria-label="Days to finish" data-enter="ag" style="margin-bottom:14px"><button class="btn full" data-a="ag">Save goal</button></div>'}
function rnSheet(){var cur='',w=rnT.k==='task'?'task':'goal';if(rnT.k==='task'){S.tasks.forEach(function(t){if(t.id===rnT.id)cur=t.t})}else S.goals.forEach(function(g){if(g.id===rnT.id)cur=g.n});return '<div class="bd" data-a="rnx"></div><div class="sh" role="dialog" aria-modal="true" aria-labelledby="sht"><div class="gr"></div><b id="sht" class="gh" style="font-size:19px">Rename '+w+'</b><input type="text" id="rnv" maxlength="80" value="'+esc(cur)+'" aria-label="New name" data-enter="rnok" style="margin:14px 0 16px"><button class="btn full" data-a="rnok">Save</button></div>'}
function dlgHtml(){return '<div class="bd" data-a="dlgx"></div><div class="dlg" role="alertdialog" aria-modal="true" aria-labelledby="dlt" aria-describedby="dld"><b id="dlt" style="font-size:19px">'+esc(dlg.title)+'</b><p id="dld" class="mute" style="margin:8px 0 20px">'+esc(dlg.body)+'</p><div class="row"><button class="btn ghost grow" data-a="dlgx">'+esc(dlg.no||'Cancel')+'</button><button class="btn '+(dlg.safe?'':'danger ')+'grow" data-a="'+dlg.a+'"'+(dlg.v?' data-v="'+dlg.v+'"':'')+'>'+esc(dlg.ok)+'</button></div></div>'}
function syncSheet(){var el=document.getElementById('sheet'),k=sheetKey(),cur=el.dataset.k||'';if(k===cur)return;clearTimeout(sheetT);
if(k){el.dataset.k=k;el.classList.remove('open');el.innerHTML=k==='dlg'?dlgHtml():k==='rn'?rnSheet():k==='task'?taskSheet():goalSheet();var bx=el.querySelector('.sh,.dlg');if(bx&&lastTrig&&Date.now()-lastTrig.t<900){el.style.setProperty('--ox',(lastTrig.x-bx.offsetLeft)+'px');el.style.setProperty('--oy',(lastTrig.y-bx.offsetTop)+'px')}else{el.style.removeProperty('--ox');el.style.removeProperty('--oy')}
void el.offsetWidth;requestAnimationFrame(function(){el.classList.add('open')});setTimeout(function(){var f=k==='dlg'?el.querySelector('.btn.ghost'):el.querySelector('input[type=text]');if(f)try{f.focus({preventScroll:true});if(k==='rn'&&f.select)f.select()}catch(e){}},k==='dlg'?60:380)}
else{el.dataset.k='';el.classList.remove('open');sheetT=setTimeout(function(){if(!el.dataset.k)el.innerHTML=''},520)}}
function closeTop(){if(menuOpen){closeMenu();return true}var k=sheetKey();if(k){act(sheetClose(k));return true}if(window.veroOpen&&veroOpen()){veroClose();return true}if(window.gate&&gate.on){gate.back();return true}return false}
function openMenu(kind,id,anchor,pt){var m=document.getElementById('menu'),sc=document.getElementById('menuscrim'),items,t;
if(kind==='task'){t=S.tasks.filter(function(x){return x.id===id})[0];if(!t)return;items=[['mr','edit','Rename'],['mf','focus','Focus on this'],['mdn',t.done?'x':'check',t.done?'Mark as not done':'Mark as done'],['mdl','trash','Remove','dg']]}
else{items=[['mgr','edit','Rename'],['mgd','trash','Delete goal','dg']]}
m.innerHTML=items.map(function(it){return '<button class="'+(it[3]||'')+'" role="menuitem" data-a="'+it[0]+'" data-v="'+id+'">'+ic(it[1],20)+it[2]+'</button>'}).join('');m.setAttribute('role','menu');
sc.style.display='block';m.classList.remove('open');m.style.visibility='hidden';m.style.left='0px';m.style.top='0px';
var r=pt?{left:pt.x,right:pt.x,top:pt.y,bottom:pt.y,width:0}:anchor.getBoundingClientRect(),w=m.offsetWidth,h=m.offsetHeight,L=Math.max(12,Math.min(innerWidth-w-12,r.right-w)),T=r.bottom+6,below=true;
if(T+h>innerHeight-16){T=Math.max(12,r.top-h-6);below=false}
m.style.left=L+'px';m.style.top=T+'px';m.style.setProperty('--ox',(r.left+(r.width||0)/2-L)+'px');m.style.setProperty('--oy',below?'0px':h+'px');m.style.visibility='';
void m.offsetWidth;requestAnimationFrame(function(){m.classList.add('open')});menuOpen=true;syncBack();vib();setTimeout(function(){var f=m.querySelector('button');if(f)f.focus({preventScroll:true})},60)}
function closeMenu(){if(!menuOpen)return;menuOpen=false;document.getElementById('menu').classList.remove('open');document.getElementById('menuscrim').style.display='none';syncBack()}
function showTip(k,b){var t=document.getElementById('tip');t.textContent=TIPS[k]||'';t.style.left='0px';t.style.top='0px';var r=b.getBoundingClientRect(),w=t.offsetWidth,h=t.offsetHeight,L=Math.max(12,Math.min(innerWidth-w-12,r.left+r.width/2-w/2)),T=r.top-h-10;if(T<12)T=r.bottom+10;t.style.left=L+'px';t.style.top=T+'px';void t.offsetWidth;t.classList.add('open');clearTimeout(tipT);tipT=setTimeout(hideTip,4500)}
function hideTip(){var t=document.getElementById('tip');if(t)t.classList.remove('open')}
/* results that arrive while AERA is locked are shown after the PIN */
var quiet=false,lateT='';function later(m){if(locked)lateT=m;else toast(m)}
function toast(m){if(window.hushVero)hushVero();var e=document.getElementById('toast');e.textContent=m;void e.offsetWidth;e.classList.add('open');clearTimeout(toastT);toastT=setTimeout(function(){e.classList.remove('open')},Math.max(2800,m.length*65))}
/* ---------- navigation indicator ---------- */
var NAVS=[['home','Home'],['goals','Goals'],['focus','Focus'],['progress','Progress']];
function buildNav(){var n=document.getElementById('nav'),plus='<button class="navplus" data-a="atn" aria-label="Add task">'+ic('plus',26)+'</button>',old=document.querySelector('nav>.navplus');if(old)old.remove();n.innerHTML='<span class="pill" aria-hidden="true"></span>'+NAVS.map(function(x){return '<button class="nb" data-a="nav" data-v="'+x[0]+'"><span class="ni">'+ic(x[0])+'</span>'+x[1]+'</button>'+(S.classic&&x[0]==='discover'?plus:'')}).join('');if(!S.classic)n.insertAdjacentHTML('afterend',plus);navBuilt=true}
/* the screen each smaller screen belongs to. Back goes there. */
var UP={about:'profile',priv:'profile',terms:'profile',ach:'profile',cal:'home',caps:'home',ideas:'goals',news:'profile',acct:'profile',board:'progress'};
function updateNav(anim){if(!navBuilt)buildNav();var n=document.getElementById('nav'),act2=UP[tab]||tab;if(!NAVS.some(function(x){return x[0]===act2}))act2='home';var pill=n.querySelector('.pill'),on=null;
Array.prototype.forEach.call(n.querySelectorAll('button.nb'),function(b){var is=b.dataset.v===act2;b.classList.toggle('on',is);if(is){b.setAttribute('aria-current','page');on=b}else b.removeAttribute('aria-current')});
if(!on||!on.offsetWidth){pill.style.opacity=0;return}pill.style.opacity=1;var x=on.offsetLeft+on.offsetWidth/2-pill.offsetWidth/2;
if(pillX===null||!anim||still()||Math.abs(x-pillX)<1){if(pillAnim){pillAnim.cancel();pillAnim=null}pill.style.transform='translateX('+x+'px)';pillX=x;return}
var cur=x;try{cur=new DOMMatrix(getComputedStyle(pill).transform).m41}catch(e){cur=pillX}if(pillAnim)pillAnim.cancel();var d=Math.abs(x-cur),mid=(x+cur)/2,sx=1+Math.min(.9,d/180);
pill.style.transform='translateX('+x+'px)';pillX=x;try{pillAnim=pill.animate([{transform:'translateX('+cur+'px) scaleX(1)'},{transform:'translateX('+mid+'px) scaleX('+sx.toFixed(2)+')',offset:.45},{transform:'translateX('+x+'px) scaleX(1)'}],{duration:480,easing:'cubic-bezier(.34,1.35,.5,1)'})}catch(e){}}
/* ---------- render ---------- */
/* one history entry stands in for "something to go back from", so Back closes a sheet, then returns Home, then leaves AERA */
var backOn=false,backWait=false;
function syncBack(){if(backWait)return;var need=!locked&&!pinSet&&(!!(window.gate&&gate.on)||S.onboarded&&(menuOpen||!!sheetKey()||(window.veroOpen&&veroOpen())||tab!=='home'));if(need===backOn)return;try{if(need)history.pushState(null,'');else{backWait=true;history.back()}backOn=need}catch(e){backWait=false}}
function render(){hold();var app=document.getElementById('app'),nv=document.querySelector('nav'),intro=!(S.seenIntro>1)&&!!window.newsScr,gt=!intro&&!!window.gate&&gate.on,on=S.onboarded&&!intro&&!gt&&!locked&&!pinSet,
key=locked?'lock':pinSet?'pin':intro?'intro':gt?'gate':!S.onboarded?'onb':tab==='caps'&&window.capsKey?capsKey():tab,enter=firstR||lastTab!==key,nx=null;
/* a new screen comes with the curtain (curtain.js). Only the lock doesn't, because it has to hide everything at once. */
if(window.stage&&enter&&!firstR){if(key==='lock')stage.stop();else nx=stage.next(app,on,lastTab,key)}
if(nx)app=nx;else if(!window.stage||!stage.live())nv.style.display=on?'':'none';
lastTab=key;firstR=false;if(enter)segPos={};var cls=nx||app.classList.contains('wait')?'wait':enter?'in':'';
if(locked||pinSet){app.className=cls==='in'?'':cls;app.innerHTML=lockScr();if(enter)scrollTo(0,0);if(nx)stage.play();bars();return}
/* the sign-in screen keeps moving, so only its words are drawn again */
if(gt&&!enter){gate.sync();syncSheet();syncBack();return}
var views={home:home,goals:goals,discover:discover,progress:progress,profile:profile,about:function(){return aboutScr()},priv:function(){return legalScr('priv')},terms:function(){return legalScr('terms')},focus:focusScr,cal:calScr,ach:achScr,caps:function(){return window.capsScr()},ideas:function(){return window.ideasScr()},news:function(){return window.newsScr()},acct:function(){return window.acctScr()},board:function(){return window.boardScr()}},html=intro?window.newsScr(true):gt?gate.html():S.onboarded?(views[tab]||home)():onb();
if(on&&window.capsEntry)html+=capsEntry(tab);
app.className=cls;app.innerHTML=html;if(enter){scrollTo(0,0);for(var i=0;i<app.children.length&&i<12;i++)app.children[i].style.setProperty('--i',i)}if(gt)gate.wire();if(nx)stage.play();
syncSheet();if(on)updateNav(enter);if(window.animSegs)animSegs();justDone=0;syncBack();bars()}
/* ===== extra content: interests, activities, tasks, goals, achievements ===== */
(function(){
[['c1','Two thousand','Complete 2,000 tasks','check',function(){return tot()>=2000}],['c2','Quarter strong','Reach a 120-day streak','bolt',function(){return bestRun()>=120}],['c3','Nine months','Reach a 270-day streak','bolt',function(){return bestRun()>=270}],
['c4','Hundred hours','Focus for 100 hours in total','focus',function(){return fmin()>=6000}],['c5','Fifteen hours','Focus for 15 hours in total','focus',function(){return fmin()>=900}],['c6','Full pomodoro','Finish 4 Pomodoro rounds','focus',function(){return(S.pc||0)>=4}],['c7','Pomodoro pro','Finish 20 Pomodoro rounds','focus',function(){return(S.pc||0)>=20}],['c8','Two months of focus','Reach a 60-day focus streak','focus',function(){return(S.fn||0)>=60}],
['c9','First reflection','Log how a day felt','star',function(){return rc(function(r){return r.r})>=1}],['c10','A week of reflection','Log how 7 days felt','star',function(){return rc(function(r){return r.r})>=7}],['c11','Thirty check-ins','Log how 30 days felt','star',function(){return rc(function(r){return r.r})>=30}],['c12','Good days','Log 10 Great days','star',function(){return rc(function(r){return r.r===3})>=10}],
['c13','With intention','Set an intention for a day','goals',function(){return rc(function(r){return r.i})>=1}],['c14','Intentional','Set an intention on 14 days','goals',function(){return rc(function(r){return r.i})>=14}],
['c15','Curious mind','Pick 8 interests','profile',function(){return S.interests.length>=8}],['c16','A bit of everything','Pick every interest','profile',function(){return S.interests.length>=CATS.length}],['c17','Planner pro','Plan 5 tasks for future days','goals',function(){return pc()>=5}],
['c18','Big picture','Have 10 goals at once','goals',function(){return S.goals.length>=10}],['c19','Goal collector','Finish 25 goals','star',function(){return S.goals.filter(function(g){return g.p>=100}).length>=25}],['c20','Titan','Complete 100 Hard tasks','dumbbell',function(){return(S.ht||0)>=100}],
['c21','Dawn patrol','Finish 50 tasks before 8am','star',function(){return(S.eb||0)>=50}],['c22','Midnight oil','Finish 50 tasks after 10pm','star',function(){return(S.no||0)>=50}],['c23','Two hundred days','Be active on 200 different days','progress',function(){return Object.keys(S.hist).filter(function(k){return S.hist[k]>0}).length>=200}],['c24','Five hundred days','Be active on 500 different days','progress',function(){return Object.keys(S.hist).filter(function(k){return S.hist[k]>0}).length>=500}],
['c25','Six challenges','Complete 6 challenges','goals',function(){return(S.chn||0)>=6}],['c26','Challenge veteran','Complete 10 challenges','goals',function(){return(S.chn||0)>=10}],
['c27','Hello, you','Add your name','profile',function(){return!!S.name&&S.name!=='Aera User'}],['c28','In your words','Write your own tagline','profile',function(){return S.tag!=='Aiming higher.'}],['c29','Night mode','Choose dark mode','profile',function(){return S.theme==='dark'}],['c30','Your sound','Pick a focus sound','focus',function(){return S.snd!=='keys'}],
['c31','A busy day','Complete 10 tasks in one day','check',function(){var k;for(k in S.hist)if(S.hist[k]>=10)return true;return false}],['c32','Five in a day','Complete 5 tasks in one day','check',function(){var k;for(k in S.hist)if(S.hist[k]>=5)return true;return false}]
].forEach(function(a){ACH.push({id:a[0],n:a[1],d:a[2],i:a[3],t:a[4]})});
})();
document.addEventListener('click',function(e){
if(e.target.id==='menuscrim'){closeMenu();return}
hideTip();var b=e.target.closest('[data-a]');if(!b)return;var a=b.dataset.a,v=b.dataset.v,r=b.getBoundingClientRect();lastTrig={x:r.left+r.width/2,y:r.top+r.height/2,t:Date.now()};
/* these open another app, which a phone that is locked to AERA can't do */
if(S.tm.run&&!S.tm.isb&&/^(gopn|gin|lbi|fxig|fxshare|fxrep|rmo|rmx|rmb)$/.test(a)){toast('That opens another app. Finish your focus session first.');return}
if(a==='ac'){OPEN[v]=!OPEN[v];vib();FX.flip(b.closest('.acc'),function(el){el.classList.toggle('open',OPEN[v]);b.setAttribute('aria-expanded',OPEN[v]);if(OPEN[v])FX.play(el.querySelector('.bd2'),[{opacity:0,transform:'translateY(-10px)'},{opacity:0,transform:'translateY(-8px)',offset:.2},{opacity:1,transform:'none'}],{d:360,e:'ease-out'})});return}
if(a==='tm'){openMenu('task',+v,b);return}
if(a==='gmn'){openMenu('goal',+v,b);return}
if(a==='tip'){showTip(v,b);return}
if(a==='tmn'){var ni=document.getElementById('ntm');if(ni)ni.value=v;return}
if(a==='sqc'){q='';clearTimeout(sqT);var s=document.getElementById('sq');if(s){s.value='';s.focus()}document.getElementById('dl').innerHTML=actList();b.hidden=true;return}
if(e.target.closest('#menu'))closeMenu();
act(a,v)});
document.addEventListener('keydown',function(e){if(locked||pinSet){if(/^[0-9]$/.test(e.key)){act('pk',e.key);e.preventDefault()}else if(e.key==='Backspace'){act('pd');e.preventDefault()}return}if(e.key==='Escape'){if(closeTop())e.preventDefault();return}if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.enter)act(e.target.dataset.enter,e.target.dataset.v)});
document.addEventListener('input',function(e){var t=e.target;if(t.id==='nt'){var sg=document.getElementById('tsg');if(sg){sg.innerHTML=taskChips(t.value);sg.parentNode.scrollLeft=0}}else if(t.id==='sq'){q=t.value;clearTimeout(sqT);/* waits for a short pause in the typing */sqT=setTimeout(function(){var d=document.getElementById('dl');if(d)d.innerHTML=actList()},120);var cb=document.querySelector('.search .x');if(cb)cb.hidden=!q}else if(t.id==='fsl'){var fv=+t.value;t.style.setProperty('--p',((fv-5)/115*100).toFixed(1)+'%');var fl=document.getElementById('fdl');if(fl)fl.textContent=fv;var tm=document.getElementById('tm');if(tm)tm.textContent=fmtT(fv*60000)}else if(t.id==='msl'){var v=+t.value;t.style.setProperty('--p',((v-5)/175*100).toFixed(1)+'%');var l=document.getElementById('mlab');if(l)l.textContent=mlabel(v)}});
document.addEventListener('change',function(e){var t=e.target;if(t.id==='msl'){act('mn',t.value);return}if(t.id==='fsl'){act('fd',t.value);return}if(t.id==='nm'){S.name=t.value.trim()||'Aera User';save()}if(t.id==='tg'){S.tag=t.value.trim()||'Aiming higher.';save()}
if(t.id==='ph'&&t.files[0]){var fl=t.files[0];photoBusy=true;render();var rd=new FileReader();rd.onerror=function(){photoBusy=false;toast('That image couldn’t be opened.');render()};rd.onload=function(){var im=new Image();im.onerror=function(){photoBusy=false;toast('That image couldn’t be opened.');render()};im.onload=function(){var c=document.createElement('canvas');c.width=c.height=200;var m=Math.min(im.width,im.height);c.getContext('2d').drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,200,200);S.photo=c.toDataURL('image/jpeg',.8);photoBusy=false;save();render()};im.src=rd.result};rd.readAsDataURL(fl)}});
document.addEventListener('contextmenu',function(e){e.preventDefault();var row=e.target.closest('[data-menu]');if(row&&!locked&&!sheetKey()&&!menuOpen)openMenu(row.dataset.menu,+row.dataset.id,row,{x:e.clientX,y:e.clientY})});
(function(){var sy=0,dy=0,on=false,sh=null,t0=0;document.addEventListener('pointerdown',function(e){var g=e.target.closest('#sheet .gr,#sheet .gh');if(!g)return;sh=g.closest('.sh');if(!sh)return;on=true;sy=e.clientY;dy=0;t0=Date.now()});
document.addEventListener('pointermove',function(e){if(!on)return;dy=Math.max(0,e.clientY-sy);if(dy>3){document.getElementById('sheet').classList.add('drag');sh.style.transform='translateY('+dy+'px)'}});
function end(){if(!on)return;on=false;document.getElementById('sheet').classList.remove('drag');var fast=dy/Math.max(1,Date.now()-t0)>.6;if(sh){sh.style.transform='';if(dy>110||(fast&&dy>40))closeTop()}sh=null}
document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end)})();
window.addEventListener('resize',function(){pillX=null;if(S.onboarded&&!locked)updateNav(false)});
try{RQ.addEventListener('change',function(){theme();render()})}catch(e){}
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',function(){if(S.theme==='system'){theme();if(tab==='home'&&!sheetKey())render()}})}catch(e){}
autoSave();save();theme();render();if(typeof oldPin==='string'&&oldPin&&!S.pin)setTimeout(function(){toast('Please set your App lock PIN again in Profile.')},900);
window.addEventListener('popstate',function(){if(backWait){backWait=false;syncBack();return}backOn=false;if(locked||pinSet)return;if(!closeTop()&&tab!=='home'){tab=UP[tab]||'home';render()}syncBack()});document.addEventListener('visibilitychange',function(){if(!S.pin)return;if(document.hidden)hidAt=Date.now();else if(hidAt&&Date.now()-hidAt>30000)lockNow()});if(S.tm.run&&!S.tm.isb)failTm('Your focus session ended because AERA was closed.');else if(S.tm.isb){S.tm.isb=false;S.tm.run=false;S.tm.left=S.tm.dur*60000}
document.addEventListener('visibilitychange',function(){var T=S.tm;if(!T.run||T.isb)return;/* a phone that is still locked to AERA only has its screen off */
if(document.hidden){if(!ring&&!AeraShell.held()){T.away=Date.now();save()}}else if(T.away&&Date.now()-T.away>15000)failTm('You left AERA during the session.');else{T.away=0;tick();try{if(AC&&AC.state==='suspended')AC.resume()}catch(e){}}});
document.addEventListener('visibilitychange',function(){if(!document.hidden&&rollover()){save();render()}});
setInterval(tick,500);
var waited=false;setInterval(function(){if(!locked)return;var w=AeraShell.pinWait()>0;if(w||waited)render();waited=w},1000);
(function(){var t0=Date.now(),b=document.getElementById('boot');function off(){if(b&&!(window.stage&&stage.open(b))){b.classList.add('off');setTimeout(function(x){x.remove()},600,b)}b=null}
((document.fonts&&document.fonts.ready)||Promise.resolve()).then(function(){setTimeout(off,Math.max(0,320-(Date.now()-t0)))});setTimeout(off,1000);if(CORRUPT)setTimeout(function(){toast('Saved data couldn’t be read. A copy was kept on this device.')},900)})();
