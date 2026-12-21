/* ---------- Journeys for Lantern Catch, Bell Tower and the four technique games (K-019) ----------
   Short rounds. Land 90% (and, in the beat games, half on the beat) to move up a level; under 70% eases back.
   Each level is a set of settings used only for that round; the player's own Settings are put back afterwards. */
const TJL={
 lamp:[{d:'Low strings, frets 0 to 3, relaxed',o:{neck:'3',pace:'1.4'}},{d:'All strings, frets 0 to 5, relaxed',o:{neck:'5',pace:'1.4'}},{d:'Frets 0 to 5, normal speed',o:{neck:'5',pace:'1'}},{d:'Up to fret 12, normal speed',o:{neck:'12',pace:'1'}},{d:'Up to fret 12, fast',o:{neck:'12',pace:'.7'}}],
 bend:[{d:'Half-step bends, relaxed',o:{bend:'half',pace:'1.4'}},{d:'Whole-step bends, relaxed',o:{bend:'full',pace:'1.4'}},{d:'Half and whole steps, relaxed',o:{bend:'mix',pace:'1.4'}},{d:'Half and whole steps, normal speed',o:{bend:'mix',pace:'1'}},{d:'Half and whole steps, fast',o:{bend:'mix',pace:'.7'}}],
 slide:[{d:'One scale step, 60 BPM',o:{tbpm:'60'},far:1},{d:'One scale step, 70 BPM',o:{tbpm:'70'},far:1},{d:'One or two steps, 70 BPM',o:{tbpm:'70'},far:2},{d:'One or two steps, 85 BPM',o:{tbpm:'85'},far:2},{d:'One or two steps, 100 BPM',o:{tbpm:'100'},far:2}],
 harm:[{d:'12th-fret harmonics, 60 BPM',o:{tbpm:'60'},hl:1},{d:'Frets 12 and 7, 60 BPM',o:{tbpm:'60'},hl:2},{d:'Frets 12, 7 and 5, 70 BPM',o:{tbpm:'70'},hl:3},{d:'Frets 12, 7, 5 and 4, 70 BPM',o:{tbpm:'70'},hl:4},{d:'The whole neck: frets 4 to 24, 80 BPM',o:{tbpm:'80'},hl:8}],
 run:[{d:'60 BPM',o:{tbpm:'60'}},{d:'70 BPM',o:{tbpm:'70'}},{d:'80 BPM',o:{tbpm:'80'}},{d:'95 BPM',o:{tbpm:'95'}},{d:'110 BPM',o:{tbpm:'110'}}],
 dyn:[{d:'60 BPM',o:{tbpm:'60'}},{d:'70 BPM',o:{tbpm:'70'}},{d:'80 BPM',o:{tbpm:'80'}},{d:'95 BPM',o:{tbpm:'95'}},{d:'110 BPM',o:{tbpm:'110'}}]};
