/* ---------- Moonfall Castle, 16-bit (K-032). Owner 2026-12-21: 16-bit (SNES-style) pixel art, and the side-scroller play too.
   Sprites: the designs in moonart.js are drawn once per animation frame into a tiny canvas, part by part; each part is cut
   to hard pixels and shaded by hand rules (lit top-left edge, base, shadow bottom-right, colours shifted toward violet in
   shadow), then the sprite gets a dark outline. Frames are cached, so a frame of play is only image copies.
   The castle is built in pixels: bevelled stone, gothic windows, pillars, candelabra, and a floor that climbs in steps
   with the notes, so walking up a scale is walking up a stair. ---------- */
let MPX=0;
const PXC=new Map();
const pxHex=s=>{if(typeof s!='string')return null;if(s[0]=='#'&&s.length==7)return[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)];
 const m=s.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);if(m){if(m[4]!=null&&+m[4]<.9)return null;return[+m[1],+m[2],+m[3]]}if(s[0]=='#'&&s.length==9&&parseInt(s.slice(7),16)<230)return null;if(s[0]=='#'&&s.length==9)return pxHex(s.slice(0,7));return null};
const pxMix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
/* light edge warmer, shadow cooler and violet: the usual hand-shading trick */
const pxTones=c=>[pxMix(c,[255,244,214],.3),c,pxMix(c,[40,22,70],.42)];
function pxSprite(key,w,h,ox,oy,draw){let e=PXC.get(key);if(e)return e;if(PXC.size>900)PXC.clear();
 const cv=mkc(w,h),g=cv.getContext('2d',{willReadFrequently:true}),out=new Uint8ClampedArray(w*h*4),own=new Int16Array(w*h).fill(-1);let part=0;
 const rf=g.fill.bind(g),rs2=g.stroke.bind(g),rfr=g.fillRect.bind(g);
 const grab=col=>{const im=g.getImageData(0,0,w,h).data;g.save();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.restore();if(!col)return;const T=pxTones(col),m=new Uint8Array(w*h);let any=0;
  for(let p=0;p<w*h;p++)if(im[p*4+3]>=128){m[p]=1;any=1}if(!any)return;part++;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=y*w+x;if(!m[p])continue;const up=y>0&&m[p-w],lf=x>0&&m[p-1],dn=y<h-1&&m[p+w],rt=x<w-1&&m[p+1];
   const t=!up||(!lf&&dn)?0:(!dn||!rt)?2:1,c=T[t],i=p*4;out[i]=c[0];out[i+1]=c[1];out[i+2]=c[2];out[i+3]=255;own[p]=part}};
 g.fill=function(){const c=pxHex(g.fillStyle);if(!c)return;rf(...arguments);grab(c)};
 g.stroke=function(){const s=g.strokeStyle;if(s==MFINK||s=='#0a0610'||s=='#0c0816')return;const c=pxHex(s);if(!c)return;rs2();grab(c)};
 g.fillRect=function(...a){const c=pxHex(g.fillStyle);if(!c)return;rfr(...a);grab(c)};g.strokeRect=function(){};
 MPX=1;try{draw(g,ox,oy)}finally{MPX=0}
 /* outline: a dark rim, tinted by what it touches */
 const o2=new Uint8ClampedArray(out);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=y*w+x;if(out[p*4+3])continue;let n=-1;for(const q of[p-1,p+1,p-w,p+w]){if(q<0||q>=w*h||(q==p-1&&x==0)||(q==p+1&&x==w-1))continue;if(out[q*4+3]){n=q;break}}
  if(n>=0){const c=pxMix([out[n*4],out[n*4+1],out[n*4+2]],[10,6,16],.78),i=p*4;o2[i]=c[0];o2[i+1]=c[1];o2[i+2]=c[2];o2[i+3]=255}}
 g.putImageData(new ImageData(o2,w,h),0,0);e={c:cv,ox,oy};PXC.set(key,e);return e}
