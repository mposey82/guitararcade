/* ---------- Night Drive on the beat: scales in a key pair, real progressions under them, the whole shape always in view ---------- */
O={gpat:'skip',dkey:'G',dsc:'mpent',droute:'0',dpat:'up',dsub:'1',dbpm:'70',dlab:'fret',dtap:'0',...O};
const MAJ7=[0,2,4,5,7,9,11];
/* each scale: its home degree in the parent major key (1 = Ionian, 6 = Aeolian), and the key pair it lives in */
const DSC={Mpent:{n:'Major pentatonic',c:1,g:'M'},Mblues:{n:'Major blues',c:1,g:'M'},major:{n:'Major (Ionian)',c:1,g:'M'},
 mpent:{n:'Minor pentatonic',c:6,g:'m'},blues:{n:'Minor blues',c:6,g:'m'},minor:{n:'Natural minor (Aeolian)',c:6,g:'m'},harm:{n:'Harmonic minor',c:6,g:'m'},mel:{n:'Melodic minor',c:6,g:'m'},
 dor:{n:'Dorian',c:2,g:'x'},phr:{n:'Phrygian',c:3,g:'x'},lyd:{n:'Lydian',c:4,g:'x'},mix:{n:'Mixolydian',c:5,g:'x'},loc:{n:'Locrian',c:7,g:'x'},
 pdom:{n:'Phrygian dominant',c:3,g:'h'}};
/* one plain line per scale, shown under the voice choices (K-046 U-17) */
const DSH={Mpent:'Five notes, bright and open: country, pop and classic rock solos',Mblues:'Major pentatonic plus a blue note: sweet with a bluesy edge',major:'The seven notes of do-re-mi: bright and settled',mpent:'Five notes, the rock and blues workhorse',blues:'Minor pentatonic plus the blue note: the classic blues sound',minor:'The sad, serious minor scale: seven notes, a darker home',harm:'Minor with a raised 7th: tense and dramatic',mel:'Minor with the 6th and 7th raised: smooth and jazzy',dor:'Minor with a brighter 6th: soulful and funky',phr:'Minor with a low 2nd: dark and Spanish-flavoured',lyd:'Major with a raised 4th: dreamy and floating',mix:'Major with a flat 7th: bluesy rock and folk',loc:'The unstable one, with a low 2nd and a low 5th: rarely a home',pdom:'Dark and Spanish, the metal favourite'};Object.entries(DSH).forEach(([k,h])=>DSC[k].h=h);
/* K-042 (owner 2026-12-21: "Some or all of the scale-focused games, let's expand which scales"): major blues, melodic minor and Phrygian dominant join; Hollowstring keeps its own short list */
const DORD=['mpent','Mpent','blues','Mblues','minor','major','dor','mix','lyd','phr','harm','mel','pdom','loc'];
/* modes reuse the parent major key's five CAGED positions, so the shapes you know carry over */
[['dor',2],['phr',4],['lyd',5],['mix',7],['loc',11]].forEach(([k,o])=>PF[k]=(i,r)=>majPos(i,mod(r-o,12)));
/* raise one scale degree (semitones above the root) by a fret, keeping it in the hand: the note moves up a fret, or onto the next string if that sits closer to the shape */
const raiseDeg=(b,r,n)=>{const c=b.reduce((t,x)=>t+x.f,0)/b.length;return byPitch(b.map(x=>{if(mod(OPEN[x.s]+x.f-r,12)!=n)return x;const u={s:x.s,f:x.f+1};if(x.s==5)return u;const v={s:x.s+1,f:x.f+1-(OPEN[x.s+1]-OPEN[x.s])};return v.f>=0&&Math.abs(v.f-c)<Math.abs(u.f-c)?v:u}))};
PF.mel=(i,r)=>raiseDeg(raiseDeg(minPos(i,r),r,8),r,10);
/* Phrygian dominant is harmonic minor from its 5th: E Phrygian dominant uses A harmonic minor's notes */
PF.pdom=(i,r)=>harmPos(i,mod(r+5,12));
const dPar=()=>pc(O.dkey),dRootPc=()=>mod(dPar()+MAJ7[DSC[O.dsc].c-1],12),dRootName=()=>spell(O.dkey,[DSC[O.dsc].c,MAJ7[DSC[O.dsc].c-1]]),
 DK=()=>KCOL[O.dkey]||'#ffe27a',dPair=()=>`${O.dkey} / ${relMin(O.dkey)}m`;
