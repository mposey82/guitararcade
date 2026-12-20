/* ---------- Moonfall Castle (K-022): a side-scrolling castle run in a drawn gothic style (moonart.js).
   Notes from the scale position are the monsters (low strings walk, high strings fly), a chord is the power strike
   against an armoured knight, and each stage ends with a boss that plays a riff you answer. Built on Night Drive's
   note engine (dInit, dFill, dPlay, band), so timing, scoring and weak-spot stats are the same. ---------- */
const MFS=[{n:'The Gate',box:0,bpm:60},{n:'The Great Hall',box:1,bpm:62},{n:'The Chapel',box:2,bpm:64},{n:'The Library',box:3,bpm:66},{n:'The Bell Tower',box:4,bpm:68},{n:'The Moon Stair',box:'walk',bpm:64}];
const MFN=36,MFSC=['mpent','Mpent','minor','major','blues'];
let MFJ={un:0,best:{},runs:[]};try{MFJ={...MFJ,...JSON.parse(localStorage.getItem('ga-moon')||'{}')}}catch(e){}
const mfSave=()=>put('ga-moon',MFJ);let MFST=0;
if(typeof GNAME=='object')GNAME.moon='Moonfall Castle';
/* the art is in moonart.js (K-029) */
/* knights stand on the first beat of every second bar; the notes around them make room */
function mfKnights(s){s.K=[];for(let b=12;b<4+s.endN;b+=8)s.K.push({b})}
const mfWin=s=>{const spb=60/s.bpm;return Math.min(.11,.22*spb)*[1.45,1,.7][+O.mgn]};
function mfKill(s,k,onT){const spb=60/s.bpm,lat=s.tap?+O.latT/1000:(O.lat===''?.07:+O.lat/1000),tOn=s.tb-((performance.now()-onT)/1000+lat)/spb,ob=Math.abs((tOn-k.b)*spb)<mfWin(s);
 k.done=1;k.ok=1;s.kst.h++;if(s.lives<5)s.lives++;s.kst.n++;if(ob)s.kst.ob++;const p=hit(s,ob?30:20);rimK(ob?'good':'part');const G2=s.mfGeo||{};const u=G2.u||3,x=G2.sx!=null?G2.sx+(k.t/spb)*G2.bp+u*4:150;
 s.wh=.2;s.pw=.5;s.wt={x,y:(G2.fy||160)-u*24};s.pt={x,y:(G2.fy||160)-u*24};boom(s,x/(s.lw||250),((G2.fy||160)-u*24)/(s.lh||210),DK(),ob?24:16,p);
 s.say=`${cname(k.R,k.q)}: power strike`+(ob?', on the beat':'');if(s.on)s.on([])}
function mfNoteHit(s,c,ob,p){const G2=s.mfGeo;if(!G2)return;const spb=60/s.bpm,x=G2.sx+(c.t/spb)*G2.bp,fly=c.s>=3,y=fly?G2.fy-G2.u*(24+(c.s-3)*6):G2.fy-G2.u*20;s.wh=.2;s.pw=0;s.wt={x,y};boom(s,x/(s.lw||250),y/(s.lh||210),c.ct?DK():'#e8e0c8',ob?16:11,p)}
/* ---------- the boss: it plays a riff from your position, you answer it in the next bar ---------- */
function mfRiff(s,lv){const a=[...new Map(dPos(s.box).map(x=>[OPEN[x.s]+x.f,x])).values()].sort((x,y)=>(OPEN[x.s]+x.f)-(OPEN[y.s]+y.f)),rp=dRootPc(),roots=a.map((x,i)=>mod(OPEN[x.s]+x.f-rp,12)==0?i:-1).filter(i=>i>=0);
 const P=[[[0,1,2,3],[3,2,1,0],[0,1,2,1]],[[0,2,1,3],[2,1,0,1],[0,1,3,2]],[[0,2,4,3],[4,2,1,0],[0,3,1,2]]][Math.min(2,lv)],pat=P[Math.random()*P.length|0],span=Math.max(...pat);
 let i0=roots.filter(i=>i+span<a.length);i0=i0.length?i0[Math.random()*i0.length|0]:Math.max(0,Math.min(a.length-1-span,Math.random()*(a.length-span)|0));
 return pat.map(d=>{const x=a[Math.min(a.length-1,i0+d)];return{s:x.s,f:x.f,m:OPEN[x.s]+x.f,box:s.box}})}
