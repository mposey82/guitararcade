/* ---------- technique games: slides, harmonics, tremolo and muting, dynamics. Each on the beat, with the band in your key ---------- */
O={tbpm:'70',...O};
function tInit(s){s.bt=1;s.bpm=s.bpm||+O.tbpm;s.tb=0;s.firstB=4;s.L=0;s.sch=0;s.TL=[];s.cb=4;s.dph=0;s.pulse=0;s.st={n:0,h:0,ob:0};s.last6=[];s.ti=1;if(s===S){$('#play').style.setProperty('--key',DK());hudB()}}
function tBeat(s,dt){if(!s.ti)tInit(s);const t0=s.tb;s.tb+=dt*s.bpm/60;if(Math.floor(s.tb)>Math.floor(t0))s.pulse=1;s.pulse=Math.max(0,s.pulse-dt*4);while(s.cb<=s.tb+8)dWrite(s);
 if(s===S){if(!s.chordAt)s.chordAt=h=>{while(s.TL.length>1&&s.TL[0].b+s.TL[0].len<s.tb-2)s.TL.shift();return s.TL.find(x=>h>=x.b&&h<x.b+x.len)||null};if(!BM)bandOn();bandTick(s)}}
/* adaptive tempo: six clean in a row speeds up, half missed slows down */
function tRes(s,ok,ob){s.st.n++;if(ok){s.st.h++;if(ob)s.st.ob++}s.last6=[...s.last6,ok?1:0].slice(-6);if(s.last6.length==6){const n=s.last6.reduce((a,b)=>a+b,0);let d=0;if(n==6)d=3;else if(n<=3)d=-4;if(d){s.bpm=Math.max(45,Math.min(180,s.bpm+d));s.last6=[];s.pop.push({x:.5,y:.2,s:`${d>0?'↑':'↓'} ${s.bpm} BPM`,t:1.6,d:1.6,z:22,c:DK()});hudB()}}}
const tWin=s=>Math.min(.11,60/s.bpm*.22)*[1.45,1,.7][+O.mgn],tLat=()=>O.lat===''?.07:+O.lat/1000;
/* when did the pick happen, in beats */
const tOnB=(s,onT)=>s.tb-((performance.now()-onT)/1000+tLat())*s.bpm/60;
function tTop(c,s,W,H,title){const kc=DK(),b=Math.floor(s.tb)%4;c.save();for(let i=0;i<4;i++){c.beginPath();c.arc(16+i*16,H*.045,i==b?6:4,0,7);c.fillStyle=i==b?kc:'#ffffff55';c.fill()}
 const e=s.chordAt&&s.chordAt(s.tb);tx(c,dPair()+(e&&s.tb>=s.firstB?`   ${cname(e.R,e.q)}`:''),W-12,H*.045,14,kc,'right');tx(c,title,W/2,H*.1,15,'#ffe6b0');
 if(s.tb<s.firstB&&s.tb>=0)tx(c,String(Math.floor(s.tb)+1),W/2,H*.5,110,kc);c.restore()}

/* ===== Cable Line: pick the first note, then slide to the second without picking again. The gondola rides your pitch ===== */
function clNext(s){const st=[0,1,2,3,4,5][Math.random()*6|0],a=dPos('s'+st).filter(x=>x.f>=1&&x.f<=12);if(a.length<3)return clNext(s);let i=Math.random()*(a.length-1)|0,j=Math.min(a.length-1,Math.max(0,i+(Math.random()<.5?1:2)*(Math.random()<.5&&i>1?-1:1)));if(j==i)j=i+1;
 const A=a[i],B=a[j];s.E={s:st,a:A.f,b:B.f,ma:OPEN[st]+A.f,mb:OPEN[st]+B.f,b0:s.nb,ph:0,line:a.map(x=>x.f)};s.nb+=s.bpm>95?4:2}