const DEG=['R','♭2','2','♭3','3','4','♭5','5','♭6','6','♭7','7'],SD={0:1,1:2,2:2,3:3,4:3,5:4,6:5,7:5,8:6,9:6,10:7,11:7};
function dDeg(m){const i=mod(m-dRootPc(),12);return O.dsc=='lyd'&&i==6?'♯4':DEG[i]}
function dName(m){const i=mod(m-dRootPc(),12),d=O.dsc=='lyd'&&i==6?4:SD[i];return spell(dRootName(),[d,i])}
const dLab=a=>{const m=OPEN[a.s]+a.f;return O.dlab=='deg'?dDeg(m):O.dlab=='note'?dName(m):O.dlab=='dots'?'':String(a.f)};
/* a 'segment' is what one view shows: a box (0-4), a diagonal run (dg0, dg1) or one string (s0-s5) */
const SEGC={};
function dPos(k){const id=O.dkey+O.dsc+k;if(SEGC[id])return SEGC[id];let a;const ks=String(k);
 if(/^\d$/.test(ks))a=byPitch(PF[O.dsc](+ks,dRootPc()).map(x=>({...x})));
 else{const pcs=new Set(dPos(0).map(x=>mod(OPEN[x.s]+x.f,12))),rp=dRootPc(),five=pcs.size<7;a=[];
  if(ks[0]=='s'){const st=+ks[1];for(let f=0;f<=15;f++)if(pcs.has(mod(OPEN[st]+f,12)))a.push({s:st,f})}
  else{const s0=ks=='dg0'?0:1;let m=OPEN[s0]+mod(rp-OPEN[s0],12);for(let st=s0;st<6;st++){const n=five?(st%2?2:3):3;for(let i=0;i<n;i++){while(!pcs.has(mod(m,12)))m++;if(m-OPEN[st]<0||m-OPEN[st]>20)break;a.push({s:st,f:m-OPEN[st]});m++}}}
  a=byPitch(a)}
 return SEGC[id]=a}
const SEGN={dg0:'Diagonal from the low E root',dg1:'Diagonal from the A string root'};
const posName=k=>/^\d$/.test(String(k))?PN(O.dsc,+k):SEGN[k]||('Along the '+STR[+String(k)[1]]+' string');
/* ---------- patterns: the same notes, walked in different orders ---------- */
const PATS={up:'Up and down',p3:'In groups of three',p4:'In groups of four',th:'In thirds, skipping a note'};
function walk(n,pat){const up=[],dn=[];if(pat=='up'){for(let i=0;i<n;i++)up.push(i);for(let i=n-2;i>0;i--)dn.push(i)}
 else if(pat=='th'){for(let i=0;i+2<n;i++)up.push(i,i+2);for(let i=n-1;i-2>=0;i--)dn.push(i,i-2)}
 else{const k=pat=='p3'?3:4;for(let i=0;i+k<=n;i++)for(let j=0;j<k;j++)up.push(i+j);for(let i=n-1;i-k+1>=0;i--)for(let j=0;j<k;j++)dn.push(i-j)}return[...up,...dn]}
const PSK={skip:'Skip a string',oct:'Octaves',arp:'Chord arpeggios'},ALLP={...PATS,...PSK};
function skipSeq(a){const S=[0,1,2,3,4,5].map(st=>a.filter(x=>x.s==st).sort((x,y)=>x.f-y.f)),o=[];for(let i=0;i<4;i++)o.push(...S[i],...S[i+2]);for(let i=3;i>=0;i--)o.push(...[...S[i+2]].reverse(),...[...S[i]].reverse());return o}
function octSeq(a){const P=[];for(const x of a.filter(x=>x.s<4).sort((x,y)=>OPEN[x.s]+x.f-OPEN[y.s]-y.f)){const y={s:x.s+2,f:x.f+(x.s<2?2:3)};if(y.f<=17&&!P.some(p=>OPEN[p[0].s]+p[0].f==OPEN[x.s]+x.f))P.push([x,y])}const o=[];P.forEach(p=>o.push(p[0],p[1]));[...P].reverse().forEach(p=>o.push(p[1],p[0]));return o}
const ARS=[[0,2,1,3],[1,3,2,4],[2,4,3,5],[3,5,2,4],[1,3,0,2]];
function arpNote(s){const bar=Math.floor((s.nb-4)/4),R=ROUTE(s.route),box=R[Math.floor(bar/4)%R.length],e=s.TL.find(x=>s.nb>=x.b&&s.nb<x.b+x.len),a=dPos(box),cp=e?Q[e.q].d.map(x=>mod(pc(e.R)+x[1],12)):[dRootPc()],k=Math.round((s.nb-4)*s.sub)%(4*s.sub),pat=ARS[bar%ARS.length],want=pat[k%4];
 for(const d of[0,1,-1,2,-2]){const st=want+d;if(st<0||st>5)continue;const c=a.filter(x=>x.s==st&&cp.includes(mod(OPEN[x.s]+x.f,12)));if(c.length)return{...c[(bar+k)%c.length],box}}return{...a[0],box}}
