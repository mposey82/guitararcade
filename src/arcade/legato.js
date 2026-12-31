/* ---------- K-043 Stepping Stones: legato. Pick once, then let the fretting hand do the rest: pull-offs, hammer-ons, trills and runs.
   Each note is a stone in a river. A pick is a jump with a splash; a hammer-on or pull-off is a light skip to the next stone.
   The detection is Cable Line's (a pitch that arrives with no new pick) with one change: a pull-off snaps the string and can fire an onset,
   so a pick is told apart by a gap before the note or a sharp attack (K-049). ---------- */
const LEGS={f:[16,9],n:[12,7],s:[9,5]};/* K-049, measured on a real guitar. A second pick gives itself away in one of two ways: the string stops first (the level drops and comes back by 12 dB or more: 89 of 91 separately picked notes, 2 of 47 hammer-ons and pull-offs), or, picked while it rings, it starts with a sharp attack (the high frequencies jump 7 times or more: 44 of 49 quick picks, 3 of 47 hammer-ons and pull-offs). How loud the new note is says nothing: a good hammer-on can be 3 times louder than its pick */
const LEG=()=>LEGS[O.leg]||LEGS.n;
O={lmode:'1',lop:'mix',ltr:'2',ltb:'1',leg:'n',...O};
const lgF=f=>f?`fret ${f}`:'open';
/* where the stones sit (fractions of the width). A trill hops between two stones */
function lgSX(E,i){const n=E.mode=='3'?2:E.seq.length,k=E.mode=='3'?i%2:i,sp=Math.min(.26,.72/Math.max(1,n-1));return .5+(k-(n-1)/2)*sp}
function lgString(s,a){let st,g=0;do st=a[Math.random()*a.length|0];while(g++<20&&st==s.lst&&a.length>1);return s.lst=st}
const lgN=(st,f)=>({s:st,f,m:OPEN[st]+f});
/* one run: up the neck on each string pick the first note and hammer the rest; coming down pick the first and pull off the rest */
function lgRunQ(s){const R=/^\d$/.test(O.droute)?[+O.droute]:ROUTE('walk'),box=R[(s.rbi||0)%R.length],a=(s.rbi=(s.rbi||0)+1,dPos(box)),by=st=>a.filter(x=>x.s==st).sort((x,y)=>x.f-y.f).slice(0,4),q=[];
 for(let st=0;st<6;st++)if(by(st).length>1)q.push({dir:'up',st,notes:by(st),box});for(let st=5;st>=0;st--)if(by(st).length>1)q.push({dir:'down',st,notes:by(st).reverse(),box});return q}
