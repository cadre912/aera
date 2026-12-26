/* more content, all-goal-ideas screen */
(function(){
function fin(){return S.goals.filter(function(g){return g.p>=100}).length}
[[tot,[30,75,150,350,750,1500],'tasks completed','check',['Warming up','Reliable','Momentum','Relentless','Powerhouse','Mythic']],
[function(){return Math.floor(fmin()/60)},[3,25,40,75,200],'hours of focus','focus',['Settling in','Absorbed','Unshakeable','In the zone','Monk mode']],
[fin,[3,8,15,40],'goals finished','star',['Hat trick','Achiever','Finisher','Peak']],
[function(){return Object.keys(S.hist).filter(function(k){return S.hist[k]>0}).length},[15,45,75,150],'active days','leaf',['Sprout','Sapling','Young tree','Evergreen']]
].forEach(function(r,j){r[1].forEach(function(v,i){ACH.push({id:'w'+j+'_'+i,n:r[4][i],d:'Reach '+v+' '+r[2],i:r[3],t:function(){return r[0]()>=v}})})});
/* drop achievements that repeat another’s condition */
var ALIAS={};ACH=ACH.filter(function(a){var k=ACH.filter(function(b){return b.d===a.d})[0];if(k!==a)ALIAS[a.id]=k.id;return k===a});
/* 1.0 had some badges twice, so a badge unlocked under its second ID keeps counting */
function carry(o){for(var k in ALIAS)if(o.ach[k]&&!o.ach[ALIAS[k]])o.ach[ALIAS[k]]=o.ach[k];return o}
carry(S);var cl=window.clean;window.clean=function(R){return carry(cl(R))};
var sel='All',gq='';
function find(){var k=gq.trim().toLowerCase(),n=0;[].forEach.call(document.querySelectorAll('#gl .li'),function(e){var s=e.querySelector('.grow').textContent.toLowerCase().indexOf(k)>-1;e.style.display=s?'':'none';if(s)n++});var c=document.getElementById('gn');if(c)c.textContent=n?n+' idea'+(n===1?'':'s'):'No ideas match. Try another word.'}
document.addEventListener('input',function(e){if(e.target.id==='gq'){gq=e.target.value;find()}});
window.ideasScr=function(){var L=GP.filter(function(g){return sel==='All'||g.c===sel});
return '<div class="top"><h1>Goal ideas</h1><button class="x" data-a="nav" data-v="goals" aria-label="Back">'+ic('x',22)+'</button></div><div class="scroll">'+tabs([['All','All']].concat(CATS.map(function(c){return[c,c]})),sel,'gxc')+'</div><input type="text" id="gq" placeholder="Search goal ideas" aria-label="Search goal ideas" value="'+esc(gq)+'"><div class="mute sm-t" id="gn" style="margin:8px 0">'+L.length+' ideas</div><div class="list" id="gl">'+L.map(function(g){var h=S.goals.some(function(x){return x.n===g.n});return '<div class="li"><div class="grow"><b>'+esc(g.n)+'</b><div class="mute sm-t">'+g.c+', '+g.d+' days</div></div><button class="btn sm ghost" data-a="ga" data-v="'+GP.indexOf(g)+'">'+(h?'Added':'Add')+'</button></div>'}).join('')+'</div>'};
var core=act;window.act=function(a,v){if(a==='gxc'){sel=v;render()}else core(a,v);if(tab==='ideas'&&gq)find()};
render();
})();
/* unique names */
(function(){var N={a62:'Forward thinker',b12:'Five down',b15:'First hour',w0_3:'Full throttle'};ACH.forEach(function(a){if(N[a.id])a.n=N[a.id];a.d=a.d.replace(/\b1 (?:different )?(Hard )?(\w+)s\b/,'1 $1$2')})})();