const ROUTE=r=>r=='walk'?[0,1,2,3,4,3,2,1]:r=='diag'?['dg0','dg1']:r=='str'?['s0','s1','s2','s3','s4','s5']:[+r];
/* ---------- progressions under the scale, centred on the scale's own home chord ---------- */
const DPHR={1:PHR.M,6:PHR.m,2:[[2,5,2,5],[2,5,4,2],[2,1,2,5],[2,4,5,2],[2,6,5,2],[2,2,5,5],[2,5,1,2]],3:[[3,4,3,4],[3,4,2,3],[3,2,4,3],[3,3,4,4],[3,6,4,3]],
 4:[[4,5,4,5],[4,5,1,4],[4,5,3,4],[4,4,5,5],[4,2,5,4]],5:[[5,4,5,4],[5,4,1,5],[5,5,4,1],[5,2,4,5],[5,1,4,5]],7:[[7,1,7,1],[7,4,3,7],[7,7,1,1]]};
const HARM=[[6,2,3,6],[6,3,6,3],[6,4,3,3],[2,3,6,6],[6,6,2,3]],BLUES12=[6,6,6,6,2,2,6,6,3,2,6,3],MBLUES12=[1,1,1,1,4,4,1,1,5,4,1,5],MELP=[[6,2,3,6],[6,3,6,3],[6,2,6,3],[2,3,6,6],[6,6,2,3]],DQ=['maj','min','min','maj','maj','min','dim'];
function dChordOf(d){let q=DQ[d-1];if(/^(harm|mel|pdom)$/.test(O.dsc)&&d==3)q='maj';if(O.dsc=='mel'&&d==2)q='maj';return{R:spell(O.dkey,[d,MAJ7[d-1]]),q,d}}
function dWrite(s){let D;const c=DSC[O.dsc].c;if(O.dsc=='blues')D=BLUES12.slice();else if(O.dsc=='Mblues')D=MBLUES12.slice();else{const T=O.dsc=='harm'?HARM:O.dsc=='mel'?MELP:DPHR[c];D=T[Math.random()*T.length|0].slice();if(Math.random()<.2){const j=1+(Math.random()*2|0);D[j+1]=D[j]}if(s.dph%2==1&&Math.random()<.7)D[3]=c}
 s.dph=(s.dph||0)+1;for(const d of D){const ch=dChordOf(d);s.TL.push({...ch,b:s.cb,len:4});s.cb+=4}}
/* ---------- the run ---------- */
const ldJ=k=>{try{return{jn:null,runs:[],ns:{},...JSON.parse(localStorage.getItem(k)||'{}')}}catch(e){return{jn:null,runs:[],ns:{}}}};let JDN=ldJ('ga-drive'),JDS=ldJ('ga-skip'),JD=JDN,JK='ga-drive';const useJ=g=>{if(g=='gal'){JD=JDS;JK='ga-skip'}else{JD=JDN;JK='ga-drive'}},saveD=()=>{put(JK,JD);if(JK=='ga-skip')JDS=JD;else JDN=JD};let DSTART=false;
function dSeq(s){const out=[];for(const b of ROUTE(s.route)){const a=dPos(b),sk=skipSeq(a);if((s.pat=='skip'||s.pat=='arp')&&sk.length)sk.forEach(x=>out.push({...x,box:b}));else if(s.pat=='oct')octSeq(a).forEach(x=>out.push({...x,box:b}));else for(const i of walk(a.length,PATS[s.pat]?s.pat:'up'))out.push({...a[i],box:b})}return out}
function dInit(s){s.dr=1;if(DSTART&&s===S){DSTART=false;s.jn=JD.jn}const j=s.jn;if(j)Object.assign(O,{dkey:j.key,dsc:j.sc});O.root=String(dRootPc());
 s.route=j?(j.rt||(j.walk?'walk':String(j.box))):O.droute;s.pat=j?j.pat:s.kind=='gal'?(PSK[O.gpat]?O.gpat:'skip'):O.dpat;s.sub=j?1:+O.dsub;s.bpm=j?j.bpm:+O.dbpm;s.tb=0;s.firstB=4;s.L=0;s.sch=0;s.bt=1;s.TL=[];s.cb=4;s.dph=0;s.N=[];s.nb=4;s.st={n:0,h:0,ob:0};s.pst={n:0,h:0,ob:0};s.pulse=0;
 s.seq=dSeq(s);s.si=0;s.box=s.seq[0].box;if(j){s.lives=99;const one=s.seq.length,n=Math.max(48,/walk|diag|str/.test(s.route)?one:one*Math.ceil(48/one));s.endN=n}
 $('#play').style.setProperty('--key',DK());dpads();hudB()}
