/* ===== Vero teaches how to connect the free online AI. Each step says what the person will see, and the key is tried before it is saved. ===== */
(function(){
var s='start',prev='back',err='',KEYS='https://console.groq.com/keys';/* s: start, back (from Groq), type, wait, ok */
var WHY={none:'I can’t see a key yet. On Groq, tap Copy next to your new key, then come back here.',bad:'Groq didn’t accept that key. Create a new one and copy it again.',offline:'I couldn’t reach Groq. Check your internet and try again.',blocked:'Groq doesn’t work on this connection. If you use a VPN, turn it off and try again.',down:'Groq had a problem. Wait a minute and try again.'};
function step(n,t,d,x,on,done){return '<li class="'+(on?'on':done?'ok':'')+'"><span class="n">'+(done?ic('check',16):n)+'</span><div class="grow"><b>'+t+'</b><small>'+d+'</small>'+(x||'')+'</div></li>'}
function top(t,d){return '<div class="vh"><span class="vface">'+veroSvg(s==='wait'?'think':'happy')+'</span><div class="grow"><b>'+t+'</b><small>'+d+'</small></div><button class="x" data-a="vx" aria-label="Close guide">'+ic('x',22)+'</button></div>'}
function list(t,L,i){return '<div class="gl '+i+'"><b>'+t+'</b><ul>'+L.map(function(x){return '<li>'+ic(i==='yes'?'check':'lock',16)+x+'</li>'}).join('')+'</ul></div>'}
window.guide={from:'',back:function(){s='back';err=''},key:function(k){VERO.show('guide');s='back';check(k)},html:function(){
if(s==='ok'){var cloud=AeraShell.veroMode()==='cloud',who=cloud?'CADRE’s server and its AI provider':'Groq';return top(cloud?'Online AI':'Your key works','One last question')+'<div class="vl gd"><h1>Let me go online?</h1><p class="mute">When you ask me something, I send what I need to '+who+' to write the answer.</p>'+list('Sent with each question',['Your message and our recent chat','Today’s tasks, your goals and streak','Your interests and free time'],'yes')+list('Never sent',['Letters and notes','Name, email and PIN'],'no')+(cloud?'':'<p class="mute">Groq’s free plan has a daily limit. When it runs out, I answer from this phone.</p>')+'</div><div class="gf"><button class="btn full" data-a="gon">Turn on online AI</button><button class="linkb" data-a="gno">Not now</button></div>'}
var away=s!=='start',mk=function(a,b,c){return '<span class="mk" aria-hidden="true">'+a+'<span class="mkb'+(c||'')+'">'+b+'<i></i></span></span>'};
return top('Make me smarter','Free, about 2 minutes')+(away?'<div class="gs" aria-hidden="true"><span><b>1</b>Sign in</span>'+ic('chev',16)+'<span><b>2</b>Create API Key</span>'+ic('chev',16)+'<span><b>3</b>Copy</span></div>':'')+
'<div class="vl gd">'+(away?'':'<p>I already help from this phone. With free online AI I can talk about anything, plan around your day and break down any goal.</p>')+'<ol>'+
step(1,'Open Groq and sign in','Groq is the free AI I’ll think with. Tap Continue with Google, or use your email. No card needed, but you must be 18 or older.',mk('<span>Sign in</span>','Continue with Google',' lt'),!away,away)+
step(2,'Tap Create API Key','You’ll see it on the API Keys page. Type AERA as the name and confirm.',mk('<span>API Keys</span>','Create API Key'),0,away)+
step(3,'Tap Copy','The key starts with gsk_ and is shown only once.',mk('<code>gsk_••••••••</code>','Copy'),0,away)+
step(4,'Come back and paste it','I’ll check it, then keep it encrypted on this phone.','',away)+'</ol></div>'+
'<div class="gf">'+(err?'<p class="gerr" role="alert">'+err+'</p>':'')+
(s==='wait'?'<button class="btn full" disabled><span class="spin"></span>Checking your key</button>':
s==='type'?'<input type="text" id="kin" placeholder="gsk_…" aria-label="Groq key" autocomplete="off" autocapitalize="off" spellcheck="false" data-enter="gsend"><button class="btn full" data-a="gsend">Connect</button><button class="linkb" data-a="ghave">Paste it instead</button>':
s==='back'?'<button class="btn full" data-a="gpaste">Paste my key</button><div class="row"><button class="linkb grow" data-a="gopen">Open Groq again</button><button class="linkb grow" data-a="gtype">Type it instead</button></div>':
'<button class="btn full" data-a="gopen">Open Groq</button><button class="linkb" data-a="ghave">I already have a key</button>')+'</div>'}};
function to(x){s=x;err='';VERO.draw()}
function check(k){prev=s;to('wait');AeraShell.veroCheck(k)}
SHELL.key=function(r){if(r==='ok'){S.gd=0;save();vib();to('ok');return}if(s!=='wait')return;s=prev;err=WHY[r]||WHY.down;VERO.draw()};
var core=act;window.act=function(a,v){
if(a==='vg'){vib();s=AeraShell.veroMode()?'ok':'start';err='';VERO.show('guide');return}
if(a==='gopen'){if(S.tm.run&&!S.tm.isb){toast('Leaving AERA now would end your focus session. Finish it first.');return}vib();S.gd=Date.now();save();to('back');AeraShell.openUrl(KEYS);return}
if(a==='ghave'){to('back');return}
if(a==='gtype'){to('type');document.getElementById('kin').focus();return}
if(a==='gpaste'){vib();check('');return}
if(a==='gsend'){var k=document.getElementById('kin').value.trim();if(!/^gsk_\w{20,200}$/.test(k)){err='A Groq key starts with gsk_ and is about 56 characters long. Check that all of it is there.';VERO.draw();document.getElementById('kin').value=k;return}check(k);return}
if(a==='gon'){vib();VERO.online();return}
if(a==='gno'){veroClose();return}
return core(a,v)};
})();
