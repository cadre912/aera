/* Reminders: works out the next two weeks of notifications and hands them to Android. If AERA isn't opened for two weeks it goes quiet by itself. */
(function(){
var LINES=['What’s worth doing with the time you have today?','One small thing is enough.','A few quiet minutes can move a goal along.','Your plant is ready when you are.','Pick one task and start there.','A better you, every day.','Got ten minutes? That counts.'];
function at(day,h,m){var d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate()+day,h,m).getTime()}
window.remList=function(){var L=[],now=Date.now(),i,t=(S.remind||'').split(':'),did=hc(new Date())>0;if(!S.remind||!S.onboarded)return L;
for(i=0;i<14;i++)L.push({id:'day',at:at(i,+t[0],+t[1]),t:'AERA',b:LINES[(new Date(at(i,12,0)).getDate()+i)%LINES.length]});
/* tomorrow's nudge only makes sense once today counts */
if(S.nst&&streak()>0)L.push({id:'streak',at:at(did?1:0,20,0),t:'Keep your '+streak()+'-day streak',b:'One task before bed is all it takes.'});
if(S.nca)(S.caps||[]).forEach(function(c){if(!c.read)L.push({id:c.id,at:c.open+9*36e5,t:'A letter from past you',b:'Your Time Capsule is ready to open.'})});
return L.filter(function(x){return x.at>now}).sort(function(a,b){return a.at-b.at}).slice(0,60)};
var last='',tm=0,test=0,want=false;function push(){var L=remList(),j;if(test>Date.now())L.unshift({id:'test',at:test,t:'AERA',b:'It works. This is how a reminder looks.'});j=JSON.stringify(L);if(j!==last){last=j;AeraShell.plan(j)}}
window.remSync=function(){clearTimeout(tm);tm=setTimeout(push,400)};
/* What can still keep a reminder from arriving. on: allowed at all, exact: to the minute, held: stopped in the background, maker: some phones stop apps that are swiped away, and their alarms with them. */
function state(){try{return JSON.parse(AeraShell.notifyState())}catch(e){return{on:true,exact:true,held:false,maker:''}}}
var STOPS=/xiaomi|redmi|poco|oppo|realme|oneplus|vivo|iqoo|huawei|honor|tecno|infinix|itel|asus|samsung/,exact=state().exact;
document.addEventListener('visibilitychange',function(){if(document.hidden){push();return}
if(want&&AeraShell.canNotify()){want=false;SHELL.notify(true)}
var x=state();if(x.exact!==exact){exact=x.exact;last='';remSync();if(exact&&S.remind)toast('Done. Reminders now come right on time.')}if(tab==='profile'&&S.remind&&!document.activeElement.matches('input'))render()});
/* rma: the time this person likes. It moves with the account, while each phone asks for its own permission. */
SHELL.notify=function(ok){S.rmq=1;if(ok){S.remind=S.rma=S.remind||S.rma||'09:00';/* new phones need a second yes for alarms to the minute */if(state().exact)later('Reminders are on, every day at '+clock(S.remind)+'.');else dlg={title:'Reminders are on',body:'Every day at '+clock(S.remind)+'. Android may still bring them late. Allow alarms for AERA, and they come right on time.',ok:'Allow',no:'Not now',a:'rmx',safe:1}}else{S.remind='';want=true;dlg={title:'Android is blocking reminders',body:'Allow notifications for AERA in the settings, then come back. Your reminders turn on by themselves.',ok:'Open settings',a:'rmo',safe:1}}save();render()};
function clock(t){var p=t.split(':');return new Date(2020,0,1,+p[0],+p[1]).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})}
function fix(a,l,s,b){return '<button class="set" data-a="'+a+'"><span><span class="l">'+l+'</span><small>'+s+'</small></span><span class="mute">'+b+'</span></button>'}
window.remCard=function(){var x=state();return '<div class="grp">Notifications</div><div class="list">'+swRow('rmt','Reminders','A gentle nudge, made on your phone',!!S.remind)+(S.remind?'<label class="set"><span class="l">Daily reminder</span><input type="time" id="rmh" value="'+esc(S.remind)+'" aria-label="Daily reminder time"></label>'+swRow('rms','Streak nudge','At 8 pm, only if nothing is done yet',S.nst)+swRow('rmc','Time Capsule','When a letter is ready to open',S.nca)+
(x.exact?'':fix('rmx','Right on time','Without this, Android can bring reminders 10 minutes late or more','Allow'))+
(x.held?fix('rmb','Android has stopped AERA in the background','Reminders can’t arrive until you allow it','Allow'):STOPS.test(x.maker)?fix('rmb','Nothing arrives?','Your phone can stop apps you swipe away. Let AERA run in the background or start by itself.','Open'):'')+
fix('rmz','Send a test',x.exact?'It comes 10 seconds later, even if you leave AERA':'See how a reminder looks','Send'):'')+'</div>'};
/* offered once, after the first finished task */
window.remOffer=function(){return S.remind||S.rmq||!tot()?'':'<div class="note"><div class="grow"><b>Want a gentle nudge each day?</b><div class="mute sm-t" style="margin:2px 0 12px">At '+clock(S.rma||'09:00')+', made on your phone. You can change it in Profile.</div><div class="row"><button class="btn sm" data-a="rmt">Remind me</button><button class="btn sm ghost" data-a="rmn">No thanks</button></div></div></div>'};
var core=act;window.act=function(a,v){
if(a==='rmt'){vib();if(S.remind){S.remind=S.rma='';save();render()}else AeraShell.askNotify();return}
if(a==='rmn'){vib();S.rmq=1;save();render();return}
if(a==='rmo'||a==='rmx'||a==='rmb'){vib();dlg=null;render();AeraShell.notifyFix({rmo:'on',rmx:'exact',rmb:'held'}[a]);return}
if(a==='rmz'){vib();if(state().exact){test=Date.now()+1e4;push();toast('Your test comes in 10 seconds. You can leave AERA meanwhile.')}else{AeraShell.note('test','AERA','It works. This is how a reminder looks.');toast('Sent. Look at the top of your screen.')}return}
if(a==='rms')S.nst=!S.nst;if(a==='rmc')S.nca=!S.nca;core(a,v)};
document.addEventListener('change',function(e){if(e.target.id==='rmh'&&/^\d\d:\d\d$/.test(e.target.value)){S.remind=S.rma=e.target.value;save();toast('AERA will remind you every day at '+clock(S.remind)+'.')}});
if(S.remind&&(!/^\d\d:\d\d$/.test(S.remind)||!AeraShell.canNotify()))S.remind='';remSync();
})();