function mfBossStart(s){const B0=Math.ceil(s.tb/4+.25)*4;s.boss={hp:3,ph:'enter',b0:B0,x:1.15,lv:0,tries:0};s.nx=null;dMark(s);s.say='Something stirs in the dark'}
function mfCycle(s,B){const b=s.boss;b.c=B;b.riff=mfRiff(s,b.lv).map((e,i)=>({...e,cb:B+i,rb:B+4+i}));b.got=0;b.ph='call'}
function mfBossStep(s,dt){const b=s.boss,spb=60/s.bpm;b.hurt=Math.max(0,(b.hurt||0)-dt);
 if(b.ph=='enter'){b.x=Math.max(.74,1.15-(s.tb-b.b0+4)/4*.41);if(s.tb>=b.b0)mfCycle(s,b.b0);return}
 if(b.ph=='won')return;
 if(b.ph=='call'){for(const e of b.riff)if(s.tb>=e.cb&&!e.shown){e.shown=1;s.nx=e;dMark(s);s.say=`It plays ${dName(e.m)}`}if(s.tb>=b.c+3.8&&s.nx){s.nx=null;dMark(s)}if(s.tb>=b.c+4-.35){b.ph='resp';s.say='Your turn'}return}
 if(b.ph=='resp'){if(inp.onset&&!s.tap)s.onT=performance.now();if(inp.note!=null&&!s.tap)mfPlay(s,inp.note,s.onT&&performance.now()-s.onT<260?s.onT:performance.now());
  const e=b.riff[b.got];if(e&&s.tb>e.rb+1.1){e.bad=1;b.fail=1}
  if(b.got>=b.riff.length||b.fail||s.tb>b.c+8.6){const ok=b.got>=b.riff.length;b.ph='rest';b.rest=b.c+12;s.bst.n++;
   if(ok){s.bst.h++;b.hp--;if(s.lives<5)s.lives++;b.hurt=.6;b.lv++;const x=b.px||180,y=b.py||120;s.wh=.2;s.pw=.5;s.wt={x,y:y-6};s.pt={x,y:y-6};boom(s,x/(s.lw||250),y/(s.lh||210),DK(),28,hit(s,40));rimK('good');s.say=b.hp?'The riff lands. Again!':'The moon bat falls!';
    if(!b.hp){b.ph='won';setTimeout(()=>{if(S===s&&!s.over)mfEnd(s,true)},1600)}}
   else{s.hurt=.7;miss(s);s.say=`The riff got away. It went ${b.riff.map(x=>dName(x.m)).join(' ')}`}}
  return}
 if(b.ph=='rest'&&s.tb>=b.rest-.01)mfCycle(s,b.rest)}
function mfPlay(s,m,onT){const b=s.boss;if(!b||b.ph!='resp')return true;const e=b.riff[b.got];if(!e)return true;const spb=60/s.bpm,lat=s.tap?+O.latT/1000:(O.lat===''?.07:+O.lat/1000),tNow=s.tb-((performance.now()-onT)/1000+lat)/spb,off=(tNow-e.rb)*spb;
 if(m==e.m&&tNow>e.rb-1){b.got++;e.got=1;const ob=Math.abs(off)<mfWin(s);if(ob)s.bst.ob++;rimK(ob?'good':'part');s.wh=.2;s.pw=0;s.wt={x:b.px||180,y:(b.py||120)-4};if(s.on)s.on([m]);s.say=ob?'On the beat':off<0?'A little early':'A little late';return true}
 rimK('bad');s.combo=0;s.say=mod(m-e.m,12)==0?`Right note, other octave: ${STR[e.s]} string, fret ${e.f}`:`That was ${dName(m)}. The riff wants ${dName(e.m)}`;return true}
