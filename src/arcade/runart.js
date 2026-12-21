/* ---------- K-035: Rooftop Runner in the 16-bit style. Owner 2026-12-21: "roof top runner also want a bit improve".
   A shaded pixel runner (8-frame run, a jump, a stumble), brick and concrete roofs with lit windows, water towers, vents and
   antennas, and a banded sunset city behind in two layers. Same rules and timing as before. ---------- */
function mRunner(c,x,y,u,k,mode,kc){c.save();c.translate(x,y);c.scale(u,u);const lw=1.2/u,ph=k,air=mode=='jump',s=Math.sin(ph),co=Math.cos(ph);
 const leg=(d,col)=>{const a=air?(d>0?-1.1:.5):s*d*.9,hx=0,hy=-14,kx=hx+Math.sin(a)*6.2,ky=hy+Math.cos(a)*6.2,b=air?(d>0?1.9:1.2):Math.max(.15,(co*d*.9+.9)),fx=kx+Math.sin(a-b)*6,fy=ky+Math.cos(a-b)*6;
  mLimb(c,hx,hy,kx,ky,2.6,'#2e3a5a',lw);mLimb(c,kx,ky,fx,fy,2.2,'#26304c',lw);mShp(c,[[fx-1.2,fy-1.6],[fx+3.2,fy-1],[fx+3.4,fy+.6],[fx-1.4,fy+.6]],d>0?'#f0f0f0':'#d0d0e0',lw)};
 const arm=(d,col)=>{const a=air?(d>0?-2.2:2.4):-s*d*1.1,sx=1,sy=-23,ex=sx+Math.sin(a)*4.6,ey=sy+Math.cos(a)*4.6,b=air?.6:-1.2,hx=ex+Math.sin(a+b)*4,hy=ey+Math.cos(a+b)*4;mLimb(c,sx,sy,ex,ey,2,col,lw);mLimb(c,ex,ey,hx,hy,1.8,col,lw);mShp(c,[[hx-1,hy-1],[hx+1,hy-1],[hx+1,hy+1],[hx-1,hy+1]],'#f0c8a0',lw)};
 c.rotate(air?-.15:.18);
 leg(-1);arm(-1,'#a83a30');
 /* scarf streaming back */const w1=Math.sin(k*2.3)*1.5,w2=Math.sin(k*2.3+1)*2;mShp(c,[[-1,-26.5],[-6,-26+w1],[-11,-25+w2],[-12,-23.5+w2],[-7,-24.5+w1],[-1,-24.5]],'#ffd04a',lw);
 /* hoodie torso in the key colour */mShp(c,[[-3.6,-27],[3.2,-27.4],[4.4,-20],[3.6,-14],[-3.4,-13.6],[-4.2,-20]],kc,lw);mShp(c,[[-3.4,-15.8],[3.6,-15.8],[3.6,-13.6],[-3.4,-13.6]],'#2a2a40',0);
 /* head, hair, cap */mShp(c,[[-2.4,-32.6],[2.6,-33],[3.4,-30],[2.6,-27.6],[-1.6,-27.4],[-2.8,-29.6]],'#f0c8a0',lw);mShp(c,[[-3.2,-33.4],[2.8,-34.4],[5.6,-33],[3,-32.4],[-2.8,-31.6]],'#3a2a4a',lw);mShp(c,[[-3.4,-32],[-2.6,-29],[-3.8,-28.4]],'#4a2a1a',lw);
 c.fillStyle='#1a1020';c.fillRect(1.6,-30.8,.9,.9);
 leg(1);arm(1,'#c84a3a');
 c.restore()}
function pxRunner(u,f,mode,kc){return pxSprite(`rr${u}|${mode}|${f}|${kc}`,Math.ceil(30*u),Math.ceil(42*u),Math.ceil(14*u),Math.ceil(38*u),(g,ox,oy)=>mRunner(g,ox,oy,u,mode=='run'?f/8*TAU:mode=='jump'?0:.4,mode,kc))}
/* the city behind: banded sunset, a big sun, two layers of towers */
function rrSky(w,h){return memo('rrsky'+w+'x'+h,()=>{const c=mkc(w,h),g=c.getContext('2d'),B=['#1a0c2e','#2a1040','#3e1450','#5a1a5a','#7e2458','#a83a58','#d0585a','#ec7a5a','#ffa060','#ffc878'],y1=h*.72;
 for(let y=0;y<h;y++){const t=Math.min(1,y/y1)*(B.length-1),i=Math.floor(t),f=t-i;g.fillStyle=B[i];g.fillRect(0,y,w,1);if(f>.55&&i<B.length-1){g.fillStyle=B[i+1];for(let x=(y&1);x<w;x+=2)g.fillRect(x,y,1,1)}}
 for(let i=0;i<Math.round(w*h/420);i++){const x=Math.round(rs(i*3.1)*w),y=Math.round(rs(i*7.3)*h*.32);g.fillStyle=i%4?'#c8b8f0':'#ffffff';g.fillRect(x,y,1,1)}
 const sx=Math.round(w*.62),sy=Math.round(h*.58),R=Math.round(Math.min(w,h)*.16);for(let y=-R;y<=R;y++){const hw=Math.round(Math.sqrt(R*R-y*y));if(y>R*.15&&((y+R)%Math.max(2,Math.round(R/6)))<Math.max(1,(y/R)*3))continue;g.fillStyle=y<-R*.3?'#fff0b0':y<R*.2?'#ffd07a':'#ffa860';g.fillRect(sx-hw,sy+y,hw*2,1)}
 return c})}