function dFill(s){const ni=1/s.sub;while(s.nb<s.tb+12&&!(s.endN&&s.si>=s.endN)){while(s.cb<=s.nb+4)dWrite(s);const a=s.pat=='arp'?arpNote(s):s.seq[s.si%s.seq.length],m=OPEN[a.s]+a.f;s.si++;const e=s.TL.find(x=>s.nb>=x.b&&s.nb<x.b+x.len),ct=e&&Q[e.q].d.some(x=>mod(pc(e.R)+x[1],12)==mod(m,12));
  s.N.push({s:a.s,f:a.f,m,box:a.box,b:s.nb,ct:!!ct,pe:s.si%s.seq.length==0});s.nb+=ni}}
function dStep(s,dt){if(!s.dr)dInit(s);const spb=60/s.bpm,tb0=s.tb;s.tb+=dt/spb;if(Math.floor(s.tb)>Math.floor(tb0))s.pulse=1;s.pulse=Math.max(0,s.pulse-dt*4);dFill(s);
 const ni=spb/s.sub;s.spk=Math.max(1,.75/ni);for(const a of s.N)a.t=(a.b-s.tb)*spb;
 const acc=Math.max(.12,Math.min(.35,ni*.5));
 /* which position is coming up: the board below follows it */
 const nx=s.N.find(a=>!a.ok&&a.t>-acc);if(nx&&nx.box!=s.box){s.box=nx.box;dpads()}if(nx!==s.nx){s.nx=nx;dMark(s)}
 if(inp.onset&&!s.tap)s.onT=performance.now();
 if(inp.note!=null&&!s.tap&&s.tb>=s.firstB-.5)dPlay(s,inp.note,s.onT&&performance.now()-s.onT<260?s.onT:performance.now());
 s.N=s.N.filter(a=>{if(a.ok)return a.t>-.3;if(a.t>-acc)return true;s.st.n++;s.pst.n++;dStat(a,0);if(s.jn){s.combo=0;rimK('bad')}else miss(s);s.say='Missed '+dName(a.m)+(O.dlab=='deg'?'':' ('+dDeg(a.m)+')');if(a.pe)dPass(s);return false});
 if(s===S){if(!s.chordAt)s.chordAt=h=>{while(s.TL.length>1&&s.TL[0].b+s.TL[0].len<s.tb-2)s.TL.shift();return s.TL.find(x=>h>=x.b&&h<x.b+x.len)||null};if(!BM)bandOn();bandTick(s)}
 if(s.endN&&s.si>=s.endN&&!s.N.length&&!s.over)dEnd(s)}
/* a note was played (or tapped) at time onT */
function dPlay(s,m,onT){const spb=60/s.bpm,ni=spb/s.sub,lat=s.tap?+O.latT/1000:(O.lat===''?.07:+O.lat/1000),acc=Math.max(.12,Math.min(.35,ni*.5)),tNow=s.tb-((performance.now()-onT)/1000+lat)/spb;
 const c=s.N.filter(a=>!a.ok&&a.m==m&&Math.abs((tNow-a.b)*spb)<acc).sort((x,y)=>Math.abs(x.b-tNow)-Math.abs(y.b-tNow))[0];
 if(!c){const n=s.N.find(a=>!a.ok&&a.t>-acc);if(n&&Math.abs(n.t)<acc*1.5){s.good=false;s.combo=0;rimK('bad');s.say=mod(m-n.m,12)==0?`Right note, other octave. This ${dName(n.m)} is ${STR[n.s]} string, fret ${n.f}`:`That was ${dName(m)}. Wanted ${dName(n.m)}`}return}
 const off=(tNow-c.b)*spb,win=Math.min(.11,ni*.3)*[1.45,1,.7][+O.mgn],ob=Math.abs(off)<win;c.ok=1;s.lane=c.s;s.st.n++;s.st.h++;s.pst.n++;s.pst.h++;if(ob){s.st.ob++;s.pst.ob++}dStat(c,1,ob);
 const p=hit(s,(ob?15:10)+(c.ct?5:0));rimK(ob?'good':'part');if(s.kind=='gal'){gHit(s,c,ob,p)}else if(s.kind=='keep'){s.wh=.22;s.wt=c;boom(s,(c.f-s.cam)/s.vw,.2+(5-c.s)*.13-.06,c.ct?DK():'#ffd08a',ob?16:11,p)}else boom(s,.3,laneY(c.s,1),c.ct?DK():'#cfe6ff',ob?16:11,p);
 s.say=(ob?'On the beat':off<0?'A little early':'A little late')+(c.ct?', and a chord tone':'');if(s.on)s.on([m]);dFlash(c);if(c.pe)dPass(s)}
