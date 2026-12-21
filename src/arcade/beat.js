/* ---------- Chord Blaster on the beat: a band in the key, progressions that sound like songs, a journey that learns ---------- */
/* shared HUD bits: beat dots on a small dark rounded backing, and a right-aligned caption on a dark backing */
function hudBack(c,x,y,w,h){c.save();c.fillStyle='#150d2bcc';c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,h/2);else c.rect(x,y,w,h);c.fill();c.restore()}
function bdots(c,y,b,kc){hudBack(c,5,y-12,70,24);c.save();for(let i=0;i<4;i++){c.beginPath();c.arc(16+i*16,y,i==b?6:4,0,7);c.fillStyle=i==b?kc:'#ffffff55';c.fill()}c.restore()}
function tcap(c,s,W,y,z,f){c.save();c.font=`800 ${z}px ${PF1}`;const w=c.measureText(s).width;c.restore();hudBack(c,W-12-w-8,y-z/2-4,w+16,z+8);tx(c,s,W-12,y,z,f,'right')}
const KCOL={C:'#ffd98a',G:'#8fd066',D:'#8ab4ff',A:'#ff8a4a',E:'#cbb8b0',B:'#d8c8ff','F♯':'#a898ff','D♭':'#ff8ac0','A♭':'#b8e8ff','E♭':'#e8dcff','B♭':'#f0b850',F:'#7ad8e8'};
const relMaj=(k,m)=>m=='m'?MAJK[MINK2.indexOf(k)]:k,relMin=k=>MINK2[MAJK.indexOf(k)],keyCol=()=>KCOL[relMaj(O.key,O.mode)]||'#ffe27a';
O={bpm:'70',tempo:'climb',bpc:'4',flow:'mix',band:'on',hp:'0',lat:'',latT:'0',mgn:'1',...O};
/* naturalistic phrases, written in the major key's degrees (1 = I, 6 = vi). Minor-home phrases centre on 6 */
const PHR={M:[[1,4,5,1],[1,5,6,4],[1,6,4,5],[1,4,1,5],[1,3,4,5],[1,3,3,5],[2,5,1,1],[6,2,5,1],[4,4,1,1],[1,4,6,5],[4,5,3,6],[1,5,4,4],[6,4,1,5],[3,6,2,5],[1,1,4,5],[4,1,5,1],[1,2,4,5],[1,6,2,5],[1,5,4,1],[4,6,5,5]],
 m:[[6,4,1,5],[6,2,3,6],[6,5,4,5],[6,4,5,6],[6,1,5,4],[2,3,6,6],[6,6,2,3],[4,5,6,6],[6,3,4,5],[6,4,2,3],[6,1,4,5],[6,5,6,3],[6,2,5,1],[4,1,5,6]]},
 TAG={M:[[3,1],[4,1],[5,1],[2,5],[6,5]],m:[[3,6],[5,6],[2,6],[4,5]]},SUB={1:[6,3],6:[1,4],3:[1,5],4:[2,6],2:[4,7],5:[7,3],7:[5,2]};
const fIdx=d=>O.mode=='m'?mod(d-6,7):d-1,homeD=()=>O.mode=='m'?6:1;
function bandMode(s){if(O.band=='off')return'off';return s.tap||O.hp=='1'?'full':'shaker'}
/* ---------- the chords this run may use, by family index ---------- */
function beatGroups(s){const F=family(O.key,O.mode),G=stage(O.key,O.mode,O.stg),by={};F.forEach((c,i)=>{const g=G.find(a=>a[0].R==c.R&&(a[0].q==c.q||a[0].q=='5'));if(g)by[i]=g});s.by=by;s.ord=ORDER(O.mode).filter(i=>by[i]);s.F=F}
const unlocked=s=>s.ord.slice(0,s.jn?s.jn.n:Math.min(s.ord.length,3+Math.floor(s.hits/6)));
/* ---------- the writer: phrases with repeats, held chords and cadences, weighted toward the chords you find hardest ---------- */
function writePhrase(s){const A=unlocked(s).map(i=>O.mode=='m'?mod(i+5,7)+1:i+1),ok=d=>A.includes(d),fix=d=>ok(d)?d:(SUB[d].find(ok)||A[Math.random()*A.length|0]),k=O.mode=='m'?'m':'M',home=homeD(),bpc=+O.bpc,scatter=O.flow=='rand'||O.flow=='mix'&&Math.random()<.3;
 let D;if(scatter){D=[];while(D.length<4){const d=A[Math.random()*A.length|0];if(D[D.length-1]!=d||A.length<2)D.push(d)}}
 else{const W=d=>{const c=s.F[fIdx(d)],st=JS.cs[c.R+c.q];return 1+(st?2*(1-st.h/Math.max(1,st.n))+Math.min(1,(st.late||0)/Math.max(1,st.h)):1.2)},cand=[0,1,2].map(()=>{const t=PHR[k][Math.random()*PHR[k].length|0],o=[];t.forEach((d,j)=>{let x=fix(d);if(j&&x==o[j-1]&&d!=t[j-1]){const alt=[...SUB[d],...A].filter(y=>ok(y)&&y!=o[j-1]);if(alt.length)x=alt[0]}o.push(x)});return o});cand.sort((a,b)=>b.reduce((x,d)=>x+W(d),0)-a.reduce((x,d)=>x+W(d),0));D=cand[Math.random()<.6?0:1].slice();
  if(Math.random()<.2){const j=1+(Math.random()*2|0);D[j+1]=D[j]}/* 1 3 3 5 */
  if(s.ph%2==1&&D[3]!=home&&ok(home)&&Math.random()<.7)D[3]=home;/* answer phrases come home */
  if(Math.random()<.25){const t=TAG[k][Math.random()*TAG[k].length|0].map(fix);D.push(...t)}}
 s.ph++;const E=[];D.forEach((d,j)=>{const last=E[E.length-1],hold=last&&last.d==d&&Math.random()<.5&&!scatter;if(hold){last.len+=bpc;return}E.push({d,i:fIdx(d),len:bpc})});E[E.length-1].end=1;
 for(const e of E){e.b=s.nb;s.nb+=e.len;e.R=s.F[e.i].R;e.q=s.F[e.i].q;s.Q.push(e);(s.TL=s.TL||[]).push(e)}}