const pxPut=(g,e,x,y,flip)=>{if(flip){g.save();g.translate(Math.round(x),0);g.scale(-1,1);g.drawImage(e.c,-e.ox,Math.round(y)-e.oy);g.restore()}else g.drawImage(e.c,Math.round(x)-e.ox,Math.round(y)-e.oy)};
/* sprite frames */
const TAU=Math.PI*2;
function pxHero(u,f,mode){const k=mode=='walk'?f/8*TAU/7:f/4*TAU/3.1;return pxSprite(`h${u}|${mode}|${f}`,Math.ceil(46*u),Math.ceil(46*u),Math.ceil(18*u),Math.ceil(44*u),(g,ox,oy)=>mHero(g,ox,oy,u,k,mode=='walk',mode=='atk',false))}
function pxBones(u,f,ct,kc){return pxSprite(`b${u}|${f}|${ct?kc:''}`,Math.ceil(16*u),Math.ceil(40*u),Math.ceil(8*u),Math.ceil(38*u),(g,ox,oy)=>mBones(g,ox,oy,u,f/6*TAU/6,ct,kc))}
function pxBat(u,f){return pxSprite(`t${u}|${f}`,Math.ceil(26*u),Math.ceil(16*u),Math.ceil(13*u),Math.ceil(8*u),(g,ox,oy)=>mBat(g,ox,oy,u,Math.asin([1,.4,-1,.4][f])/14))}
function pxKnight(u,f,kc){return pxSprite(`k${u}|${f}|${kc}`,Math.ceil(28*u),Math.ceil(52*u),Math.ceil(14*u),Math.ceil(50*u),(g,ox,oy)=>mKnight(g,ox,oy,u,f/4*TAU/3,kc))}
function pxBoss(u,f,hurt){return pxSprite(`B${u}|${f}|${hurt}`,Math.ceil(68*u),Math.ceil(34*u),Math.ceil(34*u),Math.ceil(23*u),(g,ox,oy)=>mBoss(g,ox,oy,u,f/8*TAU/4.2,-1,hurt?1:0))}
/* a candelabrum: an iron stand with a candle; the flame is drawn live */
function pxCandle(u,kc){return pxSprite(`c${u}|${kc}`,Math.ceil(12*u),Math.ceil(30*u),Math.ceil(6*u),Math.ceil(29*u),(g,ox,oy)=>{g.translate(ox,oy);g.scale(u,u);
 g.fillStyle='#4a3a4a';g.fillRect(-3.5,-1.5,7,1.5);g.fillRect(-.7,-20,1.4,19);g.fillStyle='#6a5a6a';g.fillRect(-3,-21.5,6,1.5);g.fillStyle='#e8dcc0';g.fillRect(-1.2,-26,2.4,4.5);g.fillStyle=kc;g.fillRect(-2.2,-21,1,.9);g.fillRect(1.2,-21,1,.9)})}