const CL={id:'slide',name:'Cable Line',c:'#3aa8d8',skill:'Slides',how:'Pick the first station, then slide to the next without picking again. The car rides your pitch.',
 make:()=>({nb:6,car:null}),
 bot(s){const E=s.E;if(!E){inp.midi=null;return}const u=s.tb-E.b0;if(u<-.05){inp.midi=null;return}if(!s.bp){s.bp=1;inp.onset=true;inp.since=0}inp.midi=u<.15?E.ma:u<.85?E.ma+(E.mb-E.ma)*Math.min(1,(u-.15)/.6):E.mb},
 step(s,dt){tBeat(s,dt);if(s.tb<s.firstB-.6)return;if(!s.E)clNext(s);const E=s.E,m=inp.midi,spb=60/s.bpm;if(inp.onset)s.onT=performance.now();
  if(m!=null&&Math.abs(m-OPEN[E.s]-((s.car??E.a)))<6)s.car=(s.car==null?m-OPEN[E.s]:s.car+((m-OPEN[E.s])-s.car)*Math.min(1,dt*18));
  if(E.ph==0){if(m!=null&&Math.abs(m-E.ma)<.45&&inp.since<.3&&s.tb>E.b0-.6){const ob=Math.abs((tOnB(s,s.onT||performance.now())-E.b0)*spb)<tWin(s);E.ph=1;E.ob=ob;E.picks=0;E.quiet=0;s.say=`Now slide to fret ${E.b}`}
   else if(s.tb>E.b0+1){tRes(s,0);miss(s);s.say=`Start on fret ${E.a} of the ${STR[E.s]} string`;s.E=null;s.bp=0}}
  else{if(inp.onset){E.picks++;if(E.picks>0&&!(m!=null&&Math.abs(m-E.mb)<.45)){tRes(s,0);s.combo=0;rimK('bad');s.say='That was a new pick. Keep pressing and slide instead';s.E=null;s.bp=0;return}}
   if(m==null){E.quiet+=dt;if(E.quiet>.4){tRes(s,0);miss(s);s.say='The note died. Keep pressure as you slide';s.E=null;s.bp=0;return}}else E.quiet=0;
   if(m!=null&&Math.abs(m-E.mb)<.4){E.hold=(E.hold||0)+dt;if(E.hold>.06){const late=Math.abs(s.tb-(E.b0+1))<.35,ob=E.ob&&late;tRes(s,1,ob);rimK(ob?'good':'part');boom(s,clX(E.b,E),.42,DK(),ob?20:12,hit(s,ob?20:12));s.say=ob?'Smooth, and on the beat':late?'Smooth slide':'Smooth. Arrive on the next beat for the bonus';s.E=null;s.bp=0}}
   else if(s.tb>E.b0+2.2){tRes(s,0);miss(s);s.say=`Slide all the way to fret ${E.b}`;s.E=null;s.bp=0}}},
 draw(c,s,W,H){const kc=DK(),E=s.E;const q=low(c,W,H,s,(g,w,h)=>{g.drawImage(memo('clb'+w+'x'+h,()=>{const c=mkc(w,h),g=c.getContext('2d');wash(g,w,h,['#0c1838','#24306a','#5a3a7a','#b0507a'],0,h*.8);stars(g,w,h*.5,Math.round(w*h/260),7);town(g,w,h*.86,h*.36,'#2a2050',5,['#ffd98a','#7df0ff']);town(g,w,h*.93,h*.22,'#170f33',13,['#ffe27a','#ff8ac0']);F(g,0,h*.93,w,h,'#0c0820');return c}),0,0);
   if(!E||!s.ti)return;const y=Math.round(h*.42);g.strokeStyle='#cfe6ff';g.lineWidth=1;g.beginPath();g.moveTo(0,y-6);g.quadraticCurveTo(w/2,y+6,w,y-6);g.stroke();
   for(const f of E.line){const x=clX(f,E)*w;F(g,x-1,y-4,3,h*.93-y+4,'#3a2e62');F(g,x-3,y-6,7,3,f==E.a?kc:f==E.b?'#fff2d8':'#5a4e8c')}
   const p=Math.max(0,Math.min(1,(s.tb-(E.b0-2))/2));if(E.ph==0){g.strokeStyle=kc;g.globalAlpha=p;g.beginPath();g.arc(clX(E.a,E)*w,y-3,4+(1-p)*16,0,7);g.stroke();g.globalAlpha=1}
   const z=Math.max(1,Math.round(h/150)),P=(x,y,a,b,ww,hh,col)=>F(g,x+a*z,y+b*z,ww*z,hh*z,col),cf=s.car??E.a,x=Math.round(clX(cf,E)*w),cy=y;P(x,cy,0,-6,1,7,'#cfe6ff');P(x,cy,-7,1,15,10,'#e8405a');P(x,cy,-6,2,13,4,'#ffe6b0');P(x,cy,-5,3,3,2,'#3a2048');P(x,cy,2,3,3,2,'#3a2048');P(x,cy,-7,10,15,1,'#8a2038');lite(g,'#ffe6b0',x,cy+5*z,10*z,.4)});
  if(E&&s.ti){const y=H*.42;for(const f of E.line)tx(c,String(f),clX(f,E)*W,y-24,f==E.a||f==E.b?16:14,f==E.a?kc:f==E.b?'#fff2d8':'#9a8fc8');tx(c,`${STR[E.s]} string: fret ${E.a} → ${E.b}`,W/2,H*.62,18,'#fff6e0');tx(c,E.ph?'Slide, keep pressing':'Pick it on the beat',W/2,H*.62+24,14,'#cdbff0')}
  tTop(c,s,W,H,'Pick once, then slide');heard(c,W,H,s)}};