/* ---------- the stage ---------- */
function mfStep(s,dt){if(s.over)return;
 if(!s.dr){dInit(s);const S0=MFS[s.mst];s.route=String(S0.box);s.pat='up';s.sub=1;s.bpm=S0.bpm;s.seq=dSeq(s);s.si=0;s.box=s.seq[0].box;s.endN=S0.box=='walk'?(i=>i>0?i:s.seq.length)(s.seq.findIndex((x,i)=>i>0&&x.box<s.seq[i-1].box)):MFN;s.lives=5;s.kst={n:0,h:0,ob:0};s.bst={n:0,h:0,ob:0};s.wx=0;mfKnights(s);s.mPlay=(m,onT)=>s.boss?mfPlay(s,m,onT):false;dpads();hudB()}
 s.hurt=Math.max(0,(s.hurt||0)-dt);s.wh=Math.max(0,(s.wh||0)-dt);s.pw=Math.max(0,(s.pw||0)-dt);const spb=60/s.bpm;
 if(s.boss){const tb0=s.tb;s.tb+=dt/spb;if(Math.floor(s.tb)>Math.floor(tb0))s.pulse=1;s.pulse=Math.max(0,s.pulse-dt*4);if(s.boss.ph=='enter')s.wx+=dt/spb*12;if(s===S)bandTick(s);mfBossStep(s,dt);return}
 const L0=s.lives;dStep(s,dt);if(s.lives<L0)s.hurt=.7;if(s.tb>=s.firstB)s.wx+=dt/spb*12;
 s.N=s.N.filter(a=>!s.K.some(k=>a.b>=k.b-1&&a.b<=k.b+1));
 for(const k of s.K){k.t=(k.b-s.tb)*spb;if(k.done)continue;if(!k.R&&k.t<6*spb){const e=s.chordAt&&s.chordAt(k.b);if(e){k.R=e.R;k.q=e.q;if(e.q=='dim')k.skip=k.done=1}}
  if(k.R&&k.t<-Math.max(.6,1.2*spb)){k.done=1;s.kst.n++;s.hurt=.7;miss(s);s.say=`The ${cname(k.R,k.q)} knight got through. Strum ${cname(k.R,k.q)} when it reaches you`}}
 if(inp.onset){s.ku=false;s.kn=0;s.konT=performance.now()}
 if(inp.chroma&&!s.ku&&!s.tap){const k=s.K.find(k=>!k.done&&k.R&&k.t<spb*1.1);if(k&&isChord(inp.chroma,k.R,k.q)){s.kn=(s.kn||0)+1;if(s.kn>=4){s.ku=true;mfKill(s,k,s.konT||performance.now())}}}
 if(s.si>=s.endN&&!s.N.length&&s.K.every(k=>k.done))mfBossStart(s)}
function mfBot(s,dt){if(!s.dr)return;const lat=s.tap?+O.latT:(O.lat===''?70:+O.lat),now=performance.now()+lat;
 if(s.boss){const b=s.boss;if(b.ph=='resp'){const e=b.riff[b.got];if(e&&s.tb>=e.rb-.02)mfPlay(s,e.m,now)}return}
 const n=s.N.find(a=>!a.ok);if(n&&n.t<.01&&n.t>-.1)dPlay(s,n.m,now);
 const k=s.K.find(k=>!k.done&&k.R&&k.t<.01&&k.t>-.1);if(k)mfKill(s,k,now)}
function mfEnd(s,won){s.over=true;bandOff();riffEnd();mRun(s,'moon');const st=s.st,acc=st.n?st.h/st.n:0,ob=st.h?st.ob/st.h:0,i=s.mst;
 if(won&&!s.demo){MFJ.un=Math.max(MFJ.un,Math.min(MFS.length-1,i+1));MFJ.best[i]=Math.max(MFJ.best[i]||0,s.score);MFJ.runs=[{t:Date.now(),st:i,acc:Math.round(acc*100),ob:Math.round(ob*100),k:s.kst.h+'/'+s.kst.n,sc:s.score},...MFJ.runs].slice(0,30);mfSave()}
 const nx=i+1<MFS.length;$('#pads').hidden=true;
 $('#end').innerHTML=`<h1>${MFS[i].n}: cleared</h1><div class="jg"><div><b>${Math.round(acc*100)}%</b><span>notes landed</span></div><div><b>${Math.round(ob*100)}%</b><span>on the beat</span></div><div><b>${s.kst.h}/${s.kst.n}</b><span>chord strikes</span></div><div><b>${s.score}</b><span>points</span></div></div><p>${nx?`Next: ${MFS[i+1].n}, ${MFS[i+1].box=='walk'?'all five positions, climbing the neck':posName(MFS[i+1].box)}.`:'The castle is yours in this key. Try another key pair or voice.'}</p><div class="row">${nx?'<button class="go" id="ag">Next stage</button>':''}<button${nx?'':' class="go"'} id="bk">Castle menu</button></div>`;
 $('#end').hidden=false;if(nx)$('#ag').onclick=()=>{MFST=i+1;start(GAMES.indexOf(MF))};$('#bk').onclick=()=>{leave();mfPick()};($('#ag')||$('#bk')).focus()}
