/* ---------- K-038: Fret Keep in the 16-bit pixel style of Moonfall Castle. Owner 2026-12-21: "Fret keep is original visual
   style still." Same castle-as-fretboard and the same rules; now bevelled stone floors and fret pillars, gothic windows,
   candelabra, the shaded hunter from Moonfall Castle and shaded bats. ---------- */
let KPB=null;
function kPaint(g,s,w,h,q,r){const kc=DK(),gap=kY(0,h)-kY(1,h),u=Math.max(.75,Math.round(gap*.82/40*4)/4),pf=w/s.vw,X=f=>(f-s.cam)*pf,top=Math.round(kY(5,h)-gap*.9),bot=Math.round(kY(0,h)+6);
 /* the wall: gothic bays drifting slowly with the view */
 const bw=Math.round(w*.62),bh=Math.round(h*.9),ox=Math.round(s.cam*pf*.45);for(let i=Math.floor(ox/bw)-1;i<=Math.floor((ox+w)/bw)+1;i++)g.drawImage(pxBay(bw,bh,(i&3)==1),i*bw-ox,0);
 g.fillStyle='rgba(10,6,24,0.35)';g.fillRect(0,0,w,h);
 /* inlays as small moons between the third and fourth floors */
 for(const f of[3,5,7,9,12,15,17,19,21]){const x=Math.round(X(f)),y=Math.round((kY(2,h)+kY(3,h))/2);if(x<-8||x>w+8)continue;for(const dy of f==12?[-5,5]:[0]){const Y=y+dy;for(const[r,c2]of[[3,'#0a0610'],[2,'#c8b8f0']])for(let k=-r;k<=r;k++){const hw=r-Math.abs(k);g.fillStyle=c2;g.fillRect(x-hw,Y+k,hw*2+1,1)}g.fillStyle='#fffaf0';g.fillRect(x-1,Y-1,1,1)}}
 /* fret pillars, bevelled; the nut is bone */
 for(let f=Math.floor(s.cam)-1;f<s.cam+s.vw+1;f++){if(f<0)continue;const x=Math.round(X(f+.5));if(x<-6||x>w+6)continue;const nut=f==0,pw=nut?6:5;
  g.fillStyle='#0a0610';g.fillRect(x-1,top,pw+2,bot-top);g.fillStyle=nut?'#e8dcc0':'#3a3468';g.fillRect(x,top,pw,bot-top);g.fillStyle=nut?'#fffaf0':'#5a5498';g.fillRect(x,top,1,bot-top);g.fillStyle=nut?'#b8a888':'#24204a';g.fillRect(x+pw-1,top,1,bot-top);
  if(!nut){for(let y=top+6;y<bot;y+=9){g.fillStyle='#24204a';g.fillRect(x+1,y,pw-2,1)}g.fillStyle='#0a0610';g.fillRect(x-2,top-4,pw+4,4);g.fillStyle='#5a5498';g.fillRect(x-1,top-3,pw+2,2);g.fillStyle='#0a0610';g.fillRect(x-2,bot,pw+4,3);g.fillStyle='#4a4480';g.fillRect(x-1,bot,pw+2,2)}}
 /* the floors: one stone ledge per string, thicker for the low strings */
 const ofs=-Math.round(s.cam*pf);for(let st=0;st<6;st++){const y=Math.round(kY(st,h)),t=kGa[st]+3;g.fillStyle='#0a0610';g.fillRect(0,y-1,w,t+2);PXW.stone=[[92,82,132],[80,72,118],[70,62,106]];pxBlocks(g,0,y,w,t,12,t,st*31,ofs,y);PXW.stone=[[74,66,112],[62,56,98],[54,48,88]];
  g.fillStyle='#b8b0e8';g.fillRect(0,y,w,1);g.fillStyle='rgba(8,4,20,0.45)';g.fillRect(0,y+t+1,w,2)}
 g.fillStyle='#0c0818';g.fillRect(0,bot+4,w,h-bot-4);g.fillStyle='#3a3468';g.fillRect(0,bot+4,w,1);
 /* candles: the whole position; root holders in the key colour, chord tones burn in it */
 const e=s.chordAt&&s.chordAt(s.tb),cpc=e?Q[e.q].d.map(x=>mod(pc(e.R)+x[1],12)):[],rp=dRootPc();s.kc=[];
 for(const b of new Set([s.box,...(s.nx?[s.nx.box]:[])]))for(const a of dPos(b)){const x=Math.round(X(a.f)),y=Math.round(kY(a.s,h));if(x<-8||x>w+8)continue;const m=OPEN[a.s]+a.f,root=mod(m-rp,12)==0,ct=cpc.includes(mod(m,12)),nx=s.nx&&s.nx.s==a.s&&s.nx.f==a.f,fl=Math.floor(s.k*10+a.f*3+a.s)%3;s.kc.push({x,y,a});
  const hc=root?kc:'#8a7a5a';g.fillStyle='#0a0610';g.fillRect(x-5,y-3,11,3);g.fillRect(x-2,y-13,5,11);g.fillStyle=hc;g.fillRect(x-4,y-2,9,1);g.fillStyle=root?'#ffffff':'#b8a880';g.fillRect(x-4,y-3,9,1);g.fillStyle=hc;g.fillRect(x-3,y-4,7,1);
  g.fillStyle='#efe6d0';g.fillRect(x-1,y-12,3,8);g.fillStyle='#fffaf0';g.fillRect(x-1,y-12,1,8);g.fillStyle='#c8b898';g.fillRect(x+1,y-12,1,8);g.fillStyle='#f6eedc';g.fillRect(x-1,y-11,1,2);
  const fc=ct?kc:'#ffb040',fh=ct?'#ffffff':'#fff2b0';g.fillStyle=fc;g.fillRect(x-1,y-16-(fl==1?1:0),3,4);g.fillRect(x,y-18-(fl==2?1:0),1,2);g.fillStyle=fh;g.fillRect(x,y-15,1,2);
  g.fillStyle=fc;for(const[R,al]of[[9,ct?.14:.06],[5,ct?.2:.1]]){g.globalAlpha=al;for(let k=-R;k<=R;k++){const hw=Math.round(Math.sqrt(R*R-k*k));g.fillRect(x-hw,y-15+k,hw*2+1,1)}}g.globalAlpha=1;
  if(nx&&Math.floor(s.k*4)%2==0){g.fillStyle='#ffffff';for(const[dx,dy]of[[-6,-14],[6,-14],[-6,-6],[6,-6]])g.fillRect(x+dx,y+dy,1,1)}}
 /* bats fly in from the right and reach their candle on the beat */
 const spb=60/s.bpm,LA=Math.max(1.2,Math.min(2.4,spb*3)),bu=Math.max(1,u*1.15);
 for(const a of s.N){if(a.ok||a.t>LA)continue;const cx=X(a.f),cy=kY(a.s,h)-gap*.55,p=Math.max(0,Math.min(1,1-a.t/LA)),ep=1-(1-p)*(1-p),sx=w+14,sy=cy-h*.12*Math.sin(p*3.14),x=sx+(cx+6-sx)*ep,y=a.t>0?sy+(cy-sy)*ep:cy+Math.sin(s.k*14)*1.5;pxPut(g,pxBat(bu,Math.floor(s.k*10+a.b)%4),x,y)}
 /* the hunter from Moonfall Castle, walking the floor of the next note */
 if(s.hx!=null){const x=Math.max(Math.round(10*u),Math.round(X(s.hx))),fy=kY(s.hy,h),y=Math.round(fy-(s.jt!=null?Math.sin(s.jt*3.14)*gap*.35:0)),atk=s.wh>0,mode=s.walk?'walk':'idle',hand=huPut(s,u*.86,q,r,mode,s.walk?Math.floor(s.k*9)%8:Math.floor(s.k*2.5)%4,atk,x,y);
  if(atk&&s.wt){const tx2=Math.round(X(s.wt.f)),ty=Math.round(kY(s.wt.s,h)-14),t=1-s.wh/.22,x0=hand.x,y0=hand.y,n=Math.max(8,Math.round(Math.hypot(tx2-x0,ty-y0))),reach=Math.min(1,t*2.4);
   for(let i=0;i<=n*reach;i++){const q=i/n,xx=Math.round(x0+(tx2-x0)*q),yy=Math.round(y0+(ty-y0)*q-Math.sin(q*Math.PI)*8*(1-t));g.fillStyle='#2a2238';g.fillRect(xx,yy+1,1,1);g.fillStyle='#e8d8b0';g.fillRect(xx,yy,1,1)}if(reach>=1){g.fillStyle='#ffffff';g.fillRect(tx2-1,ty,3,1);g.fillRect(tx2,ty-1,1,3)}}}
 /* sparks */for(const p of s.fx){if(p.ring||p.lite)continue;const a=1-p.t/p.d,x=Math.round(p.x*w),y=Math.round(p.y*h),z=Math.max(1,Math.round(p.z*(1-a*.7)*.35));g.fillStyle=a<.3?'#fff8dc':p.c;g.fillRect(x,y,z,z)}}
