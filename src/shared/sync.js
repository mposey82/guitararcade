/* ---------- Cloud save: keeps this app's saves in a private GitHub repo, so progress follows you between devices and survives browser clean-ups.
   Set window.CLOUD={file:'arcade.json',match:/^ga-/} before this runs. The token and repo are shared by every app on this site. ---------- */
(function(){
const C=window.CLOUD||{file:'save.json',match:/^save/},CK='cloud-save',MK='cloud-meta-'+C.file,API='https://api.github.com';
const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const raw=Storage.prototype.setItem,rawDel=Storage.prototype.removeItem;
const wr=(k,v)=>{try{raw.call(localStorage,k,JSON.stringify(v))}catch(e){}};
let cfg=rd(CK)||{},meta=rd(MK)||{mt:{},sha:null,at:0},timer=null,busy=false,status='',listeners=[];
const say=s=>{status=s;listeners.forEach(f=>f())};
/* note when this app's own keys change, and schedule an upload */
Storage.prototype.setItem=function(k,v){raw.call(this,k,v);if(this===localStorage&&C.match.test(k)){meta.mt[k]=Date.now();wr(MK,meta);soon()}};
Storage.prototype.removeItem=function(k){rawDel.call(this,k);if(this===localStorage&&C.match.test(k)){meta.mt[k]=Date.now();wr(MK,meta);soon()}};
const on=()=>!!(cfg.repo&&cfg.token);
function soon(ms=60000){if(!on())return;clearTimeout(timer);timer=setTimeout(()=>sync(),ms)}
const hdr=()=>({Authorization:'Bearer '+cfg.token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'});
const b64e=s=>{const b=new TextEncoder().encode(s);let o='';for(let i=0;i<b.length;i+=8192)o+=String.fromCharCode.apply(null,b.subarray(i,i+8192));return btoa(o)};
const b64d=s=>{const t=atob(s.replace(/\s/g,'')),b=new Uint8Array(t.length);for(let i=0;i<t.length;i++)b[i]=t.charCodeAt(i);return new TextDecoder().decode(b)};
function local(){const data={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(C.match.test(k))data[k]=localStorage.getItem(k)}return{v:1,file:C.file,at:Date.now(),mt:{...meta.mt},data}}
/* K-061: two devices changed the same save since they last met (one was left open). The later clock is then no guide: an old game that saved last would wipe the better one. CLOUD.better(a,b) says whether a is further along; the other copy is kept on this device under cloud-old-<key> */
const clash=(k,lt,rt)=>meta.base&&meta.base[k]!=null&&lt>meta.base[k]&&rt>meta.base[k];
/* newer edit wins, key by key. Best scores keep the higher of the two */
function merge(L,R){if(!R)return{out:L,changedLocal:false};const out={v:1,file:C.file,at:Date.now(),mt:{},data:{}},keys=new Set([...Object.keys(L.data),...Object.keys(R.data),...Object.keys(L.mt),...Object.keys(R.mt)]);let ch=false;
 for(const k of keys){const lt=L.mt[k]||0,rt=(R.mt||{})[k]||0,lv=L.data[k],rv=R.data[k];let v,t,jn;
  /* K-078: an app can join two versions of one save (theory cards: card by card) instead of choosing one */if(C.join&&lv!=null&&rv!=null&&lv!==rv)try{jn=C.join(k,lv,rv)}catch(e){}
  if(jn!=null){v=jn;t=Math.max(lt,rt)}else if(/best$/.test(k)&&lv!=null&&rv!=null){try{const a=JSON.parse(lv),b=JSON.parse(rv),m={...a};for(const g in b)m[g]=Math.max(+a[g]||0,+b[g]||0);v=JSON.stringify(m);t=Math.max(lt,rt)}catch(e){v=rt>lt?rv:lv;t=Math.max(lt,rt)}}
  /* K-075: a browser that never met this repo (new, or cleared) has nothing to say about which is newer: whatever was started in the meantime must not replace the saved progress */
  else if(!meta.at&&lv!=null&&rv!=null&&lv!==rv){let l=false;if(C.better)try{l=C.better(lv,rv)}catch(e){}v=l?lv:rv;t=Math.max(lt,rt)+1;try{raw.call(localStorage,'cloud-old-'+k,l?rv:lv)}catch(e){}}
  else if(C.better&&lv!=null&&rv!=null&&lv!==rv&&clash(k,lt,rt)){let l=true;try{l=C.better(lv,rv)}catch(e){l=lt>=rt}v=l?lv:rv;t=Math.max(lt,rt)+1;try{raw.call(localStorage,'cloud-old-'+k,l?rv:lv)}catch(e){}}
  else if(rt>lt){v=rv;t=rt}else{v=lv;t=lt}
  if(v!==undefined&&v!==null)out.data[k]=v;out.mt[k]=t;if((v??null)!==(lv??null))ch=true}
 return{out,changedLocal:ch}}
async function getRemote(){const r=await fetch(`${API}/repos/${cfg.repo}/contents/${C.file}`,{headers:hdr(),cache:'no-store'});if(r.status==404)return{sha:null,json:null};if(!r.ok)throw new Error(r.status==401?'The token was refused. It may have expired.':`GitHub said ${r.status}`);const j=await r.json();return{sha:j.sha,json:JSON.parse(b64d(j.content))}}
async function putRemote(obj,sha,keepalive){const body=JSON.stringify({message:`${C.file}: save from ${(navigator.userAgentData&&navigator.userAgentData.platform)||(/iPhone|iPad/.test(navigator.userAgent)?'iOS':/Android/.test(navigator.userAgent)?'Android':'a computer')}`,content:b64e(JSON.stringify(obj)),...(sha?{sha}:{})});
 const r=await fetch(`${API}/repos/${cfg.repo}/contents/${C.file}`,{method:'PUT',headers:{...hdr(),'Content-Type':'application/json'},body,keepalive:!!keepalive&&body.length<60000});if(r.status==409||r.status==422)return{conflict:true};if(!r.ok)throw new Error(`GitHub said ${r.status}`);return{sha:(await r.json()).content.sha}}
/* pull, merge, apply, push. Returns true when local data changed (the app should reload to show it) */
async function sync(opts={}){if(!on()||busy)return false;busy=true;clearTimeout(timer);say('Syncing…');let changed=false;
 try{for(let tries=0;tries<2;tries++){const R=await getRemote(),{out,changedLocal}=merge(local(),R.json);
   if(changedLocal){for(const k of Object.keys(out.data))if(localStorage.getItem(k)!==out.data[k])raw.call(localStorage,k,out.data[k]);changed=true}
   meta.mt=out.mt;const same=R.json&&JSON.stringify(R.json.data)===JSON.stringify(out.data);let res={sha:R.sha};if(!same)res=await putRemote(out,R.sha,opts.keepalive);if(res.conflict)continue;
   meta.sha=res.sha;meta.at=Date.now();meta.base={...out.mt};wr(MK,meta);say('Saved to GitHub');break}}
 catch(e){say('Not saved: '+(e.message||'no connection')+' Your progress is still on this device.')}
 busy=false;return changed}
async function connect(repo,token){cfg={repo:repo.trim().replace(/^https:\/\/github.com\//,'').replace(/\/$/,''),token:token.trim()};say('Checking…');
 try{const r=await fetch(`${API}/repos/${cfg.repo}`,{headers:hdr()});if(r.status==404||r.status==401){const m=r.status==401?'GitHub refused that token.':'GitHub cannot find that repo with this token. Check the name, and that the token was given access to it.';cfg={};say(m);return false}
  const j=await r.json();if(!j.private){cfg={};say('That repo is public. Use a private repo, so your saves stay yours.');return false}
  if(j.permissions&&!j.permissions.push){cfg={};say('That token can read but not write. Give it Contents: Read and write.');return false}
  wr(CK,cfg);await sync();/* always reload: it shows what came back, and a page change after the form is what makes a phone offer to keep the password */setTimeout(()=>location.reload(),900);return true}catch(e){cfg={};say('Could not reach GitHub. Check your connection.');return false}}
function disconnect(){cfg={};try{rawDel.call(localStorage,CK)}catch(e){}say('Disconnected on this device. Your saves stay in the repo.')}
/* the panel. Mount it anywhere with CloudSave.panel(element) */
function panel(el){let keep=false,note='';const draw=()=>{const ago=meta.at?Math.round((Date.now()-meta.at)/60000):null;el.innerHTML=on()&&keep?
 `<div class="cs"><p><b>Keep the login on this iPhone</b></p><ol><li>Tap <b>Copy token</b>.</li><li>Open the <b>Passwords</b> app, tap <b>+</b>, then <b>New Password</b>.</li><li>Website: <b>${location.hostname}</b><br>User name: <b>${cfg.repo}</b><br>Password: hold the box and tap <b>Paste</b>.</li><li>Save.</li></ol><div class="row"><button class="go" data-cs="copy">Copy token</button><button data-cs="site">Copy website</button><button data-cs="user">Copy user name</button><button data-cs="done">Done</button></div><p class="soft" role="status">${note}</p><p class="soft">If the browser is ever cleared: open Cloud save, tap the Token box, pick this login, then Connect. The token opens your saves, so paste it only there.</p></div>`:on()?
 `<div class="cs"><p><b>Cloud save is on.</b> Progress syncs with <b>${cfg.repo}</b> (${C.file}).</p><p class="soft">${status||(ago==null?'Not synced yet.':ago<1?'Synced just now.':`Synced ${ago} min ago.`)}</p><div class="row"><button class="go" data-cs="now">Sync now</button><button data-cs="keep">Keep the login on my phone</button><button data-cs="off">Disconnect this device</button></div></div>`:
 `<div class="cs"><p><b>Cloud save</b> keeps your progress in a private GitHub repo, so it follows you between phone and computer and survives browser clean-ups. Set up once per device. Every game on this site shares it.</p>
 <details><summary>How to set it up (about 3 minutes)</summary><ol><li>On GitHub, create a new <b>private</b> repository, for example <b>guitar-saves</b>. It can be empty.</li><li>Go to Settings → Developer settings → Personal access tokens → <b>Fine-grained tokens</b> → Generate new token.</li><li>Repository access: <b>Only select repositories</b>, and pick guitar-saves. Permissions: Repository permissions → <b>Contents: Read and write</b>. Nothing else.</li><li>Copy the token and paste it below. It is kept only in this browser and is sent only to GitHub.</li></ol></details>
 <form data-cf><label>Repository<input id="csr" name="username" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="you/guitar-saves" value="${cfg.repo||'mposey82/guitar-saves'}"></label><label>Token<input id="cst" name="password" type="password" autocomplete="current-password" spellcheck="false" placeholder="github_pat_…"></label><div class="row"><button class="go" type="submit">Connect</button></div></form><p class="soft">Cleared the browser? If you kept the login in your phone's Passwords app, tap the Token box and pick it above the keyboard. Once connected, Keep the login on my phone shows how.</p><p class="soft" role="status">${status}</p></div>`};
 /* K-075: Safari did not offer to save a form that was filled in for the owner (30 December), so he adds the login to the Passwords app himself; the token is copied, never shown */const copy=async(t,w)=>{try{await navigator.clipboard.writeText(t);note=w+' copied.'}catch(e){note='This browser would not copy it.'}};
 draw();listeners.push(draw);el.addEventListener('submit',async e=>{e.preventDefault();await connect(el.querySelector('#csr').value,el.querySelector('#cst').value);draw()});el.onclick=async e=>{const b=e.target.closest('[data-cs]');if(!b)return;const a=b.dataset.cs;if(a=='now'){if(await sync())setTimeout(()=>location.reload(),700)}else if(a=='off')disconnect();else if(a=='keep'){keep=true;note=''}else if(a=='done')keep=false;else if(a=='copy')await copy(cfg.token,'Token');else if(a=='site')await copy(location.hostname,'Website');else if(a=='user')await copy(cfg.repo,'User name');draw()}}
/* a modal version, for apps without a settings page */
function open(){let d=document.getElementById('csdlg');if(!d){d=document.createElement('div');d.id='csdlg';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Cloud save');d.innerHTML='<div class="csb"><div id="csp"></div><div class="row"><button data-x>Close</button></div></div>';document.body.appendChild(d);d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-x]'))d.hidden=true});panel(d.querySelector('#csp'))}d.hidden=false;const f=d.querySelector('input,button');if(f)f.focus()}
const css=document.createElement('style');css.textContent=`.cs p{margin:6px 0}.cs details{margin:8px 0}.cs ol{padding-left:20px;line-height:1.45}.cs label{display:block;margin:8px 0}.cs input{display:block;width:100%;box-sizing:border-box;margin-top:4px;padding:10px;font:inherit;border-radius:8px;border:2px solid #5a4e8c;background:#1a1236;color:#fff6e0}.cs .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
#csdlg{position:fixed;inset:0;z-index:100;background:#0009;display:grid;place-items:center;padding:16px}#csdlg[hidden]{display:none}#csdlg .csb{background:#231a46;color:#fff6e0;border-radius:14px;padding:16px 18px;max-width:520px;width:100%;max-height:90vh;overflow:auto;font-family:inherit}`;document.head.appendChild(css);
/* sync on load (reload once if another device had newer progress), and when the page is hidden */
if(on())sync().then(ch=>{if(ch&&!sessionStorage.getItem('cs-rl')){sessionStorage.setItem('cs-rl','1');location.reload()}else sessionStorage.removeItem('cs-rl')});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='hidden'&&on()&&Object.keys(meta.mt).some(k=>meta.mt[k]>meta.at))sync({keepalive:true})});
/* coming back to a page left open: fetch what the other device did before this one can save over it */
let left=0;document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='hidden'){left=Date.now();return}if(on()&&left&&Date.now()-left>20000)sync().then(ch=>{if(ch)location.reload()})});
/* K-074: put one file on its own branch of the same private repo, away from the saves. Checks each time that the repo is still private */
async function put(path,blob,branch,msg){if(!on())throw new Error('Cloud save is off.');const R=`${API}/repos/${cfg.repo}`,j=async(u,o={})=>{const r=await fetch(R+u,{headers:{...hdr(),...(o.body?{'Content-Type':'application/json'}:{})},cache:'no-store',...o});return{s:r.status,ok:r.ok,j:await r.json().catch(()=>({}))}};
 const i=await j('');if(!i.ok)throw new Error(`GitHub said ${i.s}`);if(!i.j.private)throw new Error('That repo is public now, so nothing was sent.');
 let b=await j('/git/ref/heads/'+branch);if(b.s==404){const m=await j('/git/ref/heads/'+(i.j.default_branch||'main'));if(!m.ok)throw new Error(`GitHub said ${m.s}`);b=await j('/git/refs',{method:'POST',body:JSON.stringify({ref:'refs/heads/'+branch,sha:m.j.object.sha})});if(!b.ok&&b.s!=422)throw new Error(`GitHub said ${b.s}`)}else if(!b.ok)throw new Error(`GitHub said ${b.s}`);
 const data=await new Promise((y,n)=>{const f=new FileReader();f.onload=()=>y(String(f.result).split(',')[1]);f.onerror=()=>n(f.error);f.readAsDataURL(blob)});
 const p=await j('/contents/'+path.split('/').map(encodeURIComponent).join('/'),{method:'PUT',body:JSON.stringify({message:msg,content:data,branch})});if(!p.ok&&p.s!=422)throw new Error(`GitHub said ${p.s}`);/* 422: it is there already, from a try whose answer got lost */return true}
window.CloudSave={put,onStatus(f){listeners.push(()=>f(status))},get repo(){return cfg.repo},panel,open,sync,connect,disconnect,on};
})();
