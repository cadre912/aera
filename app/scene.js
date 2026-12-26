/* endless loops carry on where they were when a screen is drawn again */
window.past=function(){return '-'+(performance.now()/1000).toFixed(2)+'s'};
/* ---------- mascot: a leaf-winged little android ----------
   Every moving part is a small layer of its own, because the phone's graphics chip can move layers without repainting them. */
window.veroSvg=function(m){var L=function(c,s){return '<svg class="'+c+'" viewBox="0 0 120 120">'+s+'</svg>'},dot=function(c,x){return L(c,'<circle cx="'+x+'" cy="51" r="3"/>')},
eye=m==='think'?dot('d1',49)+dot('d2',60)+dot('d3',71):m==='happy'?L('ln','<path d="M47 53q5-7 10 0M63 53q5-7 10 0"/>'):m==='sleep'?L('ln','<path d="M47 51q5 4 10 0M63 51q5 4 10 0"/>'):L('bl','<rect x="48" y="44" width="8" height="13" rx="4"/><rect x="64" y="44" width="8" height="13" rx="4"/>');
return '<span class="vero '+(m||'idle')+'" style="--t:'+past()+'" aria-hidden="true">'+L('jet','<ellipse cx="60" cy="106" rx="13" ry="6" fill="#F1DCA7"/>')+'<span class="bob">'+
L('wl','<path d="M36 76C18 78 7 68 5 52c16-2 30 6 34 18z" fill="#A3B18A"/><path d="M36 74C26 70 16 62 9 55" stroke="#7F9168" stroke-width="1.8" fill="none"/>')+L('wr','<path d="M84 76c18 2 29-8 31-24-16-2-30 6-34 18z" fill="#A3B18A"/><path d="M84 74c10-4 20-12 27-19" stroke="#7F9168" stroke-width="1.8" fill="none"/>')+
L('bd','<path d="M45 74h30l-3 18a10 10 0 0 1-10 8h-4a10 10 0 0 1-10-8z" fill="#E4E9D8"/><circle cx="60" cy="86" r="4.500" fill="#C9A86A"/><path d="M60 26V14" stroke="#7F9168" stroke-width="3" stroke-linecap="round"/><path d="M60 15C60 6 66 2 75 3c0 9-6 13-15 12z" fill="#A3B18A"/><rect x="27" y="42" width="8" height="18" rx="4" fill="#C9A86A"/><rect x="85" y="42" width="8" height="18" rx="4" fill="#C9A86A"/><rect x="31" y="25" width="58" height="52" rx="24" fill="#FDFBF3" stroke="#D8DFCB" stroke-width="1.5"/><rect x="38" y="35" width="44" height="32" rx="15" fill="#1E2A22"/>'+(m==='think'?'':'<path d="M56 61q4 3 8 0" stroke="#CFE8B5" stroke-width="2" stroke-linecap="round" fill="none"/>'))+
'<span class="eyes">'+eye+'</span></span></span>'};
/* The living sky on Home: it follows the real time of day, the plant grows with tasks, and one firefly glows for each day of the streak. */
(function(){
var SKY={dawn:['#F0CFAE','#F9E9D2','#1E2A22'],day:['#CFE0CB','#F1F4E4','#1E2A22'],dusk:['#4A4A63','#D3A077','#FDFBF3','#8C9A80'],night:['#0C171B','#23392F','#EAF2E3','#2C4437']};
/* the same sky, dimmed for dark mode */
var DIM={dawn:['#39302F','#7A5C49','#FDF3E6'],day:['#1D3A35','#3B6354','#EAF2E3'],dusk:['#2A293C','#7C5747','#FDFBF3'],night:SKY.night};
function pal(p){return(S.theme==='dark'||(S.theme==='system'&&matchMedia('(prefers-color-scheme: dark)').matches)?DIM:SKY)[p]}
function phase(h){return h<5||h>=20?'night':h<8?'dawn':h<17?'day':'dusk'}
window.skyTop=function(){return pal(phase(new Date().getHours()))[0]};
/* the drawing is 390 wide and grows to fill wider screens */
function fit(){document.documentElement.style.setProperty('--z',Math.max(1,Math.min(innerWidth,480)/390).toFixed(4))}fit();addEventListener('resize',fit);
window.sceneHtml=function(top,info){
var n=new Date(),h=n.getHours()+n.getMinutes()/60,p=phase(n.getHours()),k=pal(p),night=p==='night',i,s='',st=['','',''];
/* the sun crosses from 5 to 20, the moon through the night */
var f=night?((h-20+24)%24)/9:(h-5)/15,x=40+f*310,y=300-Math.sin(f*Math.PI)*88;
if(night||p==='dusk'){for(i=0;i<34;i++)st[(i/3|0)%3]+='<circle cx="'+(i*137.5%390).toFixed(0)+'" cy="'+((i*i*31+i*47)%280)+'" r="'+(.7+i%3*.45)+'"/>';s+=st.map(function(c,j){return '<svg class="st s'+j+'" viewBox="0 0 390 284" fill="#FDFBF3">'+c+'</svg>'}).join('')}
s+='<svg class="orb" viewBox="-60 -60 120 120" style="left:'+(x-60).toFixed(0)+'px;top:'+(y-60).toFixed(0)+'px"><circle r="58" fill="'+(night?'#EAF2E3':'#FFF3CF')+'" opacity=".13"/>'+(night?'<path d="M.5-23A23 23 0 1 0 21.4 8.4 19 19 0 1 1 .5-23Z" fill="#F3F0DF"/>':'<circle r="23" fill="'+(p==='day'?'#FBE3A6':'#F6C98A')+'"/>')+'</svg>';
if(!night)s+='<svg class="cl c1" viewBox="18 90 82 30" fill="#FDFBF3"><path d="M20 118q4-15 20-13 8-15 25-8 17-5 20 11 13 1 11 10z"/></svg><svg class="cl c2" viewBox="268 122 62 26" fill="#FDFBF3"><path d="M270 146q3-11 15-10 6-11 19-6 13-4 15 8 10 1 8 8z"/></svg>';
s+='<svg class="hills" viewBox="0 300 390 142"><path d="M0 352Q90 304 205 336T390 316V446H0z" fill="var(--hill1)"/><path d="M0 384Q110 342 215 368T390 354V446H0z" fill="var(--hill2)"/></svg>';
var m=Math.min(12,streak());for(i=0;i<m;i++)s+='<i class="ff" style="left:'+(60+i*61%280)+'px;top:'+(255+i*37%95)+'px;animation-delay:calc(var(--t) - '+(i*.7).toFixed(1)+'s),calc(var(--t) - '+(i*.31).toFixed(2)+'s);animation-duration:'+(6+i%4)+'s,2.4s"></i>';
return '<section class="scene '+p+'" style="--t:'+past()+';--s0:'+k[0]+';--s1:'+k[1]+';--si:'+k[2]+''+(k[3]?';--hill1:'+k[3]:'')+'"><div class="sky" aria-hidden="true">'+s+'</div>'+top+'<div class="pot">'+info.svg+'</div></section><div class="grown"><div class="row"><b class="grow">'+info.stage+'</b><span class="mute sm-t">'+info.next+'</span></div>'+info.bar+'<div class="mute sm-t" style="margin-top:8px">'+info.note+'</div></div>'};
/* the status bar takes the sky's colour while the sky is in view. Measured once per draw, so scrolling only compares two numbers. */
var cur='',bg='',sky='',end=0;function tint(){if(window.stage&&stage.covering())return;/* until the curtain has closed, the old screen keeps its colour */var t=scrollY<end?sky:bg;if(cur!==t+bg){cur=t+bg;AeraShell.color(t,bg)}}
window.bars=function(){var sc=!(window.veroOpen&&veroOpen())&&document.getElementById('app').querySelector('.scene,.gt');bg=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();sky=skyTop();end=sc?sc.offsetHeight-40:0;if(sc&&sc.className==='gt'){sky='#07110F';bg='#12211A'}tint()};
addEventListener('scroll',tint,{passive:true});
})();