function rrTowers(w,h,seed,col,lit,top,minH,maxH){return memo(`rrt${w}x${h}|${seed}`,()=>{const W2=w*2,c=mkc(W2,h),g=c.getContext('2d');let x=0,i=0;
 while(x<W2){const bw=Math.round(w*(.06+rs(seed+i)*.09)),bh=Math.round(h*(minH+rs(seed+i*3.7)*(maxH-minH))),y=Math.round(top-bh);g.fillStyle=col;g.fillRect(x,y,bw,h-y);
  if(rs(seed+i*5)>.6){g.fillRect(x+Math.round(bw*.4),y-6,2,6);g.fillStyle='#ff4a5a';g.fillRect(x+Math.round(bw*.4),y-7,2,1);g.fillStyle=col}
  if(rs(seed+i*9)>.7){g.fillRect(x+2,y-3,bw-4,3)}
  for(let wy=y+4;wy<h;wy+=5)for(let wx=x+2;wx<x+bw-2;wx+=4)if(rs(wx*1.3+wy*.7+seed)>.72){g.fillStyle=lit;g.fillRect(wx,wy,2,2);g.fillStyle=col}
  x+=bw+Math.round(rs(seed+i*2)*3);i++}return c})}
const RRPAL=[[[110,60,72],[92,48,62],[80,40,56]],[[86,80,112],[74,68,98],[64,58,88]],[[120,84,64],[104,70,54],[90,60,48]]];
function rrRoof(g,x0,x1,gy,h,seed,kc,t){const pal=RRPAL[Math.floor(rs(seed)*3)];PXW.stone=pal;pxBlocks(g,Math.max(0,Math.round(x0)),gy,Math.round(Math.min(x1,g.canvas.width)-Math.max(0,x0)),h-gy,10,5,seed,Math.round(x0),gy);PXW.stone=[[74,66,112],[62,56,98],[54,48,88]];
 /* windows in a grid, some lit warm */for(let wy=gy+10;wy<h;wy+=11)for(let wx=Math.round(x0)+6,j=0;wx<x1-9;wx+=12,j++){if(wx<-8||wx>g.canvas.width)continue;const on=rs(seed*7+j*3.3+wy*.9)>.45;g.fillStyle='#1a1028';g.fillRect(wx-1,wy-1,7,8);g.fillStyle=on?'#ffd98a':'#2e2448';g.fillRect(wx,wy,5,6);if(on){g.fillStyle='#fff2c8';g.fillRect(wx,wy,2,2);g.fillStyle='#e8a850';g.fillRect(wx,wy+5,5,1)}g.fillStyle='#4a3a60';g.fillRect(wx-1,wy+6,7,1)}
 /* the parapet */g.fillStyle='#1a1028';g.fillRect(Math.round(x0)-1,gy-4,Math.round(x1-x0)+2,5);g.fillStyle='#8a7aa8';g.fillRect(Math.round(x0),gy-3,Math.round(x1-x0),2);g.fillStyle='#c0b0d8';g.fillRect(Math.round(x0),gy-3,Math.round(x1-x0),1);g.fillStyle='#4a3a60';g.fillRect(Math.round(x0),gy-1,Math.round(x1-x0),1);
 /* props on the roof: a water tower, a vent, an antenna with a light */const L=x1-x0,r=rs(seed*13);
 if(r>.5&&L>60){const tx2=Math.round(x0+L*.62),ty=gy-4;g.fillStyle='#2a1a30';for(const d of[-6,5])g.fillRect(tx2+d,ty-10,2,10);g.fillRect(tx2-6,ty-6,13,1);g.fillStyle='#1a1028';g.fillRect(tx2-9,ty-23,19,14);g.fillStyle='#7a4a38';g.fillRect(tx2-8,ty-22,17,12);g.fillStyle='#9a6248';g.fillRect(tx2-8,ty-22,4,12);g.fillStyle='#5a3428';for(let yy=ty-20;yy<ty-10;yy+=3)g.fillRect(tx2-8,yy,17,1);g.fillStyle='#1a1028';g.fillRect(tx2-10,ty-26,21,3);g.fillStyle='#4a2a38';g.fillRect(tx2-9,ty-25,19,2)}
 if(r<.6&&L>40){const vx=Math.round(x0+L*.25),vy=gy-4;g.fillStyle='#1a1028';g.fillRect(vx-1,vy-9,12,9);g.fillStyle='#8a8aa0';g.fillRect(vx,vy-8,10,8);g.fillStyle='#b0b0c8';g.fillRect(vx,vy-8,10,1);g.fillStyle='#5a5a70';for(let i=0;i<4;i++)g.fillRect(vx+1+i*2,vy-6,1,5)}
 if(rs(seed*5)>.55){const ax=Math.round(x0+L*.85),ay=gy-4;g.fillStyle='#2a1a30';g.fillRect(ax,ay-20,1,20);g.fillRect(ax-3,ay-15,7,1);g.fillRect(ax-2,ay-11,5,1);g.fillStyle=Math.sin(t*4+seed)>0?'#ff4a5a':'#6a2a3a';g.fillRect(ax-1,ay-21,3,2)}}