const MF={id:'moon',name:'Moonfall Castle',c:'#5a7ad8',skill:'Scales, chords and riffs',how:'Walk the castle in your key. Play each monster\'s note as it reaches your whip, strum the chord on a knight\'s shield, and answer the boss\'s riff.',
 make:()=>({N:[],K:[],lane:0,d:0,kind:'moon',mst:MFST}),bot:mfBot,step:mfStep,draw:mfDraw};
GAMES.push(MF);
/* tap a knight when playing without a guitar */
document.addEventListener('pointerdown',e=>{if(!G||G.id!='moon'||!S||!S.tap||!S.dr||paused||e.target.id!='cv'||!S.mfK)return;const r=e.target.getBoundingClientRect(),px=(e.clientX-r.left)/(S.mfQ||1);
 const k=S.mfK.map(x=>({...x,d:Math.abs(x.x-px)})).sort((a,b)=>a.d-b.d)[0];if(k&&k.d<44/(S.mfQ||1)&&k.k.t<60/S.bpm*1.1){e.preventDefault();mfKill(S,k.k,performance.now())}},{passive:false});
/* ---------- the menu ---------- */
function mfPick(){window.PICKER=mfPick;const st=$('#pick'),un=Math.min(MFJ.un,MFS.length-1);if(!MFSC.includes(O.dsc))O.dsc='mpent';if(MFST>un)MFST=un;
 const sg=(k,l,opts)=>`<div class="seg" role="group" aria-label="${l}"><span class="sl">${l}</span>${opts.map(([v,t])=>`<button data-mo="${k}" data-v="${v}" aria-pressed="${O[k]==v}">${t}</button>`).join('')}</div>`;
 st.hidden=false;$('#home').inert=true;st.style.setProperty('--key',DK());st.innerHTML=`<div class="w"><h1>Moonfall Castle</h1><p class="soft">${MF.how} Low strings walk in as skeletons, high strings fly in as bats. Every stage is one scale position; the last climbs through all five.</p>
 ${sg('dtap','Play with',[['0','My guitar'],['1','Tap the notes']])}
 <h2>Key pair</h2><div class="keys" role="group" aria-label="Key pair">${CIRC.map(k=>`<button data-mk="${k}" style="--kc:${KCOL[k]}" aria-pressed="${k==O.dkey}">${k} / ${relMin(k)}m</button>`).join('')}</div>
 ${sg('dsc','Voice',MFSC.map(k=>[k,DSC[k].n]))}
 <h2>Stage</h2><div class="seg" role="group" aria-label="Stage">${MFS.map((x,i)=>`<button data-ms="${i}" aria-pressed="${i==MFST}" ${i>un?'disabled':''}>${i+1}. ${x.n}${i>un?' (locked)':''}</button>`).join('')}</div>
 <p class="soft">${MFS[MFST].n}: ${MFS[MFST].box=='walk'?'all five positions, climbing the neck':posName(MFS[MFST].box)}, ${MFS[MFST].bpm} BPM.${MFJ.best[MFST]?` Best: ${MFJ.best[MFST]}.`:''} Clear the boss to open the next stage.</p>
 <div class="prev"><div>${boardHTML(MFS[MFST].box=='walk'?dPos(0):dPos(MFS[MFST].box))}</div></div>
 <div class="go2"><button class="go" id="mfgo">Enter ${MFS[MFST].n}</button><button id="mfx">Back</button></div></div>`;
 st.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.mo){O[b.dataset.mo]=b.dataset.v;put('ga-set',O);return mfPick()}if(b.dataset.mk){O.dkey=b.dataset.mk;put('ga-set',O);return mfPick()}
  if(b.dataset.ms!=null){MFST=+b.dataset.ms;return mfPick()}if(b.id=='mfgo'){st.hidden=true;return start(GAMES.indexOf(MF))}if(b.id=='mfx'){st.hidden=true;$('#home').inert=false;window.PICKER=null;tiles()}}}