const TJBEAT={slide:1,harm:1,run:1,dyn:1},TJN=20;
let TJ={};try{TJ=JSON.parse(localStorage.getItem('ga-tj')||'{}')}catch(e){}const saveTJ=()=>put('ga-tj',TJ);
const tjGet=g=>TJ[g]=TJ[g]||{lv:0,plus:0,runs:[]};
function tjLevel(g){const j=tjGet(g),L=TJL[g],l=L[Math.min(j.lv,L.length-1)];if(j.lv<L.length)return l;const add=5*(j.plus||0);return{...l,d:l.d.replace(/(\d+) BPM/,(m,x)=>(+x+add)+' BPM')+(l.o.tbpm?'':' (mastered)'),o:{...l.o,...(l.o.tbpm?{tbpm:String(+l.o.tbpm+add)}:{})}}}
let TJRUN=null;
function tjStart(g){const l=tjLevel(g),saved={};for(const k in l.o){saved[k]=O[k];O[k]=l.o[k]}TJRUN={g,saved,l};start(GAMES.findIndex(x=>x.id==g)).then(()=>{if(!S||G.id!=g){tjRestore();return}S.jn={tj:1};S.lives=99;S.far=l.far;S.hl=l.hl;hudB&&hudB()})}
function tjRestore(){if(!TJRUN)return;for(const k in TJRUN.saved)O[k]=TJRUN.saved[k];TJRUN=null;put('ga-set',O)}
/* called every frame from the games' steps: ends the round after TJN notes */
function tjTick(s){if(!s||s!==S||!s.jn||!s.jn.tj||s.over||!TJRUN)return;const n=TJBEAT[G.id]?(s.st?s.st.n:0):(s.hits+(s.mi||0));if(n>=TJN)tjEnd(s)}
function tjEnd(s){s.over=true;bandOff();mRun(s,G.id);riffEnd();const g=G.id,j=tjGet(g),L=TJL[g],beat=TJBEAT[g],n=beat?s.st.n:s.hits+(s.mi||0),h=beat?s.st.h:s.hits,acc=n?h/n:0,ob=beat?(h?s.st.ob/h:0):1,was=tjLevel(g).d;let msg,cls='';
 if(acc>=.9&&ob>=.5){cls='up';if(j.lv<L.length-1){j.lv++;msg=`Level up. Next: ${tjLevel(g).d}.`}else if(j.lv==L.length-1&&!j.done){j.lv=L.length;j.done=1;j.plus=TJBEAT[g]?1:0;msg=TJBEAT[g]?`Every level cleared. From here the tempo keeps rising: ${tjLevel(g).d}.`:'Every level cleared. Keep it sharp: the top level stays as your practice.'}else{if(TJBEAT[g])j.plus=(j.plus||0)+1;msg=TJBEAT[g]?`Faster again: ${tjLevel(g).d}.`:'Clean again at the top level.'}}
 else if(acc<.7){cls='dn';if(j.plus>0){j.plus--;msg=`A tough one. Easing back: ${tjLevel(g).d}.`}else if(j.lv>0){j.lv=Math.min(j.lv,L.length)-1;j.done=0;msg=`A tough one. Back a level for now: ${tjLevel(g).d}.`}else msg='A tough one. Same again; you will get there.'}
 else msg=beat?'Close. Land 90%, with half of them on the beat, to move up.':'Close. Land 90% to move up.';
 const run={t:Date.now(),d:was,acc:Math.round(acc*100),ob:beat?Math.round(ob*100):null,up:cls};j.runs=[run,...(j.runs||[])].slice(0,30);saveTJ();tjRestore();
 $('#pads').hidden=true;$('#end').innerHTML=`<h1>${cls=='up'?'Level up':'Round over'}</h1><div class="jg"><div><b>${run.acc}%</b><span>landed</span></div>${beat?`<div><b>${run.ob}%</b><span>on the beat</span></div>`:''}<div><b>${s.score}</b><span>points</span></div></div><p>${msg}</p><div class="row"><button class="go" id="ag">Next round</button><button id="bk">${GNAME[g]} menu</button></div>`;$('#end').hidden=false;$('#ag').onclick=()=>tjStart(g);$('#bk').onclick=()=>{leave();tpick(g)};$('#ag').focus()}
/* a small menu for these games: Journey or free play */
function tpick(g){window.PICKER=()=>tpick(g);const st=$('#pick'),G2=GAMES.find(x=>x.id==g),j=tjGet(g),R=(j.runs||[]).slice(0,8),l=tjLevel(g),L=TJL[g];
 st.hidden=false;$('#home').inert=true;st.innerHTML=`<div class="w"><h1>${G2.name}</h1><p class="soft">${G2.how}</p>
 <div class="jc"><div><b>Journey</b><span>Level ${Math.min(j.lv+1,L.length)} of ${L.length}${j.lv>=L.length?' cleared':''}: ${l.d}. Rounds of ${TJN} notes. Land 90%${TJBEAT[g]?', with half on the beat,':''} to move up.</span>${R.length?`<span class="jr">${R.map(r=>`<i class="${r.up}" title="${r.acc}% landed${r.ob!=null?', '+r.ob+'% on the beat':''}">${r.acc}</i>`).join('')}</span>`:''}</div><div class="jb"><button class="go" id="tj">${R.length?'Continue':'Start'}</button>${R.length?'<button id="tjr">Restart from level 1</button>':''}</div></div>
 <h2 class="or">Or play freely</h2><p class="soft">Free play uses your Settings on the home screen${TJBEAT[g]?' and climbs in tempo as you land notes':''}.</p>
 <div class="go2"><button class="go" id="tf">Free play</button><button id="tx">Back</button></div></div>`;
 st.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id=='tj')return tjStart(g);if(b.id=='tjr'){TJ[g]={lv:0,plus:0,runs:[]};saveTJ();return tjStart(g)}if(b.id=='tf')return start(GAMES.findIndex(x=>x.id==g));if(b.id=='tx'){st.hidden=true;$('#home').inert=false;window.PICKER=null;tiles()}}}