/* hands move less: walks and barres pick the shape nearest the last one */
function shapeFor(s,i){const g=s.by[i];if(g.length==1)return g[0];const near=[...g].sort((a,b)=>Math.abs(a.o-s.lastO)-Math.abs(b.o-s.lastO));const c=near[Math.random()<.75?0:Math.min(1,near.length-1)];s.lastO=c.o;return c}
/* ---------- the run ---------- */
const YL=.48,YB=.86,Y0=-.07;
function beatInit(s){beatGroups(s);s.bt=1;s.bpm=s.jn?s.jn.bpm:+O.bpm;s.tb=0;s.Q=[];s.ph=0;s.lastO=0;s.L=Math.max(4,Math.min(8,Math.round(3.6*s.bpm/60)));s.nb=s.L+4;s.sch=0;s.ev=0;s.st={n:0,h:0,ob:0};s.pst={n:0,h:0,ob:0};s.pulse=0;s.lv0=s.lives;if(s.jn){s.lives=99;s.songEnd=s.nb+64*(+O.bpc==2?1:1)}while(s.Q.length<6)writePhrase(s)}
function beatStep(s,dt){if(!s.bt)beatInit(s);s.kick=Math.max(0,s.kick-dt);const spb=60/s.bpm,tb0=s.tb;s.tb+=dt/spb;if(Math.floor(s.tb)>Math.floor(tb0))s.pulse=1;s.pulse=Math.max(0,s.pulse-dt*4);s.beams=s.beams.filter(b=>(b.t-=dt)>0);
 while(s.Q.length<6&&!(s.songEnd&&s.nb>=s.songEnd))writePhrase(s);
 /* launch ships a fixed number of beats before their chord */
 while(s.Q.length&&s.Q[0].b-s.tb<=s.L){const e=s.Q.shift(),c=shapeFor(s,e.i),f=s.F[e.i];s.ships.push({...c,R:f.R,q:c.q=='5'?'5':f.q,rn:f.rn,b:e.b,len:e.len,end:e.end,home:e.d==homeD(),x:[.24,.5,.76][s.ev%3],i:s.ev%4,y:Y0});s.ev++}
 for(const h of s.ships)h.y=YL-(h.b-s.tb)/s.L*(YL-Y0);
 if(inp.onset&&!s.tap){s.used=false;s.ok=null;s.n=0;s.onT=performance.now()}
 if(inp.chroma&&!s.used){const t=[...s.ships].sort((a,b)=>b.y-a.y).find(h=>isChord(inp.chroma,h.R,h.q));if(t&&t===s.ok)s.n++;else{s.ok=t||null;s.n=t?1:0}if(t&&s.n>=4){if(t.bass){const b=bass();t.off=b!=null&&Math.abs(b-t.bass)>.6}zapB(s,t,s.onT||performance.now())}else if(inp.since>.9&&s.ships.length){s.used=true;s.combo=0;s.good=false;rimK('bad');const b=rank(inp.chroma)[0].t;s.say='Sounded closest to '+cname(NN[b.r],b.q)}}
 s.ships=s.ships.filter(h=>{if(h.y<YB)return true;s.st.n++;s.pst.n++;cstat(h,0);if(s.jn){s.combo=0;rimK('bad')}else miss(s);boom(s,h.x,.8,SHC[h.i],18);s.say=`${h.rn}, ${cname(h.R,h.q)} got through`;endPhrase(s,h);return false});
 if(s.songEnd&&s.tb>s.songEnd+2&&!s.ships.length&&!s.over)endJ(s)}