KP.draw=function(c,s,W,H){const kc=DK();if(!s.dr){c.fillStyle='#1a1233';c.fillRect(0,0,W,H);return}
 const r=c.getTransform().a||1,q=Math.max(1,Math.round(H/300*r)/r),w=Math.ceil(W/q),h=Math.ceil(H/q);if(!KPB||KPB.width!==w||KPB.height!==h)KPB=mkc(w,h);const g=KPB.getContext('2d');g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.globalAlpha=1;
 kPaint(g,s,w,h,q,r);const j=s.shake>0&&!calm?Math.round(Math.sin(s.k*90)*s.shake*4):0;c.imageSmoothingEnabled=false;c.drawImage(KPB,j*q,0,w*q,h*q);huShow(c,s,q,j);for(const p of s.pop||[]){const a=1-p.t/p.d;c.globalAlpha=Math.min(1,p.t*3);tx(c,p.s,p.x*W,(p.y-a*.09)*H,p.z,p.c);c.globalAlpha=1}
 const pf=W/s.vw,X=f=>(f-s.cam)*pf,lz=Math.max(10,Math.min(15,pf*.28));
 for(const k of s.kc||[]){const l=dLab(k.a);if(l!=='')tx(c,l,k.x*q,k.y*q+lz*.95,lz,'#fffaf0','center','#120c26')}
 /* K-086 (owner 2026-12-31: "Sure"): each floor's string, on a small plate at the left edge; it stays put while the view moves. The string of the next note is in the key colour */
 for(let st=0;st<6;st++){const y=kY(st,h)*q-H*.045,on=s.nx&&s.nx.s==st;c.fillStyle='#120c26d9';c.fillRect(0,y-10,19,20);tx(c,'EADGBE'[st],9.5,y,14,on?kc:'#d8d0f4','center',null)}
 for(let f=Math.max(0,Math.floor(s.cam));f<s.cam+s.vw;f++)tx(c,String(f),X(f),H-14,12,'#9a8fc8','center',null);
 const y=H*.05,b=Math.floor(s.tb)%4;c.save();bdots(c,y,b,kc);
 const e=s.chordAt&&s.chordAt(s.tb);tx(c,dPair()+(e&&s.tb>=s.firstB?`   ${cname(e.R,e.q)}`:''),W-12,y,14,kc,'right');tcap(c,`${DSC[O.dsc].n}, ${posName(s.box)}`,W,y+20,13,'#cdbff0');
 if(s.tb<s.firstB&&s.tb>=0)tx(c,String(Math.floor(s.tb)+1),W/2,H*.5,110,kc);
 if(s.endN){const p=Math.max(0,Math.min(1,s.si/s.endN));c.fillStyle='#ffffff22';c.fillRect(0,0,W,4);c.fillStyle=kc;c.fillRect(0,0,W*p,4)}c.restore();heard(c,W,H-22,s)};
