/* ---------- Fret Keep: the castle is the fretboard. Six floors are six strings, candles are the scale, bats arrive on the beat ---------- */
const kY=(s,h)=>h*(.2+(5-s)*.13);/* high e on the top floor, like tab and like Night Drive */
const kGa=[4,4,3,3,2,2];
function kView(s){const a=dPos(s.box),fs=a.map(x=>x.f),lo=Math.min(...fs),hi=Math.max(...fs);if(hi-lo>5.5){/* a long run: the view travels with you */const n=s.nx||a[0],c=n.f-1.6;return{lo,hi,vw:6.2,cam:Math.max(lo-.9,Math.min(hi-4.6,c))}}return{lo,hi,vw:Math.max(4.6,hi-lo+1.9),cam:lo-.95}}
function kStep(s,dt){if(!s.dr)return;const v=kView(s);s.cam=s.cam==null?v.cam:s.cam+(v.cam-s.cam)*Math.min(1,dt*2.6);s.vw=s.vw==null?v.vw:s.vw+(v.vw-s.vw)*Math.min(1,dt*2.6);
 const n=s.nx;if(n){const tx=n.f-.48;if(s.hx==null){s.hx=tx;s.hs=n.s;s.hy=n.s}s.walk=Math.abs(tx-s.hx)>.05;s.hx+=(tx-s.hx)*Math.min(1,dt*7);if(n.s!=s.hs){s.hs=n.s;s.jt=0;s.jf=s.hy}}
 if(s.jt!=null){s.jt+=dt/.16;s.hy=s.jf+(s.hs-s.jf)*Math.min(1,s.jt);if(s.jt>=1)s.jt=null}
 s.wh=Math.max(0,(s.wh||0)-dt)}
/* when a note lands, the whip cracks to its candle */
const kHit=(s,a)=>{s.wh=.22;s.wt=a};
function kX(s,f,w){return(f-s.cam)*(w/s.vw)}
function kWall(w,h){return memo('kw'+w+'x'+h,()=>{const c=mkc(w*2,h),g=c.getContext('2d');F(g,0,0,w*2,h,'#1a1233');
 for(let y=0;y<h;y+=5){const o=(y/5)%2?4:0;for(let x=-8;x<w*2;x+=9){const k=rs(x*.37+y*1.13);F(g,x+o,y,8,4,k>.8?'#2a1f4c':k>.45?'#231a42':'#1f173c');if(k>.93)F(g,x+o+2,y+1,2,1,'#3a2e62')}}
 for(let i=0;i<4;i++){const x=Math.round(w*2*(i+.5)/4),y=Math.round(h*.04),ww=Math.round(w*.11),hh=Math.round(h*.1);F(g,x-ww/2,y+ww/2,ww,hh,'#0d0820');for(let k=0;k<ww/2;k++){const r=Math.round(Math.sqrt(Math.max(0,(ww/2)**2-(ww/2-k)**2)));F(g,x-r,y+ww/2-k,r*2,1,'#0d0820')}F(g,x-ww/2+2,y+ww/2+2,ww-4,hh-2,'#2c2470');for(let k=0;k<6;k++)F(g,x-ww/2+2+rs(k+i*9)*(ww-4),y+ww/2+3+rs(k+i*7)*(hh-6),1,1,'#e8e0ff');if(i%2==0){F(g,x+ww*.12,y+ww/2+3,3,3,'#fff2c0');F(g,x+ww*.12+1,y+ww/2+3,2,2,'#fffbe6')}F(g,x-.5,y+ww/2,1,hh,'#0d0820')}
 return c})}