const cstat=(h,ok,ob,late)=>{if(S&&S.demo)return;mItem(h.R+h.q,ok);const k=h.R+h.q,c=JS.cs[k]=JS.cs[k]||{n:0,h:0,ob:0,late:0};c.n++;if(ok){c.h++;if(ob)c.ob++;c.late+=late||0}};
function zapB(s,t,onT){s.used=true;const y=t.y+.02,spb=60/s.bpm,lat=s.tap?+O.latT/1000:(O.lat===''?.07:+O.lat/1000),tOn=s.tb-((performance.now()-onT)/1000+lat)/spb,k=Math.round(tOn),off=(tOn-k)*spb,win=Math.min(.11,spb*.22)*[1.45,1,.7][+O.mgn],one=k==Math.round(t.b)&&Math.abs(off)<win,beatOk=Math.abs(off)<win,near=Math.abs(tOn-t.b)<1.5;
 s.beams.push({x:t.x,y,t:.4,c:keyCol()});s.ships=s.ships.filter(h=>h!=t);const late=Math.max(0,tOn-t.b)*spb;s.st.n++;s.st.h++;s.pst.n++;s.pst.h++;if(beatOk){s.st.ob++;s.pst.ob++}cstat(t,1,beatOk,late);
 const p=hit(s,one?40:beatOk?30:20);rimK(beatOk?'good':'part');boom(s,t.x,y,one?keyCol():SHC[t.i],one?44:34,p);s.shake=.12;s.kick=.25;
 s.say=t.off?`Right chord. This shape has the ${t.tag.split(' ')[0]} lowest`:one?`On the beat! ${t.rn}, ${cname(t.R,t.q)}`:beatOk?`On a beat. ${t.rn}, ${cname(t.R,t.q)}`:near?`${t.rn}, ${cname(t.R,t.q)}, a little ${tOn<t.b?'early':'late'}`:`${t.rn}, ${cname(t.R,t.q)}`;s.good=true;
 if(s.on)s.on(t.fr.map((f,i)=>f==null?null:OPEN[i]+f));endPhrase(s,t)}
/* climbing: at the end of each phrase, the tempo follows how you played it */
function endPhrase(s,h){if(!h.end)return;const P=s.pst;s.pst={n:0,h:0,ob:0};if(s.jn||O.tempo!='climb'||!P.n)return;let d=0;if(P.h==P.n&&P.ob/P.n>=.5)d=3;else if(P.h/P.n<.75)d=-4;if(!d)return;s.bpm=Math.max(40,Math.min(220,s.bpm+d));s.pop.push({x:.5,y:.2,s:`${d>0?'↑':'↓'} ${s.bpm} BPM`,t:1.6,d:1.6,z:22,c:keyCol()});hudB()}
/* ---------- the band: drums, bass and pads in the key, scheduled to land on the beat ---------- */
let BM=null,NZ=null;const noise=()=>{if(NZ)return NZ;const n=AC.sampleRate,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return NZ=b};
const selfHits=[];window.selfHit=now=>selfHits.some(t=>Math.abs(now-t)<55);
function bandOn(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume()}catch(e){return}if(BM)bandOff();BM=AC.createGain();BM.gain.value=.0001;BM.gain.setTargetAtTime(.7,AC.currentTime,.05);BM.connect(AC.destination)}
function bandOff(){if(!BM)return;const g=BM;g.gain.setTargetAtTime(.0001,AC.currentTime,.05);setTimeout(()=>g.disconnect(),400);BM=null}
function bandTick(s){if(!BM||s!==S||!G||G.id!='blast'||!s.bt)return;const spb=60/s.bpm,md=bandMode(s),lat=AC.outputLatency||AC.baseLatency||0;BM.gain.setTargetAtTime(paused||md=='off'?.0001:.7,AC.currentTime,.05);if(paused||md=='off')return;const ahead=s.tb+.3/spb;
 for(let h=Math.max(s.sch,Math.ceil(s.tb*2)/2);h<=ahead;h+=.5){const at=AC.currentTime+(h-s.tb)*spb-lat;if(at<AC.currentTime-.01){s.sch=h+.5;continue}const first=s.firstB??(s.firstB=s.L+4),bt=h-Math.floor(h/4)*4;
  if(h>=first-4&&h<first&&h%1==0){click(at,h%4==first%4?1500:1000);selfHits.push(performance.now()+(h-s.tb)*spb*1000);clickAt.push(performance.now()+(h-s.tb)*spb*1000)}
  if(md=='shaker'&&h>=first-4&&h<first)countInMusic(s,at,h-(first-4),spb);
  if(h>=first){if(md=='shaker'){if(h%1==.5){shk(at,.05);selfHits.push(performance.now()+(h-s.tb)*spb*1000)}}
   else{if(bt==0||bt==2.5)kick(at);if(bt==1||bt==3)snare(at);if(h%1==.5||Math.random()<.3)shk(at,h%1?.05:.03);const e=s.chordAt(h);if(e&&h==e.b)playChord(at,e,spb);if(e&&(bt==2)&&h-e.b>=1)bassN(at,e.root+(Math.random()<.4?7:0),spb*1.6)}}
  s.sch=h+.5}while(selfHits.length&&selfHits[0]<performance.now()-200)selfHits.shift()}
