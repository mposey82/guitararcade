/* ---------- Record mode (K-070, owner 2026-12-29: "add a record mode so easier to tie to an exact session when playing as diagnostics"): the microphone's sound and,
   on the same clock, what the game asked, heard and decided, in one file. The app calls Rec.mic(stream) when its microphone opens and Rec.tick(now,heard,state) every frame.
   The file is an ordinary sound file with the log tucked in at its end, where players skip it; tools/session_read.py takes the two apart.
   Everything stays in this browser until the player sends the file. ---------- */
(function(){
const APP=(window.CLOUD&&CLOUD.file||'app').replace('.json',''),NAME={arcade:'Arcade',hollowstring:'Hollowstring'}[APP]||APP,MAX=30*60,KEEP=5,$q=s=>document.querySelector(s);
let want=false,str=null,mr=null,cur=null,t0=0,msg='',els=[],chip=null,lastS=0,lastP=0,prev=0,seen=new Set(),now_=new Set(),was={},txt=null,nt=null;
/* storage: sound in 5-second pieces, so a closed page loses 5 seconds and not the session */
const db=()=>new Promise((y,n)=>{const r=indexedDB.open('ga-rec-'+APP,1);r.onupgradeneeded=()=>{r.result.createObjectStore('s',{keyPath:'id'});r.result.createObjectStore('p',{keyPath:['id','n']})};r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error)});
const tx=async(st,mode,f)=>{const d=await db();try{return await new Promise((y,n)=>{const t=d.transaction(st,mode),r=f(t);t.oncomplete=()=>y(r&&'result'in r?r.result:r);t.onerror=t.onabort=()=>n(t.error||new Error('storage'))})}finally{d.close()}};
const span=id=>IDBKeyRange.bound([id,0],[id,1e9]);
const list=()=>tx(['s'],'readonly',t=>t.objectStore('s').getAll()).then(a=>a.sort((x,y)=>y.id-x.id)),drop=id=>tx(['s','p'],'readwrite',t=>{t.objectStore('s').delete(id);t.objectStore('p').delete(span(id))});
const bad=e=>{msg='This phone would not store it: '+(e&&e.message||'no room')+'.';draw()};
const type=()=>window.MediaRecorder?['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(t=>MediaRecorder.isTypeSupported(t))||'':null;
const ev=(k,v)=>{if(cur&&t0)cur.log.ev.push([Math.round(performance.now()-t0),k,...(v===undefined?[]:[v])])};
const clk=s=>`${s/60|0}:${String(Math.floor(s%60)).padStart(2,'0')}`,ver=()=>{const v=$q('.ver');return v?v.textContent:''};
function begin(){if(mr||!want||!str||!str.active)return;const ty=type();try{mr=new MediaRecorder(str,{...(ty?{mimeType:ty}:{}),audioBitsPerSecond:192000})}catch(e){mr=null;want=false;msg='This browser cannot record the microphone.';return draw()}
 const id=Date.now(),me=cur={id,type:mr.mimeType||ty||'',s:0,n:0,log:{v:1,app:APP,version:VER,at:new Date(id).toISOString(),ua:navigator.userAgent,screen:[innerWidth,innerHeight],mic:(str.getAudioTracks()[0]||{getSettings(){}}).getSettings(),level:[],ev:[]}};let q=Promise.resolve();delete (me.log.mic||{}).deviceId;delete (me.log.mic||{}).groupId;
 const meta=()=>tx(['s'],'readwrite',t=>{t.objectStore('s').put({id:me.id,type:me.type,s:me.s,log:me.log})});
 mr.onstart=()=>{t0=performance.now();lastS=lastP=prev=0;was={};seen=new Set()};
 mr.ondataavailable=e=>{if(!e.data||!e.data.size)return;const n=me.n++,b=e.data;if(cur===me)me.s=(performance.now()-t0)/1000;q=q.then(async()=>{const buf=await b.arrayBuffer();await tx(['p'],'readwrite',t=>{t.objectStore('p').put({id:me.id,n,buf})});await meta()}).catch(bad)};
 mr.onstop=()=>{ev('end');me.s=(performance.now()-t0)/1000;const on=want;mr=null;cur=null;t0=0;want=false;unhook();chipOff();if(on)msg='The microphone was turned off, so the recording ended there.';q=q.then(meta).then(async()=>{for(const o of(await list()).slice(KEEP))await drop(o.id)}).catch(bad).then(draw)};
 mr.onerror=()=>{msg='The recording stopped because of an error.'};hook();chipOn();msg='';mr.start(5000);draw()}
let VER='';
const start=()=>{if(type()===null){msg='This browser cannot record the microphone.';return draw()}VER=ver()||VER;want=true;msg=str&&str.active?'':'Ready. It starts when you turn the microphone on.';begin();draw()},stop=()=>{const w=mr;want=false;msg='';if(w&&w.state!='inactive')w.stop();draw()};
/* what the game writes on its canvas is what the player was told: note each text when it appears */
function hook(){const C=CanvasRenderingContext2D.prototype;if(txt)return;txt=C.fillText;C.fillText=function(s,...a){if(now_.size<80)now_.add(String(s));return txt.call(this,s,...a)}}
function unhook(){if(txt){CanvasRenderingContext2D.prototype.fillText=txt;txt=null}}
/* once a frame: h={on,note,rms,gate,chord}, state()= a small object. Only changes are written down */
function tick(h,state){if(!mr||!t0)return;const p=performance.now(),t=p-t0;if(prev&&p-prev>70)ev('gap',Math.round(p-prev));prev=p;if(h.on)ev('on');if(h.note!=null)ev('note',h.note);
 if(t-lastS>=50){lastS=t;cur.log.level.push([Math.round(t),+(h.rms||0).toFixed(4)])}
 if(t-lastP>=80){lastP=t;const s=state();for(const k in s)if(s[k]!==was[k]){was[k]=s[k];ev(k,s[k])}for(const x of now_)if(!seen.has(x))ev('text',x);seen=now_;now_=new Set();if(chip&&!chip.dataset.m)chip.firstChild.textContent=clk(t/1000);if(t>MAX*1000){stop();msg='Stopped at 30 minutes.'}}}
document.addEventListener('click',e=>{if(!mr||!(e.target instanceof Element))return;const b=e.target.closest('button,[data-k]');if(b&&!b.closest('.recui'))ev('tap',b.dataset.k||b.dataset.a||b.id||b.textContent.trim().slice(0,24))},true);
document.addEventListener('visibilitychange',()=>ev(document.hidden?'away':'back'));
/* the light on the screen while it records. Tap it when the game got something wrong */
function chipOn(){chipOff();chip=document.createElement('button');chip.className='recchip recui '+APP;chip.setAttribute('aria-label','Recording. Tap to mark a moment the game got wrong.');chip.innerHTML='<b>0:00</b><small>Mark</small>';for(const x of['pointerdown','pointerup','touchstart','mousedown'])chip.addEventListener(x,e=>e.stopPropagation());chip.addEventListener('click',e=>{e.stopPropagation();ev('mark');chip.dataset.m=1;chip.firstChild.textContent='Marked';clearTimeout(nt);const c=chip;nt=setTimeout(()=>{delete c.dataset.m},900);chip.blur()});document.body.append(chip)}
function chipOff(){if(chip)chip.remove();chip=null}
/* one file: sound, then the log in a box that players skip ("free" in mp4; anything after the end in webm) */
const MAGIC='GASESSION1';
async function file(o){const P=await tx(['p'],'readonly',t=>t.objectStore('p').getAll(span(o.id))),j=new TextEncoder().encode(MAGIC+JSON.stringify({...o.log,seconds:o.s})),mp4=/mp4/.test(o.type),h=new Uint8Array(8);new DataView(h.buffer).setUint32(0,j.length+8);h.set([102,114,101,101],4);const d=new Date(o.id),z=n=>String(n).padStart(2,'0');
 return new File([...P.sort((a,b)=>a.n-b.n).map(p=>p.buf),h,j],`${NAME} ${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())} ${z(d.getHours())}.${z(d.getMinutes())}.${mp4?'m4a':'webm'}`,{type:mp4?'audio/mp4':'audio/webm'})}
/* the panel: Rec.panel(element), or Rec.open() for apps without a settings page. Files are made ready before the tap, because a phone only shares straight from a tap */
const F={};
async function draw(){if(!els.length)return;let L=[];try{L=await list()}catch(e){}L=L.filter(o=>!cur||o.id!=cur.id);for(const o of L)if(!F[o.id])try{F[o.id]=await file(o)}catch(e){}
 const mk=o=>o.log.ev.filter(e=>e[1]=='mark').length,row=o=>`<li><span><b>${new Date(o.id).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}</b><small>${clk(o.s)} long${mk(o)?`, ${mk(o)} marked`:''}${F[o.id]?`, ${(F[o.id].size/1048576).toFixed(1)} MB`:''}</small></span><button data-rs="${o.id}" ${F[o.id]?'':'disabled'}>Send</button><button data-rd="${o.id}">Delete</button></li>`;
 for(const el of els)el.innerHTML=`<div class="cs recui"><p>Records your guitar together with what the game asked and what it heard, so a problem can be traced to the exact moment. While it records, tap the red light whenever the game gets something wrong.</p><div class="row"><button class="go" data-rg>${want?'Stop recording':'Start recording'}</button></div><p class="soft" role="status">${msg||(mr?'Recording now.':'')}</p>${L.length?`<ul class="recl">${L.map(row).join('')}</ul>`:''}<p class="soft">It hears everything near the phone, talking too. Recordings stay on this device until you send one. The last ${KEEP} are kept.</p></div>`}
async function click(e){const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-rg'))return want?stop():start();
 if(b.dataset.rd){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Sure?';return}delete F[b.dataset.rd];await drop(+b.dataset.rd).catch(bad);return draw()}
 const f=b.dataset.rs&&F[b.dataset.rs];if(!f)return;if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(x){if(x.name=='AbortError')return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
function panel(el){els.push(el);el.addEventListener('click',click);draw()}
function open(){let d=document.getElementById('recdlg');if(!d){d=document.createElement('div');d.id='recdlg';d.className='recui';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Record a session');d.innerHTML='<div class="csb"><h2>Record a session</h2><div id="recp"></div><div class="row"><button data-x>Close</button></div></div>';document.body.append(d);d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-x]'))d.hidden=true});panel(d.querySelector('#recp'))}else draw();d.hidden=false}
const css=document.createElement('style');css.textContent=`.recl{list-style:none;padding:0;margin:8px 0}.recl li{display:flex;gap:8px;align-items:center;padding:8px 0;border-top:1px solid #ffffff22}.recl li span{flex:1;min-width:0}.recl small{display:block;opacity:.8}
.recchip{position:fixed;left:6px;top:calc(52px + env(safe-area-inset-top));z-index:90;display:flex;align-items:center;gap:6px;min-height:44px;padding:0 12px;border-radius:22px;border:0;background:#1a0f14d9;color:#fff;font:700 14px/1 system-ui,sans-serif;touch-action:manipulation}.recchip:before{content:"";width:10px;height:10px;border-radius:50%;background:#ff3b30}.recchip b{min-width:34px;text-align:left}.recchip small{font-size:12px;font-weight:600;opacity:.85}
/* the arcade keeps its beat dots and chord charts at the top, so there the light sits in the bottom corner */.recchip.arcade{top:auto;bottom:calc(4px + env(safe-area-inset-bottom));padding:0 10px;gap:5px}.recchip.arcade small{display:none}
#recdlg{position:fixed;inset:0;z-index:100;background:#0009;display:grid;place-items:center;padding:16px}#recdlg[hidden]{display:none}#recdlg .csb{background:#231a46;color:#fff6e0;border-radius:14px;padding:16px 18px;max-width:520px;width:100%;max-height:90vh;overflow:auto}#recdlg h2{margin:0 0 6px}`;document.head.append(css);
document.addEventListener('DOMContentLoaded',()=>{VER=ver()});
window.Rec={mic(s){str=s;if(want)begin()},tick,panel,open,start,stop,list,file,mark:()=>ev('mark'),get on(){return!!mr}};
})();
