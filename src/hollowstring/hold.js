/* ---------- results: stay on the screen you just played, say how it went, then move on ---------- */
var Hn=0;
/* the frame of the panel carries the result: green for right, yellow for partly, red for wrong. The next screen clears it */
const rim=k=>{const w=$('#win');w.classList.remove('good','part','bad');if(k){void w.offsetWidth;w.classList.add(k)}};
function hold(ok,title,text,then,keep){text=(text+hcNote()).replace(/ for 0\b/g,' for nothing');const w=$('#win'),id=++Hn,b0=B,go=()=>{if(Hn!==id)return;Hn++;if(B===b0)then()};
 w.querySelectorAll('button').forEach(b=>b.disabled=true);const st=w.querySelector('.st');if(st)st.outerHTML=bars();const ct=w.querySelector('.ct');if(ct)ct.style.visibility='hidden';
 const k=ok==1?'good':ok?'part':'bad',rows=w.querySelectorAll('.row'),r=rows[rows.length-1];if(r&&!keep)r.remove();const ms=ok?Math.min(5000,1500+text.replace(/<[^>]*>/g,'').length*30):an?7000:0;
 w.insertAdjacentHTML('beforeend',`<div class="res ${k}" role="status"><div><p class="rt">${title}</p>${text?`<p>${text}</p>`:''}</div>${btn('n',`Continue${ms?`<i class="rf" style="animation-duration:${ms}ms"></i>`:''}`,'go')}</div>`);
 on={n:go};tapK=null;onMic=null;adv=null;foc();rim(k);w.scrollTop=1e5;if(ms)setTimeout(go,ms)}
const passQ=m=>(hcNote(),next(B.idx+1,m)),pass=(m,ok=1,t=ok==1?'Done':'Not quite')=>hold(ok,t,m,()=>alive().length?next(B.idx+1,''):won(''));
