/* ---------- Neon Gallery: string skipping. Six rails are six strings; targets pop up where the note lives, ringed to show when ---------- */
const gY=(s,h)=>h*(.22+(5-s)*.12);
function gHit(s,c,ob,p){s.tg.push({s:c.s,f:c.f,t:.5,ct:c.ct});boom(s,(c.f-s.cam)/s.vw,gY(c.s,1),c.ct?DK():'#ffd08a',ob?18:12,p);
 /* the mute check: shortly after this hit, is the last string still ringing? */
 const pv=s.lh;s.lh={s:c.s,m:c.m};if(!s.tap&&pv&&pv.s!=c.s){const a=mod(pv.m,12),b=mod(c.m,12);if(![b,mod(b+7,12),mod(b+4,12)].includes(a))s.ring={a,s:pv.s,t0:performance.now()}}else s.ring=null}
function gStep(s,dt){if(!s.dr)return;const v=kView(s);if(s.pat=='oct'){v.vw+=2.6}s.cam=s.cam==null?v.cam:s.cam+(v.cam-s.cam)*Math.min(1,dt*2.6);s.vw=s.vw==null?v.vw:s.vw+(v.vw-s.vw)*Math.min(1,dt*2.6);
 s.tg=(s.tg||[]).filter(t=>(t.t-=dt)>0);s.rr=s.rr&&s.rr.t>0?(s.rr.t-=dt,s.rr):null;
 const R=s.ring;if(R){const age=performance.now()-R.t0;if(age>650)s.ring=null;else if(inp.chroma&&age>120){const c=inp.chroma,mx=Math.max(...c);if(mx>0&&c[R.a]/mx>.55){s.st.rg=(s.st.rg||0)+1;s.score=Math.max(0,s.score-5);s.combo=0;rimK('part');s.say=`Mute the ${STR[R.s]} string: it was still ringing`;s.rr={s:R.s,t:.7}}s.ring=null}}}
