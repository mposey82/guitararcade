// Shared by every suite: a static server for the repo, a browser, and a tiny pass/fail recorder.
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..'),TYPE={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png'};
const SIZES=[[390,844],[360,740]];
function serve(){return new Promise(ok=>{const s=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)){r.writeHead(403);return r.end()}
 if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'content-type':TYPE[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0,'127.0.0.1',()=>ok({url:'http://127.0.0.1:'+s.address().port+'/',close:()=>s.close()}))})}
const browser=wav=>chromium.launch({args:['--autoplay-policy=no-user-gesture-required','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream',...(wav?['--use-file-for-fake-audio-capture='+wav]:[])]});
/* NOTIPS: skip the first-time technique cards; the tips suite turns them back on */
async function open(b,url,[w,h]=SIZES[0]){const p=await b.newPage({viewport:{width:w,height:h}});p.errs=[];p.hosts=new Set();p.on('pageerror',e=>p.errs.push(e.message));p.on('request',r=>{const u=new URL(r.url());if(/^http/.test(u.protocol)&&u.hostname!='127.0.0.1')p.hosts.add(u.hostname)});await p.addInitScript(()=>{window.NOTIPS=1});if(process.env.REC)await p.addInitScript(RECON);await p.goto(url);await p.waitForTimeout(900);return p}
/* REC=1 node tests/run.js mic: the same suites with Record mode running, to show that recording costs no accuracy (K-070) */
const RECON=()=>addEventListener('DOMContentLoaded',()=>setTimeout(()=>window.Rec&&Rec.start(),300));
const R={pass:0,fail:[],known:[]};
/* known: a limit we have written down. It does not fail the run, but if it starts passing the run says so. */
function check(name,ok,got='',known=''){if(known){if(ok)console.log('  NOW PASSES (remove its known mark): '+name);else{R.known.push(name);console.log('  known limit  '+name+'  '+got+'  ['+known+']')}return}
 if(ok){R.pass++;console.log('  ok    '+name+(got?'  '+got:''))}else{R.fail.push(name);console.log('  FAIL  '+name+'  '+got)}}
module.exports={ROOT,SIZES,serve,browser,open,check,R,RECON};