/* climbing tempo after each full pass of the pattern */
function dPass(s){const P=s.pst;s.pst={n:0,h:0,ob:0};if(s.jn||O.tempo!='climb'||!P.n)return;let d=0;if(P.h==P.n&&P.ob/P.n>=.5)d=3;else if(P.h/P.n<.75)d=-4;if(!d)return;s.bpm=Math.max(40,Math.min(240,s.bpm+d));s.pop.push({x:.5,y:.12,s:`${d>0?'↑':'↓'} ${s.bpm} BPM`,t:1.6,d:1.6,z:22,c:DK()});hudB()}
const dStat=(a,ok,ob)=>{if(S&&S.demo)return;const k=O.dsc+':'+a.s+':'+dDeg(a.m);mItem(k,ok);const c=JD.ns[k]=JD.ns[k]||{n:0,h:0,ob:0};c.n++;if(ok){c.h++;if(ob)c.ob++}};
/* ---------- the board: the whole position, under the road. Tap it when playing without a guitar ---------- */
function boardHTML(notes,opt={}){const fs=notes.map(x=>x.f),lo=Math.min(...fs),hi=Math.max(...fs),cols=[];for(let f=lo;f<=hi;f++)cols.push(f);const rp=dRootPc();
 return`<div class="fb${opt.tap?' tap':''}" style="--n:${cols.length}">${[5,4,3,2,1,0].map(s=>cols.map(f=>{const x=notes.find(a=>a.s==s&&a.f==f);if(!x)return`<span class="c"></span>`;const m=OPEN[s]+f,r=mod(m-rp,12)==0,l=O.dlab=='dots'?'':O.dlab=='fret'?f:O.dlab=='note'?dName(m):dDeg(m),dot=`<b class="${r?'r':''}">${l}</b>`;return opt.tap?`<button class="c" data-n="${s},${f}" aria-label="${STR[s]} string, fret ${f}, ${dName(m)}">${dot}</button>`:`<span class="c" data-n="${s},${f}">${dot}</span>`}).join('')).join('')}${cols.map(f=>`<em>${f}</em>`).join('')}</div>`}
function dpads(){const el=$('#pads');if(G&&(G.id=='keep'||G.id=='gal')){el.hidden=true;return}if(!G||G.id!='road'||!S||!S.dr){return}el.hidden=false;el.classList.add('dv');el.innerHTML=boardHTML(dPos(S.box),{tap:S.tap});
 el.onpointerdown=e=>{const b=e.target.closest('[data-n]');if(b&&S.tap){e.preventDefault();const[s,f]=b.dataset.n.split(',').map(Number);dPlay(S,OPEN[s]+f,performance.now())}};el.onclick=null;dMark(S)}