const tone2=(type,f,at,dur,v,dest=BM)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(v,at+.01);g.gain.exponentialRampToValueAtTime(.0001,at+dur);o.connect(g);g.connect(dest);o.start(at);o.stop(at+dur+.05);return o};
function click(at,f){tone2('square',f,at,.05,.12)}
function kick(at){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(130,at);o.frequency.exponentialRampToValueAtTime(42,at+.14);g.gain.setValueAtTime(.55,at);g.gain.exponentialRampToValueAtTime(.001,at+.3);o.connect(g);g.connect(BM);o.start(at);o.stop(at+.32)}
function snare(at){const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=noise();f.type='bandpass';f.frequency.value=2200;f.Q.value=.8;g.gain.setValueAtTime(.22,at);g.gain.exponentialRampToValueAtTime(.001,at+.16);n.connect(f);f.connect(g);g.connect(BM);n.start(at,Math.random()*.5);n.stop(at+.2);tone2('triangle',185,at,.08,.1)}
function shk(at,v){const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=noise();f.type='highpass';f.frequency.value=6500;g.gain.setValueAtTime(v*1.6,at);g.gain.exponentialRampToValueAtTime(.001,at+.05);n.connect(f);f.connect(g);g.connect(BM);n.start(at,Math.random()*.5);n.stop(at+.07)}
const m2f=m=>440*2**((m-69)/12);
function bassN(at,m,dur){tone2('triangle',m2f(m),at,dur,.22)}
function playChord(at,e,spb){const p=Q[e.q].d.map(x=>mod(pc(e.R)+x[1],12)),r=p[0],root=36+mod(r-4,12)+4;e.root=root;bassN(at,root,spb*Math.min(e.len,2)*.95);const dur=spb*e.len;let lo=55;const vo=p.map(x=>{let m=lo+mod(x-lo,12);return m}).sort((a,b)=>a-b);
 const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1400;lp.connect(BM);for(const m of vo)for(const dt of[-5,5]){const o=AC.createOscillator(),g=AC.createGain();o.type='sawtooth';o.frequency.value=m2f(m);o.detune.value=dt;g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(.025,at+.12);g.gain.setValueAtTime(.025,at+dur-.12);g.gain.exponentialRampToValueAtTime(.0001,at+dur+.25);o.connect(g);g.connect(lp);o.start(at);o.stop(at+dur+.3)}
 /* a gentle pluck on top, so the change is easy to hear */
 vo.forEach((m,j)=>tone2('triangle',m2f(m+12),at+j*.035,1.1,.05))}
/* ---------- the journey: one step at a time, saved between visits ---------- */
let JS={cs:{},runs:[],jn:null,tot:0};try{JS={...JS,...JSON.parse(localStorage.getItem('ga-journey')||'{}')}}catch(e){}const saveJ=()=>put('ga-journey',JS);
const STJ=STG.filter(x=>x[0]!='mix').map(x=>x[0]);
function jNew(){const st=stage(O.key,O.mode,'open').length>2?'open':'tri';return{key:O.key,mode:O.mode,st,n:3,bpm:60,bpc:4,tgt:+O.bpm||100}}
const jMax=j=>{const s={};const o0=[O.key,O.mode,O.stg];O.key=j.key;O.mode=j.mode;O.stg=j.st;beatGroups(s);[O.key,O.mode,O.stg]=o0;return s.ord.length};
function jDesc(j){const s={};const o0=[O.key,O.mode,O.stg];O.key=j.key;O.mode=j.mode;O.stg=j.st;beatGroups(s);const cs=s.ord.slice(0,j.n).map(i=>s.F[i]).sort((a,b)=>a.i-b.i);[O.key,O.mode,O.stg]=o0;return{pair:j.mode=='m'?`${relMaj(j.key,'m')} / ${j.key}m`:`${j.key} / ${relMin(j.key)}m`,home:j.mode=='m'?j.key+'m':j.key,st:STG.find(x=>x[0]==j.st)[1],cs}}
function startJ(){JS.jn=JS.jn||jNew();const j=JS.jn;Object.assign(O,{key:j.key,mode:j.mode,stg:j.st,bpc:String(j.bpc)});put('ga-set',O);saveJ();JSTART=true;start(0,false)}
let JSTART=false;
function endJ(s){s.over=true;bandOff();riffEnd();mRun(s,'blast');const j=JS.jn,st=s.st,acc=st.n?st.h/st.n:0,ob=st.h?st.ob/st.h:0;let msg,cls='';const was=jDesc(j),mx=jMax(j);
 if(acc>=.9&&ob>=.5){cls='up';if(j.n<mx){j.n++;j.bpm=Math.max(50,j.bpm-4);const d=jDesc(j),nw=d.cs.find(c=>!was.cs.some(x=>x.R==c.R&&x.q==c.q));msg=`Level up. New chord: ${nw?`${cname(nw.R,nw.q)}, the ${nw.rn}`:'one more'}. The tempo eases to ${j.bpm} BPM while you learn it.`}
  else if(j.bpm<j.tgt){j.bpm=Math.min(j.tgt,j.bpm+6);msg=`Level up. Every chord here is solid, so the tempo rises to ${j.bpm} BPM.`}
  else if(j.bpc==4){j.bpc=2;j.bpm=Math.max(50,Math.round(j.bpm*.7));msg=`You hit your ${j.tgt} BPM target. Now chords change every 2 beats, starting at ${j.bpm} BPM.`}
  else{const i=STJ.indexOf(j.st);if(i<STJ.length-1){j.st=STJ[i+1];msg=`This level is done. Next: ${STG.find(x=>x[0]==j.st)[1]}, starting slow.`}else{const K=j.mode=='m'?MINK2:MAJK;j.key=K[(K.indexOf(j.key)+1)%12];j.st=stage(j.key,j.mode,'open').length>2?'open':'tri';msg=`The whole key is yours. On to ${j.key}${j.mode=='m'?'m':''}, one step around the circle of fifths.`}j.n=3;j.bpm=60;j.bpc=4}}
 else if(acc<.7){cls='dn';if(j.bpm>50){j.bpm=Math.max(50,j.bpm-6);msg=`A tough one. Next song is a little slower, ${j.bpm} BPM.`}else if(j.n>3){j.n--;msg='A tough one. One chord steps back out for now.'}else msg='A tough one. Same again, you will get there.'}
 else msg=`Close. Land 90% of the chords, with half of them on the beat, to move on.`;
 const run={t:Date.now(),pair:was.pair,st:was.st,bpm:s.bpm,acc:Math.round(acc*100),ob:Math.round(ob*100),sc:s.score,up:cls};JS.runs=[run,...JS.runs].slice(0,40);JS.tot+=s.score;saveJ();
 const weak=Object.entries(JS.cs).filter(([k,c])=>c.n>=4&&(c.h/c.n<.95||c.ob/Math.max(1,c.h)<.5)).map(([k,c])=>[k,c.h/c.n,c.ob/Math.max(1,c.h)]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).slice(0,3);
 $('#pads').hidden=true;$('#end').innerHTML=`<h1>${cls=='up'?'Level up':cls=='dn'?'Song over':'Song over'}</h1><div class="jg"><div><b>${run.acc}%</b><span>chords landed</span></div><div><b>${run.ob}%</b><span>on the beat</span></div><div><b>${s.bpm}</b><span>BPM</span></div><div><b>${s.score}</b><span>points</span></div></div><p>${msg}</p>${weak.length?`<p class="soft">Hardest for you lately: ${weak.map(([k,h,o])=>`${k.replace(/(maj|min|dim)$/,m=>({maj:'',min:'m',dim:'°'})[m])} ${Math.round(h*100)}%`).join(', ')}. They come up more often.</p>`:''}<div class="row"><button class="go" id="ag">Next song</button><button id="bk">Chord Blaster menu</button></div>`;$('#end').hidden=false;$('#ag').onclick=startJ;$('#bk').onclick=leave;$('#ag').focus()}
