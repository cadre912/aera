/* What's new, and the switch back to the 1.0 look */
(function(){
var NEW=NAVS.slice(),OLD=[['home','Home'],['goals','Goals'],['discover','Discover'],['focus','Focus'],['progress','Progress'],['profile','Profile']];
function look(){var old=!!S.classic;document.getElementById('modern').disabled=old;document.documentElement.classList.toggle('classic',old);NAVS=old?OLD:NEW;navBuilt=false}window.look=look;
window.newsScr=function(first){
var dots='';for(var i=0;i<14;i++)dots+='<i style="left:'+(i*37%96+2)+'%;top:'+(i*53%82+6)+'%;animation-delay:'+(i%7*.35)+'s"></i>';
/* on first launch the cards only inform. Later they are shortcuts. */
var card=function(n,icon,t,d,go,big){var c='wn-c'+(big?' wn-big':''),b=(icon==='vero'?veroSvg('happy'):'<span class="wn-i">'+ic(icon,20)+'</span>')+'<span><b>'+t+'</b><small>'+d+'</small></span>';return first?'<div class="'+c+'" style="--d:'+(.15+n*.07)+'s">'+b+'</div>':'<button class="'+c+'" style="--d:'+(.15+n*.07)+'s" data-a="'+(go==='vero'?'vopen':go==='gopn'?go:'nav')+'" data-v="'+go+'">'+b+'</button>'},on=AeraShell.googleReady();
return '<div class="wn'+(first?' first':'')+'"><div class="wn-hero">'+dots+(first?'':'<button class="x" data-a="nav" data-v="profile" aria-label="Back">'+ic('x',22)+'</button>')+'<span class="wn-tag">WHAT’S NEW IN AERA</span><div class="wn-row"><div class="wn-num">1.1</div><h1>Meet your<br>future self.</h1></div></div>'+
card(0,'vero','Meet Vero','Plans your time and goals with you. Vero also shows you how to connect free AI.','vero',1)+
'<div class="wn-stats">'+[[ACT.length,'activities'],[GP.length,'goal ideas'],[ACH.length,'badges']].map(function(x){return '<div><b class="odo" role="img" aria-label="'+x[0]+'">'+String(x[0]).split('').map(function(d){return '<i><u style="--k:'+d+'">0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9</u></i>'}).join('')+'</b><span>'+x[1]+'</span></div>'}).join('')+'</div>'+
'<div class="wn-grid">'+card(1,'focus','Focus lock','No more distractions','focus')+(on?card(2,'star','Leaderboards','Fair: focus time only','board'):card(2,'home','Living sky','Home follows your day','home'))+card(3,'book','Time Capsule','Letters to future you','caps')+(on?card(4,'profile','Your account','Same on every phone',S.gm?'acct':'gopn'):card(4,'cal','Reminders','Gentle, and optional','profile'))+'</div>'+
(first?'<button class="btn full" data-a="wnc">Continue</button>':'')+'<p class="mute xs-t" style="text-align:center;margin:12px 0 0"><b>Needs internet.</b> '+NEEDNET+'</p></div>'};
var entry=window.capsEntry;window.capsEntry=function(k){var h=entry(k);if(k!=='profile')return h;
return h+'<div class="list" style="margin-top:12px"><button class="set" data-a="nav" data-v="news"><span class="l">What’s new in 1.1</span><span class="mute">Open</span></button><button class="set" data-a="classic"><span><span class="l">'+(S.classic?'Use the 1.1 look':'Use the 1.0 look')+'</span><small>Your data and features stay</small></span><span class="mute">Switch</span></button></div>'};
var core=act;window.act=function(a,v){if(a==='wnc'){S.seenIntro=2;tab='home';save();render();return}if(a==='rsok'){core(a,v);look();render();return}if(a!=='classic')return core(a,v);vib();S.classic=!S.classic;look();save();render()};
look();render();
})();
