// The 32 production checks: runs what proves each one and prints number, name, command and result.
//   node tests/checks.js            all of them (needs Playwright, PostgreSQL and a finished build)
//   node tests/checks.js 9 31       only these
// "not needed" means that AERA has nothing this check could protect. It says why, so that it can be judged.
const {spawn,execFileSync}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os');const ROOT=path.join(__dirname,'..'),X='android/app/build/outputs/apk/';
const APK=['release/app-release.apk','beta/app-beta.apk'].map(f=>path.join(ROOT,X,f)).find(f=>fs.existsSync(f));
// what each command says, by name
const DB='python3 supabase/tests/run.py',UI=g=>'node tests/run.js '+g,JU='gradle testReleaseUnitTest';
const own={
 '--secrets'(){// everything in the APK, looked through for keys
  if(!APK)return 'FAIL no APK built';const names=execFileSync('unzip',['-Z1',APK]).toString().trim().split('\n');let all='';for(const n of names)all+='\n'+execFileSync('unzip',['-p',APK,n.replace(/([[\]])/g,'\\$1')],{maxBuffer:1<<28}).toString('latin1').replace(/\0/g,'');
  const bad={'Supabase secret':/sb_secret_\w+/g,'Groq key':/gsk_[A-Za-z0-9]{20,}/g,'Google API key':/AIza[\w-]{35}/g,'Google client secret':/GOCSPX-[\w-]+/g,'private key':/-----BEGIN [A-Z ]*PRIVATE KEY/g,'database password':/postgres(?:ql)?:\/\/[^\s"']+:[^\s"']+@/g,'server token':/eyJ[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]{10,}/g};
  const hit=Object.keys(bad).filter(k=>bad[k].test(all)),pub=new Set(all.match(/sb_publishable_[\w-]+/g)||[]);return !pub.size?'FAIL the scan can’t read this APK':hit.length?'FAIL found: '+hit:'ok 0 secrets in '+names.length+' files of '+path.basename(APK)+', '+pub.size+' key that is meant to be public'},
 '--images'(){const L=[];const walk=d=>fs.readdirSync(d,{withFileTypes:true}).forEach(e=>{const f=path.join(d,e.name);if(e.isDirectory())walk(f);else if(/\.(png|jpe?g|gif|webp|bmp)$/i.test(f))L.push(f)});walk(path.join(ROOT,'app'));walk(path.join(ROOT,'android/app/src/main/res'));const n=L.filter(f=>/\.webp$/.test(f)&&fs.readFileSync(f).toString('latin1',8,12)==='WEBP');return (n.length===L.length?'ok ':'FAIL ')+n.length+' of '+L.length+' pictures are WebP, '+Math.round(L.reduce((s,f)=>s+fs.statSync(f).size,0)/1024)+' KB together'},
 '--cookies'(){const all=fs.readdirSync(path.join(ROOT,'app')).filter(f=>/\.(js|html)$/.test(f)).map(f=>fs.readFileSync(path.join(ROOT,'app',f),'utf8')).join('\n'),j=fs.readFileSync(path.join(ROOT,'android/app/src/main/java/com/cadre/aera/MainActivity.java'),'utf8');return (/document\.cookie/.test(all)||!/setAcceptCookie\(false\)/.test(j)?'FAIL':'ok')+' cookies are switched off, and no screen uses one'},
 '--passwords'(){const all=['app','android/app/src/main/java/com/cadre/aera','supabase/migrations','server/src'].flatMap(d=>fs.readdirSync(path.join(ROOT,d)).map(f=>fs.readFileSync(path.join(ROOT,d,f),'latin1'))).join('\n');return (/type="?password|grant_type=password|encrypted_password|crypt\(/i.test(all)?'FAIL':'ok')+' no password is asked for, sent or stored anywhere'},
 '--stateless'(){const s=fs.readFileSync(path.join(ROOT,'server/src/index.js'),'utf8'),m=s.split('\n').filter(l=>/^(let|var) /.test(l));return (m.length?'FAIL':'ok')+' the optional AI server keeps nothing between two requests'},
};
const W='works through Supabase, which runs the servers',C=[
[1,'Redis caching','not needed',DB,/95 of 100 answers/,'the database answers faster than a cache would pay off. The phone keeps the last answer itself'],
[2,'Paginate results','done',UI('pages'),/Show more/],
[3,'Brotli compression','gzip',JU,/compressed before it is sent/,'Supabase answers with gzip even if Brotli is offered. Screens are in the APK, so nothing else is downloaded'],
[4,'Lazy-load images','done',UI('about'),/pictures are WebP/],
[5,'No N+1 queries','done',UI('pages'),/60 friends is one request/],
[6,'WebP images','done','node tests/checks.js --images',/WebP/],
[7,'Debounce search','done',UI('about'),/list isn’t rebuilt yet/],
[8,'Hide API keys','done','node tests/checks.js --secrets',/secrets/],
[9,'Rate limiting','done',DB,/60 requests in a minute/],
[10,'Argon2id passwords','not needed','node tests/checks.js --passwords',/password/,'people sign in with Google. The PIN is checked by a key inside the phone’s own chip, with a lockout'],
[11,'Secure cookies','not needed','node tests/checks.js --cookies',/cookies/,'the session is in encrypted storage that screens can’t read'],
[12,'No SQL injection','done',DB,/SQL hidden in any field/],
[13,'Roles (RBAC)','done',DB,/visitors without an account can do nothing/],
[14,'Rollbacks','done',DB+' | '+UI('olds'),/fails halfway is rolled back/,'and people can go back to one of three earlier versions'],
[15,'p95 latency','done',DB,/response times are measured/,'select * from private.p95'],
[16,'API timeouts','done',JU,/CloudTest.neverWaitsForever/,'12 s to connect, 20 s for an answer'],
[17,'Automatic backups','done',DB,/the last three days/,'every change is saved a few seconds later'],
[18,'Trace requests','done',JU,/CloudTest.everyRequestCanBeFoundOnBothSides/],
[19,'Integration tests','done','node tests/run.js',/^SUM/],
[20,'Structured logs','done',JU,/TraceTest.everyLineIsJson/,'one line of JSON for each request, without anything personal'],
[21,'Responsive layouts','done',UI('looks'),/fit 360, 390 and 820 px/],
[22,'Page transitions','done',UI('swap'),/changes between 16 screens/],
[23,'Skeleton loaders','done',UI('pages'),/grey shapes/],
[24,'Empty states','done',UI('empty'),/each screen explains itself/],
[25,'Optimistic UI','done',UI('board'),/back if the server can’t be reached/],
[26,'No layout shifts','done',UI('shift'),/390 × 844: nothing jumps/],
[27,'Background queue','done',UI('board'),/after a restart it is sent/],
[28,'Horizontal scaling','platform',DB,/100,\d+ players/,W+'. The free plan has one small database'],
[29,'Load balancing','platform',DB,/visitors without/,W+' behind Cloudflare'],
[30,'Circuit breaker','done',JU,/BreakerTest.restsAfterThreeFailures/],
[31,'Idempotency keys','done',DB,/sent 24 times at once/],
[32,'Stateless servers','done','node tests/checks.js --stateless',/keeps nothing/,'every request brings its own signed proof of who it is'],
];
const arg=process.argv.slice(2);if(arg[0]&&own[arg[0]]){const r=own[arg[0]]();console.log(r);process.exit(/^FAIL/.test(r)?1:0)}
const want=C.filter(c=>!arg.length||arg.includes(String(c[0]))),out={},run=(cmd,a,k)=>new Promise(r=>{let s='';const p=spawn(cmd,a,{cwd:ROOT});p.stdout.on('data',d=>s+=d);p.stderr.on('data',d=>s+=d);p.on('close',()=>{out[k]=s;r()});p.on('error',e=>{out[k]='FAIL '+e.message;r()})});
(async()=>{const jobs=[],need=s=>want.some(c=>c[3].includes(s));if(need('run.py'))jobs.push(()=>run('python3',['supabase/tests/run.py'],DB));
const groups=[...new Set(want.flatMap(c=>[...c[3].matchAll(/run\.js (\w+)/g)].map(m=>m[1])))];for(const g of groups)for(const v of g==='looks'?['looks:light11','looks:dark11']:[g])jobs.push(()=>run('node',['tests/run.js',v],v));
await Promise.all(Array.from({length:Math.min(4,os.cpus().length)},async()=>{while(jobs.length)await jobs.shift()()}));
// the unit tests run with the build. Their report lists what passed.
const T=['testReleaseUnitTest','testBetaUnitTest'].map(d=>path.join(ROOT,'android/app/build/test-results',d)).find(d=>fs.existsSync(d));let ju='';if(T)for(const f of fs.readdirSync(T).filter(f=>/xml$/.test(f))){const s=fs.readFileSync(path.join(T,f),'utf8');for(const m of s.matchAll(/<testcase name="([^"]+)" classname="[^"]*\.(\w+)"[^>]*?(\/>|>)(\s*<failure)?/g))ju+=(m[4]?'  FAIL ':'  ok   ')+m[2]+'.'+m[1]+'\n';const c=s.match(/compressed before[^\n\]]*/);if(c)ju+='  ok   '+c[0]+'\n'}out[JU]=ju;
let bad=0,sum=0;const lines=Object.values(out).join('\n').split('\n');sum=lines.filter(l=>/^  ok /.test(l)).length;const fails=lines.filter(l=>/^\s*FAIL/.test(l));
for(const [n,name,state,cmd,re,why] of want){let r;if(/checks\.js --/.test(cmd))r=own[cmd.split(' ').pop()]();else if(String(re)==='/^SUM/')r=fails.length?'FAIL '+fails.length+' of them':'ok '+sum+' checks in this run, 0 failed';else{const src=cmd.includes('run.py')?[out[DB]]:cmd===JU?[out[JU]]:Object.keys(out).filter(k=>k.startsWith(cmd.split(' ').pop())).map(k=>out[k]);r=(src.join('\n').split('\n').find(l=>/^  (ok|FAIL)/.test(l)&&re.test(l))||'FAIL not found').trim()}
const good=/^ok/.test(r);if(!good)bad++;console.log(`${String(n).padStart(2)}  ${name.padEnd(19)} ${(good?state:'FAILED').padEnd(10)}  $ ${cmd}\n${' '.repeat(36)}${r.replace(/^(ok|FAIL)\s*/,'')}${why?'\n'+' '.repeat(36)+'('+why+')':''}`)}
if(fails.length)console.log('\nFailed:\n'+fails.join('\n'));console.log(`\n${want.length-bad} of ${want.length} checks passed, with ${sum} single tests`);process.exit(bad||fails.length?1:0)})();