function lgNext(s){const M=O.lmode||'1',bpm=s.bpm;let E;
 if(M=='4'){if(!s.rq||!s.rq.length)s.rq=lgRunQ(s);const p=s.rq.shift(),n=p.notes.length,adv=bpm<75?2:bpm<100?1.5:1;
  E={mode:'4',dir:p.dir,box:p.box,seq:p.notes.map(x=>lgN(x.s,x.f)),pos:dPos(p.box),adv,sb:Math.min(.7,adv*.7/n),dl:adv-.1};
  const fr=E.seq.map(x=>x.f);E.l1=`${p.dir=='up'?'Up':'Down'} the ${STR[p.st]} string`;E.l2=`Pick ${fr[0]}, ${p.dir=='up'?'hammer':'pull off to'} ${fr.slice(1).join(', ')}`;E.tag=p.dir=='up'?'hammer':'pull'}
 else if(M=='3'){const st=lgString(s,[1,2,3,4,5]),lo=5+(Math.random()*3|0),hi=lo+(Math.random()<.5?1:2),tr=+O.ltr||2,beats=+O.ltb||1,need=Math.round(tr*beats);
  E={mode:'3',seq:[],need,adv:beats+2,sb:1/tr,dl:beats+.5,pos:[lgN(st,lo),lgN(st,hi)]};for(let i=0;i<=need;i++)E.seq.push(E.pos[i%2]);
  E.l1=`${STR[st]} string, frets ${lo} and ${hi}`;E.l2=`Pick ${lo}, then trill ${need} changes`;E.tag='trill'}
 else if(M=='2'){const st=lgString(s,[1,2,3,4,5]),lo=5+(Math.random()*3|0),hi=Math.min(8,lo+1+(Math.random()*3|0)),h=hi>lo?hi:lo+1;
  E={mode:'2',seq:[lgN(st,lo),lgN(st,h),lgN(st,lo)],adv:3,sb:.7,dl:2.7,pos:[lgN(st,lo),lgN(st,h)]};E.l1=`${STR[st]} string, frets ${lo} and ${h}`;E.l2=`Pick ${lo}, hammer to ${h}, pull back to ${lo}`}
 else if(M=='5'){/* K-083 (owner 2026-12-31: "Yes add"): a hammer-on alone, from an open string or a fretted note */const open=O.lop=='open'||(O.lop!='fret'&&Math.random()<.5),st=lgString(s,open?[2,3,4,5]:[1,2,3,4,5]),lo=open?0:3+(Math.random()*4|0),hi=open?2+(Math.random()<.5?1:0):lo+(Math.random()<.5?1:2);
  E={mode:'5',seq:[lgN(st,lo),lgN(st,hi)],adv:2,sb:.8,dl:1.7,pos:[lgN(st,lo),lgN(st,hi)]};E.l1=`${STR[st]} string, ${open?`open, then fret ${hi}`:`frets ${lo} and ${hi}`}`;E.l2=`Pick ${lo||'open'}, hammer on to ${hi}`;E.tag='hammer'}
 else{const open=O.lop=='open'||(O.lop!='fret'&&Math.random()<.5),st=lgString(s,open?[2,3,4,5]:[1,2,3,4,5]),lo=open?0:3+(Math.random()*4|0),hi=open?2+(Math.random()<.5?1:0):lo+(Math.random()<.5?1:2);
  E={mode:'1',seq:[lgN(st,hi),lgN(st,lo)],adv:2,sb:.8,dl:1.7,pos:[lgN(st,lo),lgN(st,hi)]};E.l1=`${STR[st]} string, ${open?`fret ${hi} only`:`frets ${lo} and ${hi}`}`;E.l2=`Pick ${hi}, pull off to ${lo?lo:'open'}`;E.tag='pull'}
 E.b0=s.nb;E.dl+=E.b0;E.ph=0;E.i=0;E.hold=0;E.quiet=0;E.snaps=0;s.nb+=E.adv;s.E=E;
 if(E.mode=='4'&&s.lbox!=E.box){if(s.lbox!=null)s.say=`${posName(E.box)}: ${E.dir=='up'?'up first':'down'}`;s.lbox=E.box}}
function lgHop(s,E,i,big){const x=lgSX(E,i);s.hf=s.hx==null?.07:s.hx;s.ht=x;s.hk=0;s.hb=big;s.hdelay=0;const y=.42;if(big)s.fx.push({x,y:y+.03,ring:30,t:.5,d:.5,c:'#d8f4ff'},{x,y:y+.03,ring:18,t:.65,d:.65,c:DK()});else boom(s,x,y,'#ffffff',4)}
function lgFail(s,E,msg,red){E.ph=2;E.fail=1;E.dn=s.tb;s.combo=0;tRes(s,0);if(red){miss(s)}else rimK('part');s.say=msg;lgHome(s)}
function lgHome(s){s.hf=s.hx==null?.07:s.hx;s.ht=.07;s.hk=0;s.hb=0;s.hdelay=.35}
function lgDone(s,E){const spb=60/s.bpm,ob=Math.abs((tOnB(s,E.pt)-E.b0)*spb)<tWin(s),n=E.seq.length;E.ph=2;E.dn=s.tb;E.ok=1;tRes(s,1,ob);const p=hit(s,10+(n-1)*4);rimK(ob?'good':'part');boom(s,lgSX(E,E.seq.length-1),.42,DK(),ob?18:10,p);
 s.say=ob?(E.mode=='3'?'Smooth trill, and on the beat':'Smooth, and on the beat'):'Smooth. Pick on the beat for the bonus';lgHome(s)}