function dMark(s){if(s!==S)return;const el=$('#pads');el.querySelectorAll('.nx').forEach(x=>x.classList.remove('nx'));const n=s.nx;if(!n||n.box!=s.box)return;const c=el.querySelector(`[data-n="${n.s},${n.f}"]`);if(c)c.classList.add('nx')}
function dFlash(a){const c=$('#pads').querySelector(`[data-n="${a.s},${a.f}"]`);if(!c)return;c.classList.remove('hit');void c.offsetWidth;c.classList.add('hit')}
/* ---------- journey: one step at a time ---------- */
function dNew(g){return{key:O.dkey,sc:'mpent',box:0,walk:false,pat:g=='gal'?'skip':'up',bpm:60,tgt:+O.dbpm||90}}
const dDesc=j=>`${DSC[j.sc].n}, ${j.rt=='diag'?'diagonal runs':j.rt=='str'?'along each string':j.walk?'all five positions':PN(j.sc,j.box)}, ${ALLP[j.pat].toLowerCase()}, ${j.bpm} BPM toward ${j.tgt}`;
function startD(id='road'){useJ(id);JD.jn=JD.jn||dNew(id);saveD();DSTART=true;start(GAMES.findIndex(g=>g.id==id))}
function dEnd(s){s.over=true;const gid=G?G.id:'road';mRun(s,gid);riffEnd();bandOff();const j=JD.jn,st=s.st,acc=st.n?st.h/st.n:0,ob=st.h?st.ob/st.h:0;let msg,cls='';const was=dDesc(j),PL=Object.keys(gid=='gal'?PSK:PATS),PN2=gid=='gal'?PSK:PATS;
 if(acc>=.9&&ob>=.5){cls='up';if(j.bpm<j.tgt){j.bpm=Math.min(j.tgt,j.bpm+6);msg=`Level up. The tempo rises to ${j.bpm} BPM.`}
  else if(PL.indexOf(j.pat)<PL.length-1){j.pat=PL[PL.indexOf(j.pat)+1];j.bpm=Math.max(55,Math.round(j.tgt*.75));msg=`You hit ${j.tgt} BPM. Same notes, new order: ${PN2[j.pat].toLowerCase()}, from ${j.bpm} BPM.`}
  else if(!j.walk&&j.box<4){j.box++;j.pat=PL[0];j.bpm=60;msg=`This position is yours. Next: ${PN(j.sc,j.box)}, one step up the neck.`}
  else if(!j.walk){j.walk=true;j.pat=PL[0];j.bpm=60;msg='All five positions done. Now join them: the route walks up the neck and back.'}
  else if(j.rt!='diag'&&j.rt!='str'){j.rt='diag';j.pat=PL[0];j.bpm=60;msg='The five positions are joined. Now climb the neck diagonally, three notes a string, from the low E root and then the A string root.'}
  else if(j.rt=='diag'){j.rt='str';j.pat=PL[0];j.bpm=60;msg='Diagonals done. Now travel the whole neck along one string at a time.'}
  else{j.rt=null;const i=DORD.indexOf(j.sc);j.sc=DORD[(i+1)%DORD.length];j.box=0;j.walk=false;j.pat=PL[0];j.bpm=60;msg=`The whole neck is yours in this scale. Next voice: ${DSC[j.sc].n}, still in ${dPair()}.`}}
 else if(acc<.7){cls='dn';if(j.bpm>50){j.bpm=Math.max(50,j.bpm-6);msg=`A tough one. Next run is a little slower, ${j.bpm} BPM.`}else if(PL.indexOf(j.pat)>0){j.pat=PL[PL.indexOf(j.pat)-1];msg='A tough one. Back to the simpler order for now.'}else msg='A tough one. Same again, you will get there.'}
 else msg='Close. Land 90% of the notes, with half of them on the beat, to move on.';
 const run={t:Date.now(),d:was,bpm:s.bpm,acc:Math.round(acc*100),ob:Math.round(ob*100),sc:s.score,up:cls};JD.runs=[run,...JD.runs].slice(0,40);saveD();
 const weak=Object.entries(JD.ns).filter(([k,c])=>k.startsWith(O.dsc+':')&&c.n>=4&&(c.h/c.n<.95||c.ob/Math.max(1,c.h)<.5)).map(([k,c])=>{const[,st,dg]=k.split(':');return[`the ${dg} on the ${STR[st]} string`,c.h/c.n]}).sort((a,b)=>a[1]-b[1]).slice(0,3);
 $('#pads').hidden=true;$('#end').innerHTML=`<h1>${cls=='up'?'Level up':'Run over'}</h1><div class="jg"><div><b>${run.acc}%</b><span>notes landed</span></div><div><b>${run.ob}%</b><span>on the beat</span></div><div><b>${s.bpm}</b><span>BPM</span></div><div><b>${s.score}</b><span>points</span></div></div><p>${msg}</p>${weak.length?`<p class="soft">Hardest for you lately: ${weak.map(([t,h])=>`${t} ${Math.round(h*100)}%`).join(', ')}.</p>`:''}<div class="row"><button class="go" id="ag">Next run</button><button id="bk">${gid=='gal'?'Neon Gallery':gid=='keep'?'Fret Keep':'Night Drive'} menu</button></div>`;$('#end').hidden=false;$('#ag').onclick=()=>startD(gid);$('#bk').onclick=()=>{leave();dpick(gid)};$('#ag').focus()}
