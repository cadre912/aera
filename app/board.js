/* ===== Leaderboard. Nobody is on it until they join. Everyone sees garden names and points. Friends, added with a code, also see first names. =====
   The rules live on the server (supabase/migrations/…_board.sql), and so does the clock: points come from focus sessions that the server timed itself.
   The phone only says when one starts and when it is finished. It never sends numbers, so finished tasks or a changed clock bring nothing. */
(function(){
/* The server only knows numbers, so nobody can write anything on the public board. The order of these words must never change. */
var ADJ='Quiet,Brave,Gentle,Golden,Silver,Sunny,Misty,Early,Steady,Happy,Lucky,Calm,Bright,Swift,Kind,Bold,Clever,Cosy,Dewy,Fresh,Glowing,Hopeful,Humble,Jolly,Leafy,Lively,Mellow,Merry,Mossy,Noble,Patient,Peaceful,Playful,Proud,Radiant,Restful,Rising,Rosy,Serene,Shining,Snowy,Sparkling,Starry,Sturdy,Tender,Tidy,Warm,Wise'.split(','),
NOUN='Fern,Cedar,Maple,Willow,Birch,Oak,Pine,Aspen,Hazel,Olive,Lotus,Lily,Daisy,Poppy,Tulip,Iris,Clover,Ivy,Moss,Sage,Mint,Basil,Thyme,Aloe,Cactus,Bamboo,Bonsai,Orchid,Violet,Lupin,Lavender,Magnolia,Jasmine,Marigold,Sunflower,Bluebell,Foxglove,Snowdrop,Acorn,Seedling,Sapling,Meadow,Orchard,Petal,Blossom,Juniper,Heather,Laurel'.split(',');
function nick(n){n=Math.max(0,Math.floor(+n)||0);return ADJ[n%48]+' '+NOUN[Math.floor(n/48)%48]+' '+(Math.floor(n/2304)+1)}
function ord(n){var v=n%100;return n+(v>10&&v<14?'th':['th','st','nd','rd'][n%10]||'th')}
function many(n){return n.toLocaleString()}

/* ---------- the week, on the person's own calendar ---------- */
function iso(d){var z=function(n){return('0'+n).slice(-2)};return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())}
function week(){var n=new Date();return iso(new Date(n.getFullYear(),n.getMonth(),n.getDate()-(n.getDay()+6)%7))}
function first(){return S.name&&S.name!=='Aera User'?S.name.trim().split(/\s+/)[0].slice(0,24):''}
function left(){var n=7-(new Date().getDay()+6)%7;return n===1?'Last day':n+' days left'}

/* ---------- asking the server ---------- */
/* u: whose board this is. d: the last answer. at: when it came. sent: what the server knows. run: the session it is timing. fin: a finished one that it hasn't confirmed yet. */
var B=null,busy=0,more=false,seq=0,jobs={},trouble='',view='all',rise=true,gone=null;
try{B=JSON.parse(DB.get('aera_board'))}catch(e){}if(!B||!B.u||B.u!==AeraShell.cloudUser())B=none();B.run=null;/* a session never survives a restart */
function none(){return{u:'',d:null,at:0,sent:'',run:null,fin:null}}
function keep(){DB.set('aera_board',JSON.stringify(B))}
function isIn(){return !!(B.d&&B.d.in)}
function mine(){return{week:week(),name:first()}}
/* The name only leaves the phone once the person has joined. undo: puts back what was shown before the answer came. */
function send(op,x,then,undo){var calm=op==='see'||op==='start';if(!cloudOn())return;if(busy&&Date.now()-busy<6e4){if(calm)more=true;else toast('One moment…');if(undo)undo();return}
var me=isIn()||op==='join'?mine():{week:week()},fin=isIn()&&B.fin,id=++seq,u=AeraShell.cloudUser();busy=Date.now();more=false;x=x||{};
jobs[id]=function(o){busy=0;if(u!==AeraShell.cloudUser())return;trouble='';var d=o.d;
if(o.k!=='board'||!d||typeof d!=='object'){trouble=o.k==='offline'?'offline':'down';if(undo)undo();if(o.k==='gone')account.sync(true);draw();if(!calm)toast(o.k==='offline'?'You’re offline. Try again in a moment.':'The leaderboard isn’t answering. Try again in a minute.');return}
if(!isIn()&&d.in)rise=true;if(x.off&&isIn()&&d.in&&d.week===B.d.week)d.top=B.d.top.concat(d.top.filter(function(y){return !B.d.top.some(function(z){return z[0]===y[0]})}));
B={u:u,d:d,at:Date.now(),sent:d.in?JSON.stringify(me):'',run:d.in?B.run:null,fin:d.in&&B.fin&&!(fin&&fin.run===B.fin.run)?B.fin:null};keep();if(then)then(d);draw();
if(d.got>0)toast('+'+many(d.got)+' points. You’re '+ord(d.me.r)+' of '+many(d.all)+' this week.');if(more)soon()};
AeraShell.cloudBoard(id,JSON.stringify(Object.assign({op:op},me,fin?{fin:fin}:{},x)))}
SHELL.board=function(j){var o;try{o=JSON.parse(j)}catch(e){return}if(!o)return;var f=jobs[o.id];delete jobs[o.id];if(f)f(o)};
/* called whenever the account has been saved. Sends only what the server doesn't know yet. */
function soon(){if(!cloudOn())return;start();if(!busy&&(B.u!==AeraShell.cloudUser()||isIn()&&(B.fin||JSON.stringify(mine())!==B.sent)))send('see')}
/* Tells the server that a session is running. Offline it tries again, and then only the minutes that are left can count. */
function on(){return cloudOn()&&isIn()&&S.tm.run&&!S.tm.isb}
function start(){var e=S.tm.end,m=Math.floor((e-Date.now()+5000)/6e4);if(!on()||B.run||m<5)return;send('start',{mins:Math.min(240,m)},function(d){if(d.run&&on()&&S.tm.end===e){B.run={id:d.run,end:e};keep()}tell()})}
var won=finishTm,lost=failTm;
window.finishTm=function(){won();if(B.run){B.fin={run:B.run.id,day:iso(new Date(B.run.end))};B.run=null;keep();soon()}};
window.failTm=function(m){lost(m);if(B.run){B.run=null;keep()}};
setInterval(function(){if(on()&&!B.run)start()},20000);
/* one line on the focus screen: does this session count? */
function note(){return !on()||S.tm.dur<5?'':B.run?'Counts for the leaderboard':trouble?'Offline, so it doesn’t count for the leaderboard yet':'Telling the leaderboard…'}
function tell(){var e=document.getElementById('lbt');if(e)e.textContent=note()}
window.boardNote=function(){return on()?'<div class="mute xs-t lb-c" id="lbt" style="margin:-4px 0 14px">'+note()+'</div>':''};
window.boardSoon=soon;
/* a different account, or none */
window.boardReset=function(){B=none();busy=0;more=false;jobs={};trouble='';view='all';keep()};
/* never while a friend's code is being typed */
function draw(){tell();var e=document.getElementById('lbf'),s=document.getElementById('lbs');if(s)s.textContent=line();if(tab==='board'&&!(e&&(e.value||e===document.activeElement)))render()}

/* ---------- drawing ---------- */
/* a small plant for every person. It grows with the week's points, and pot, leaves and flower follow from the garden name. */
function sprig(n,p){var k=Math.imul((n|0)+1,2654435761)>>>0,L=['#A9C58F','#8FB58C','#B7C77F','#86B39B'][k%4],P=[['#D9B46C','#BF984F'],['#CE8564','#B26B4B'],['#7E9FB8','#65869F'],['#A98BB0','#8E7096'],['#DCCFB4','#C2B395'],['#6FA08A','#578873']][(k>>>3)%6],F=['#F4D58D','#F2B7A6','#E8C9E2','#FBF3DD','#F0A868'][(k>>>7)%5],g=Math.min(1,p/450),h=9+g*32,top=58-h,N=Math.round(2+g*5),s='',i,d,y,z;
if(p>0){s='<path d="M30 62Q'+(k&16?34:26)+' '+(60-h/2).toFixed(1)+' 30 '+top.toFixed(1)+'" stroke="'+L+'" stroke-width="2.6" stroke-linecap="round" fill="none"/>';
for(i=0;i<N;i++){d=i%2?1:-1;y=(60-h*(.2+.66*i/N)).toFixed(1);z=(4+h*.13)*(1-i/(N+4)*.5);s+='<ellipse cx="'+(30+d*z).toFixed(1)+'" cy="'+y+'" rx="'+z.toFixed(1)+'" ry="'+(z*.44).toFixed(1)+'" transform="rotate('+d*-26+' 30 '+y+')" fill="'+L+'"/>'}
if(p>=300){for(i=0;i<6;i++)s+='<ellipse cx="30" cy="'+(top-6.5).toFixed(1)+'" rx="3.4" ry="5.6" transform="rotate('+i*60+' 30 '+top.toFixed(1)+')" fill="'+F+'"/>';s+='<circle cx="30" cy="'+top.toFixed(1)+'" r="3.4" fill="#5C4B3A"/>'}
else s+='<ellipse cx="30" cy="'+(top-1).toFixed(1)+'" rx="3.200" ry="4.600" fill="'+L+'"/>'}
return '<svg class="lb-v" viewBox="0 0 60 84" aria-hidden="true"><ellipse cx="30" cy="61" rx="13" ry="2.600" fill="#5C4B3A"/>'+s+'<path d="M17 64h26l-3 15a4 4 0 0 1-4 3H24a4 4 0 0 1-4-3z" fill="'+P[0]+'"/><path d="M17.600 67h24.800l-.7 3.500H18.300z" fill="'+P[1]+'"/><rect x="14" y="60.500" width="32" height="6.500" rx="3.200" fill="'+P[0]+'"/></svg>'}
function rays(){var i,s='';for(i=0;i<16;i++)s+='<path d="M0 0L-'+(8+i%3*5)+' -210H'+(8+i%3*5)+'Z" transform="rotate('+i*22.5+')"/>';return '<svg class="lb-r" viewBox="-210 -210 420 420" aria-hidden="true"><defs><radialGradient id="lbg" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="205"><stop offset=".08" stop-color="#F1DCA7" stop-opacity="0"/><stop offset=".36" stop-color="#F1DCA7" stop-opacity=".32"/><stop offset="1" stop-color="#F1DCA7" stop-opacity="0"/></radialGradient></defs><g fill="url(#lbg)">'+s+'</g></svg>'}
function rank(L,i){while(i&&L[i-1][1]===L[i][1])i--;return i+1}
function who(x){return x[0]===(B.d&&B.d.me&&B.d.me.n)?'You':x[2]?esc(String(x[2]).slice(0,24)):nick(x[0])}
/* the three best. A place that nobody has yet waits with an empty pot. */
function podium(L,note,sample){var r=rise;rise=false;return '<div class="lb-h'+(r?' nw':'')+(sample?' sm':'')+'">'+rays()+(note?'<div class="lb-t">'+note+'</div>':'')+'<div class="lb-3" role="list">'+[1,0,2].map(function(i){var x=L[i];return '<div class="lb-p p'+(i+1)+(x&&who(x)==='You'?' me':'')+'" role="listitem">'+sprig(x?x[0]:i,x?x[1]:0)+'<div class="lb-b"><strong>'+(x&&!sample?rank(L,i):i+1)+'</strong>'+(sample?'':x?'<span>'+who(x)+'</span><small>'+many(x[1])+'</small>':'<span>Free place</span>')+'</div></div>'}).join('')+'</div></div>'}
function row(x,n,fr){var y=who(x)==='You';return '<div class="lb-i'+(y?' me':'')+'"><b class="lb-n">'+(n||'–')+'</b>'+sprig(x[0],x[1])+'<span class="grow"><b>'+who(x)+'</b>'+(y&&!fr?'<small>'+nick(x[0])+'</small>':'')+'</span><b class="lb-q">'+many(x[1])+'</b>'+(fr&&!y?'<button class="x" data-a="lbx" data-v="'+x[0]+'" aria-label="Remove '+who(x)+'">'+ic('x',18)+'</button>':'')+'</div>'}
/* how the person is doing, in one line */
function line(){var d=B.d,m=d&&d.me;return !isIn()?'See how your week compares. Only if you want to.':!m.r||d.week!==week()?'Finish a focus session to get your first points this week.':ord(m.r)+' of '+many(d.all)+' this week, with '+many(m.p)+' points'}
function near(L,m){for(var i=L.length-1,b=null;i>=0;i--)if(L[i][1]>m.p){b=i;break}return b===null||b===undefined?'':many(L[b][1]-m.p+1)+' more points for '+ord(rank(L,b))+' place'}
function when(){var m=Math.round((Date.now()-B.at)/6e4);return m<2?'a moment ago':m<60?m+' min ago':m<2880?Math.round(m/60)+' h ago':Math.round(m/1440)+' days ago'}
function top(){return '<div class="top"><h1>Leaderboard</h1><button class="x" data-a="nav" data-v="progress" aria-label="Back to Progress">'+ic('x',22)+'</button></div>'}
function fact(i,t,s){return '<div class="li"><div class="ico">'+ic(i)+'</div><span class="grow"><b>'+t+'</b><span class="mute sm-t" style="display:block">'+s+'</span></span></div>'}
/* before joining */
function invite(){var on=cloudOn();return top()+podium([[7,640],[31,900],[12,420]],'',true)+'<h2 class="lb-c">Grow side by side</h2><p class="lb-c mute">A new round starts every Monday, and everyone starts from zero.</p><div class="list">'+
fact('focus','Only real focus counts','1 point for each minute of a finished session, timed by our server. Ticking off tasks brings nothing, so nobody can tap their way up.')+fact('lock','Others see a garden name','Like '+nick(4177)+', and your points. Never your tasks, goals or real name.')+fact('profile','Friends, if you like','Swap codes to see each other, with first names.')+'</div>'+
(trouble?'<p class="lb-c mute" role="status">'+(trouble==='offline'?'You’re offline. Joining needs the internet.':'The leaderboard isn’t answering right now.')+'</p>':'')+
(on?'<button class="btn full" data-a="lbj"'+(busy?' disabled':'')+'>Join the leaderboard</button>':'<button class="btn full gg" data-a="gopn">'+GLOGO+'Sign in with Google</button>')+'<p class="lb-c mute sm-t" style="margin-top:14px">'+(on?'You can leave any time. That removes everything about you.':'The leaderboard needs an account. Joining is still your choice after that.')+'</p>'+END}
/* while the first answer is on its way */
function wait(){return top()+'<div aria-busy="true" aria-label="Loading the leaderboard"><div class="lb-s" style="height:290px;border-radius:26px;margin-bottom:22px"></div>'+[0,1,2].map(function(i){return '<div class="lb-s" style="height:52px;margin-bottom:12px;width:'+(100-i*14)+'%"></div>'}).join('')+'</div>'}
window.boardScr=function(){var d=B.d,m,L,h,F,i;if(!d&&busy&&cloudOn())return wait();if(!isIn())return invite();m=d.me;F=view==='fr';
L=F?d.friends.concat([[m.n,m.p]]).sort(function(a,b){return b[1]-a[1]}):d.top;var old=d.week&&d.week!==week();
h=top()+seg('lb',[['all','Everyone'],['fr','Friends']],view,'lbv')+podium(L,'<span>'+(old?'Last round':'This week')+'</span><span>'+(old?'A new one has started':left())+'</span>');
h+='<div class="lb-m"><b>'+(m.r?F?L.length>1?'You’re '+ord(rank(L,L.findIndex(function(x){return x[0]===m.n})))+' of '+L.length:'Bring a friend':d.all===1?'You’re the first one here':'You’re '+ord(m.r)+' of '+many(d.all):'You’re in')+'</b><span>'+(!m.r?'Finish a focus session to get your first points.':F&&L.length<2?'It’s more fun side by side.':near(L,m)||(m.r===1?F||d.all>1?'Nobody is ahead of you.':'Others join in as the week goes on.':many(m.p)+' points'))+'</span>'+(m.r?'':'<button class="btn sm" style="margin-top:12px" data-a="nav" data-v="focus">Start focusing</button>')+'</div>';
/* friends are all listed, so each of them can be removed */if(L.length>(F?1:3)){h+='<div class="lb-l">';for(i=F?0:3;i<L.length;i++)h+=row(L[i],L[i][1]?rank(L,i):0,F);h+='</div>'}
if(!F&&d.all>L.length&&L.length<1000&&!old)h+='<button class="btn ghost full" data-a="lbm"'+(busy?' disabled':'')+'>Show more</button>';
if(!F&&!L.some(function(x){return x[0]===m.n}))h+=(L.length>3?'<div class="lb-g" aria-hidden="true"></div>':'')+'<div class="lb-l">'+row([m.n,m.p],m.r)+'</div>';
if(trouble)h+='<p class="lb-c mute sm-t" role="status">'+(trouble==='offline'?'You’re offline.':'The leaderboard isn’t answering right now.')+' This is from '+when()+'.</p>';
if(F)h+='<h2>Add a friend</h2><div class="card"><div class="row"><span class="grow"><span class="mute sm-t">Your code</span><b class="lb-k" aria-label="'+m.c.split('').join(' ')+'">'+code(m.c)+'</b></span><button class="btn sm" data-a="lbi">Share</button></div><div class="sep" style="margin:16px 0"></div><label class="mute sm-t" for="lbf">A friend’s code</label><div class="row" style="margin-top:6px"><input type="text" id="lbf" class="grow" placeholder="ABCD-EFGH" maxlength="12" autocapitalize="characters" autocomplete="off" spellcheck="false" data-enter="lba"><button class="btn sm" data-a="lba">Add</button></div></div><p class="mute sm-t">You’ll both see each other. '+(m.f?'Friends see you as '+esc(m.f)+', the first name in your profile.':'Add your name in Profile, so friends know who you are.')+'</p><button class="lb-u" data-a="lbo">Get a new code</button>'+END;
else h+='<h2>You on the board</h2><div class="list"><button class="set" data-a="lbn"><span><span class="l">'+nick(m.n)+'</span><small>Your garden name. Others see only this and your points.</small></span><span class="mute">Change</span></button>'+(d.last?'<div class="set"><span><span class="l">Last week</span><small>'+ord(d.last.r)+' of '+many(d.last.of)+', with '+many(d.last.p)+' points</small></span></div>':'')+'<button class="set" data-a="lbq"><span><span class="l">Leave the leaderboard</span><small>Removes everything about you there</small></span></button></div><p class="mute sm-t">1 point for each minute of a finished focus session, and 20 for every day with at least 10 minutes. Up to 3 hours a day count, because rest matters too. Our server times each session, so stay online while you focus. Ticking off tasks brings no points.</p>'+END;
return h};
var END='<div class="lb-z"></div>';function code(c){return c.slice(0,4)+'-'+c.slice(4)}
/* the way in from Progress and Profile */
window.boardCard=function(){if(!AeraShell.googleReady())return '';var m=isIn()?B.d.me:null;return '<button class="g-card lb-e" data-a="nav" data-v="board">'+sprig(m?m.n:7,m?Math.max(1,m.p):640)+'<span class="grow"><b>Leaderboard</b><small id="lbs">'+line()+'</small></span>'+ic('arrow',20)+'</button>'};
window.boardRow=function(){if(!AeraShell.googleReady())return '';return '<button class="set" data-a="nav" data-v="board"><span class="l">Leaderboard</span><span class="mute">'+(isIn()?B.d.me.r&&B.d.week===week()?ord(B.d.me.r):'No points yet':'Off')+'</span></button>'};
window.board={get:function(){return B},nick:nick,mine:mine,words:[ADJ,NOUN]};

/* ---------- what the buttons do ---------- */
var core=act;window.act=function(a,v){
if(a==='nav'&&v==='board'){rise=true;trouble='';core(a,v);send('see');return}
if(a==='lbj'){vib();send('join',{},function(){toast('You’re in, '+nick(B.d.me.n)+'.')});draw();return}
if(a==='lbv'){vib();view=v;rise=true;render();return}
if(a==='lbn'){vib();send('nick',{},function(d){toast('You’re '+nick(d.me.n)+' now.')});return}
if(a==='lbi'){vib();AeraShell.shareCode(B.d.me.c);return}
if(a==='lba'){var e=document.getElementById('lbf'),c=e.value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length!==8){e.focus();toast('A code has 8 letters and numbers.');return}vib();e.blur();var had=B.d.friends.length;
send('add',{with:c},function(d){if(d.no){toast({code:'Nobody has that code. Check it and try again.',self:'That’s your own code.',full:'One of you already has 50 friends.'}[d.no]||'That didn’t work.');return}e.value='';rise=true;toast(d.friends.length>had?'You see each other now.':'You’re already friends.')});return}
if(a==='lbx'){vib();gone=+v;var f=B.d.friends.filter(function(x){return x[0]===gone})[0];if(!f)return;dlg={title:'Remove '+(f[2]||nick(f[0]))+'?',body:'You won’t see each other in Friends any more.',ok:'Remove',a:'lbxk'};render();return}
/* gone at once, and back if the server can't be reached */
if(a==='lbxk'){var was=B.d.friends;B.d.friends=was.filter(function(x){return x[0]!==gone});dlg=null;send('drop',{who:gone},null,function(){if(B.d)B.d.friends=was});render();return}
if(a==='lbm'){vib();send('see',{off:B.d.top.length});draw();return}
if(a==='lbo'){vib();dlg={title:'Get a new code?',body:'Your old code stops working. Your friends stay.',ok:'New code',a:'lbok',safe:1};render();return}
if(a==='lbok'){dlg=null;render();send('code',{});return}
if(a==='lbq'){vib();dlg={title:'Leave the leaderboard?',body:'Your points, your garden name and your friends there are removed. Your tasks and goals stay as they are.',ok:'Leave',a:'lbqk'};render();return}
if(a==='lbqk'){dlg=null;render();send('leave',{},function(){view='all';toast('You’ve left the leaderboard.')});return}
core(a,v);if(a==='fs')start()};
document.addEventListener('visibilitychange',function(){if(!document.hidden&&tab==='board'&&Date.now()-B.at>30000)send('see')});
})();