function gDraw(c,s,W,H){const kc=DK();const q=low(c,W,H,s,(g,w,h)=>{
  const bg=memo('gb'+w+'x'+h,()=>{const c=mkc(w,h),g=c.getContext('2d');wash(g,w,h,['#140b2e','#2a1250','#3a1640'],0,h);
   for(let x=0;x<w;x+=6)F(g,x,0,3,Math.round(h*.09)+(x/6%2?2:0),x/6%2?'#8a2050':'#c8406a');F(g,0,Math.round(h*.09)+2,w,2,'#ffd08a');
   for(let i=0;i<w;i+=4)F(g,i,Math.round(h*.135),2,1,i%8?'#ff8ac0':'#7df0ff');
   F(g,0,Math.round(h*.9),w,h,'#1a0f30');for(let x=0;x<w;x+=10)F(g,x,Math.round(h*.9),5,2,'#4a2a6a');return c});g.drawImage(bg,0,0);
  if(!s.dr)return;const pf=w/s.vw,X=f=>(f-s.cam)*pf,z=Math.max(1,Math.round(h*.12/20)),P=(ox,oy,x,y,ww,hh,col)=>F(g,ox+x*z,oy+y*z,ww*z,hh*z,col);
  /* fret posts */
  for(let f=Math.floor(s.cam)-1;f<s.cam+s.vw+1;f++){const x=X(f+.5);if(x<-3||x>w+3||f<0)continue;F(g,x,gY(5,h)-6*z,1,gY(0,h)-gY(5,h)+10*z,f==0?'#e8dcc0':'#3a2a5e')}
  /* the rails: a wobble shows a string that was left ringing */
  for(let st=0;st<6;st++){const y=Math.round(gY(st,h)),on=s.nx&&s.nx.s==st,rg=s.rr&&s.rr.s==st;for(let x=0;x<w;x+=2){const dy=rg?Math.round(Math.sin(x*.5+s.k*40)*s.rr.t*3):0;F(g,x,y+dy,2,[2,2,2,1,1,1][st],on?kc:rg?'#ff9a8a':'#6a5a9a')}}
  /* the whole position as faint pegs, roots in the key colour, so the shape is always in view */
  {const rp=dRootPc();for(const a of dPos(s.box)){const x=X(a.f),y=gY(a.s,h),r=mod(OPEN[a.s]+a.f-rp,12)==0;P(x,y,-1,-2,3,3,r?kc:'#8a7cc0');P(x,y,0,-1,1,1,'#1a0f30')}}
  /* the jump: an arc from the last string to the next shows the strings you skip over */
  const nx=s.nx,lh=s.lh;if(nx&&lh&&Math.abs(nx.s-lh.s)>1){const x1=X(lh.f),y1=gY(lh.s,h),x2=X(nx.f),y2=gY(nx.s,h);g.strokeStyle=kc;g.globalAlpha=.5;g.lineWidth=1;g.setLineDash([2,2]);g.beginPath();g.moveTo(x1,y1);g.quadraticCurveTo(Math.min(x1,x2)-14*z,(y1+y2)/2,x2,y2);g.stroke();g.setLineDash([]);g.globalAlpha=1}
  /* upcoming targets: a ring closes in, and lands on the beat */
  const spb=60/s.bpm,LA=Math.max(.9,Math.min(2,spb*2));let shown=0;
  for(const a of s.N){if(a.ok||a.t>LA||shown>=3)continue;shown++;const x=X(a.f),y=gY(a.s,h),p=Math.max(0,Math.min(1,1-a.t/LA)),up=Math.min(1,p*1.6),rr=Math.round(4*z+(1-p)*16*z),first=shown==1;
   if(first){g.strokeStyle=kc;g.lineWidth=Math.max(1,z);g.globalAlpha=.4+.6*p;g.beginPath();g.arc(x,y-6*z,rr,0,7);g.stroke();g.globalAlpha=1}
   const hh=Math.round(10*up);P(x,y,0,-hh,1,hh,'#8a7aa0');if(hh>3){const cy=y-hh*z;P(x,cy,-4,-4,9,9,first?'#fff2d8':'#9a8ab8');P(x,cy,-3,-3,7,7,a.ct?kc:first?'#e8405a':'#6a4a8a');P(x,cy,-2,-2,5,5,first?'#fff2d8':'#9a8ab8');P(x,cy,-1,-1,3,3,a.ct?kc:first?'#e8405a':'#6a4a8a');if(first)lite(g,kc,x,cy,12*z,.35+.3*s.pulse)}}
  /* knocked-down targets spin away */
  for(const t of s.tg){const x=X(t.f),y=gY(t.s,h)-6*z,u=1-t.t/.5;P(x+u*10*z,y-u*8*z+u*u*20*z,-3,-1,7,2,t.ct?kc:'#e8405a')}
 });
 if(!s.dr)return;const pf=W/s.vw,X=f=>(f-s.cam)*pf;
 for(let st=0;st<6;st++)tx(c,'EADGBE'[st],14,gY(st,H),16,s.nx&&s.nx.s==st?kc:'#cdbff0','center');
 /* labels on the next target only, so you read the shape, not a wall of numbers */
 const n=s.N.find(a=>!a.ok&&a.t>-.2);if(n){const l=dLab(n);if(l!=='')tx(c,l,X(n.f),gY(n.s,H)+18,15,'#fffaf0')}
 for(let f=Math.max(0,Math.floor(s.cam));f<s.cam+s.vw;f++)tx(c,String(f),X(f),H*.93,12,'#9a8fc8','center',null);
 const y=H*.03+8,b=Math.floor(s.tb)%4;c.save();for(let i=0;i<4;i++){c.beginPath();c.arc(16+i*16,H*.165,i==b?6:4,0,7);c.fillStyle=i==b?kc:'#ffffff55';c.fill()}
 const e=s.chordAt&&s.chordAt(s.tb);tx(c,dPair()+(e&&s.tb>=s.firstB?`   ${cname(e.R,e.q)}`:''),W-12,H*.165,14,kc,'right');tx(c,`${PSK[s.pat]||''}, ${posName(s.box)}`,W-12,H*.165+18,12,'#cdbff0','right');
 if(s.tb<s.firstB&&s.tb>=0)tx(c,String(Math.floor(s.tb)+1),W/2,H*.55,110,kc);
 if(s.endN){const p=Math.max(0,Math.min(1,s.si/s.endN));c.fillStyle='#ffffff22';c.fillRect(0,0,W,4);c.fillStyle=kc;c.fillRect(0,0,W*p,4)}c.restore();tx(c,'NEON GALLERY',W/2,H*.055,16,'#ffd08a');heard(c,W,H-8,s)}
const GL={id:'gal',name:'Neon Gallery',c:'#e0507a',skill:'String skipping',how:'Targets pop up on their string. Jump over the strings between, and mute the one you just played.',
 make:()=>({N:[],lane:0,d:0,kind:'gal',tg:[]}),bot:RD.bot,step(s,dt){dStep(s,dt);gStep(s,dt)},draw:gDraw};
GAMES.push(GL);
document.addEventListener('pointerdown',e=>{if(!G||G.id!='gal'||!S||!S.tap||!S.dr||paused||e.target.id!='cv')return;const r=e.target.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top;let best=null,bd=1e9;
 for(const a of[...dPos(S.box),...S.N.filter(a=>!a.ok&&a.t<1.5)]){const x=(a.f-S.cam)*(r.width/S.vw),y=gY(a.s,r.height)-r.height*.03,d=Math.hypot(px-x,(py-y)*1.4);if(d<bd){bd=d;best=a}}
 if(best&&bd<Math.max(36,r.width/S.vw*.6)){e.preventDefault();dPlay(S,OPEN[best.s]+best.f,performance.now())}},{passive:false});