/* ---------- the castle in pixels ---------- */
const PXW={stone:[[74,66,112],[62,56,98],[54,48,88]],mortar:[22,18,40],lite:[120,112,168],dark:[30,24,52]};
const pxC=a=>`rgb(${a[0]},${a[1]},${a[2]})`;
function pxBlocks(g,x0,y0,w,h,bw,bh,seed,ox=0,oy=0){/* bevelled stone blocks, world-aligned */
 for(let by=Math.floor((y0-oy)/bh)*bh+oy;by<y0+h;by+=bh){const row=Math.floor((by-oy)/bh),off=(row&1)*bw/2;for(let bx=Math.floor((x0-ox-off)/bw)*bw+ox+off;bx<x0+w;bx+=bw){const r=rs(seed+row*31+Math.floor((bx-ox)/bw)*7),b=PXW.stone[r<.33?0:r<.75?1:2];
  const X=Math.max(bx,x0),Y=Math.max(by,y0),X2=Math.min(bx+bw,x0+w),Y2=Math.min(by+bh,y0+h);if(X2<=X||Y2<=Y)continue;g.fillStyle=pxC(b);g.fillRect(X,Y,X2-X,Y2-Y);
  g.fillStyle=pxC(PXW.mortar);if(by>=y0)g.fillRect(X,by,X2-X,1);if(bx>=x0)g.fillRect(bx,Y,1,Y2-Y);
  g.fillStyle=pxC(pxMix(b,PXW.lite,.45));if(by+1>=y0&&by+1<y0+h)g.fillRect(X+1,by+1,Math.max(0,X2-X-2),1);if(bx+1>=x0)g.fillRect(bx+1,Math.max(Y,by+1),1,Math.max(0,Y2-Math.max(Y,by+1)-1));
  g.fillStyle=pxC(pxMix(b,PXW.dark,.55));if(by+bh-1<y0+h&&by+bh-1>=y0)g.fillRect(X+1,by+bh-1,Math.max(0,X2-X-1),1);if(bx+bw-1<x0+w)g.fillRect(bx+bw-1,Y,1,Y2-Y);
  if(r>.86){g.fillStyle=pxC(PXW.mortar);const cx=bx+Math.round(bw*.3),cy=by+2;for(let i=0;i<bh-3;i++){const xx=cx+(i%3==1?1:0)+Math.floor(i/2);if(xx>=X&&xx<X2&&cy+i>=Y&&cy+i<Y2)g.fillRect(xx,cy+i,1,1)}}}}}