/* an onset has been measured. Only the one that starts the phrase counts here: a pull-off's snap looks the same (K-049) */
function lgOn(s,E){const po=s.po;if(E.ph==0){s.pk={t:po.t,k:po.k,used:0};return}
}
const LG={id:'leg',name:'Stepping Stones',c:'#38c8c0',skill:'Hammer-ons and pull-offs',how:'Pick once, then hammer on, pull off or trill with your fretting hand (legato). No second pick.',
 make:()=>({nb:6,E:null,hx:.07,hf:.07,ht:.07,hk:1,hb:0,rgp:0,po:null,pk:null}),
 bot(s,dt){const E=s.E;if(s.bq>0){s.bq-=dt;if(s.bq<=0){inp.onDone=true;inp.onK=s.bk}}
  inp.sh=0;inp.hj=0;/* the bot (and the demo) must not hear the room */if(!E||E.ph==2){inp.midi=null;return}const u=s.tb-E.b0;if(u<-.05){inp.midi=null;return}
  const i=Math.min(E.seq.length-1,Math.floor(Math.max(0,u)/E.sb)),t=E.seq[i];inp.midi=t.m;inp.level=.6;inp.sh=.3;
  if(!E.bp){E.bp=1;E.bi=0;inp.onset=true;s.bq=.066;s.bk=1}else if(i!=E.bi){E.bi=i;if(i%2==0){inp.onset=true;s.bq=.066;s.bk=.3}}},
 step(s,dt){tBeat(s,dt);if(s.tb<s.firstB-.6){s.rgp=inp.level>0;return}
  if(s.hdelay>0)s.hdelay-=dt;else s.hk=Math.min(1,s.hk+dt/(s.hb?.28:.16));s.hx=s.hf+(s.ht-s.hf)*(1-(1-s.hk)**2);
  if(s.E&&s.E.ph==2){s.fin=s.E;s.E=null}/* the next phrase is made at once; the finished stones stay on screen a moment */if(!s.E)lgNext(s);const E=s.E,m=inp.midi,now=performance.now();
  if(inp.onset)s.po={t:now,rg:s.rgp,done:0};if(inp.onDone&&s.po&&!s.po.done){s.po.done=1;s.po.k=Math.max(1e-5,inp.onK||0);lgOn(s,E)}
  const pend=s.po&&!s.po.done;
  if(E.ph==0){const t=E.seq[0];
   if(m!=null&&Math.abs(m-t.m)<.45&&s.pk&&!s.pk.used&&now-s.pk.t<600&&s.tb>E.b0-.6){s.pk.used=1;E.ph=1;E.i=1;E.P=s.pk.k;E.pt=s.pk.t;E.hist=[inp.sh||0];E.att=[0];E.hold=0;E.quiet=0;lgHop(s,E,0,1);s.say=E.mode=='3'?`Now trill, ${E.need} changes`:`Now ${E.mode=='4'?(E.dir=='up'?'hammer':'pull off'):E.mode=='2'||E.mode=='5'?'hammer on':E.mode=='1'?'pull off':'change'} to ${lgF(E.seq[1].f)}`}
   else if(s.tb>E.b0+1){lgFail(s,E,`Start on ${lgF(t.f)} of the ${STR[t.s]} string`,1)}}
  else if(E.ph==1){const t=E.seq[E.i];
   if(m==null){E.quiet+=dt;if(E.quiet>.45)lgFail(s,E,'The note died. Keep the string ringing',1)}else E.quiet=0;
   if(E.ph==1){const on=(m!=null&&Math.abs(m-t.m)<.4)||inp.note===t.m;
    E.hist.push(inp.sh||0);if(E.hist.length>18)E.hist.shift();E.att.push(now-E.pt>200?inp.hj||0:0);if(E.att.length>14)E.att.shift();/* the level of the last 18 frames */
    if(on&&!pend){E.hold+=dt;if(E.hold>.05||inp.note===t.m){const hi=Math.max(...E.hist.slice(-4)),lo=Math.min(...E.hist);E.dip=20*Math.log10(Math.max(hi,1e-5)/Math.max(lo,1e-5));if(E.dip>LEG()[0]||Math.max(...E.att)>LEG()[1]){lgFail(s,E,'That was a new pick. Let the finger do it.');return}E.i++;E.hold=0;xd=0;xc=null;xn=0;lgHop(s,E,E.i-1,0);s.cnt=E.i-1;if(E.i>=E.seq.length)lgDone(s,E)}}else E.hold=0;
    if(E.ph==1&&s.tb>E.dl){const t2=E.seq[E.i];lgFail(s,E,E.mode=='3'?`Only ${E.i-1} of ${E.need} changes. Keep the fingers going`:`Missed ${lgF(t2.f)}. Keep pressing and ${E.seq[E.i].m>E.seq[E.i-1].m?'hammer on':'pull off'}`,1)}}}
  s.rgp=inp.level>0},
 draw(c,s,W,H){const kc=DK(),E=s.fin&&s.tb<s.fin.dn+.45?s.fin:s.E,z0=s.hx==null?.07:s.hx;
  const q=low(c,W,H,s,(g,w,h)=>{g.drawImage(memo('lgb'+w+'x'+h,()=>{const c=mkc(w,h),g=c.getContext('2d');wash(g,w,h,['#0a1630','#16305a','#2c5a7e','#6a8a9a'],0,h*.34);stars(g,w,h*.2,Math.round(w*h/300),12);hill(g,w,h,h*.3,h*.07,'#27406a',3,.2);
    wash(g,w,h,['#1c4868','#12344e','#0a2036'],Math.round(h*.3),Math.round(h*.56));F(g,0,h*.3,w,2,'#7aa8c0');
    for(let x=0;x<w;x+=2)for(let k=0;k<4;k++){const y=h*(.34+k*.055)+rs(x*.7+k)*4;if(rs(x+k*31)>.75)F(g,x,y,3+k,1,k%2?'#2c6a8a':'#3a82a0')}
    F(g,0,h*.56,w,h,'#0c1a2e');F(g,0,h*.56,w,2,'#243a58');return c}),0,0);
   if(!s.ti)return;const z=Math.max(1,Math.round(w/100)),P=(x,y,a,b,ww,hh,col)=>F(g,x+a*z,y+b*z,ww*z,hh*z,col),ry=Math.round(h*.42);
   /* the home bank on the left, where the stepper waits between phrases */
   F(g,0,ry-2*z,Math.round(w*.12),h*.1,'#243a2a');F(g,0,ry-2*z,Math.round(w*.12),z,'#4a7a4a');
   const st=memo('lgst'+z,()=>sculpt(20,9,[['e',10,5,9.5,3.6,'#8a9aa6'],['e',7,3.4,4,1.6,'#b4c2cc',-.3,1],['e',14,6,4,1.4,'#6a7a88',.2]]));
   if(E){const n=E.mode=='3'?2:E.seq.length;for(let i=0;i<n;i++){const x=Math.round(lgSX(E,i)*w),tg=E.mode=='3'?E.i%2:E.i,cur=E.ph==1&&tg==i||E.ph==0&&i==0,done=E.ph>=1&&(E.mode!='3'?i<E.i:false);
     g.globalAlpha=.55+.45*((cur||done||E.ph==2)?1:0);g.drawImage(st,x-10*z,ry-5*z,20*z,9*z);g.globalAlpha=1;if(cur)lite(g,kc,x,ry,12*z,.3+.25*s.pulse);if(E.ph==0&&i==0){const p=Math.max(0,Math.min(1,(s.tb-(E.b0-2))/2));g.strokeStyle=kc;g.globalAlpha=p;g.beginPath();g.arc(x,ry,(4+(1-p)*16)*z,0,7);g.stroke();g.globalAlpha=1}}}
   /* the stepper: a small round pixel creature that hops from stone to stone */
   const hop=Math.sin(Math.PI*Math.min(1,s.hk))*(s.hb?.1:.045)*h*(s.hk<1?1:0),fx=Math.round(z0*w),fy=Math.round(ry-4*z-hop),fr=memo('lgfr'+z,()=>sculpt(14,11,[['e',7,6.5,5.5,3.8,'#7ad86a'],['e',4,3.2,2,2,'#f4ffe0'],['e',10,3.2,2,2,'#f4ffe0'],['d',4,3,1,1,'#14301c'],['d',10,3,1,1,'#14301c'],['e',3,9,2.4,1.4,'#5ab84e'],['e',11,9,2.4,1.4,'#5ab84e']]));
   g.drawImage(fr,fx-7*z,fy-9*z,14*z,11*z);
   if(E&&E.ok&&s.tb<E.dn+.4)lite(g,'#ffffff',fx,fy-4*z,10*z,.5)});
  if(s.ti&&E){const sx=i=>lgSX(E,i)*W,n=E.mode=='3'?2:E.seq.length;
   for(let i=0;i<n;i++){const f=E.mode=='3'?E.pos[i].f:E.seq[i].f,x=sx(i);tx(c,String(f),x,H*.485,22,E.ph>=1&&E.mode!='3'&&i<E.i?'#fff6e0':E.ph==1&&(E.mode=='3'?E.i%2:E.i)==i?kc:'#e0f0ff');
    const how=E.mode=='3'?(i==0?'pick':'trill'):i==0?'pick':E.seq[i].m>E.seq[i-1].m?'hammer':'pull off';tx(c,how,x,H*.52,14,i==0?kc:'#cdbff0','center',null)}
   tx(c,E.l1,W/2,H*.145,17,'#fff6e0');tx(c,E.l2,W/2,H*.18,14,'#cdbff0','center',null);
   if(E.mode=='3'&&E.ph>=1)tx(c,`${Math.max(0,Math.min(E.need,E.i-1))} of ${E.need}`,W/2,H*.225,26,kc);
   lgStrip(c,W,H,s,E,kc)}
  tTop(c,s,W,H,'Pick once, then no more picks');heard(c,W,H,s)}};
