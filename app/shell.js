/* AERA talks to the phone only through AeraShell (see MainActivity.java). Storage is encrypted there. */
var DB={get:function(k){var v=AeraShell.get(k);if(!v){v=localStorage.getItem(k);/* test build 1 kept data here */if(v&&AeraShell.set(k,v))localStorage.removeItem(k)}return v||null},set:function(k,v){return AeraShell.set(k,v)}};
/* results that arrive later: a permission, a sign-in, Vero's answer */
var SHELL={toast:function(m){later(m)}};
function onShell(k,v){if(SHELL[k])SHELL[k](v)}
/* Errors go into the diary on this phone (see Trace.java): the kind and the place, never the message, because it could quote something personal. */
(function(){var n=0;function note(e,at){if(n++<20)try{AeraShell.log((e&&e.name||'Error')+' '+at+' '+String(e&&e.stack||'').split('\n').slice(1,5).map(function(s){return s.trim().replace(/https?:\/\/[^\/]+\//,'')}).join(' < '))}catch(x){}}
addEventListener('error',function(e){if(e.message)note(e.error,String(e.filename||'').split('/').pop()+':'+e.lineno+':'+e.colno)});addEventListener('unhandledrejection',function(e){note(e.reason,'promise')})})();