/* ---------- sync: strum or tap along to eight clicks, and the game corrects for the delay ---------- */
function syncTest(tap){if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();AC.resume();const st=$('#pick'),spb=.6,lat=AC.outputLatency||AC.baseLatency||0,t0=performance.now()+1200,R=[];let tm=null;
 st.querySelector('.w').insertAdjacentHTML('afterbegin',`<div class="sync" id="sy"><h2>${tap?'Tap the big button':'Strum a chord'} on each click</h2><p class="soft">Eight clicks. ${tap?'':'Mute the strings between strums.'}</p>${tap?'<button class="go" id="syt">Tap</button>':''}<p id="syr" aria-live="polite"></p></div>`);st.scrollTop=0;
 for(let k=0;k<8;k++){const at=AC.currentTime+(t0-performance.now())/1000+k*spb-lat;tone2('square',k%4?1000:1500,at,.05,.15,AC.destination)}
 const take=now=>{const k=Math.round((now-t0)/1000/spb);if(k>=0&&k<8)R.push((now-t0)/1000-k*spb)};if(tap)$('#syt').onpointerdown=e=>{e.preventDefault();take(performance.now())};
 const iv=setInterval(()=>{if(!tap&&inp.onset)take(performance.now());if(performance.now()>t0+8*spb*1000+500){clearInterval(iv);R.sort((a,b)=>a-b);const m=R.length>=4?R[R.length>>1]:null;if(m!=null){if(tap)O.latT=String(Math.round(m*1000));else O.lat=String(Math.round(m*1000));put('ga-set',O)}$('#syr').textContent=m==null?'Not enough hits to measure. Try again.':`Measured ${Math.round(m*1000)} ms. Saved, so on-beat bonuses allow for it.`;setTimeout(()=>{if(!$('#pick').hidden)pick()},2600)}},16)}
