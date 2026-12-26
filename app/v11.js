/* ===== AERA 1.1: Time Capsule + new content ===== */
(function(){
var draft={t:'',title:'',when:'3',date:''},view='',writing=false,arm='';
var base=defaults;window.defaults=function(){var d=base();d.caps=[];return d};
if(!Array.isArray(S.caps))S.caps=[];
var enc=function(s){return btoa(unescape(encodeURIComponent(s)))},dec=function(s){try{return decodeURIComponent(escape(atob(s)))}catch(e){return ''}};
var day=function(t){return new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})};
var iso=function(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)};
var tmr=function(){var d=new Date();d.setDate(d.getDate()+1);return d};
var caps=function(){return Array.isArray(S.caps)?S.caps:(S.caps=[])};
var ready=function(c){return Date.now()>=c.open};
var fin=function(){return S.goals.filter(function(g){return g.p>=100}).length};
var snap=function(){return{t:tot(),g:fin(),f:fmin(),s:streak()}};
function openAt(){if(draft.when==='d'){if(!draft.date)return 0;var p=draft.date.split('-');return new Date(+p[0],p[1]-1,+p[2]).getTime()}
var n=new Date(),d=new Date(n.getFullYear(),n.getMonth()+ +draft.when,1),last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();d.setDate(Math.min(n.getDate(),last));return d.getTime()}
var head=function(t,a){return '<div class="top"><h1>'+t+'</h1><button class="x" data-a="'+a+'" aria-label="Back">'+ic('x',22)+'</button></div>'};

function form(){var at=openAt();return head('Write to future you','tcback')+
'<input type="text" id="tct" maxlength="60" placeholder="Title (optional)" aria-label="Title" value="'+esc(draft.title)+'">'+
'<textarea id="tcx" class="tc-paper" maxlength="4000" aria-label="Your letter" placeholder="Dear future me, right now I am…">'+esc(draft.t)+'</textarea>'+
'<div class="grp">Open it in</div>'+seg('tcw',[['1','1 mo'],['3','3 mo'],['6','6 mo'],['12','1 yr'],['d','Date']],draft.when,'tcw')+
(draft.when==='d'?'<input type="date" id="tcd" class="tc-date" min="'+iso(tmr())+'" value="'+draft.date+'" aria-label="Opening date">':'')+
'<p class="mute sm-t">'+(at?'Seals until '+day(at)+'. You can’t read or edit it before then.':'Choose a date after today.')+'</p>'+
'<button class="btn full" data-a="tcseal">Seal capsule</button>'}

function letter(c){var now=snap(),b=c.snap||now,days=Math.max(0,Math.round((Date.now()-c.made)/864e5));
return head(esc(c.title||'Your letter'),'tcback')+'<div class="mute sm-t">Written '+day(c.made)+', '+days+' day'+(days===1?'':'s')+' ago</div>'+
'<div class="card tc-letter">'+esc(dec(c.body))+'</div><h2>Since you wrote</h2><div class="list">'+
[['Tasks completed',Math.max(0,now.t-b.t)],['Goals finished',Math.max(0,now.g-b.g)],['Focus time',fmt(Math.max(0,now.f-b.f))],['Streak then',b.s],['Streak now',now.s]].map(function(r){return '<div class="set"><span class="l">'+r[0]+'</span><b>'+r[1]+'</b></div>'}).join('')+'</div>'+del(c)}

function del(c){return '<button class="btn sm ghost'+(arm===c.id?' armed':'')+'" data-a="tcdel" data-v="'+c.id+'">'+(arm===c.id?'Tap again to delete':'Delete')+'</button>'}