/* the far wall, one bay wide: stone, a pointed window with tracery and night sky, a pillar */
function pxBay(bw,bh,moon){return memo(`pxbay${bw}x${bh}|${moon}`,()=>{const c=mkc(bw,bh),g=c.getContext('2d');g.imageSmoothingEnabled=false;
 g.fillStyle='#1c1838';g.fillRect(0,0,bw,bh);pxBlocks(g,0,0,bw,bh,14,7,moon?3:9);g.fillStyle='rgba(8,6,20,0.38)';g.fillRect(0,0,bw,bh);
 const cx=Math.round(bw*.56),ww=Math.round(bw*.36),top=Math.round(bh*.1),bot=Math.round(bh*.62),r=ww/2;
 const half=y=>{if(y>=top+r)return r;const dy=top+r-y,R=ww*.9,c0=R-r;const v=R*R-dy*dy;return v<0?-1:Math.sqrt(v)-c0};
 for(let y=top-6;y<bot+4;y++){const hw=half(y);if(hw<0)continue;g.fillStyle='#2a2650';g.fillRect(Math.round(cx-hw-4),y,Math.round(hw*2+8),1)}
 const sky=[[30,40,92],[20,28,70],[14,20,52],[10,14,38]];
 for(let y=top-2;y<bot;y++){const hw=half(y);if(hw<0)continue;const t=(y-top)/(bot-top)*3,i=Math.max(0,Math.min(3,Math.floor(t))),f=t-i;for(let x=Math.round(cx-hw);x<Math.round(cx+hw);x++){const d=((x+y)&1)&&f>.5&&i<3?i+1:i;g.fillStyle=pxC(sky[d]);g.fillRect(x,y,1,1)}}
 for(let i=0;i<10;i++){const x=Math.round(cx-r+rs(i*7+bw)*ww),y=Math.round(top+rs(i*13+bw)*(bot-top));const hw=half(y);if(hw>0&&Math.abs(x-cx)<hw-1){g.fillStyle=i%3?'#b8b4e8':'#ffffff';g.fillRect(x,y,1,1)}}
 if(moon){const mx=Math.round(cx+r*.35),my=Math.round(top+r*.9),R=Math.round(r*.55);for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const d=x*x+y*y;if(d>R*R)continue;const hw=half(my+y);if(hw<0||Math.abs(mx+x-cx)>=hw)continue;g.fillStyle=d>(R-1)*(R-1)?'#c8c09c':(x+y<-R*.4?'#fffbe8':'#ece4c4');g.fillRect(mx+x,my+y,1,1)}
  g.fillStyle='#cfc6a2';g.fillRect(mx-2,my-1,2,2);g.fillRect(mx+2,my+2,2,1);g.fillRect(mx-1,my+3,1,1)}
 g.fillStyle='#3a3668';g.fillRect(cx-1,top-Math.round(r*.6),2,bot-top+Math.round(r*.6));const ty=Math.round(top+(bot-top)*.45);g.fillRect(cx-r,ty,ww,2);g.fillStyle='#1a1634';g.fillRect(cx+1,top-Math.round(r*.6),1,bot-top);g.fillRect(cx-r,ty+2,ww,1);
 g.fillStyle='#3a3668';for(let a=0;a<28;a++){const t=a/28*TAU,x=Math.round(cx+Math.cos(t)*r*.42),y=Math.round(top+r*.55+Math.sin(t)*r*.42);if(half(y)>0)g.fillRect(x,y,1,1)}
 g.fillStyle='#4a4678';g.fillRect(Math.round(cx-r-4),bot,Math.round(ww+8),3);g.fillStyle='#2a2650';g.fillRect(Math.round(cx-r-4),bot+3,Math.round(ww+8),1);
 /* moonlight falls from the window */for(let y=bot+4;y<bh;y++){const sp=(y-bot)*.55;for(let x=Math.round(cx-r+sp*.4);x<Math.round(cx+r+sp);x++)if(((x+y)&1)==0&&rs(x*3+y)>.55){g.fillStyle='rgba(120,130,220,0.10)';g.fillRect(x,y,1,1)}}
 /* pillar */const px=4,pw=Math.max(10,Math.round(bw*.1));g.fillStyle='#2e2a58';g.fillRect(px,0,pw,bh);g.fillStyle='#4a4680';g.fillRect(px,0,2,bh);g.fillStyle='#1a1636';g.fillRect(px+pw-2,0,2,bh);g.fillStyle='#14102a';g.fillRect(px+pw,0,1,bh);
 for(let y=6;y<bh;y+=9){g.fillStyle='#1e1a40';g.fillRect(px+2,y,pw-4,1)}g.fillStyle='#3e3a70';g.fillRect(px-2,Math.round(bh*.06),pw+4,4);g.fillStyle='#5a5698';g.fillRect(px-2,Math.round(bh*.06),pw+4,1);
 /* a sconce on the pillar */g.fillStyle='#5a4a3a';g.fillRect(px+pw,Math.round(bh*.4),4,2);g.fillStyle='#e8dcc0';g.fillRect(px+pw+1,Math.round(bh*.4)-5,2,5);
 /* cobweb in the corner */g.fillStyle='rgba(200,200,235,0.35)';for(let a=0;a<4;a++)for(let t=0;t<12;t++){g.fillRect(Math.round(px+pw+1+Math.cos(a*.4)*t),Math.round(Math.sin(a*.4)*t),1,1)}for(let r2=4;r2<12;r2+=4)for(let a=0;a<12;a++){const t=a/12*1.25;g.fillRect(Math.round(px+pw+1+Math.cos(t)*r2),Math.round(Math.sin(t)*r2),1,1)}
 return c})}
/* ---------- the floor: one step per scale degree, so the castle climbs with the notes ---------- */
const PXBP=30,PXR=24,PXST=5;
function pxLv(s,m){return Math.max(0,Math.round((m-(s.mMin||40))/2))}
function pxFloor(s,x){const F=s.FL;if(!F||!F.length)return 0;let lv=F[0].lv;for(let i=0;i<F.length;i++){if(F[i].x<=x)lv=F[i].lv;else break}return lv}
function pxTrackFloor(s){if(!s.FL)s.FL=[];for(const a of s.N||[]){if(a.fl)continue;a.fl=1;const x=a.b*PXBP+PXR-PXBP*.5;let i=s.FL.length;while(i>0&&s.FL[i-1].x>x)i--;s.FL.splice(i,0,{x,lv:pxLv(s,a.m)})}
 const hx=s.hwx||0;while(s.FL.length>2&&s.FL[1].x<hx-300)s.FL.shift()}
