/* ---------- K-036: every game menu leads with two easy ways in: its Journey (levels to climb) and "Surprise me" (a random
   setup at your level). All the detailed choices fold away under "Choose everything yourself". Owner 2026-12-21:
   "Overwhelming options for fret keep. Should have a randomize selection option and /or a levels to progress type option.
   Ok to have these details but should have both of those ... Check across games for same sort of thing". ---------- */
const MORE={};
const rpick=a=>a[Math.random()*a.length|0];
function surpriseSay(txt){if(!S)return;S.say='Surprise: '+txt;(S.pop=S.pop||[]).push({x:.5,y:.32,s:txt,t:3.2,d:3.2,z:17,c:'#fff6e0'})}
const SURP={
 /* scales games: a random key pair, a voice weighted toward the easier ones, a position or a route, a pattern */
 road:g=>dSurprise(g),keep:g=>dSurprise(g),gal:g=>dSurprise(g),
 blast:()=>{O.mode=Math.random()<.6?'M':'m';const K=O.mode=='m'?MINK2:MAJK;O.key=rpick(K);const ok=stage(O.key,O.mode,'open').length>2,cl=id=>(+LV[(O.key+(O.mode=='m'?'m':''))+':'+id]||0)>=20;
  /* open chords, power chords or the first triads; a cleared level opens the next one up for surprises too */const ids=STG.map(x=>x[0]).filter(id=>id!='mix'&&(id!='open'||ok));let top=Math.min(ids.length,3);while(top<ids.length&&cl(ids[top-1]))top++;O.stg=rpick(ids.slice(0,top));
  put('ga-set',O);const txt=`${O.key}${O.mode=='m'?'m':''} family, ${STG.find(x=>x[0]==O.stg)[1].toLowerCase()}`;$('#pick').hidden=true;start(GAMES.findIndex(x=>x.id=='blast')).then(()=>surpriseSay(txt))},
 moon:()=>{O.dkey=rpick(CIRC);O.dsc=rpick(MFSC);MFST=Math.random()*(Math.min(MFJ.un,MFS.length-1)+1)|0;put('ga-set',O);const txt=`${O.dkey} / ${relMin(O.dkey)}m, ${DSC[O.dsc].n}, ${MFS[MFST].n}`;$('#pick').hidden=true;start(GAMES.indexOf(MF)).then(()=>surpriseSay(txt))}};
for(const g of Object.keys(TJL))SURP[g]=tSurprise;
function dSurprise(gid){const GAL=gid=='gal',w=Math.random(),has=k=>DSC[k],E=['mpent','Mpent'].filter(has),M=['minor','major','blues'].filter(has),X=Object.keys(DSC).filter(k=>!E.includes(k)&&!M.includes(k));
 O.dkey=rpick(CIRC);O.dsc=rpick(w<.55||!M.length?E:w<.85||!X.length?M:X);const rr=Math.random();O.droute=rr<.72?String(Math.random()*5|0):rr<.88?'walk':rr<.95?'diag':'str';
 if(GAL)O.gpat=rpick(Object.keys(PSK));else O.dpat=rpick(Object.keys(PATS));put('ga-set',O);
 const where=/^\d$/.test(O.droute)?PN(O.dsc,+O.droute):{walk:'all five positions',diag:'climbing the neck',str:'along one string'}[O.droute],txt=`${O.dkey} / ${relMin(O.dkey)}m, ${DSC[O.dsc].n}, ${where}`;
 $('#pick').hidden=true;start(GAMES.findIndex(x=>x.id==gid)).then(()=>surpriseSay(txt))}
/* technique games and Lantern Catch: free play at a random level you have reached (or the next one up); nothing is recorded as a Journey round */
function tSurprise(g){const j=tjGet(g),L=TJL[g],top=Math.min(L.length-1,(j.lv||0)+1),l=L[Math.random()*(top+1)|0],saved={};if(g=='harm'){saved.hpat=O.hpat;O.hpat=rpick(['mix','along','across','both'])}for(const k in l.o){saved[k]=O[k];O[k]=l.o[k]}TJRUN={g,saved,l};$('#pick').hidden=true;
 start(GAMES.findIndex(x=>x.id==g)).then(()=>{if(!S||G.id!=g){tjRestore();return}surpriseSay(l.d+(g=='harm'?', '+{mix:'mixed',along:'along one string',across:'across the strings',both:'along and across'}[O.hpat]:''))})}
/* reshape a menu after it is drawn: the quick row first, the details folded */
function quickMenu(){const st=$('#pick'),w=st&&st.querySelector('.w');if(!w||w.dataset.q)return;w.dataset.q=1;const t=(w.querySelector('h1')||{}).textContent||'',G2=GAMES.find(x=>x.name==t);if(!G2||!SURP[G2.id])return;const id=G2.id;
 const row=document.createElement('div');row.className='qk';row.innerHTML=`<button class="sur" id="sur"><b>Surprise me</b><span>${id=='blast'?'A random key and a way to play its chords, at your level':id=='moon'?'A random key, voice and stage you have opened':TJL[id]?'A random level you have reached, or the next one':'A random key, scale, position and pattern'}</span></button>`;
 row.querySelector('#sur').onclick=e=>{e.stopPropagation();SURP[id](id)};
 const or=w.querySelector('h2.or'),play=[...w.querySelectorAll('.seg')].find(s=>s.querySelector('[data-t],[data-o="dtap"],[data-mo="dtap"]'));
 if(TJL[id]){if(or)or.before(row);return}
 const anchor=or||[...w.querySelectorAll('h2')].find(h=>/Key pair/.test(h.textContent));if(!anchor)return;anchor.before(row);if(play)row.after(play);/* K-039: where on the neck stays in view on the scales games */const wh=[...w.querySelectorAll('.seg')].find(s=>s.querySelector('[data-o="droute"]'));if(wh)(play||row).after(wh);
 const det=document.createElement('details');det.className='more';if(MORE[id])det.open=true;det.innerHTML='<summary>Choose everything yourself</summary>';det.addEventListener('toggle',()=>{MORE[id]=det.open});
 const go=w.querySelector('.go2'),stop=id=='moon'?[...w.querySelectorAll('h2')].find(h=>/Stage/.test(h.textContent)):go,move=[];let n=id=='moon'?anchor:anchor.nextSibling;while(n&&n!==stop&&n!==go){move.push(n);n=n.nextSibling}
 if(id=='moon')anchor.before(det);else anchor.after(det);for(const m of move)det.append(m);if(id!='moon')anchor.remove()}
new MutationObserver(quickMenu).observe($('#pick'),{childList:true,subtree:false});

/* K-039: the owner asked for all five positions in Night Drive and Rooftop Runner; switch the shared route to it once */
try{if(!localStorage.getItem('ga-k039')){O.droute='walk';put('ga-set',O);localStorage.setItem('ga-k039','1')}}catch(e){}