/* ---------- hook into the existing game ---------- */
const BL=GAMES[0],oldStep=BL.step,oldDraw=BL.draw,oldBot=BL.bot;
BL.bot=function(s,dt){if(s.drill||O.stg=='mix')return oldBot(s,dt);const t=[...s.ships].sort((a,b)=>b.y-a.y)[0];if(t&&t.y>YL-.01){inp.since=0;zapB(s,t,performance.now())}};
BL.step=function(s,dt){if(s.drill||O.stg=='mix'&&!JSTART&&!s.jn)return oldStep(s,dt);if(s===S&&JSTART){JSTART=false;s.jn=JS.jn}beatStep(s,dt);if(s===S){if(!s.chordAt)s.chordAt=h=>{while(s.TL.length&&s.TL[0].b+s.TL[0].len<s.tb-2)s.TL.shift();return s.TL.find(x=>h>=x.b&&h<x.b+x.len)||null};if(!BM)bandOn();bandTick(s)}};
BL.draw=function(c,s,W,H){oldDraw(c,s,W,H);if(s.drill||!s.bt)return;const kc=keyCol(),y=YL*H,spb=60/s.bpm;c.save();c.globalAlpha=.35+.45*s.pulse;c.strokeStyle=kc;c.lineWidth=2+2*s.pulse;c.setLineDash([10,8]);c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();c.setLineDash([]);c.globalAlpha=1;
 for(const h of s.ships)if(h.home){c.strokeStyle=kc;c.lineWidth=3;c.globalAlpha=.55+.35*Math.sin(s.k*4);c.beginPath();c.ellipse(h.x*W,h.y*H,46,30,0,0,7);c.stroke();c.globalAlpha=1;tx(c,'home',h.x*W,h.y*H-38,13,kc)}
 const b=Math.floor(s.tb)%4;bdots(c,y-14,b,kc);
 const first=s.L+4;if(s.tb<first&&s.tb>=first-4)tx(c,String(Math.floor(s.tb-(first-4))+1),W/2,H*.5,110,kc);
 tx(c,(s.jn?jDesc(s.jn).pair:(O.mode=='m'?`${relMaj(O.key,'m')} / ${O.key}m`:`${O.key} / ${relMin(O.key)}m`)),W-12,y-14,14,kc,'right');
 if(s.songEnd){const p=Math.max(0,Math.min(1,(s.tb-first)/(s.songEnd-first)));c.fillStyle='#ffffff22';c.fillRect(0,0,W,4);c.fillStyle=kc;c.fillRect(0,0,W*p,4)}c.restore()};
function hudB(){const w=$('#bpmw');if(!w)return;const on=G&&G.id=='blast'&&S&&!S.drill;w.hidden=!on;if(on)$('#bp').textContent=(S.bpm||+O.bpm);$('#li').style.visibility=S&&S.jn?'hidden':''}

