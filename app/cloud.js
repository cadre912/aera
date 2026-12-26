/* ===== The AERA account: one encrypted copy of everything a person made, kept with their Google sign-in. =====
   The phone always has the main copy and works without internet. Cloud.java seals, sends and fetches. This file decides what belongs in the copy and how the changes of two phones are combined, so nothing is overwritten and nothing counts twice. */
(function(){
/* Google's own logo, unchanged, as its rules ask */
window.GLOGO='<svg class="glogo" viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
/* these belong to this phone, not to the person */
var HERE=['pin','gm','vc','vok','vp','vt','gd','mo','pace','nid','day','tm','remind','nst','nca','sv','cm','rmq'],COUNT=['hg','ht','chn','ch30','pc','eb','no'],OWN=['tasks','goals','caps','sess','hist','focus','saved','ref','ach','chs','plan','skips','interests','tokens','fn','fl','seenIntro','onboarded'].concat(COUNT,HERE);
function copy(o){return JSON.parse(JSON.stringify(o))}
/* the same text for the same content, whatever the order of its fields */
function canon(v){if(v===null||typeof v!=='object')return JSON.stringify(v)||'null';if(Array.isArray(v))return '['+v.map(canon).join()+']';return '{'+Object.keys(v).filter(function(k){return v[k]!==undefined}).sort().map(function(k){return JSON.stringify(k)+':'+canon(v[k])}).join()+'}'}
function same(a,b){return a===b||canon(a)===canon(b)}
function union(a,b){return a.concat(b.filter(function(x){return a.indexOf(x)<0}))}

/* ---------- combining: b what both phones last agreed on (or null), m mine, t theirs ---------- */
function pick(b,m,t,both){return same(m,t)?t:b!==undefined&&same(m,b)?t:b!==undefined&&same(t,b)?m:both?both(m,t):m}
function most(a,b){return Math.max(a||0,b||0)}
function lastDay(a,b){return !a?b:!b?a:kd(a)>kd(b)?a:b}
/* things with an identity. Removed on one phone: gone, unless the other phone has worked on it since. */
function map(b,m,t,item,work){var o={},k;b=b||{};for(k in t)if(k in m)o[k]=item(b[k],m[k],t[k]);else if(!(k in b)||work&&work(b[k],t[k]))o[k]=t[k];for(k in m)if(!(k in t)&&(!(k in b)||work&&work(b[k],m[k])))o[k]=m[k];return o}
function by(L,key){var o={};(L||[]).forEach(function(x){o[' '+x[key]]=x});return o}/* the space keeps number-like keys in order */
function list(key,b,m,t,item,work){var o=map(b&&by(b,key),by(m,key),by(t,key),item,work);return Object.keys(o).map(function(k){return o[k]})}
/* counts: what each phone added is added up. Without a common starting point the higher one counts. */
function count(b,m,t){return b===null?most(m,t):Math.max(0,(t||0)+(m||0)-(b||0))}
function counts(b,m,t){var o={},k;for(k in Object.assign({},t,m)){var n=count(b&&(b[k]||0),m[k],t[k]);if(n)o[k]=n}return o}
function bag(b,m,t){return b?t.filter(function(x){return m.indexOf(x)>-1||b.indexOf(x)<0}).concat(m.filter(function(x){return t.indexOf(x)<0&&b.indexOf(x)<0})):union(t,m)}
function fields(names){return function(b,m,t){var o=Object.assign({},t);names.forEach(function(n){o[n]=pick(b&&b[n],m[n],t[n])});return o}}
var task=function(b,m,t){var o=fields(['t','m'])(b,m,t);o.dd=pick(b&&b.dd,m.dd,t.dd,lastDay)||'';return o},
goal=function(b,m,t){var o=fields(['n','i','d','d0'])(b,m,t);o.p=pick(b&&b.p,m.p,t.p,function(x,y){return b?Math.max(0,Math.min(100,x+y-b.p)):most(x,y)});o.log=pick(b&&b.log,m.log,t.log,function(x,y){return union(y,x).sort(function(p,q){return kd(p)-kd(q)})});o.mx=pick(b&&b.mx,m.mx,t.mx,most);o.tk=!!(m.tk||t.tk);return o},
cap=function(b,m,t){return Object.assign({},t,{read:!!(m.read||t.read)})},
chal=function(b,m,t){return pick(b,m,t,function(x,y){return x.start===y.start?{start:x.start,done:x.done||y.done}:lastDay(x.start,y.start)===x.start?x:y})},
edited=function(f){return function(b,x){return f.some(function(k){return !same(b[k],x[k])})}};
/* two phones that never met may hold the same task or goal under different identities */
function meet(m,t,name,key){var u=by(m,key),L=t.filter(function(x){return !((' '+x[key]) in u)});return m.map(function(x){var y;if(t.some(function(z){return z[key]===x[key]}))return x;y=L.filter(function(z){return z[name].trim().toLowerCase()===x[name].trim().toLowerCase()})[0];if(!y)return x;L.splice(L.indexOf(y),1);x=Object.assign({},x);x[key]=y[key];return x})}
/* b, m, t: {s: state, g: goals that already paid out a token} */
function merge(B,M,T){var b=B&&B.s,m=M.s,t=T.s,o=Object.assign({},t),k,D=defaults(),n;
if(!b){m=Object.assign({},m,{tasks:meet(m.tasks,t.tasks,'t','u'),goals:meet(m.goals,t.goals,'n','c')})}
/* settings: the phone where something changed decides. On a first meeting the account does, unless it still has the default. */
for(k in Object.assign({},t,m))if(OWN.indexOf(k)<0)o[k]=m[k]===undefined?t[k]:t[k]===undefined?m[k]:b?pick(b[k],m[k],t[k]):same(t[k],D[k])?m[k]:t[k];
o.tasks=list('u',b&&b.tasks,m.tasks,t.tasks,task,edited(['t','m']));
o.goals=list('c',b&&b.goals,m.goals,t.goals,goal,edited(['n','p','log']));
o.caps=list('made',b&&b.caps,m.caps,t.caps,cap);
o.hist=counts(b&&b.hist,m.hist,t.hist);o.focus=counts(b&&b.focus,m.focus,t.focus);
COUNT.forEach(function(c){o[c]=count(b&&b[c],m[c],t[c])});
o.saved=map(b&&b.saved,m.saved,t.saved,function(){return true});
o.ref=map(b&&b.ref,m.ref,t.ref,fields(['i','r','n']));
o.ach=map(b&&b.ach,m.ach,t.ach,function(_,x,y){return lastDay(x,y)===x?y:x});
o.chs=map(b&&b.chs,m.chs,t.chs,chal,function(p,x){return !same(p,x)});
o.plan={};n=b&&b.plan||{};for(k in Object.assign({},t.plan,m.plan)){var L=list('u',b&&(n[k]||[]),m.plan[k]||[],t.plan[k]||[],fields(['t','m']));if(L.length)o.plan[k]=L}
o.skips=bag(b&&b.skips,m.skips,t.skips);o.interests=b?bag(b.interests,m.interests,t.interests):t.interests.length?t.interests:m.interests;
o.sess=pick(b&&b.sess,m.sess,t.sess,function(x,y){var seen=y.map(canon);return y.concat(x.filter(function(s){var i=seen.indexOf(canon(s));if(i>-1)seen[i]='';return i<0&&!(b&&b.sess.some(function(z){return same(z,s)}))})).sort(function(p,q){return kd(q.d||'1970-1-1')-kd(p.d||'1970-1-1')}).slice(0,20)});
/* the focus streak goes with its last day */
n=pick(b&&{n:b.fn,l:b.fl},{n:m.fn,l:m.fl},{n:t.fn,l:t.fl},function(x,y){return x.l===y.l?{n:most(x.n,y.n),l:x.l}:lastDay(x.l,y.l)===x.l?x:y});o.fn=n.n;o.fl=n.l;
o.seenIntro=most(m.seenIntro,t.seenIntro);o.onboarded=!!(m.onboarded||t.onboarded);
var tok=b?t.tokens+m.tokens-b.tokens:most(m.tokens,t.tokens),G=B?B.g:[];
if(b){
/* done on both phones before they met: it still counts once */
m.tasks.forEach(function(x){var y=by(t.tasks,'u')[' '+x.u],z=by(b.tasks,'u')[' '+x.u];if(!y||!x.dd||x.dd!==y.dd||z&&z.dd===x.dd)return;if(o.hist[x.dd]>1)o.hist[x.dd]--;if(lvT(y.m)==='Hard'&&o.ht)o.ht--});
CHL.forEach(function(c){var x=m.chs[c.id],y=t.chs[c.id],z=b.chs[c.id];if(x&&y&&x.done&&y.done&&x.start===y.start&&!(z&&z.done&&z.start===x.start)){o.chn=Math.max(0,o.chn-1);if(c.days===30)o.ch30=Math.max(0,o.ch30-1)}});
M.g.forEach(function(c){if(T.g.indexOf(c)>-1&&G.indexOf(c)<0){tok--;o.hg=Math.max(0,o.hg-1)}});
/* a token spent on a "missed" day comes back if the person was active on the other phone that day */
for(k in o.saved)if(!b.saved[k]){var mine=!!m.saved[k],yours=!!t.saved[k];if(mine&&yours)tok++;else if((mine?t:m).hist[k]>0){tok++;delete o.saved[k]}}}
o.tokens=tokN(tok);
return{s:o,g:union(T.g,M.g)}}

/* ---------- to and from the copy ---------- */
function pack(){stamp();var o=tidy(copy(S));HERE.forEach(function(k){delete o[k]});o.tasks.forEach(function(t){delete t.id;delete t.done});['goals','caps'].forEach(function(n){o[n].forEach(function(x){delete x.id})});return{v:1,s:o,g:LED.g.slice().sort()}}
/* everything is checked field by field, so both phones write it the same way */
function tidy(o){ahead=1728e5;try{o=clean(o)}finally{ahead=0}o.tokens=tokN(o.tokens);return o}
function read(p){var o=copy(p.s),d=dk(new Date());if(Array.isArray(o.tasks))o.tasks.forEach(function(t){if(t)t.done=t.dd===d});o=tidy(o);return{s:o,g:(Array.isArray(p.g)?p.g:[]).filter(function(c){return typeof c==='number'})}}
/* rev is saved together with the data, so it is always known which copies are already in it */
function put(n,rev){var id={},o=n.s;HERE.forEach(function(k){o[k]=S[k]});o.cm=rev;
S.tasks.forEach(function(t){id['t'+t.u]=t.id});S.goals.forEach(function(g){id['g'+g.c]=g.id});S.caps.forEach(function(c){id['c'+c.made]=c.id});
o.tasks.forEach(function(t){t.id=id['t'+t.u]||o.nid++;t.done=!!t.dd&&t.dd===dk(new Date())});o.goals.forEach(function(g){g.id=id['g'+g.c]||o.nid++;if(n.g.indexOf(g.c)>-1)g.tk=true});o.caps.forEach(function(c,i){c.id=id['c'+c.made]||'c'+c.made+'_'+i});
var q=quiet;quiet=true;S=o;LED.g=n.g;tokNote='';if(!rollover()){applyPlan();autoSave()}if(window.look)look();save();theme();render();quiet=q}

/* ---------- saving ---------- */
/* what this phone remembers.
   dev, n: this phone's name and how often it saved.
   rev, base: the copy it last agreed with.
   sent: copies on their way whose arrival isn't certain.
   own: whose data is on this phone, also after signing out.
   sv, cm: which state of the data this note belongs to. The data and this note are two files, so one can be older than the other after a crash or on a full phone. Then nothing is assumed, and both sides are joined without losing anything. */
var C=null;try{C=JSON.parse(DB.get('aera_cloud'))}catch(e){}
if(!C||!C.dev||!Array.isArray(C.sent)||!RAW||CORRUPT)C=fresh();if((S.sv||0)<(C.sv||0))unsure();
function fresh(){return{dev:newU()+newU(),n:0,rev:-1,base:null,sent:[],own:'',at:0,sv:0,cm:0}}
function unsure(){C.rev=-1;C.base=null;C.sent=[]}
function keep(){C.sv=S.sv||0;return DB.set('aera_cloud',JSON.stringify(C))}
var U=AeraShell.cloudUser(),busy=false,more=false,first=0,tm=0,lt=0,tries=0,state='',seq=0,jobs={},seenAt=0,since=0,leaving=false,joining=false;
function call(f,a,cb){var id=++seq;jobs[id]=cb;AeraShell[f].apply(AeraShell,[id].concat(a))}
SHELL.cloud=function(j){var o;try{o=JSON.parse(j)}catch(e){return}if(!o)return;var f=jobs[o.id];delete jobs[o.id];if(f)f(o)};
/* forgets whatever is still under way */
function halt(){clearTimeout(tm);clearTimeout(lt);jobs={};busy=more=leaving=joining=false;first=0;state=''}
function plain(p){return canon({v:1,s:p.s,g:p.g})}
function changed(){return !C.base||plain(pack())!==plain(C.base)}
/* waits until the person isn't in the middle of something that a new drawing would interrupt */
function idle(){var app=document.getElementById('app'),a=document.activeElement;return locked||!sheetKey()&&!menuOpen&&!photoBusy&&!stage.live()&&!(a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)&&app.contains(a))&&![].some.call(app.querySelectorAll('input[type=text],input[type=number],textarea'),function(e){return e.value!==e.defaultValue})}
function show(){var e=document.getElementById('acs');if(e)e.textContent=said()}
/* look: ask the account first, because another phone may have saved something */
function sync(look){if(joining||!U||!S.onboarded)return;if(busy){if(Date.now()-since<18e4)return;var l=leaving;halt();leaving=l}clearTimeout(tm);busy=true;since=Date.now();more=false;first=0;state='busy';show();if(look||C.rev<0||C.sent.length)pull(C.rev);else push()}
function pull(rev){call('cloudPull',[rev],function(o){if(o.k==='same'){if(rev<0){unsure();C.rev=0}else C.at=Date.now();seenAt=Date.now();keep();push()}else if(o.k==='row'){seenAt=Date.now();var t=open(o);if(t.why)fail(t.why);else land(t,o.rev)}else fail(o.k)})}
function open(o){var t=null;try{t=JSON.parse(o.data)}catch(e){}return !t||!t.s||typeof t.s!=='object'||!(t.v>0)?{why:'sealed'}:t.v>1?{why:'old'}:t}
function push(){if(saveErr){fail('full');return}if(!changed()){end();return}
var p=pack(),last=C.sent[C.sent.length-1];if(last&&plain(last)===plain(p))p=last;else{p.seen=Object.assign({},C.base&&C.base.seen);p.seen[C.dev]=++C.n;C.sent=C.sent.concat(p).slice(-3);if(!keep()){fail('full');return}}
call('cloudPush',[C.rev,JSON.stringify(p)],function(o){if(o.k==='saved'){settle(p,o.rev);end()}else if(o.k==='clash')pull(-1);else fail(o.k)})}
/* what both sides last agreed on, or null if that isn't certain. A copy that was on its way may have arrived after all. */
function common(t,rev){if((S.cm||0)!==(C.cm||0))return S.cm===rev?t:null;return C.sent.filter(function(x){return t.seen&&t.seen[C.dev]===x.seen[C.dev]})[0]||C.base}
/* a newer copy arrived */
function land(t,rev){if(!idle()){lt=setTimeout(land,700,t,rev);return}if(rollover())save();join(t,rev);push()}
function join(t,rev){var b=common(t,rev);put(merge(b&&read(b),read(pack()),read(t)),rev);if(!saveErr)settle(t,rev)}
function settle(p,rev){C.base=p;C.rev=rev;C.sent=[];C.own=U;C.cm=S.cm||0;C.at=Date.now();keep()}
function end(){busy=false;state='';tries=0;if(leaving){out();return}if(more)soon();else if(window.boardSoon)boardSoon();show()}
var WAIT=[10,20,60,120,300];
function fail(k){busy=false;if(leaving){out();return}if(k==='gone'){quit();later('You were signed out of your account. Your data is still on this phone. Sign in again to keep saving it.');return}
state=k;show();if((k==='offline'||k==='down')&&!document.hidden){clearTimeout(tm);tm=setTimeout(sync,WAIT[Math.min(tries++,WAIT.length-1)]*1000)}}
/* called after every change */
function soon(){if(!U||joining)return;if(busy){more=true;return}if(!first)first=Date.now();clearTimeout(tm);tm=setTimeout(sync,Date.now()-first>20000?0:5000);show()}
window.cloudSoon=soon;window.cloudOn=function(){return !!U};
document.addEventListener('visibilitychange',function(){if(!U)return;if(document.hidden){if(first)sync()}else if(Date.now()-seenAt>30000||state==='offline'||state==='down')sync(true)});

/* ---------- signing in and out ---------- */
var lost=false,WHY={offline:'AERA couldn’t get online. Check your internet and try again.',sealed:'This account’s copy can’t be opened by this version of AERA.',old:'Update AERA first. This account was last used with a newer version.'};
/* g: {user,email,name,photo} from Google. tell() moves the sign-in screen on: ask (whose data?), back (found a copy), new (first copy), empty (nothing to save yet), no (and why). Nothing on this phone changes before the account has answered. */
window.account={
start:function(g,tell){halt();U=g.user;joining=true;lost=!C.base||changed();
var no=function(k){account.drop();tell('no',WHY[k]||'AERA’s account service had a problem. Try again in a minute.')},
got=function(t,rev){var go=function(){enter(g,t,rev);tell(t?'back':S.onboarded?'new':'empty')};
if(!C.own||C.own===U||!S.onboarded){go();return}
/* this phone still holds what another account saved. answer(true): add it to this account. answer(false): remove it from this phone. */
account.answer=function(both){account.answer=null;if(!both)wipe();go()};tell('ask')};
call('cloudPull',[C.own===U?C.rev:-1],function(o){if(o.k==='same')got(null,0);else if(o.k==='row'){var t=open(o);if(t.why)no(t.why);else got(t,o.rev)}else no(o.k)})},
/* the person changed their mind */
drop:function(){account.answer=null;quit()},
/* would removing this phone's data lose something for good? */
unsaved:function(){return lost},
/* a reminder time from another phone. Each phone has to ask for its own permission. */
wants:function(){return S.rma&&!S.remind?S.rma:''},
merge:merge,pack:pack,read:read,plain:plain,sync:sync,get:function(){return C}};
function enter(g,t,rev){if(C.own!==U){unsure();S.cm=C.cm=0}C.own=U;joining=false;S.gm=str(g.email,120);
if(t&&!S.onboarded){var o=read(t);o.s.onboarded=true;put(o,rev);if(!saveErr)settle(t,rev)}else if(t){stamp();join(t,rev)}else if(C.rev<0)C.rev=0;
if(S.name==='Aera User'&&g.name)S.name=str(g.name,60);if(!S.photo&&/^data:image\//.test(g.photo||''))S.photo=g.photo;keep();save();render();
if(S.onboarded){busy=true;since=Date.now();state='busy';push()}}
/* everything personal goes, this phone's own settings stay */
function wipe(){DB.set('aera_undo','');var o=defaults();HERE.forEach(function(k){if(['tm','day','nid','vc','vok'].indexOf(k)<0)o[k]=S[k]});o.seenIntro=S.seenIntro;sndStop();plan=[];S=o;LED={g:[]}}
function quit(){halt();AeraShell.cloudOut();boardReset();U='';S.gm='';if(tab==='acct')tab='profile';save();render()}
function out(){quit();later('Signed out. Everything is still on this phone.')}
/* AERA was closed in the middle of signing in. If the data here never belonged to another account, that can simply go on. */
if(U&&C.own!==U){if(!C.own&&S.onboarded){C.own=U;keep()}else{AeraShell.cloudOut();U='';S.gm=''}}

/* ---------- earlier versions ---------- */
/* The account keeps one for each of the last three days on which something changed. Going back is an ordinary change, so other phones follow. What was there before stays on this phone and can be brought back. */
var olds=null,past=null;/* null: closed, 'wait', or the list */
function when(t){return new Date(t).toLocaleString(undefined,{weekday:'long',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}
function undo(){try{var u=JSON.parse(DB.get('aera_undo'));return u&&u.u===U&&u.p&&u.at?u:null}catch(e){return null}}
function rewind(t,back){if(!DB.set('aera_undo',JSON.stringify({u:U,at:Date.now(),p:pack()}))){toast('This phone’s storage is full. Free some space first.');return}olds=null;put(read(t),S.cm||0);render();soon();toast(back?'Everything is back.':'Done. You can undo this under Earlier versions.')}
function oldRows(){var u=undo(),L=Array.isArray(olds)?olds:[],row=function(v,t,s){return '<button class="set" data-a="gor" data-v="'+v+'"><span><span class="l">'+t+'</span>'+(s?'<small>'+s+'</small>':'')+'</span><span class="mute">Go back</span></button>'};
return olds===null?'':olds==='wait'?'<div class="set"><span class="mute">Looking…</span><span class="spin"></span></div>':(u?row('undo','Before you went back','As it was on '+when(u.at)):'')+L.map(function(v){return row(+v.rev,when(v.at*1000))}).join('')+(u||L.length?'':'<div class="set"><small>There is none yet. The first one appears after a day.</small></div>')}

/* ---------- what the screens say ---------- */
function ago(){var m=Math.round((Date.now()-C.at)/6e4),d=new Date(C.at);return !C.at?'Not saved yet':m<1?'Saved just now':m<60?'Saved '+m+' min ago':'Saved '+(dk(d)===dk(new Date())?'today at ':d.toLocaleDateString(undefined,{day:'numeric',month:'short'})+' at ')+d.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})}
function said(){return{busy:'Saving…',full:'This phone’s storage is full. Free some space so AERA can save.',offline:'Waiting for internet. Nothing is lost.',down:'The account service isn’t answering. I’ll keep trying.',sealed:'This account’s copy can’t be opened by this version of AERA.',old:'Update AERA to keep saving. Another phone has a newer version.',big:'There’s too much to save. Remove some old letters.'}[state]||(first&&changed()?'Saving…':ago())}
window.acctCard=function(){if(!AeraShell.googleReady())return '';return '<div class="grp">Account</div>'+(U?'<div class="list"><button class="set" data-a="nav" data-v="acct"><span><span class="l">'+esc(S.gm||'Google account')+'</span><small id="acs">'+said()+'</small></span><span class="mute">Open</span></button></div>':'<button class="g-card" data-a="gopn">'+GLOGO+'<span class="grow"><b>'+(C.own?'Sign in again':'Keep what you grow')+'</b><small>'+(C.own&&C.at?ago().replace('Saved','Last saved'):'Sign in with Google to save your tasks, goals and progress')+'</small></span>'+ic('arrow',20)+'</button>')};
window.acctScr=function(){var g=S.goals.length,l=S.caps.length,n=Object.keys(S.hist).length,b=ACH.filter(function(a){return S.ach[a.id]}).length,row=function(i,v,t){return '<div class="li"><div class="ico">'+ic(i)+'</div><span class="grow">'+t+'</span><b>'+v+'</b></div>'};
return '<div class="top"><h1>Account</h1><button class="x" data-a="nav" data-v="profile" aria-label="Back to profile">'+ic('x',22)+'</button></div><div class="g-hero"><span class="g-pic">'+(S.photo?'<img src="'+esc(S.photo)+'" alt="">':logo(30))+'</span><div class="grow"><b>'+esc(S.name)+'</b><small>'+esc(S.gm)+'</small><span class="g-st"><i></i><span id="acs" role="status">'+said()+'</span></span></div></div>'+
'<button class="btn full" data-a="gsy">Save now</button><h2>Safe in your account</h2><div class="list">'+row('check',S.tasks.length,'Tasks')+row('goals',g,'Goals')+row('progress',n,'Active days')+row('star',b,'Badges')+row('book',l,'Letters')+'</div><p class="mute sm-t">Your PIN, reminders and Vero’s chat stay on this phone.</p>'+
'<div class="list" style="margin-top:26px"><button class="set" data-a="gov" aria-expanded="'+!!olds+'"><span><span class="l">Earlier versions</span><small>One for each of the last three days you used AERA</small></span><span class="mute">'+(olds?'Hide':'Show')+'</span></button>'+oldRows()+'</div><div class="list"><button class="set" data-a="gou"><span><span class="l">Sign out</span><small>Your data stays on this phone and in your account</small></span></button><button class="set" data-a="gdl" style="color:#B3503F"><span><span class="l">Delete account</span><small>Removes the account and the copy in it</small></span></button></div>'};
var core=act;window.act=function(a,v){
if(a==='nav')olds=null;
if(a==='gov'){vib();if(olds){olds=null;render();return}olds='wait';render();call('cloudOld',[-1],function(o){if(olds!=='wait')return;olds=o.k==='old'&&Array.isArray(o.list)?o.list:null;if(!olds)toast(o.k==='offline'?'You’re offline. Try again in a moment.':'The account isn’t answering. Try again in a minute.');render()});return}
if(a==='gor'){vib();past=v;dlg={title:'Go back to this version?',body:'Your tasks, goals and progress will be as they were then, on every phone with this account. What you have now is kept, so you can undo it.',ok:'Go back',a:'gork',safe:1};render();return}
if(a==='gork'){vib();dlg=null;render();var u=past==='undo'&&undo();if(u){rewind(u.p,true);return}call('cloudOld',[+past],function(o){var t=o.k==='old'&&o.data?open(o):null;if(!t||t.why)toast(o.k==='offline'?'You’re offline. Try again in a moment.':o.k==='old'&&!o.data?'That version isn’t kept any more.':'That version can’t be opened.');else rewind(t)});return}
if(a==='gsy'){vib();if(busy)toast('Already saving…');else sync(true);return}
if(a==='gou'){vib();dlg={title:'Sign out?',body:'Your data stays on this phone, and the copy in your account stays too.',ok:'Sign out',a:'gouk',safe:1};render();return}
if(a==='gouk'){vib();dlg=null;tab='profile';render();leaving=true;if(!busy){if(changed()&&state!=='offline')sync();else out()}/* the last changes are saved first, but nobody has to wait long */setTimeout(function(){if(leaving)out()},6000);return}
if(a==='gdl'){vib();dlg={title:'Delete your account?',body:'Your AERA account and the copy of your data in it will be deleted for good. What’s on this phone stays here.',ok:'Delete account',a:'gdlk'};render();return}
if(a==='gdlk'){dlg=null;render();halt();busy=true;since=Date.now();state='busy';show();call('cloudErase',[],function(o){if(o.k==='erased'){U='';C=fresh();quit();keep();later('Your account and its copy are deleted.')}else if(o.k==='gone'){quit();later('Nothing was deleted, because you were signed out. Sign in again, then delete the account.')}else{fail(o.k);later('Nothing was deleted, because the account couldn’t be reached. Try again when you’re online.')}});return}
if(a==='rsok'){halt();if(U)AeraShell.cloudOut();boardReset();U='';DB.set('aera_undo','');core(a,v);C=fresh();keep();return}
core(a,v)};
if(U)setTimeout(sync,900,true);
})();
