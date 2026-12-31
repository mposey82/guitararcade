/* ---------- results: stay on the screen you just played, say how it went, then move on ---------- */
var Hn=0;
/* the frame of the panel carries the result: green for right, yellow for partly, red for wrong. The next screen clears it */
const rim=k=>{const w=$('#win');w.classList.remove('good','part','bad');if(k){void w.offsetWidth;w.classList.add(k)}};
function hold(ok,title,text,then,keep){text=(text+hcNote()).replace(/ for 0\b/g,' for nothing');const w=$('#win'),id=++Hn,b0=B,go=()=>{if(Hn!==id)return;Hn++;if(B===b0)then()};
 w.querySelectorAll('button').forEach(b=>b.disabled=true);const st=w.querySelector('.st');if(st)st.outerHTML=bars();const ct=w.querySelector('.ct');if(ct)ct.style.visibility='hidden';
 const k=ok==1?'good':ok?'part':'bad',rows=w.querySelectorAll('.row'),r=rows[rows.length-1];if(r&&!keep)r.remove();const ms=ok?Math.min(5000,1500+text.replace(/<[^>]*>/g,'').length*30):an?7000:0;
 w.insertAdjacentHTML('beforeend',`<div class="res ${k}" role="status"><div><p class="rt">${title}</p>${text?`<p>${text}</p>`:''}</div>${btn('n',`Continue${ms?`<i class="rf" style="animation-duration:${ms}ms"></i>`:''}`,'go')}</div>`);
 on={n:go};tapK=null;onMic=null;adv=null;foc();rim(k);w.scrollTop=1e5;if(ms)setTimeout(go,ms)}
/* K-069 (owner 2026-12-29: "if miss then bad guy gets initiative and does an attack next. In general should be some consequence for a miss"): a red result, whoever it was, lets one enemy hit that hero at once, before the next hero moves. One rule for everything: green full, yellow weak, red struck. No ear question: the miss was the chance to parry */
function strikeBack(){const h=B.who,i=B.idx,b0=B,t=B.foes[B.t],f=t&&t.hp>0&&!t.out?t:alive().find(x=>!x.out);if(!f||!h||!(V.hp[h]>0))return next(i+1,'');const d=Math.max(1,Math.round(f.a*(.9+Math.random()*.2)*(f.chill?.65:1)*(B.brace?.5:1))),w=Math.min(B.ward,d),n=d-w;B.ward-=w;B.who=null;B.en=2;B.cf=f.i;V.hp[h]=Math.max(0,V.hp[h]-n);f.lunge=.35;B.hurt[h]=.4;num2(h,n?'-'+n:'Ward',n?'#ff9a8a':'#7ad8e8');
 const id=++Hn,go=()=>{if(Hn!==id)return;Hn++;if(B===b0)up().length?next(i+1,''):beaten()};win(`${bars()}<h2>${f.n} strikes back!</h2><p>${n?`${HERO[h].n} takes ${n}${V.hp[h]?'':', and is down'}.`:'The ward soaks it up.'}</p><div class="row">${btn('n','Continue<i class="rf" style="animation-duration:2600ms"></i>','go')}</div>`,{n:go});rim('bad');setTimeout(go,2600)}
const passQ=m=>(hcNote(),next(B.idx+1,m)),pass=(m,ok=1,t=ok==1?'Done':'Not quite')=>hold(ok,t,m,()=>B.mv?mvEnd(ok):alive().length?ok?next(B.idx+1,''):strikeBack():won(''));