/* ---------- the scene ---------- */
let PXB=null;
function pxScene(g,s,w,h){const kc=DK(),spb=60/s.bpm,boss=s.boss,u=Math.max(1,Math.round(h*.2/40*4)/4),gy=Math.round(h*.82);
 pxTrackFloor(s);if(boss&&boss.hx0==null)boss.hx0=Math.max(0,s.tb)*PXBP;
 const tbx=Math.max(0,s.tb)*PXBP,hwx=boss?Math.min(boss.hx0,tbx):tbx;s.hwx=hwx;const hlv=pxFloor(s,hwx);
 s.camY=s.camY==null?-hlv*PXST:s.camY+((-hlv*PXST)-s.camY)*.08;const camX=hwx-Math.round(w*.26),Y=wy=>Math.round(gy+(wy-s.camY));
 /* far wall: bays scroll at half speed, rise a little with the stair */
 const bw=Math.round(w*.62),bh=Math.round(gy+40),ox=Math.round(camX*.5),oy=Math.round(-s.camY*.35-30);
 for(let i=Math.floor(ox/bw)-1;i<=Math.floor((ox+w)/bw)+1;i++){const img=pxBay(bw,bh,(i&3)==1);g.drawImage(img,i*bw-ox,oy-6)}
 g.fillStyle='#120e26';if(oy-6>0)g.fillRect(0,0,w,oy-6);
 /* candle flames on the far pillars */for(let i=Math.floor(ox/bw)-1;i<=Math.floor((ox+w)/bw)+1;i++){const fx=i*bw-ox+4+Math.max(10,Math.round(bw*.1))+1,fy=oy-6+Math.round(bh*.4)-7,fl=Math.floor(s.k*9+i)%3;g.fillStyle='#ff9a30';g.fillRect(fx,fy-fl,2,3+fl);g.fillStyle='#fff0a0';g.fillRect(fx,fy+1,2,1);g.fillStyle='rgba(255,170,80,0.10)';g.fillRect(fx-5,fy-5,12,12);g.fillRect(fx-2,fy-2,6,6)}
 /* the floor and stairs */
 for(let x=0;x<w;x+=2){const wx=camX+x,lv=pxFloor(s,wx),top=Y(-lv*PXST);pxBlocks(g,x,top,2,h-top,16,8,77,-camX,Y(0)%8);g.fillStyle='#8a84c8';g.fillRect(x,top,2,1);g.fillStyle='#5a5490';g.fillRect(x,top+1,2,1);
  const lvL=pxFloor(s,wx-2);if(lvL<lv){g.fillStyle='#a8a2e0';g.fillRect(x,top,1,Math.max(1,(lv-lvL)*PXST))}}
 /* gates and knights, candles and monsters, in world order */
 const L=[];s.mfL=[];s.mfK=[];
 for(const k of s.K||[]){if(k.done&&!k.ok)continue;const wx=k.b*PXBP+PXR+6;const x=wx-camX;if(x<-40||x>w+40)continue;const top=Y(-pxFloor(s,wx)*PXST);
  /* the gate arch behind */g.fillStyle='#0c0a1a';g.fillRect(x-12,top-46,24,46);for(let yy=0;yy<8;yy++){const hw=Math.round(12-Math.max(0,8-yy)**2/8*1.2);g.fillStyle='#2a2650';g.fillRect(x-12,top-54+yy,12-hw,1);g.fillRect(x+hw,top-54+yy,12-hw,1)}
  g.fillStyle='#4a4680';g.fillRect(x-14,top-54,2,54);g.fillRect(x+12,top-54,2,54);g.fillStyle='#6a66a8';g.fillRect(x-14,top-54,1,54);
  if(!k.done&&k.R&&!k.skip){const e=pxKnight(u,Math.floor(s.k*4)%4,kc);pxPut(g,e,x,top,true);k.px=x;k.py=top-24*u;s.mfK.push({x,y:top-52*u,l:cname(k.R,k.q),k})}}
 for(const a of s.N||[]){if(a.ok)continue;const wx=a.b*PXBP+PXR,x=wx-camX;if(x>w+30||x<-30)continue;const top=Y(-pxFloor(s,wx)*PXST),fly=a.s>=3&&!a.ct;let y;
  if(a.ct){const e=pxCandle(u,kc);pxPut(g,e,x,top);const fl=Math.floor(s.k*10+a.b)%3,fy=top-Math.round(26*u);g.fillStyle=kc;g.fillRect(x-1,fy-3-fl,2,3+fl);g.fillStyle='#fff6d0';g.fillRect(x,fy-1,1,1);g.fillStyle='rgba(255,255,255,0.08)';g.fillRect(x-6,fy-8,12,12);y=fy-6}
  else if(fly){y=top-Math.round((22+(a.s-3)*6)*u/1.1)+Math.round(Math.sin(s.k*4+a.b)*2);pxPut(g,pxBat(u,Math.floor(s.k*10+a.b)%4),x,y);y-=8}
  else{pxPut(g,pxBones(u,Math.floor(s.k*6+a.b)%6,false,kc),x,top,true);y=top-38*u}
  a.px=x;a.py=a.ct?top-22*u:fly?y+8:top-18*u;s.mfL.push({x,y:y-4,l:dLab(a),ct:a.ct})}
 if(boss){const bx=Math.round(w*(boss.x||.72)),by=Math.round(gy-34*u+Math.sin(s.k*1.8)*3);pxPut(g,pxBoss(u*1.2,Math.floor(s.k*6)%8,boss.hurt>0&&Math.floor(s.k*18)%2),bx,by);boss.px=bx;boss.py=by-12*u;
  for(let i=0;i<3;i++){const hx=bx-12+i*9,hy=by-Math.round(26*u);['11011','11111','11111','01110','00100'].forEach((row,yy)=>{for(let xx=0;xx<5;xx++)if(row[xx]=='1'){g.fillStyle=i<boss.hp?(yy==0&&xx<2?'#ff9aa8':'#e03040'):'#3a2a3a';g.fillRect(hx+xx,hy+yy,1,1)}})}}
 /* the hunter */
 const htop=Y(-hlv*PXST),hx=Math.round(w*.26),walk=!boss&&!s.over&&s.tb>=s.firstB,atk=s.wh>0;
 const he=atk?pxHero(u,0,'atk'):walk?pxHero(u,Math.floor(s.k*7/TAU*8)%8,'walk'):pxHero(u,Math.floor(s.k*3.1/TAU*4)%4,'idle');
 if(!(s.hurt>0&&Math.floor(s.k*20)%2))pxPut(g,he,hx,htop);
 /* the whip: a pixel cord, light on dark, with a spark at the tip */
 if(s.wh>0&&s.wt){const t=1-s.wh/.2,x0=hx+Math.round(10*u),y0=htop-Math.round(27*u),x1=s.wt.x,y1=s.wt.y,n=Math.max(8,Math.round(Math.hypot(x1-x0,y1-y0))),reach=Math.min(1,t*2.4);
  for(let i=0;i<=n*reach;i++){const q=i/n,x=Math.round(x0+(x1-x0)*q),y=Math.round(y0+(y1-y0)*q-Math.sin(q*Math.PI)*6*(1-t));g.fillStyle='#2a2238';g.fillRect(x,y+1,1,1);g.fillStyle=s.pw>0?'#ffd870':'#d8d8ec';g.fillRect(x,y,1,1)}
  if(reach>=1){g.fillStyle='#ffffff';g.fillRect(x1-1,y1,3,1);g.fillRect(x1,y1-1,1,3)}}
 if(s.pw>0&&s.pt){const r=Math.round((1-s.pw/.5)*22)+3;g.fillStyle=kc;for(let i=0;i<8;i++){const a=i*TAU/8+s.k;for(let d=r-3;d<r;d++)g.fillRect(Math.round(s.pt.x+Math.cos(a)*d),Math.round(s.pt.y+Math.sin(a)*d),1,1)}g.fillStyle='#fff6d0';g.fillRect(s.pt.x-1,s.pt.y-1,3,3)}
 /* sparks */for(const p of s.fx){if(p.ring||p.lite)continue;const a=1-p.t/p.d,x=Math.round(p.x*w),y=Math.round(p.y*h),z=Math.max(1,Math.round(p.z*(1-a*.7)*.35));g.fillStyle=a<.3?'#fff8dc':p.c;g.fillRect(x,y,z,z)}
 s.pxU=u;s.pxHx=hx;s.pxHy=htop}