/* ---------- the menu ---------- */
function dJourneyUI(){const j=JD.jn,R=JD.runs.slice(0,8);return`<div class="jc" style="--k:${j?KCOL[j.key]:DK()}"><div><b>Journey</b>${j?`<span><span class="pp">${j.key} / ${relMin(j.key)}m</span> ${dDesc(j)}.</span>`:`<span>Starts with the minor pentatonic, first position, at 60 BPM, in the key you pick below. As notes land it raises the tempo, then changes the pattern, then moves you up the neck, joins the positions, and opens new scales and modes.</span>`}${R.length?`<span class="jr">${R.map(r=>`<i class="${r.up}" title="${r.acc}% landed, ${r.ob}% on the beat">${r.acc}</i>`).join('')}</span>`:''}</div><div class="jb"><button class="go" id="dj">${j?'Continue':'Start'}</button>${j?'<button id="djr">Restart in the key below</button>':''}</div></div><h2 class="or">Or choose your own</h2>`}
function dpick(gid='road'){window.PICKER=()=>dpick(gid);useJ(gid);const KEEP=gid=='keep',GAL=gid=='gal',TTL=GAL?'Neon Gallery':KEEP?'Fret Keep':'Night Drive';if(GAL&&!PSK[O.gpat])O.gpat='skip';if(!GAL&&!PATS[O.dpat])O.dpat='up';const st=$('#pick'),sc=st.hidden?0:st.scrollTop,sg=(k,l,opts)=>`<div class="seg" role="group" aria-label="${l}"><span class="sl">${l}</span>${opts.map(([v,t])=>`<button data-o="${k}" data-v="${v}" aria-pressed="${O[k]==v}">${t}</button>`).join('')}</div>`;
 O.root=String(dRootPc());const rel=relMin(O.dkey),grp=g=>Object.entries(DSC).filter(([k,v])=>v.g==g).map(([k,v])=>[k,v.n+(/[xh]/.test(v.g)?`, home ${spell(O.dkey,[v.c,MAJ7[v.c-1]])}`:'')]);
 st.hidden=false;$('#home').inert=true;st.style.setProperty('--key',DK());st.innerHTML=`<div class="w"><h1>${TTL}</h1><p class="soft">${GAL?'String skipping. The booth is your fretboard: six rails are six strings, high E on top. A target pops up on its string, ringed to show when to hit it. Jump over the strings between and mute the one you just played, or it keeps ringing and costs you. Patterns skip a string, play octaves, or arpeggiate the chord the band is on.':KEEP?'The castle is your fretboard. Each floor is a string, high E on top, and the candles are the scale, so a position is a room you can see whole. Bats fly in on the beat; play the note and the whip finds its candle. Chord tones burn in the key colour as the band changes chords.':'Scales live in a key pair, like chords do. A band plays the key\'s progressions under you, chord tones glow, and the whole position stays in view below the road.'}${GAL?' This game keeps its own journey.':' The journey is shared between Night Drive and Fret Keep.'}</p>${dJourneyUI()}
${sg('dtap','Play with',[['0','My guitar'],['1',KEEP?'Tap the candles':GAL?'Tap the targets':'Tap the fretboard']])}
<h2>Key pair</h2><div class="keys" role="group" aria-label="Key pair">${CIRC.map(k=>`<button data-dk="${k}" style="--kc:${KCOL[k]}" aria-pressed="${k==O.dkey}">${k} / ${relMin(k)}m</button>`).join('')}</div>
<h2><span class="pp">${dPair()}</span> voices</h2>${sg('dsc',`Major home, ${O.dkey}`,grp('M'))}${sg('dsc',`Minor home, ${rel}m`,grp('m'))}${sg('dsc','Modes: same notes, another home',grp('x'))}${sg('dsc',`From ${rel}m harmonic minor, another home`,grp('h'))}
<p class="soft">${DSC[O.dsc].n} from ${dRootName()}. ${DSC[O.dsc].h}. ${DSC[O.dsc].g=='x'?`Same notes as ${O.dkey} major. The band centres on ${dRootName()}, so you hear the mode's colour.`:DSC[O.dsc].g=='h'?`Same notes as ${rel} harmonic minor. The band centres on ${dRootName()} major, the Spanish and metal sound.`:''}</p>
${sg('droute','Where on the neck',[0,1,2,3,4].map(i=>[String(i),PN(O.dsc,i)]).concat([['walk','Move through all five'],['diag','Diagonal, climbing the neck'],['str','Along one string']]))}
<div class="prev">${(/^\d$/.test(O.droute)?[+O.droute]:ROUTE(O.droute).filter((x,i,a)=>a.indexOf(x)==i)).map(i=>`<div><span class="soft">${posName(i)}</span>${boardHTML(dPos(i))}</div>`).join('')}</div>
${GAL?sg('gpat','Pattern',Object.entries(PSK)):sg('dpat','Pattern',Object.entries(PATS))}${sg('dlab','Notes show',[['fret','Fret number'],['deg','Degree (R, ♭3, 5)'],['note','Note name'],['dots','Dots only']])}
<h2>Rhythm and sound</h2><div class="seg" role="group" aria-label="Target tempo"><span class="sl">Target tempo</span><button data-dbpm="-5" aria-label="Slower">−</button><b class="bpv">${O.dbpm} BPM</b><button data-dbpm="5" aria-label="Faster">+</button></div>
${sg('dsub','Notes per beat',[['1','One'],['2','Two (eighth notes)']])}${sg('tempo','Tempo',[['climb','Climbs as you land them'],['fix','Fixed at target']])}${sg('band','Backing band',[['on','On'],['off','Off']])}${O.dtap=='1'?'':sg('hp','Listening on',[['0','Speaker'],['1','Headphones']])}${O.dtap=='1'||O.hp=='1'?'':sg('smus','Music on the speaker',[['between','When a round starts and ends'],['off','Off']])}
<p class="soft">${O.dtap=='1'?'Tapping: the full band plays in the key.':O.hp=='1'?'Headphones: the full band plays, and the mic only hears your guitar.':(O.smus=='off'?'Speaker: a soft shaker and the count-in only.':'Speaker: a short riff in the key plays in the count-in and on end screens, when the game isn\'t listening, with a soft shaker while you play.')+' Wear headphones for the full band.'}</p>
${sg('mgn','On-beat window',[['0','Forgiving'],['1','Normal'],['2','Strict']])}<div class="seg"><button data-sync="m">Sync my guitar</button><button data-sync="t">Sync my taps</button></div>
<div class="go2"><button class="go" id="db">${GAL?'Step up to the booth':KEEP?'Enter the keep':'Drive'}</button><button id="px">Back</button></div></div>`;
 if(sc)st.scrollTop=sc;
 st.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.sync){syncTest(d.sync=='t');return}
  if(b.id=='dj')return startD(gid);if(b.id=='djr'){JD.jn=null;saveD();return startD(gid)}if(b.id=='px'){st.hidden=true;$('#home').inert=false;window.PICKER=null;tiles();return}
  if(b.id=='db'){put('ga-set',O);return start(GAMES.findIndex(g=>g.id==gid))}
  if(d.dk){O.dkey=d.dk;if(JD.jn){JD.jn.key=d.dk;saveD()}}else if(d.dbpm){O.dbpm=String(Math.max(40,Math.min(240,+O.dbpm+ +d.dbpm)));if(JD.jn){JD.jn.tgt=+O.dbpm;saveD()}}else if(d.o)O[d.o]=d.v;else return;
  put('ga-set',O);const f=d.dk?`[data-dk="${d.dk}"]`:d.dbpm?`[data-dbpm="${d.dbpm}"]`:`[data-o="${d.o}"][data-v="${d.v}"]`;dpick(gid);const n=st.querySelector(f);if(n)n.focus({preventScroll:true})}}
/* ---------- hook into the existing game ---------- */
const RD=GAMES.find(g=>g.id=='road'),rdDraw=RD.draw;RD.how='Play each note as it reaches your car, on the beat. The band plays the key under you.';
RD.make=()=>({N:[],lane:0,d:0,lead:0});
RD.bot=function(s,dt){const n=s.N.find(a=>!a.ok);if(n&&n.t<.01&&n.t>-.1)dPlay(s,n.m,performance.now()+(s.tap?+O.latT:(O.lat===''?70:+O.lat)))};
RD.step=function(s,dt){s.d+=dt*1.4*(s.bpm||70)/60;dStep(s,dt)};
RD.draw=function(c,s,W,H){if(!s.dr){rdDraw(c,s,W,H);return}rdDraw(c,s,W,H);const kc=DK(),X=.3,sp=.7/2.9*(s.spk||1);c.save();
 for(const a of s.N){if(a.ok||!a.ct)continue;const x=W*X+a.t*sp*W;if(x>W+20)continue;c.strokeStyle=kc;c.lineWidth=3;c.globalAlpha=.85;c.beginPath();c.arc(x,laneY(a.s,H),19,0,7);c.stroke()}c.globalAlpha=1;
 const b=Math.floor(s.tb)%4,y=H*.135;bdots(c,y,b,kc);
 if(s.tb<s.firstB&&s.tb>=0)tx(c,String(Math.floor(s.tb)+1),W/2,H*.5,110,kc);
 const e=s.chordAt&&s.chordAt(s.tb);tx(c,dPair()+(e&&s.tb>=s.firstB?`   ${cname(e.R,e.q)}`:''),W-12,H*.035,14,kc,'right');tcap(c,`${DSC[O.dsc].n}, ${posName(s.box)}`,W,H*.035+19,13,'#fff6e0');
 if(s.endN){const p=Math.max(0,Math.min(1,s.si/s.endN));c.fillStyle='#ffffff22';c.fillRect(0,0,W,4);c.fillStyle=kc;c.fillRect(0,0,W*p,4)}c.restore()};