RR.draw=function(c,s,W,H){const kc=DK(),q=low(c,W,H,s,(g,w,h)=>{g.drawImage(rrSky(w,h),0,0);const sx=Math.round((s.x||0)*3);
  const far=rrTowers(w,h,41,'#3a1640','#ff9a6a',h*.72,.12,.3),mid=rrTowers(w,h,77,'#26102e','#ffc878',h*.78,.16,.4);for(const[img,sp]of[[far,.15],[mid,.35]]){const o=((sx*sp)%(w*2)+w*2)%(w*2);g.drawImage(img,-o,0);g.drawImage(img,w*2-o,0)}
  if(!s.ti)return;const ppb=w*.22,X=b=>w*.3+(b-s.tb)*ppb,gy=Math.round(h*.68);
  for(const r of s.R){if(r.jump)continue;const x0=X(r.b)-ppb*.02,x1=X(r.b+r.len+1)-ppb*.12;if(x1<0||x0>w)continue;rrRoof(g,x0,x1,gy,h,r.b*17+r.s,kc,s.k)}
  /* the gap: a glow from the street far below, and the beat marker */for(const r of s.R)if(r.jump){const x=Math.round(X(r.b));g.globalAlpha=.5+.5*s.pulse;g.fillStyle=r.done&&!s.trip?kc:'#ffe6b0';for(let y=gy-18;y<h;y+=4)g.fillRect(x,y,1,2);g.globalAlpha=1}
  const u=Math.max(1,Math.round(h*.17/40*4)/4),rx=Math.round(w*.3),ry=Math.round(gy-1-Math.sin(Math.min(1,s.jy)*Math.PI)*h*.13),mode=s.jy>.05?'jump':'run',fr=Math.floor((s.x||0)*5)%8;
  if(!(s.trip&&Math.floor(s.k*20)%2))pxPut(g,pxRunner(u,mode=='run'?fr:0,mode,kc),rx,ry);
  if(mode=='run'&&(s.v||0)>.6&&Math.floor(s.k*12)%2){g.fillStyle='#c0b0d8';g.fillRect(rx-Math.round(9*u),gy-3,2,1);g.fillRect(rx-Math.round(12*u),gy-5,1,1)}
  const mw=Math.round(w*.4),mx=Math.round(w*.55),my=Math.round(h*.2),fl=Math.min(1,(s.rate||0)/(s.need||6)/1.3);F(g,mx-1,my-1,mw+2,7,'#1a1028');F(g,mx,my,mw,5,'#2a1a40');F(g,mx,my,Math.round(mw*fl),5,fl>=1/1.3?kc:'#cdbff0');F(g,mx+Math.round(mw/1.3),my-2,1,9,'#ffffff')});
 if(s.ti){const seg=s.R.find(r=>!r.jump&&s.tb<r.b+r.len&&r.b<s.tb+3);if(seg){tx(c,`${STR[seg.s]} string, fret ${seg.f}${seg.b>s.tb?' next':''}`,W/2,H*.3,18,'#fff6e0');if(seg.box!=null)tx(c,posName(seg.box),W/2,H*.3+22,14,kc)}tx(c,'pick speed',W*.55,H*.2-13,13,'#e0d6ff','left',null)}
 tTop(c,s,W,H,'Pick fast to run, mute to jump');heard(c,W,H,s)};