function clX(f,E){const lo=Math.min(...E.line)-1,hi=Math.max(...E.line)+1;return .06+.88*(f-lo)/(hi-lo)}

/* ===== Star Chimes: natural harmonics at frets 12, 7, 5 and 4. Touch the string over the fret, don't press ===== */
const HARM_UP={12:12,7:19,5:24,4:28,19:19,24:24,16:28,9:28};
/* K-040 (owner 2026-12-21: "on harmonics should be able to navigate the full fretboard not just to 12"): the natural-harmonic nodes in the order they are introduced. 19 sounds the same as 7, 24 as 5, 9 and 16 as 4: the game hears the pitch, not where you touched */
const SCORD=[12,7,5,4,19,24,16,9];
function scNext(s){const lv=TJRUN&&TJRUN.l.hl?SCORD.slice(0,TJRUN.l.hl):SCORD.slice(0,s.hits<6?1:s.hits<14?2:s.hits<24?3:s.hits<34?4:s.hits<44?5:s.hits<54?6:8),ok=(st,f)=>OPEN[st]+HARM_UP[f]<=88;/* above E6 (1319 Hz) the note detector can't hear it */
 /* K-041 (owner 2026-12-21: "Can we do harmonics both vertical and horizontal?"): Mixed jumps anywhere; Along one string walks the spots up the neck and back on one string; Across the strings keeps one fret and walks the strings low to high and back; Both alternates the two */
 const pat=O.hpat||'mix',P=pat=='both'?((s.hph=(s.hph||0)+(s.hq&&s.hq.length?0:1))%2?'along':'across'):pat;
 if(P!='mix'&&!(s.hq&&s.hq.length)){if(P=='across'){const f=lv[Math.random()*lv.length|0],a=[0,1,2,3,4,5].filter(st=>ok(st,f));s.hq=[...a,...a.slice(0,-1).reverse().slice(0,-1)].map(st=>[st,f])}
  else{let st,g=0;do st=Math.random()*6|0;while(g++<20&&st==s.lst);const a=[...lv].sort((x,y)=>x-y).filter(f=>ok(st,f));s.hq=(a.length>1?[...a,...a.slice(0,-1).reverse().slice(0,-1)]:a).map(f=>[st,f])}}
 let st,h;if(P!='mix'&&s.hq&&s.hq.length){[st,h]=s.hq.shift()}else{h=lv[Math.random()*lv.length|0];let g=0;do st=Math.random()*6|0;while(g++<40&&(!ok(st,h)||st==s.lst&&Math.random()<.7))}
 s.lst=st;s.E={s:st,h,m:OPEN[st]+HARM_UP[h],b0:s.nb};s.nb+=2}