function mfDraw(c,s,W,H){const kc=DK();if(!s.dr){c.fillStyle='#0c0b1e';c.fillRect(0,0,W,H);return}
 const r=c.getTransform().a||1,q=Math.max(1,Math.round(H/232*r)/r),w=Math.ceil(W/q),h=Math.ceil(H/q);s.lw=w;s.lh=h;s.mfQ=q;
 if(!PXB||PXB.width!==w||PXB.height!==h)PXB=mkc(w,h);const g=PXB.getContext('2d');g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.globalAlpha=1;pxScene(g,s,w,h);
 const j=s.shake>0&&!calm?Math.round(Math.sin(s.k*90)*s.shake*4):0;c.imageSmoothingEnabled=false;c.drawImage(PXB,j*q,0,w*q,h*q);mfPops(c,s,W,H);
 const lz=Math.max(13,Math.min(17,W*.038));
 for(const l of s.mfL||[])if(l.l!=='')tx(c,l.l,l.x*q,l.y*q,lz,l.ct?kc:'#fffaf0','center','#0a0610');
 for(const k of s.mfK||[])tx(c,k.l,k.x*q,k.y*q,lz+4,kc,'center','#0a0610');
 const b=s.boss;if(b&&b.riff&&b.px){const n=b.riff.length,gap=Math.min(46,W*.11),x0=b.px*q-gap*(n-1)/2,y=(b.py-30*(s.pxU||1))*q;
  for(let i=0;i<n;i++){const e=b.riff[i];if(!e.shown)continue;const col=e.got?kc:e.bad?'#8a7aa8':'#fffaf0';c.save();c.fillStyle='#0a0610cc';c.strokeStyle=e.got?kc:'#ffffff55';c.lineWidth=2;c.beginPath();c.rect(x0+i*gap-gap*.4,y-lz,gap*.8,lz*1.7);c.fill();c.stroke();c.restore();tx(c,O.dlab=='deg'?dDeg(e.m):dName(e.m),x0+i*gap,y,lz+2,col,'center','#0a0610')}
  const msg=b.ph=='enter'?'A boss! Watch its riff':b.ph=='call'?'Watch the riff':b.ph=='resp'?'Your turn: play it back':'';if(msg)tx(c,msg,W/2,H*.2,Math.min(22,W*.055),'#fffaf0','center','#0a0610')}
 const y=H*.05,bt=Math.floor(s.tb)%4;c.save();for(let i=0;i<4;i++){c.beginPath();c.arc(16+i*16,y,i==bt?6:4,0,7);c.fillStyle=i==bt?kc:'#ffffff55';c.fill()}c.restore();
 const e=s.chordAt&&s.chordAt(s.tb);tx(c,dPair()+(e&&s.tb>=s.firstB?`   ${cname(e.R,e.q)}`:''),W-12,y,14,kc,'right');tx(c,`${MFS[s.mst].n} · ${DSC[O.dsc].n}`,W-12,y+18,12,'#cdbff0','right');
 if(s.tb<s.firstB&&s.tb>=0)tx(c,String(Math.floor(s.tb)+1),W/2,H*.45,110,kc);
 if(!b&&s.endN){const p=Math.max(0,Math.min(1,s.si/s.endN));c.fillStyle='#ffffff22';c.fillRect(0,0,W,4);c.fillStyle=kc;c.fillRect(0,0,W*p,4)}
 heard(c,W,H-22,s)}