function rhythmUI(){const sg=(k,l,opts)=>`<div class="seg" role="group" aria-label="${l}"><span class="sl">${l}</span>${opts.map(([v,t])=>`<button data-o="${k}" data-v="${v}" aria-pressed="${O[k]==v}">${t}</button>`).join('')}</div>`;
 return`<h2>Each chord shows</h2>${sg('shape','Show',[['1','Name, number and shape'],['0','Name only'],['2','Number in the key (I, ii, V)'],['3','Shape only'],['4','Notes on a staff']])}<p class="soft">${({'1':'Everything: the chord name, its number counted from home, and the shape to play.','0':'Just the name. Find the shape yourself.','2':'Only its number in the key. Work out which chord that is, counting from home.','3':'Only the shape. Play it, then name it to yourself.','4':'The exact notes of the shape, written on a staff. The hardest.'})[O.shape]||''}${O.tap=='1'?' When tapping, the name stays hidden, since tapping it is the answer.':''}</p>
<h2>Rhythm and sound</h2><div class="seg" role="group" aria-label="Target tempo"><span class="sl">Target tempo</span><button data-bpm="-5" aria-label="Slower">−</button><b class="bpv">${O.bpm} BPM</b><button data-bpm="5" aria-label="Faster">+</button></div>
${sg('tempo','Tempo',[['climb','Climbs as you land them'],['fix','Fixed at target']])}${sg('bpc','Chords change every',[['4','4 beats'],['2','2 beats']])}${sg('flow','Chords come as',[['prog','Progressions'],['mix','Mostly progressions'],['rand','Scattered']])}
${sg('band','Backing band',[['on','On'],['off','Off']])}${sg('hp','Listening on',[['0','Speaker'],['1','Headphones']])}${O.tap=='1'||O.hp=='1'?'':sg('smus','Music on the speaker',[['between','When a round starts and ends'],['off','Off']])}<p class="soft">${O.tap=='1'?'Tapping: the full band plays in the key.':O.hp=='1'?'Headphones: the full band plays in the key, and the mic only hears your guitar.':(O.smus=='off'?'Speaker: a soft shaker and the count-in only.':'Speaker: a short riff in the key plays in the count-in and on end screens, when the game isn\'t listening, with a soft shaker while you play.')+' Wear headphones for the full band.'}</p>
${sg('mgn','On-beat window',[['0','Forgiving'],['1','Normal'],['2','Strict']])}<div class="seg"><button data-sync="m">Sync my guitar</button><button data-sync="t">Sync my taps</button><span class="soft">${O.lat!==''?`Guitar ${O.lat} ms. `:''}${+O.latT?`Taps ${O.latT} ms.`:''}</span></div>`}
function journeyUI(){const j=JS.jn,kc=j?KCOL[relMaj(j.key,j.mode)]:keyCol(),d=j&&jDesc(j),R=JS.runs.slice(0,8);return`<div class="jc" style="--k:${kc}"><div><b>Journey</b>${j?`<span><span class="pp">${d.pair}</span> home ${d.home}. ${d.st}, ${j.bpc} beats a chord, ${j.bpm} BPM toward ${j.tgt}.</span><span class="jcs">${d.cs.map(c=>`<i>${c.rn} ${cname(c.R,c.q)}</i>`).join('')}</span>`:`<span>Starts in the key you pick below, with three chords at 60 BPM, and moves you on as they land: a new chord, then more speed, then a new way to play them, then the next key.</span>`}${R.length?`<span class="jr">${R.map(r=>`<i class="${r.up}" title="${r.acc}% landed, ${r.ob}% on the beat">${r.acc}</i>`).join('')}</span>`:''}</div><div class="jb"><button class="go" id="pj">${j?'Continue':'Start'}</button>${j?'<button id="pjr">Restart in the key below</button>':''}</div></div><h2 class="or">Or choose your own</h2>`}
function xtra(b,d){if(d.sync){syncTest(d.sync=='t');return true}if(b.id=='pj'){startJ();return true}if(b.id=='pjr'){JS.jn=null;saveJ();startJ();return true}if(d.bpm){O.bpm=String(Math.max(40,Math.min(220,+O.bpm+ +d.bpm)));if(JS.jn)JS.jn.tgt=+O.bpm,saveJ()}else if(d.o){O[d.o]=d.v}else return false;put('ga-set',O);const f=d.bpm?`[data-bpm="${d.bpm}"]`:`[data-o="${d.o}"][data-v="${d.v}"]`;pick();const n=$('#pick').querySelector(f);if(n)n.focus({preventScroll:true});return true}
/* ---- notes on a staff: the exact voicing, written for guitar (an octave above sounding) ---- */
function staffNotes(h){const r=h.R,rp=pc(r),seen={},out=[];h.fr.forEach((f,i)=>{if(f==null)return;const m=OPEN[i]+f,iv=mod(m-rp,12),d=[1,2,2,3,3,4,5,5,h.q=='aug'?5:6,6,7,7][iv],li=(LET.indexOf(r[0])+d-1)%7,a=mod(m-NAT[li]+6,12)-6,oc=Math.floor((m-a)/12)-1,st=oc*7+li+7,k=st+'|'+a;if(seen[k])return;seen[k]=1;out.push({st,a})});return out.sort((p,q)=>p.st-q.st)}
function staffDraw(c,h,x,y,q,W){const N=staffNotes(h);if(!N.length)return;const sp=Math.max(7.5,Math.min(11,q*8)),lo=Math.min(N[0].st,30),hi=Math.max(N[N.length-1].st,38),w=sp*8.6,y0=y+(hi+2-30)*sp/2,yb=y0+(30-lo+2)*sp/2;x=Math.max(w/2+4,Math.min(W-w/2-4,x));const L=x-w/2,yOf=st=>y0-(st-30)*sp/2;
 c.save();c.fillStyle='#0d1a33e6';c.strokeStyle=keyCol();c.lineWidth=2;c.beginPath();c.rect(L,y,w,yb-y);c.fill();c.stroke();
 c.strokeStyle='#cfe6ffcc';c.lineWidth=1.2;for(let k=0;k<5;k++){const yy=Math.round(y0-k*sp)+.5;c.beginPath();c.moveTo(L+sp*.5,yy);c.lineTo(L+w-sp*.5,yy);c.stroke()}
 c.fillStyle='#cfe6ff';c.font=`${Math.round(sp*1.15)}px serif`;c.textAlign='left';c.textBaseline='alphabetic';c.fillText('8',L+sp*.55,yb-sp*.25);
 let prev=null,ac=0;const hx=x+sp*.6;
 for(const n of N){n.sh=!!(prev&&n.st-prev.st==1&&!prev.sh);prev=n}
 for(const n of N){const yy=yOf(n.st),xx=hx+(n.sh?sp*1.15:0);c.strokeStyle='#cfe6ff';c.lineWidth=1.2;
  for(let s=28;s>=n.st;s-=2){const ly=Math.round(yOf(s))+.5;c.beginPath();c.moveTo(xx-sp*.95,ly);c.lineTo(xx+sp*.95,ly);c.stroke()}
  for(let s=40;s<=n.st;s+=2){const ly=Math.round(yOf(s))+.5;c.beginPath();c.moveTo(xx-sp*.95,ly);c.lineTo(xx+sp*.95,ly);c.stroke()}
  c.fillStyle='#fffaf0';c.beginPath();c.ellipse(xx,yy,sp*.62,sp*.44,-.35,0,7);c.fill();
  if(n.a){c.font=`${Math.round(sp*1.5)}px serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffe27a';c.fillText(n.a>1?'𝄪':n.a<-1?'♭♭':n.a>0?'♯':'♭',hx-sp*(1.45+(ac++%2)*1.05),yy+(n.a<0?-sp*.15:0))}}
 c.restore()}

window.rimK=k=>{const p=document.getElementById('play');if(!p)return;p.classList.remove('good','part','bad');if(k){void p.offsetWidth;p.classList.add(k)}};

/* Light music for the speaker (K-024): bells high above the guitar, D7 (2349 Hz) and up. The chord detector listens to 75-1100 Hz and the note
   detector up to 1500 Hz, so these stay out of both. Measured: bells at the guitar's level and twice it changed nothing (right strum 6/6,
   wrong strum accepted 0/30, bells alone 0/6), against a normal-range pad on the target chord that fired by itself 6/6. */
const BELLPAT=[0,1,2,1,0,2,1,2];
/* owner, 2026-12-20: "should be subtle - especially on minor keys. Goal is to augment learning and fun" */
function minorHome(){try{if(G&&G.id=='blast')return O.mode=='m';const d=DSC[O.dsc];return d?['min','dim'].includes(DQ[d.c-1])&&O.dsc!='harm'||O.dsc=='harm':false}catch(e){return false}}
function lightBell(at,e,h,spb){const mi=minorHome(),soft=mi?.6:.75;if(Math.random()<(mi?.45:.3)&&h-e.b>0)return false;const r=pc(e.R),tones=Q[e.q].d.map(x=>mod(r+x[1],12)),ms=[];for(const t of tones){let m=98+mod(t-98,12);ms.push(m)}ms.sort((a,b)=>a-b);
 const k=Math.round((h-e.b)*2),m=ms[BELLPAT[k%8]%ms.length];bell(at,m,(h==e.b?.05:.032)*soft,spb*1.4);if(h==e.b&&ms.length>1&&!mi)bell(at,ms[0]+12,.022*soft,spb*2);return true}
function bell(at,m,v,dur){const f=440*2**((m-69)/12),o=AC.createOscillator(),o2=AC.createOscillator(),g=AC.createGain(),g2=AC.createGain();o.type='sine';o2.type='sine';o.frequency.value=f;o2.frequency.value=f*2.01;
 g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(v,at+.004);g.gain.exponentialRampToValueAtTime(.0001,at+Math.min(1.4,dur));g2.gain.setValueAtTime(.0001,at);g2.gain.linearRampToValueAtTime(v*.3,at+.003);g2.gain.exponentialRampToValueAtTime(.0001,at+.25);
 o.connect(g);o2.connect(g2);g.connect(BM);g2.connect(BM);o.start(at);o2.start(at);o.stop(at+Math.min(1.5,dur+.1));o2.stop(at+.3)}

/* ---------- speaker music settings (K-024) ----------
   between (default): a short riff in the key during the count-in and on end screens, when nothing is being listened for.
   bells: light high bells while you play, but only after a mic check in the count-in: the bells play alone, and if the mic picks up
   anything (a note or a pick that isn't the count-in click), they stay off for this run. off: no extra music. */
O={smus:'between',...O};const clickAt=[];
function riffRoot(){try{return G&&G.id=='blast'?(O.mode=='M'?pc(O.key):pc(relMin(O.key))):dRootPc()}catch(e){return 7}}
function pluck(at,m,v){const f=440*2**((m-69)/12),o=AC.createOscillator(),o2=AC.createOscillator(),g=AC.createGain();o.type='triangle';o2.type='sine';o.frequency.value=f;o2.frequency.value=f*2;
 g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(v,at+.006);g.gain.exponentialRampToValueAtTime(.0001,at+.55);o.connect(g);o2.connect(g);g.connect(BM||AC.destination);o.start(at);o2.start(at);o.stop(at+.6);o2.stop(at+.6)}
function riffNotes(steps){const r=riffRoot(),mi=minorHome(),sc=mi?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11],b=57+mod(r-57,12);return steps.map(d=>d==null?null:b+sc[((d%7)+7)%7]+12*Math.floor(d/7))}
/* K-034: each game opens with its own little motif in the key (owner: the demos all sounded the same) */
const RIFFG={blast:[0,2,4,7,4,2,0,null],lamp:[4,null,2,null,0,2,4,null],road:[0,0,4,4,5,4,2,null],bend:[0,1,2,null,2,1,0,null],keep:[0,2,3,4,7,6,4,null],gal:[0,4,1,5,2,6,4,null],slide:[0,1,2,3,4,5,4,null],harm:[7,null,11,null,9,null,7,null],run:[0,0,0,4,0,0,0,7],dyn:[0,null,4,null,7,null,4,null],moon:[0,1,0,-2,0,null,-1,-3]};
function countInMusic(s,at,k,spb){if(O.smus=='off')return;const t=performance.now()+(at-AC.currentTime)*1000;
 const N=riffNotes((RIFFG[G&&G.id]||RIFFG.blast)),m=N[Math.round(k*2)%8];if(m!=null){pluck(at,m,minorHome()?.05:.065);selfHits.push(t)}}
/* the mic check for the bells */
function leakCheck(s){const L=s&&s.leak;if(!L||L.done)return;const now=performance.now();while(clickAt.length&&clickAt[0]<now-400)clickAt.shift();
 if(now>=L.t0&&now<=L.t1&&!clickAt.some(t=>now-t>-20&&now-t<230)&&(inp.note!=null||inp.onset&&!selfHit(now)))L.n++;
 if(now>L.t1){L.done=1;if(L.n){s.noBells=1;s.say='Bells off for this run: the mic heard them';s.pop&&s.pop.push({x:.5,y:.3,s:'Bells off: the mic heard them',t:2.2,d:2.2,z:18,c:'#fff6e0'})}}}
/* a short cadence on end and level-up screens, when the game isn't listening */
function riffEnd(){if(O.smus=='off'||!AC)return;try{const at=AC.currentTime+.15,N=riffNotes([4,3,2,1,0]);N.forEach((m,i)=>pluck(at+i*.16,m,.06));riffNotes([0,2,4]).forEach(m=>pluck(at+5*.16+.05,m,.045))}catch(e){}}