const SCH={id:'harm',name:'Star Chimes',c:'#7a8af0',skill:'Harmonics',how:'Lay a finger lightly on the string right over the fret, pick, and lift. Each harmonic lights a star.',
 make:()=>({nb:6,trail:[]}),
 bot(s){const E=s.E;if(E&&Math.abs(s.tb-E.b0)<.05&&!s.bp){s.bp=1;inp.onset=true;inp.note=E.m;inp.midi=E.m}},
 step(s,dt){tBeat(s,dt);if(s.tb<s.firstB-.6)return;if(!s.E)scNext(s);const E=s.E,spb=60/s.bpm;if(inp.onset)s.onT=performance.now();
  if(inp.note!=null&&s.tb>E.b0-.7){if(inp.note==E.m){const ob=Math.abs((tOnB(s,s.onT||performance.now())-E.b0)*spb)<tWin(s);tRes(s,1,ob);rimK(ob?'good':'part');const[x,y]=scXY(E.s,E.h);boom(s,x,y,DK(),ob?22:14,hit(s,ob?20:12));s.trail=[...s.trail,[E.s,E.h]].slice(-6);s.say=E.h==12?'It chimes':`${HARM_UP[E.h]==19?'The fifth':HARM_UP[E.h]==24?'Two octaves up':'The major third'}, ringing clear${E.h>12?', high on the neck':''}`;s.E=null;s.bp=0;return}
   if(E.h!=12&&inp.note==OPEN[E.s]+E.h){s.combo=0;rimK('bad');s.say=`That was the fretted note. Just touch the string over fret ${E.h}, don't press it down`}
   else if(mod(inp.note-E.m,12)!=0&&inp.since<.05){s.combo=0;rimK('bad');s.say=`That was ${name(inp.note)}. The harmonic on the ${STR[E.s]} string at fret ${E.h} is ${name(E.m)}`}}
  if(s.tb>E.b0+1.4){tRes(s,0);miss(s);s.say=`Missed: ${STR[E.s]} string over fret ${E.h}`;s.E=null;s.bp=0}},
 draw(c,s,W,H){const kc=DK(),E=s.E;const q=low(c,W,H,s,(g,w,h)=>{g.drawImage(memo('scb'+w+'x'+h,()=>{const c=mkc(w,h),g=c.getContext('2d');wash(g,w,h,['#05061a','#141a48','#2a2a6a'],0,h);stars(g,w,h*.85,Math.round(w*h/120),21);
    const cx=w*.5,cy=h*.98;for(let r=0;r<Math.round(w*.32);r++){const yy=Math.round(Math.sqrt(Math.max(0,(w*.32)**2-r*r))*.55);F(g,cx-r,cy-yy,1,yy,'#1a1636');F(g,cx+r,cy-yy,1,yy,'#1a1636')}F(g,cx-2,cy-w*.2,4,w*.03,'#3a3270');return c}),0,0);
   if(!s.ti)return;for(let st=0;st<6;st++){const y=scXY(st,12)[1]*h;for(let x=Math.round(w*.08);x<w*.94;x+=3)F(g,x,y,1,1,'#5a5aa8');for(const f of SCORD){const[xx]=scXY(st,f);F(g,xx*w-1,y-1,3,3,f>12?'#7a7ac0':'#9a9ad8')}}
   for(let i=1;i<s.trail.length;i++){const[a,b]=[scXY(...s.trail[i-1]),scXY(...s.trail[i])];g.strokeStyle=kc;g.globalAlpha=.35+.1*i;g.beginPath();g.moveTo(a[0]*w,a[1]*h);g.lineTo(b[0]*w,b[1]*h);g.stroke()}g.globalAlpha=1;
   for(const[st,f]of s.trail){const[x,y]=scXY(st,f);F(g,x*w-1,y*h-1,3,3,'#fff6d0');lite(g,kc,x*w,y*h,6,.6)}
   for(const[k,[st2,f2]]of(s.hq||[]).slice(0,5).entries()){const[x,y]=scXY(st2,f2);g.strokeStyle='#c0c0f0';g.globalAlpha=.5-k*.08;g.beginPath();g.arc(x*w,y*h,3,0,7);g.stroke();g.globalAlpha=1}
   if(E){const[x,y]=scXY(E.s,E.h),p=Math.max(0,Math.min(1,1-(E.b0-s.tb)/2));g.strokeStyle=kc;g.globalAlpha=.4+.6*p;g.beginPath();g.arc(x*w,y*h,4+(1-p)*18,0,7);g.stroke();g.globalAlpha=1;F(g,x*w-2,y*h-2,5,5,'#ffffff');lite(g,'#ffffff',x*w,y*h,10,.5+.4*s.pulse)}});
  if(s.ti){for(let st=0;st<6;st++)tx(c,'EADGBE'[st],14,scXY(st,12)[1]*H,16,E&&E.s==st?DK():'#c0c0f0');for(const f of SCORD)tx(c,String(f),scXY(0,f)[0]*W,H*.84,13,'#c0c0f0','center',null);
   if(E){tx(c,`${STR[E.s]} string, over fret ${E.h}`,W/2,H*.16,18,'#fff6e0');if(E.h==24)tx(c,'No 24th fret? Touch just past the last one',W/2,H*.16+22,13,'#c0c0f0')}}
  tTop(c,s,W,H,'Touch, pick, let it ring');heard(c,W,H,s)}};