function kDraw(c,s,W,H){const kc=DK();let fx0=null;const q=low(c,W,H,s,(g,w,h)=>{
  if(!s.dr){F(g,0,0,w,h,'#1a1233');return}
  const z=Math.max(1,Math.round((kY(0,h)-kY(1,h))/22)),P=(ox,oy,x,y,ww,hh,col)=>F(g,ox+x*z,oy+y*z,ww*z,hh*z,col),pf=w/s.vw,X=f=>(f-s.cam)*pf,wall=kWall(w,h),off=((s.cam*pf*.45)%w+w)%w;g.drawImage(wall,-Math.round(off),0);
  const top=kY(5,h)-14,bot=kY(0,h)+6;
  /* inlays as moons on the wall, between the third and fourth floors */
  for(const f of[3,5,7,9,12,15,17,19,21]){const x=X(f);if(x<-8||x>w+8)continue;const y=(kY(2,h)+kY(3,h))/2;for(const dy of f==12?[-.05,.05]:[0]){const yy=y+dy*h;P(x,yy,-2,-1,5,3,'#d8c8ff');P(x,yy,-1,-2,3,5,'#d8c8ff');P(x,yy,0,-2,2,4,'#3a2e62');P(x,yy,1,-1,1,3,'#3a2e62');lite(g,'#b8a8ff',x,yy,8*z,.3)}}
  /* fret pillars; the nut is bone */
  for(let f=Math.floor(s.cam)-1;f<s.cam+s.vw+1;f++){const x=X(f+.5);if(x<-4||x>w+4||f<0)continue;const nut=f==0;F(g,x-1,top,nut?4:3,bot-top,nut?'#e8dcc0':'#3d3266');if(!nut){F(g,x-1,top,1,bot-top,'#5a4e8c');F(g,x-2,top-2,5,2,'#4a3e7a');F(g,x-2,bot,5,2,'#4a3e7a')}}
  /* the floors: one stone ledge per string, thicker for the low strings */
  for(let st=0;st<6;st++){const y=Math.round(kY(st,h)),t=kGa[st];F(g,0,y,w,t,'#4a3e6e');F(g,0,y,w,1,'#9a8cd0');for(let x=(-Math.round(s.cam*pf)%7+7)%7;x<w;x+=7)F(g,x,y+t-1,1,1,'#2a2050')}
  F(g,0,bot+4,w,h-bot-4,'#120c26');F(g,0,bot+4,w,1,'#3a2e62');
  /* candles: the whole position, root holders in the key colour, chord tones burn brighter */
  const e=s.chordAt&&s.chordAt(s.tb),cpc=e?Q[e.q].d.map(x=>mod(pc(e.R)+x[1],12)):[],rp=dRootPc();s.kc=[];
  for(const b of new Set([s.box,...(s.nx?[s.nx.box]:[])]))for(const a of dPos(b)){const x=X(a.f),y=Math.round(kY(a.s,h));if(x<-6||x>w+6)continue;const m=OPEN[a.s]+a.f,root=mod(m-rp,12)==0,ct=cpc.includes(mod(m,12)),nx=s.nx&&s.nx.s==a.s&&s.nx.f==a.f,fl=Math.floor(s.k*10+a.f*3+a.s)%3;
   s.kc.push({x,y,a});P(x,y,-3,-2,7,2,root?kc:'#7a6c56');if(root)P(x,y,-2,-3,5,1,kc);P(x,y,-1,-8,3,6,'#efe6d0');P(x,y,-1,-8,1,6,'#fffaf0');
   if(ct){P(x,y,-2,-12-(fl==1?1:0),5,4,kc);P(x,y,-1,-14-(fl==2?1:0),3,3,kc);P(x,y,0,-12,1,2,'#fffbe6');lite(g,kc,x,y-11*z,13*z,.95)}else{P(x,y,-1,-11-(fl==1?1:0),3,3,'#ffe0a0');P(x,y,0,-12-(fl==2?1:0),1,2,'#fffaf0');lite(g,'#ffe6b0',x,y-10*z,5*z,.35)}
   if(nx)lite(g,'#ffffff',x,y-8*z,12*z,.25+.35*s.pulse)}
  /* bats fly in from the right and reach their candle on the beat */
  const spb=60/s.bpm,LA=Math.max(1.2,Math.min(2.4,spb*3));
  for(const a of s.N){if(a.ok||a.t>LA)continue;const cx=X(a.f),cy=kY(a.s,h)-16*z,p=Math.max(0,Math.min(1,1-a.t/LA)),ep=1-(1-p)*(1-p),sx=w+12,sy=cy-h*.12*Math.sin(p*3.14),x=sx+(cx+5-sx)*ep,y=a.t>0?sy+(cy-sy)*ep:cy+Math.sin(s.k*14)*1.5,fl=Math.floor(s.k*12+a.b*3)%2;
   P(x,y,-1,-1,3,3,'#2a1238');P(x,y,-1,-1,1,1,'#ff6a8a');P(x,y,1,-1,1,1,'#ff6a8a');for(const d of[-1,1]){P(x,y,d<0?-3:2,-1-(fl?1:0),2,1,'#6a3a82');P(x,y,d<0?-5:4,-(fl?2:0),2,1,'#6a3a82');P(x,y,d<0?-6:6,fl?-1:1,1,1,'#6a3a82')}}
  /* the hunter */
  if(s.hx!=null){const x=Math.round(X(s.hx)),fy=kY(s.hy,h),y=Math.round(fy-(s.jt!=null?Math.sin(s.jt*3.14)*6*z:0)),st=s.walk?Math.floor(s.k*10)%2:0;
   P(x,y,-2,-3,2,3,'#3a2418');P(x,y,1,-3,2,3,'#3a2418');if(st)P(x,y,-3,-2,2,2,'#3a2418');P(x,y,-3,-9,1,6,'#6a1a30');P(x,y,-2,-9,5,6,'#a8304a');P(x,y,-2,-9,5,1,'#e8c070');P(x,y,-1,-6,3,1,'#5a2418');P(x,y,-2,-13,5,4,'#f0c8a0');P(x,y,-2,-14,5,2,'#6a3a1a');P(x,y,-3,-13,1,3,'#6a3a1a');P(x,y,1,-12,1,1,'#1a1233');P(x,y,3,-8,1,2,'#f0c8a0');
   if(s.wh>0&&s.wt){const tx2=X(s.wt.f),ty=kY(s.wt.s,h)-12*z,u=1-s.wh/.22,hx=x+3*z,hy=y-8*z;g.strokeStyle='#e8c070';g.lineWidth=z;g.beginPath();g.moveTo(hx,hy);g.quadraticCurveTo((hx+tx2)/2,Math.min(hy,ty)-8*z+u*10*z,hx+(tx2-hx)*Math.min(1,u*2.2),ty);g.stroke()}else P(x,y,3,-7,1,4,'#d8b070')}
 });
 if(!s.dr)return;const pf=W/s.vw,X=f=>(f-s.cam)*pf,lz=Math.max(10,Math.min(15,pf*.28));
 /* labels under the candles, fret numbers on the floor */
 for(const k of s.kc||[]){const l=dLab(k.a);if(l!=='')tx(c,l,k.x*q,k.y*q+lz*.95,lz,'#fffaf0','center','#120c26')}
 for(let f=Math.max(0,Math.floor(s.cam));f<s.cam+s.vw;f++)tx(c,String(f),X(f),H-14,12,'#9a8fc8','center',null);
 const y=H*.05,b=Math.floor(s.tb)%4;c.save();for(let i=0;i<4;i++){c.beginPath();c.arc(16+i*16,y,i==b?6:4,0,7);c.fillStyle=i==b?kc:'#ffffff55';c.fill()}
 const e=s.chordAt&&s.chordAt(s.tb);tx(c,dPair()+(e&&s.tb>=s.firstB?`   ${cname(e.R,e.q)}`:''),W-12,y,14,kc,'right');tx(c,`${DSC[O.dsc].n}, ${posName(s.box)}`,W-12,y+18,12,'#cdbff0','right');
 if(s.tb<s.firstB&&s.tb>=0)tx(c,String(Math.floor(s.tb)+1),W/2,H*.5,110,kc);
 if(s.endN){const p=Math.max(0,Math.min(1,s.si/s.endN));c.fillStyle='#ffffff22';c.fillRect(0,0,W,4);c.fillStyle=kc;c.fillRect(0,0,W*p,4)}c.restore();heard(c,W,H-22,s)}
const KP={id:'keep',name:'Fret Keep',c:'#b0406a',skill:'Scale shapes',how:'The castle is your fretboard: floors are strings, candles are the scale. Play each note as its bat reaches the candle.',
 make:()=>({N:[],lane:0,d:0,kind:'keep'}),bot:RD.bot,step(s,dt){dStep(s,dt);kStep(s,dt)},draw:kDraw};
GAMES.push(KP);
/* tap a candle when playing without a guitar */
document.addEventListener('pointerdown',e=>{if(!G||G.id!='keep'||!S||!S.tap||!S.dr||paused||e.target.id!='cv')return;const r=e.target.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top;let best=null,bd=1e9;
 for(const a of dPos(S.box)){const x=(a.f-S.cam)*(r.width/S.vw),y=r.height*(.2+(5-a.s)*.13)-r.height*.03,d=Math.hypot(px-x,(py-y)*1.4);if(d<bd){bd=d;best=a}}
 if(best&&bd<Math.max(36,r.width/S.vw*.6)){e.preventDefault();dPlay(S,OPEN[best.s]+best.f,performance.now())}},{passive:false});