/* the shape on the neck, always on screen: the whole box of a run, or the two notes of a pair on their string */
function lgStrip(c,W,H,s,E,kc){const P=E.pos,fs=P.map(x=>x.f),pair=E.mode!='4';let lo=Math.min(...fs)-(pair?1:0),hi=Math.max(...fs)+(pair?1:0);lo=Math.max(0,lo);while(hi-lo<4)hi++;const cols=hi-lo+1,x0=W*.1,x1=W*.96,cw=(x1-x0)/cols,y0=H*.62,y1=H*.82,rh=(y1-y0)/5,Y=st=>y0+(5-st)*rh,X=f=>x0+(f-lo+.5)*cw,rp=dRootPc();
 c.save();c.fillStyle='#0d1a33cc';c.fillRect(x0-6,y0-rh*.6,x1-x0+12,y1-y0+rh*1.2);c.strokeStyle='#2a2a50';c.lineWidth=2;c.strokeRect(x0-6,y0-rh*.6,x1-x0+12,y1-y0+rh*1.2);
 for(let f=lo;f<=hi+1;f++){const x=x0+(f-lo)*cw;c.strokeStyle=f==1&&lo==0?'#e8e0c8':'#3a3a70';c.lineWidth=f==1&&lo==0?4:1.5;c.beginPath();c.moveTo(x,y0-rh*.4);c.lineTo(x,y1+rh*.4);c.stroke()}
 const act=pair?P[0].s:-1;for(let st=0;st<6;st++){c.strokeStyle=act==st?'#e0d8f8':'#7a76a8';c.lineWidth=(act==st?2.6:1.2)+(5-st)*.18;c.beginPath();c.moveTo(x0,Y(st));c.lineTo(x1,Y(st));c.stroke()}
 const seq=E.seq,cur=E.ph==1?E.i:-1,r=Math.min(cw,rh)*.3;
 for(const n of P){const x=X(n.f),y=Y(n.s),isSeq=seq.some(q=>q.s==n.s&&q.f==n.f),idx=seq.findIndex(q=>q.s==n.s&&q.f==n.f),root=!pair&&mod(n.m-rp,12)==0,wasDone=E.ph==2&&E.ok||(E.ph==1&&idx>=0&&idx<E.i&&E.mode!='3');
  c.beginPath();c.arc(x,y,isSeq?r*1.3:r*.8,0,7);c.fillStyle=wasDone?'#fff6e0':root?kc:isSeq?'#26264e':'#5a5a90';c.fill();
  if(isSeq){c.strokeStyle=idx==cur||E.ph==0&&idx==0?kc:'#fff6e0';c.lineWidth=idx==cur||E.ph==0&&idx==0?3.4:1.6;c.stroke()}
  if(pair||isSeq)tx(c,String(n.f),x,y+.5,Math.min(14,r*1.5),wasDone?'#2c1448':'#fff6e0','center',null)}
 for(let f=lo;f<=hi;f++)tx(c,f?String(f):'open',X(f),y1+rh*.78,13,'#a8a0d8','center',null);
 for(let st=0;st<6;st++)tx(c,'EADGBE'[st],x0-18,Y(st),13,act==st?kc:'#9a92c8','center',null);c.restore()}
GAMES.push(LG);
TRY.push({g:'leg',set:{},n:6,txt:'Land 6 legato phrases in Stepping Stones'});
Object.assign(GNAME,{leg:'Stepping Stones'});