function scXY(st,f){/* along the string as it really is: a node's place is 1-2^(-f/12) of the length from the nut */const p=1-2**(-f/12);return[.08+.84*(p-.2)/.55,.25+(5-st)*.105]}

/* ===== Rooftop Runner: tremolo-pick the note to run, mute to jump the gaps, change string when the sign says ===== */
function rrPlan(s){/* runs of 3 beats on one note, then a gap to jump on the next beat. K-039 (owner 2026-12-21: "Night driver should add moving around through all five positions. For both rooftop runner and night driver"): the notes come from the position chosen under Where on the neck; with Move through all five (and the diagonal or string routes) the runner changes position every four roofs, 1 2 3 4 5 4 3 2 */
 s.rk=(s.rk||0)+1;const R=/^\d$/.test(O.droute)?[+O.droute]:ROUTE('walk'),box=R[Math.floor((s.rk-1)/4)%R.length],a=dPos(box),x=a[Math.random()*a.length|0];if(s.rbox!=null&&box!=s.rbox)s.rnext=box;s.rbox=box;s.R.push({s:x.s,f:x.f,m:OPEN[x.s]+x.f,b:s.nb,len:3,box});s.R.push({jump:1,b:s.nb+3});s.nb+=4}
const RR={id:'run',name:'Rooftop Runner',c:'#f08a3a',skill:'Tremolo and muting',how:'Pick the note as fast as you can to run. When the gap comes, mute the strings to jump.',
 make:()=>({nb:4,R:[],x:0,v:0,jy:0}),
 bot(s){const now=performance.now(),seg=s.R.find(r=>!r.jump&&s.tb>=r.b&&s.tb<r.b+r.len),jp=s.R.find(r=>r.jump&&s.tb>r.b-.3&&s.tb<r.b+.35);if(jp||!seg){inp.midi=null;inp.level=0;return}inp.level=.6;inp.midi=seg.m;if(!s.bl||now-s.bl>130){s.bl=now;inp.onset=true}},
 step(s,dt){tBeat(s,dt);while(s.nb<s.tb+8)rrPlan(s);const now=performance.now(),spb=60/s.bpm;if(inp.onset)(s.ons=s.ons||[]).push(now);s.ons=(s.ons||[]).filter(t=>now-t<450);const rate=s.ons.length/.45,need=Math.max(4,s.bpm/60*3);
  const seg=s.R.find(r=>!r.jump&&s.tb>=r.b&&s.tb<r.b+r.len),m=inp.midi,okp=seg&&m!=null&&Math.abs(m-seg.m)<.5,fast=rate>=need;s.rate=rate;s.need=need;
  s.v+=((okp&&fast?1:okp?.45:.12)-s.v)*Math.min(1,dt*4);s.x+=s.v*dt*1.6;
  if(seg){s.acc=s.acc||{};const k=seg.b+':'+Math.floor(s.tb);if(!s.acc[k]&&s.tb-Math.floor(s.tb)>.5){s.acc[k]=1;if(okp&&fast){tRes(s,1,1);hit(s,5);rimK('good')}else{tRes(s,0);s.combo=0;rimK('part');s.say=!m?`Pick ${STR[seg.s]} string, fret ${seg.f}`:!okp?`Wrong note. ${STR[seg.s]} string, fret ${seg.f}`:'Pick faster to run'}}}
  for(const r of s.R)if(r.jump&&!r.done&&s.tb>r.b-.25){const quiet=inp.level<.1||inp.rms<.004;if(quiet){r.q=(r.q||0)+dt}if(r.q>.12){r.done=1;s.jy=1;tRes(s,1,1);rimK('good');boom(s,.3,.62,DK(),16,hit(s,15));s.say='Clean mute, clean jump'}else if(s.tb>r.b+.5){r.done=1;tRes(s,0);miss(s);s.say='Mute the strings to jump the gap';s.trip=.6}}
  s.R=s.R.filter(r=>r.b+(r.len||1)>s.tb-2);s.jy=Math.max(0,s.jy-dt*2.2);s.trip=Math.max(0,(s.trip||0)-dt)},
 draw(c,s,W,H){const kc=DK();const q=low(c,W,H,s,(g,w,h)=>{g.drawImage(memo('rrb'+w+'x'+h,()=>{const c=mkc(w,h),g=c.getContext('2d');wash(g,w,h,['#1a0c2e','#5a1a50','#e0605a','#ffb06a'],0,h*.7);stars(g,w,h*.35,Math.round(w*h/300),31);town(g,w,h*.66,h*.3,'#4a1a50',17,['#ffd98a']);return c}),0,0);
   if(!s.ti)return;const ppb=w*.22,X=b=>w*.3+(b-s.tb)*ppb,gy=Math.round(h*.68);
   for(const r of s.R){if(r.jump)continue;const x0=X(r.b)-ppb*.02,x1=X(r.b+r.len+1)-ppb*.12;if(x1<0||x0>w)continue;F(g,x0,gy,x1-x0,h-gy,'#241a3e');F(g,x0,gy,x1-x0,2,'#6a4a8a');for(let wx=x0+4;wx<x1-6;wx+=9)for(let wy=gy+8;wy<h;wy+=10)F(g,wx,wy,4,5,rs(wx*.3+wy)>.6?'#ffd98a':'#3a2a5e');for(let k=0;k<3;k++){const ax=x0+(k+.5)*(x1-x0)/3;F(g,ax-1,gy-6,2,6,'#8a6a9a')}}
   for(const r of s.R)if(r.jump){const x=X(r.b);g.strokeStyle=r.done&&!s.trip?kc:'#ffe6b0';g.globalAlpha=.5+.5*s.pulse;g.setLineDash([2,2]);g.beginPath();g.moveTo(x,gy-20);g.lineTo(x,h);g.stroke();g.setLineDash([]);g.globalAlpha=1}
   const z=Math.max(1,Math.round(h/150)),P=(x,y,a,b,ww,hh,col)=>F(g,x+a*z,y+b*z,ww*z,hh*z,col),rx=Math.round(w*.3),ry=Math.round(gy-Math.sin(Math.min(1,s.jy)*3.14)*h*.12),fr=Math.floor(s.x*6)%2;if(s.trip)g.globalAlpha=.6;P(rx,ry,-2,-14,5,5,'#f0c8a0');P(rx,ry,-3,-15,6,2,'#2a1a3a');P(rx,ry,-3,-9,7,6,kc);P(rx,ry,-2+(fr?1:-1),-3,2,3,'#2a1a3a');P(rx,ry,1+(fr?-1:1),-3,2,3,'#2a1a3a');P(rx,ry,4,-8,3,1,'#f0c8a0');g.globalAlpha=1;
   const mw=Math.round(w*.4),mx=Math.round(w*.55),my=Math.round(h*.2),fl=Math.min(1,(s.rate||0)/(s.need||6)/1.3);F(g,mx,my,mw,5,'#2a1a40');F(g,mx,my,Math.round(mw*fl),5,fl>=1/1.3?kc:'#cdbff0');F(g,mx+Math.round(mw/1.3),my-2,1,9,'#ffffff')});
  if(s.ti){const seg=s.R.find(r=>!r.jump&&s.tb<r.b+r.len&&r.b<s.tb+3);if(seg)tx(c,`${STR[seg.s]} string, fret ${seg.f}${seg.b>s.tb?' next':''}`,W/2,H*.3,18,'#fff6e0');tx(c,'pick speed',W*.55,H*.2-13,13,'#e0d6ff','left',null)}
  tTop(c,s,W,H,'Pick fast to run, mute to jump');heard(c,W,H,s)}};