/* list, form and letter are three screens */
window.capsKey=function(){return writing?'capsform':caps().some(function(c){return c.id===view&&ready(c)})?'capsletter':'caps'};
window.capsScr=function(){
if(writing)return form();
var c=caps().filter(function(x){return x.id===view})[0];if(c&&ready(c))return letter(c);
var L=caps().slice().sort(function(a,b){return a.open-b.open});
return head('Time Capsule','tcexit')+
(L.length?'':'<div class="card flat"><b>A letter only future you can open</b><p class="mute" style="margin:6px 0 0">Write it today, pick a date, and see how far you’ve come when it arrives.</p></div>')+
L.map(function(c){var r=ready(c),n=Math.ceil((c.open-Date.now())/864e5);return '<div class="card"><div class="row"><div class="ico">'+ic(r?'spark':'lock',22)+'</div><div class="grow"><b>'+esc(c.title||'Letter to future me')+'</b><div class="mute sm-t">'+(r?(c.read?'Opened':'Ready to open'):'Opens '+day(c.open)+', in '+n+' day'+(n===1?'':'s'))+'</div></div>'+(r?'<button class="btn sm" data-a="tcopen" data-v="'+c.id+'">'+(c.read?'Read':'Open')+'</button>':'')+'</div>'+'<div style="margin-top:10px;display:flex;gap:8px;justify-content:flex-end">'+del(c)+'</div>'+'</div>'}).join('')+
'<button class="btn full" data-a="tcnew">Write a letter</button>'};

window.capsEntry=function(key){
if(key!=='home')return '';
var n=caps().filter(function(c){return ready(c)&&!c.read}).length;
return '<div class="list" style="margin-top:12px"><button class="set" data-a="nav" data-v="caps"><span><span class="l">Time Capsule</span><small>'+(n?n+' ready to open':'Write to your future self')+'</small></span><span class="mute">Open</span></button></div>'};

var core=act;window.act=function(a,v){
if(a==='rsok'){draft={t:'',title:'',when:'3',date:''};writing=false;view=''}
if(a==='nav'&&v==='caps'){writing=false;view='';arm=''}
if(a.indexOf('tc')!==0)return core(a,v);
vib();
if(a!=='tcdel')arm='';
if(a==='tcnew'){writing=true}
else if(a==='tcback'){writing=false;view=''}
else if(a==='tcexit'){tab='home'}
else if(a==='tcw'){draft.when=v}
else if(a==='tcseal'){var at=openAt();if(!draft.t.trim()){toast('Write a few words first.');return}if(at<=Date.now()){toast('Choose a date after today.');return}
caps().push({id:'c'+Date.now(),title:draft.title.trim(),body:enc(draft.t.trim()),made:Date.now(),open:at,read:false,snap:snap()});draft={t:'',title:'',when:'3',date:''};writing=false;save();toast('Capsule sealed until '+day(at))}
else if(a==='tcopen'){caps().forEach(function(c){if(c.id===v&&ready(c)){c.read=true;view=v}});save()}
else if(a==='tcdel'){if(arm===v){S.caps=caps().filter(function(c){return c.id!==v});arm='';view='';save()}else arm=v}
render()};

document.addEventListener('input',function(e){var t=e.target;if(t.id==='tcx')draft.t=t.value;if(t.id==='tct')draft.title=t.value});
document.addEventListener('change',function(e){if(e.target.id==='tcd'){draft.date=e.target.value;render()}});

/* ---------- 1.1 content ---------- */
[['tc1','Dear future me','Seal your first time capsule','book',function(){return caps().length>=1}],['tc2','Long game','Seal a capsule for a year or more','star',function(){return caps().some(function(c){return c.open-c.made>=360*864e5})}],['tc3','Message received','Open a time capsule','spark',function(){return caps().some(function(c){return c.read})}],['tc4','Archivist','Keep five time capsules','goals',function(){return caps().length>=5}]].forEach(function(a){ACH.push({id:a[0],n:a[1],d:a[2],i:a[3],t:a[4]})});
/* letters from an account copy are outside data too */
var cl=window.clean;window.clean=function(R){R=cl(R);var n=function(v){v=+v;return isFinite(v)&&v>0?Math.round(v):0};
R.caps=(Array.isArray(R.caps)?R.caps:[]).filter(function(c){return c&&typeof c.body==='string'&&/^[A-Za-z0-9+/=]*$/.test(c.body)&&n(c.open)&&n(c.made)&&n(c.open)<864e13&&n(c.made)<864e13}).map(function(c,i){var s=c.snap||{};return{id:'c'+n(c.made)+'_'+i,title:String(c.title||'').slice(0,60),body:c.body,made:n(c.made),open:n(c.open),read:!!c.read&&Date.now()>=c.open,snap:{t:n(s.t),g:n(s.g),f:n(s.f),s:n(s.s)}}});return R};
P.lock='<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>';
render();
})();