/* ===== Kite Night: loudness flies the kite. It first learns your own soft and loud, then soft, medium and loud lanterns come on the beat; hush means mute ===== */
const KLV={s:.3,m:.575,l:.85,h:0};
function knPlan(s){const P=[['s','m','l','m'],['l','s','l','s'],['s','s','m','l'],['l','m','s','h'],['m','l','m','h'],['s','m','m','l'],['l','l','s','s']][Math.random()*7|0];P.forEach((k,i)=>s.K.push({k,b:s.nb+i}));s.nb+=4}
/* kite height from the player's own range: their soft strum sits at the soft line, their loud at the loud line, medium halfway in loudness */
function knH(s,r){if(!s.lo||!s.hi)return 0;if(r<s.lo*.3)return 0;return .3+.55*Math.max(0,Math.min(1,Math.log(r/s.lo)/Math.log(s.hi/s.lo)))}
const med=a=>{const b=[...a].sort((x,y)=>x-y);return b[b.length>>1]};
const KN={id:'dyn',name:'Kite Night',c:'#d0a03a',skill:'Dynamics',how:'First strum soft, then loud, so the kite learns your range. Then fly it through soft, medium and loud lanterns. Hush means mute.',
 make:()=>({nb:12,K:[],ky:0,cs:[],cl:[],pk:[]}),
 bot(s){const lv={s:.03,m:.095,l:.3,h:0};if(s.tb<12){inp.rms=s.tb<4?0:s.tb<8?.03:.3;return}const k=s.K.find(x=>x.b>s.tb-.2);inp.rms=k?lv[k.k]:0},
 step(s,dt){tBeat(s,dt);const r=inp.rms||0,now=performance.now();
  /* calibration: beats 4 to 8 soft, 8 to 12 loud. Take each beat's peak, then the median */
  if(s.tb>=4&&s.tb<12){const k=Math.floor(s.tb);s.bk=s.bk||{};s.bk[k]=Math.max(s.bk[k]||0,r);s.say=s.tb<8?'Strum softly, on each beat':'Now strum loudly, on each beat';return}
  if(!s.lo&&s.bk){const so=[4,5,6,7].map(k=>s.bk[k]||0).filter(x=>x>0),lo=[8,9,10,11].map(k=>s.bk[k]||0).filter(x=>x>0);s.lo=so.length?med(so):.02;s.hi=lo.length?med(lo):.2;if(s.hi<s.lo*1.8)s.hi=s.lo*1.8;s.say=s.hi<s.lo*2.5?'Your soft and loud were close. Make the loud ones bigger':'Got your range. Fly!'}
  if(s.tb<12)return;while(s.nb<s.tb+8)knPlan(s);
  /* hold the peak of the last third of a second, so a strum a hair late still counts */
  s.pk.push([now,knH(s,r)]);s.pk=s.pk.filter(x=>now-x[0]<330);const tgt=Math.max(...s.pk.map(x=>x[1]));s.ky+=(tgt-s.ky)*Math.min(1,dt*9);
  for(const k of s.K)if(!k.done&&s.tb>=k.b+.1){k.done=1;const t=KLV[k.k],ok=k.k=='h'?s.ky<.15:Math.abs(s.ky-t)<.14;tRes(s,ok,ok);if(ok){rimK('good');boom(s,.32,.85-s.ky*.7,DK(),14,hit(s,12))}else{s.combo=0;rimK('part');s.say=k.k=='h'?'Hush: mute the strings':s.ky<t?`Louder: ${({s:'soft',m:'medium',l:'loud'})[k.k]}`:`Softer: ${({s:'soft',m:'medium',l:'loud'})[k.k]}`}}
  s.K=s.K.filter(k=>k.b>s.tb-2)},
 draw(c,s,W,H){const kc=DK();const q=low(c,W,H,s,(g,w,h)=>{g.drawImage(memo('knb'+w+'x'+h,()=>{const c=mkc(w,h),g=c.getContext('2d');wash(g,w,h,['#0a1030','#1e2a60','#3a3a7a'],0,h*.85);stars(g,w,h*.6,Math.round(w*h/220),41);F(g,0,h*.9,w,h,'#0a0c22');for(let x=0;x<w;x+=3)F(g,x,h*.9+((x/3)%2),2,1,'#2a3a7a');return c}),0,0);
   if(!s.ti)return;const ppb=w*.2,X=b=>w*.32+(b-s.tb)*ppb,Y=v=>h*(.85-v*.7);
   for(const v of[.3,.575,.85]){for(let x=0;x<w;x+=6)F(g,x,Math.round(Y(v)),2,1,'#2a3270')}
   for(const k of s.K){const x=X(k.b);if(x<-10||x>w+10)continue;if(k.k=='h'){g.globalAlpha=.5;F(g,x-1,Y(.9),3,Y(.15)-Y(.9),'#ffe6b0');g.globalAlpha=1;continue}const y=Y(KLV[k.k]);F(g,x-3,y-5,7,10,k.done?'#5a4a7a':'#ff8a4a');F(g,x-2,y-4,5,8,k.done?'#7a6a9a':'#ffd08a');lite(g,'#ffb06a',x,y,9,k.done?.1:.6);F(g,x,y-8,1,3,'#cdbff0')}
   const kx=Math.round(w*.32),ky=Math.round(Y(s.tb<12?(s.tb<8?.3:.85)*(inp.rms>0?1:0):s.ky));g.strokeStyle='#cdbff0';g.lineWidth=1;g.beginPath();g.moveTo(kx,ky+6);g.quadraticCurveTo(kx-20,(ky+h)/2,kx-30,h*.9);g.stroke();
   const z=Math.max(1,Math.round(h/150)),P=(x,y,a,b,ww,hh,col)=>F(g,x+a*z,y+b*z,ww*z,hh*z,col);P(kx,ky,-1,-7,3,15,kc);P(kx,ky,-4,-2,9,3,kc);P(kx,ky,-3,-5,7,9,kc);P(kx,ky,-2,-4,5,7,'#fff2d8');for(let i=0;i<5;i++)P(kx,ky,-1-i*2,8+i*2+Math.round(Math.sin(s.k*8+i)*1.5),2,1,'#ff8ac0')});
  if(s.ti){const Y=v=>H*(.85-v*.7);tx(c,'loud',W-10,Y(.85),14,'#c8c8f0','right',null);tx(c,'medium',W-10,Y(.575),14,'#c8c8f0','right',null);tx(c,'soft',W-10,Y(.3),14,'#c8c8f0','right',null);
   if(s.tb>=4&&s.tb<12)tx(c,s.tb<8?'Strum SOFTLY on each beat':'Now strum LOUDLY',W/2,H*.16,20,DK());else{const k=s.K.find(x=>!x.done);if(k)tx(c,k.k=='h'?'Next: hush, mute':`Next: ${({s:'soft',m:'medium',l:'loud'})[k.k]}`,W/2,H*.16,18,'#fff6e0')}}
  tTop(c,s,W,H,s.tb<12?'Learning your soft and loud':'Strum louder to climb, softer to sink');heard(c,W,H,s)}};

GAMES.push(CL,SCH,RR,KN);
TRY.push({g:'slide',set:{},n:6,txt:'Land 6 smooth slides in Cable Line'},{g:'harm',set:{},n:8,txt:'Ring 8 harmonics in Star Chimes'},{g:'run',set:{},n:10,txt:'Land 10 clean beats or jumps in Rooftop Runner'},{g:'dyn',set:{},n:12,txt:'Fly through 12 lanterns in Kite Night'});
Object.assign(GNAME,{slide:'Cable Line',harm:'Star Chimes',run:'Rooftop Runner',dyn:'Kite Night'});
