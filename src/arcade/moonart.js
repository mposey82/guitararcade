/* ---------- Moonfall Castle art (K-029): drawn, not blocks. Smooth inked shapes with gradient shading and a little
   hatching, a gothic hall in moonlight and fog. Drawn at the screen's own resolution; the hall is cached per size.
   Owner 2026-12-20: "I want like a castlevania look a little spooky and hand drawn ish". Our own designs, no look-alikes. ---------- */
const MFINK='#0a0610';
/* a closed shape through points, smoothed through the midpoints, so edges read as brushed rather than built */
function mShp(c,P,fill,lw){const n=P.length;c.beginPath();const m=i=>[(P[i%n][0]+P[(i+1)%n][0])/2,(P[i%n][1]+P[(i+1)%n][1])/2];let a=m(n-1);c.moveTo(a[0],a[1]);for(let i=0;i<n;i++){const b=m(i);c.quadraticCurveTo(P[i][0],P[i][1],b[0],b[1])}c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(lw){c.lineWidth=lw;c.strokeStyle=MFINK;c.lineJoin='round';c.stroke()}}
const mGr=(c,x0,y0,x1,y1,cs)=>{const g=c.createLinearGradient(x0,y0,x1,y1);cs.forEach((k,i)=>g.addColorStop(i/(cs.length-1),k));return g};
/* a limb: ink first, then colour, then a thin light edge */
function mLimb(c,x1,y1,x2,y2,w,col,lw,hi){c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=MFINK;c.lineWidth=w+lw*2;c.stroke();c.strokeStyle=col;c.lineWidth=w;c.stroke();if(hi){c.strokeStyle=hi;c.lineWidth=w*.3;c.beginPath();c.moveTo(x1-w*.25,y1-w*.1);c.lineTo(x2-w*.25,y2-w*.1);c.stroke()}}
/* hatching in the shadow side, clipped to the last path */
function mHatch(c,x0,y0,x1,y1,step,lw,a){c.save();c.clip();c.globalAlpha=a;c.strokeStyle=MFINK;c.lineWidth=lw;c.beginPath();for(let x=x0-(y1-y0);x<x1;x+=step){c.moveTo(x,y1);c.lineTo(x+(y1-y0),y0)}c.stroke();c.restore()}
function mGlow(c,x,y,r,col,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');c.globalCompositeOperation='lighter';c.globalAlpha=a;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
/* the hunter: wide hat, long oxblood coat, red scarf, a silver-string whip. Feet at (x,y), 40 units tall, facing right */
function mHero(c,x,y,u,k,walk,atk,hurt){c.save();c.translate(x,y);c.scale(u,u);const lw=1.3/u,ph=walk?k*7:0,sw=Math.sin(ph),wv=Math.sin(k*3.1),wv2=Math.sin(k*3.1+1.3);
 if(hurt)c.globalAlpha=.55;
 /* cape and scarf trail behind */
 mShp(c,[[-2,-31],[-5,-30],[-9-wv,-22],[-12-wv2*1.5,-11],[-10-wv,-6],[-5,-8],[-3,-18]],mGr(c,-12,-30,-2,-6,['#3a1420','#22080f']),lw);
 mShp(c,[[1,-31],[-3,-31.5],[-8-wv*1.5,-30+wv2],[-12-wv2*2,-28.5+wv],[-9-wv,-28],[-3,-29.5]],'#8a1c24',lw);
 /* legs */
 const L=(s,sh)=>{const hx=s*.8,kx=hx+sw*s*3.2,ky=-9+Math.abs(sw)*.6,fx=kx+sw*s*1.6-.5,fy=0;mLimb(c,hx,-17,kx,ky,2.4,'#24161c',lw);mLimb(c,kx,ky,fx,fy-1.2,2.1,'#1a1014',lw);mShp(c,[[fx-1.6,fy-2.6],[fx+2.6,fy-1.6],[fx+2.8,fy],[fx-1.8,fy]],sh,lw)};
 L(-1,'#2a1a14');
 /* coat: torso and a flared skirt split at the front */
 const fl=walk?sw*1.2:0;mShp(c,[[-4.2,-30.5],[4,-30.5],[4.6,-22],[5.5+fl,-8],[1.5,-9.5],[0,-13],[-1.5,-9.5],[-6.5-fl,-7.5],[-4.8,-21]],mGr(c,-6,-30,6,-8,['#b8404a','#7a2430','#4a1420']),lw);
 mShp(c,[[2,-29],[4,-30],[4.6,-22],[5.5+fl,-8],[2.5,-9],[3,-20]],null,0);mHatch(c,1,-31,7,-7,1.1,.18,.35);
 c.strokeStyle='#c08a50';c.lineWidth=.35;c.beginPath();c.moveTo(-.2,-30);c.quadraticCurveTo(.4,-22,0,-13);c.stroke();
 mShp(c,[[-4.6,-20.2],[4.6,-20.2],[4.6,-18.6],[-4.6,-18.6]],'#1c1210',lw*.7);mShp(c,[[-.8,-20.4],[.9,-20.4],[.9,-18.4],[-.8,-18.4]],'#d8b060',0);
 L(1,'#3a2418');
 /* head: pale face, dark hair, a wide hat */
 mShp(c,[[-1.4,-35.5],[2.4,-35.6],[3.2,-33],[2.6,-30.8],[.4,-30.2],[-1.6,-31.5]],mGr(c,-2,-36,3,-30,['#f0dcc4','#c89a80']),lw);
 c.fillStyle=MFINK;c.beginPath();c.arc(1.9,-33.4,.35,0,7);c.fill();
 mShp(c,[[-2,-36],[0,-36.5],[-1.2,-33],[-3.6,-30.5],[-4.2,-32.5]],'#1a121e',lw);
 mShp(c,[[-6.5,-35.8],[0,-37],[6.8,-36],[3,-35],[-3,-34.8]],'#241a2a',lw);mShp(c,[[-2.6,-36.4],[-2.2,-40.2],[1,-41],[3.2,-39.6],[3.1,-36.2]],mGr(c,-3,-41,3,-36,['#5a4466','#2a2030']),lw);
 mShp(c,[[-2.5,-37.4],[3.1,-37.4],[3.1,-36.5],[-2.5,-36.5]],'#7a2a30',0);
 /* arms: the whip arm reaches forward on a strike */
 mLimb(c,-2.8,-28.5,-3.8+sw,-21,1.8,'#4a1820',lw);
 if(atk){mLimb(c,3,-28.5,8,-27,1.9,'#6a2430',lw);c.fillStyle='#e8d0b4';c.beginPath();c.arc(9,-27,1,0,7);c.fill();c.lineWidth=lw;c.strokeStyle=MFINK;c.stroke()}
 else{mLimb(c,3,-28.5,4.6-sw*.6,-21.5,1.9,'#6a2430',lw);c.fillStyle='#e8d0b4';c.beginPath();c.arc(4.8-sw*.6,-20.8,.9,0,7);c.fill();c.lineWidth=lw;c.strokeStyle=MFINK;c.stroke();
  /* the coiled whip at the belt */c.strokeStyle='#b8b8cc';c.lineWidth=.45;c.beginPath();c.ellipse(5.2,-17.5,1.4,2,0,0,7);c.stroke()}
 c.restore()}
/* the whip: a braided cord from the hand to the target, with a bright tip */
function mWhip(c,x0,y0,x1,y1,u,t,gold){const n=26,reach=Math.min(1,t*2.4);c.lineCap='round';
 for(const[w,col]of[[2.6,MFINK],[1.5,gold?'#ffd870':'#c8c8dc']]){c.lineWidth=w*u*.45;c.strokeStyle=col;c.beginPath();for(let i=0;i<=n*reach;i++){const q=i/n,x=x0+(x1-x0)*q,y=y0+(y1-y0)*q-Math.sin(q*3.14)*u*4*(1-t)+Math.sin(q*18)*u*.25;i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}
 if(reach>=1)mGlow(c,x1,y1,u*5,gold?'#ffe080':'#dfe6ff',.7)}
/* a skeleton walking left: bones as inked strokes, a skull with dark sockets */
function mBones(c,x,y,u,k,ct,kc){c.save();c.translate(x,y);c.scale(-u,u);const lw=1.2/u,ph=k*6,s=Math.sin(ph),B=mGr(c,-4,-36,4,0,['#f2ead6','#c8bea4','#8a8270']),bone=ct?'#fff6dc':'#d8cfb8';
 const leg=(d)=>{const kx=d*.8+s*d*2.4,ky=-8.5;mLimb(c,d*.9,-16,kx,ky,1.3,bone,lw,'#fff8');mLimb(c,kx,ky,kx+s*d*1.2-.6,-.6,1.1,bone,lw);mShp(c,[[kx+s*d*1.2-1.8,-1.2],[kx+s*d*1.2+1.4,-1],[kx+s*d*1.2+1.6,0],[kx+s*d*1.2-2,0]],bone,lw)};
 leg(-1);
 mShp(c,[[-2.6,-17.6],[2.6,-17.6],[2,-15],[0,-14.4],[-2,-15]],B,lw);
 c.lineCap='round';c.strokeStyle=MFINK;c.lineWidth=1.5+lw*2;c.beginPath();c.moveTo(.6,-17);c.quadraticCurveTo(1.6,-23,.4,-28.5);c.stroke();c.strokeStyle=bone;c.lineWidth=1.5;c.stroke();
 for(let i=0;i<4;i++){const yy=-26+i*2.1,r=3.4-i*.35;c.beginPath();c.ellipse(.6,yy+1,r,1.4,0,3.4,6.1);c.strokeStyle=MFINK;c.lineWidth=.9+lw*2;c.stroke();c.strokeStyle=bone;c.lineWidth=.9;c.stroke()}
 const ar=(d,o)=>{const ex=d*2.6+Math.sin(ph+o)*1.8,ey=-21.5;mLimb(c,d*2.2,-27,ex,ey,1.1,bone,lw);mLimb(c,ex,ey,ex+1.6,-17.5,1,bone,lw)};ar(1,0);ar(-1,3.1);
 leg(1);
 /* skull */
 mShp(c,[[-3,-32],[-2.4,-35.4],[1,-36.4],[3.6,-34.6],[3.8,-31.4],[2.8,-29],[-.6,-28.6],[-2.4,-29.6]],B,lw);
 c.fillStyle='#120a10';for(const ex of[-.9,1.9]){c.beginPath();c.ellipse(ex,-32.4,.95,1.15,0,0,7);c.fill()}mGlow(c,-.9,-32.4,1.4,ct&&kc?kc:'#ff3040',.8);mGlow(c,1.9,-32.4,1.4,ct&&kc?kc:'#ff3040',.8);
 c.beginPath();c.moveTo(.4,-30.6);c.lineTo(1,-29.8);c.lineTo(-.2,-29.8);c.fill();c.strokeStyle=MFINK;c.lineWidth=.3;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-1+i*.9,-29.2);c.lineTo(-1+i*.9,-28.4);c.stroke()}
 c.restore()}
/* a bat: furred body, membranes on finger bones, flapping */
function mBat(c,x,y,u,k){c.save();c.translate(x,y);c.scale(u,u);const lw=1.1/u,f=Math.sin(k*14),wy=f*4;
 for(const d of[-1,1]){const P=[[d*1.5,-1],[d*5,-3+wy*.6],[d*9,-4+wy],[d*11,-1+wy*.9],[d*9,0+wy*.5],[d*7.4,1.6+wy*.4],[d*5.6,.6+wy*.3],[d*4,2],[d*2,1.4]];mShp(c,P,mGr(c,0,-4,0,3,['#6a3a70','#2a1428']),lw);
  c.strokeStyle='#6a4a6a';c.lineWidth=.3;c.beginPath();c.moveTo(d*1.5,-1);c.lineTo(d*9,-4+wy);c.moveTo(d*5,-3+wy*.6);c.lineTo(d*7.4,1.6+wy*.4);c.moveTo(d*5,-3+wy*.6);c.lineTo(d*4,2);c.stroke()}
 mShp(c,[[-1.8,-1.5],[-1.2,-3.4],[-.6,-2.4],[.6,-2.4],[1.2,-3.4],[1.8,-1.5],[1.6,1.6],[0,2.6],[-1.6,1.6]],'#2a1828',lw);c.fillStyle='#ff4a5a';c.beginPath();c.arc(-.6,-1.2,.35,0,7);c.arc(.6,-1.2,.35,0,7);c.fill();mGlow(c,0,-1.2,2.5,'#ff3050',.6);c.restore()}
/* an armoured knight: dark plate, a torn tabard, a kite shield in the key colour */
function mKnight(c,x,y,u,k,kc){c.save();c.translate(x,y);c.scale(-u,u);const lw=1.3/u,s=Math.sin(k*3)*.6,St=mGr(c,-6,-44,6,0,['#b8c0d4','#6a7288','#2e3242']);
 mLimb(c,-1.6,-16,-2.2-s,-1,2.8,'#4a5064',lw,'#9aa4bc');mLimb(c,1.8,-16,2.2+s,-1,2.8,'#3a4054',lw,'#8a94ac');
 c.strokeStyle=MFINK;c.lineWidth=1+lw*2;c.beginPath();c.moveTo(-4,-46);c.lineTo(-3,2);c.stroke();c.strokeStyle='#6a4a30';c.lineWidth=1;c.stroke();mShp(c,[[-4.6,-46],[-6.6,-42],[-4.4,-40.6],[-2.2,-44],[-3.8,-48.8]],'#c8d0e0',lw);
 mShp(c,[[-5.4,-33],[5.4,-33],[5,-18],[4.4,-12],[2,-14],[0,-11],[-2,-14],[-4.6,-11.5],[-5,-18]],'#3a1430',lw);mHatch(c,0,-34,7,-10,1.2,.2,.4);
 mShp(c,[[-5.2,-34],[5.4,-34],[6.2,-30],[4.4,-24.5],[-4.2,-24.5],[-6,-30]],St,lw);
 mShp(c,[[-3.2,-34.2],[-3.4,-39.6],[0,-41.6],[3.6,-39.4],[3.4,-34]],St,lw);c.fillStyle='#120a10';c.fillRect(-2.4,-38.4,5.2,1);mGlow(c,.2,-37.9,2.4,'#ff3a3a',.9);
 for(const d of[-1,1])mShp(c,[[d*2.4,-40.6],[d*4.6,-44.4],[d*3.2,-40]],'#c8d0e0',lw*.8);
 /* the shield faces you, carrying the chord */
 c.scale(-1,1);mShp(c,[[3.4,-31],[11.4,-31],[11.4,-23],[7.4,-14.6],[3.4,-23]],mGr(c,3,-31,11,-14,['#ffffff',kc,kc,'#00000088']),lw);c.strokeStyle='#d8c08a';c.lineWidth=.5;c.stroke();
 c.restore()}
/* the boss: a great bat with torn wings and burning eyes */
function mBoss(c,x,y,u,k,hp,hurt){c.save();c.translate(x,y);c.scale(u,u);const lw=1.2/u,f=Math.sin(k*4.2),wy=f*5,fl=hurt>0&&Math.floor(k*18)%2;
 for(const d of[-1,1]){const P=[[d*3,-7],[d*10,-14+wy*.5],[d*19,-17+wy],[d*28,-13+wy*1.1],[d*31,-5+wy],[d*27,-3+wy*.8],[d*25,1+wy*.6],[d*21,-1+wy*.5],[d*18,4+wy*.4],[d*14,1+wy*.3],[d*11,5+wy*.2],[d*8,1],[d*4,3]];
  mShp(c,P,fl?'#f4eaf8':mGr(c,0,-17,0,6,['#5a3460','#2a1230','#160814']),lw);c.strokeStyle='#7a5a80';c.lineWidth=.5;c.beginPath();for(const[a,b]of[[[d*3,-7],[d*28,-13+wy*1.1]],[[d*10,-14+wy*.5],[d*25,1+wy*.6]],[[d*10,-14+wy*.5],[d*18,4+wy*.4]],[[d*10,-14+wy*.5],[d*11,5+wy*.2]]]){c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])}c.stroke()}
 mShp(c,[[-5,-8],[-3.6,-15],[-4.6,-21],[-2,-17.6],[2,-17.6],[4.6,-21],[3.6,-15],[5,-8],[4.4,4],[0,7],[-4.4,4]],mGr(c,-5,-21,5,7,['#4a2c4a','#2a1428','#140812']),lw);mShp(c,[[-3,-6],[3,-6],[2.4,3],[0,5],[-2.4,3]],null,0);mHatch(c,-4,-8,4,6,.9,.15,.4);
 c.fillStyle='#ff5a40';for(const d of[-1,1]){c.beginPath();c.ellipse(d*1.8,-13,.9,.6,d*.3,0,7);c.fill();mGlow(c,d*1.8,-13,4,'#ff3a20',.9)}
 c.fillStyle='#f4ecd8';for(const d of[-1,1]){c.beginPath();c.moveTo(d*.5,-10.4);c.lineTo(d*1.1,-8.4);c.lineTo(d*1.5,-10.4);c.fill()}
 c.restore();for(let i=0;i<3;i++){const hx=x+(i-1)*u*4.4,hy=y-u*25;mShp(c,[[hx-u*1.4,hy],[hx,hy-u*1.4],[hx+u*1.4,hy],[hx,hy+u*1.6]],i<hp?'#e03040':'#3a2a3a',1.2)}}
/* ---------- the hall, cached per size at the screen's resolution ---------- */
function mCanvas(w,h,draw){const d=MLOW?1:Math.min(3,window.devicePixelRatio||1),c=mkc(Math.ceil(w*d),Math.ceil(h*d)),g=c.getContext('2d');g.scale(d,d);draw(g);return c}
/* a wobbly line, so stone and mortar look inked by hand */
function mWob(g,x0,y0,x1,y1,j,seed){const n=Math.max(2,Math.round(Math.hypot(x1-x0,y1-y0)/6));g.moveTo(x0,y0);for(let i=1;i<=n;i++){const t=i/n;g.lineTo(x0+(x1-x0)*t+(rs(seed+i)-.5)*j,y0+(y1-y0)*t+(rs(seed+i*1.7)-.5)*j)}}
function mHall(W,H,fy){return memo(`mh${W}x${H}`,()=>mCanvas(W*2,fy,g=>{const w=W*2;g.fillStyle=mGr(g,0,0,0,fy,['#0c0b1e','#171634','#1e1a38']);g.fillRect(0,0,w,fy);
 /* blocks */g.strokeStyle='#0a0818';g.lineWidth=1;const bh=Math.max(14,fy/22);for(let r=0;r*bh<fy;r++){g.beginPath();mWob(g,0,r*bh,w,r*bh,1.6,r*13);g.stroke();for(let x=(r%2)*bh*1.2;x<w;x+=bh*2.4){g.beginPath();mWob(g,x,r*bh,x,r*bh+bh,1.2,r*7+x);g.stroke();if(rs(x*.7+r)>.8){g.fillStyle='#ffffff08';g.fillRect(x+2,r*bh+2,bh*2.4-4,bh-4)}}}
 /* windows: pointed arches with tracery, the moon in one, beams of light falling in */
 for(let i=0;i<3;i++){const cx=w*(i+.5)/3,ww=W*.17,top=fy*.1,bot=fy*.64;g.fillStyle='#2a2648';g.beginPath();g.moveTo(cx-ww/2-5,bot+5);g.lineTo(cx-ww/2-5,top+ww*.55);g.quadraticCurveTo(cx-ww/2-5,top-8,cx,top-ww*.35-8);g.quadraticCurveTo(cx+ww/2+5,top-8,cx+ww/2+5,top+ww*.55);g.lineTo(cx+ww/2+5,bot+5);g.closePath();g.fill();
  const sky=mGr(g,0,top,0,bot,['#1a2450','#0e1430','#0a0c22']);g.fillStyle=sky;g.beginPath();g.moveTo(cx-ww/2,bot);g.lineTo(cx-ww/2,top+ww*.55);g.quadraticCurveTo(cx-ww/2,top,cx,top-ww*.35);g.quadraticCurveTo(cx+ww/2,top,cx+ww/2,top+ww*.55);g.lineTo(cx+ww/2,bot);g.closePath();g.fill();g.save();g.clip();
  if(i==1){const mx=cx+ww*.12,my=top+ww*.5,R=ww*.36;mGlow(g,mx,my,R*3,'#8a9ad8',.35);g.fillStyle=mGr(g,mx-R,my-R,mx+R,my+R,['#fffbe8','#e8e0c0','#b8b090']);g.beginPath();g.arc(mx,my,R,0,7);g.fill();g.fillStyle='#c8c0a0';for(const[a,b,r]of[[-.3,-.2,.18],[.25,.15,.12],[-.05,.35,.1]]){g.beginPath();g.arc(mx+a*R,my+b*R,r*R,0,7);g.fill()}}
  for(let s=0;s<14;s++){g.fillStyle='#d8d4ff';g.globalAlpha=.4+rs(i*31+s)*.6;g.fillRect(cx-ww/2+rs(i*9+s)*ww,top+rs(i*5+s*3)*(bot-top),1,1)}g.globalAlpha=1;
  g.fillStyle='#14102a';for(let c2=0;c2<3;c2++){const y0=top+(bot-top)*(.3+c2*.08);g.globalAlpha=.5;g.beginPath();g.ellipse(cx+(rs(i+c2)-.5)*ww,y0,ww*.5,ww*.08,0,0,7);g.fill()}g.globalAlpha=1;g.restore();
  g.strokeStyle='#2e2a50';g.lineWidth=3;g.beginPath();g.moveTo(cx,top-ww*.3);g.lineTo(cx,bot);g.moveTo(cx-ww/2,top+(bot-top)*.45);g.lineTo(cx+ww/2,top+(bot-top)*.45);g.stroke();g.lineWidth=2;g.beginPath();g.arc(cx,top+ww*.25,ww*.22,0,7);g.stroke();
  g.strokeStyle=MFINK;g.lineWidth=1.4;g.beginPath();g.moveTo(cx-ww/2-5,bot+5);g.lineTo(cx-ww/2-5,top+ww*.55);g.quadraticCurveTo(cx-ww/2-5,top-8,cx,top-ww*.35-8);g.quadraticCurveTo(cx+ww/2+5,top-8,cx+ww/2+5,top+ww*.55);g.lineTo(cx+ww/2+5,bot+5);g.stroke();
  /* moonlight beam */g.globalCompositeOperation='lighter';g.fillStyle=mGr(g,cx,bot,cx+ww*1.2,fy,['rgba(120,140,220,0.16)','rgba(120,140,220,0)']);g.beginPath();g.moveTo(cx-ww/2,bot);g.lineTo(cx+ww/2,bot);g.lineTo(cx+ww*1.6,fy);g.lineTo(cx+ww*.2,fy);g.closePath();g.fill();g.globalCompositeOperation='source-over'}
 /* cobwebs in the corners of each arch bay */
 g.strokeStyle='rgba(200,200,230,0.22)';g.lineWidth=.7;for(let i=0;i<6;i++){const x0=w*i/6,y0=0,R=W*.09;g.beginPath();for(let a=0;a<5;a++){g.moveTo(x0,y0);g.lineTo(x0+Math.cos(a*.39)*R,y0+Math.sin(a*.39)*R)}for(let r=1;r<4;r++){g.moveTo(x0+R*r/4,y0);for(let a=1;a<5;a++)g.quadraticCurveTo(x0+Math.cos((a-.5)*.39)*R*r/4*.85,y0+Math.sin((a-.5)*.39)*R*r/4*.85,x0+Math.cos(a*.39)*R*r/4,y0+Math.sin(a*.39)*R*r/4)}g.stroke()}
 }))}
function mPillar(W,fy){return memo(`mp${W}x${fy}`,()=>{const pw=Math.max(26,W*.075);return mCanvas(pw+16,fy,g=>{const x=8;g.fillStyle=mGr(g,x,0,x+pw,0,['#3a3660','#2a2648','#16142c']);g.fillRect(x,0,pw,fy);
 g.strokeStyle=MFINK;g.lineWidth=1.4;g.strokeRect(x,0,pw,fy);g.strokeStyle='#0a0818';g.lineWidth=.8;for(let y=0;y<fy;y+=pw*.9){g.beginPath();mWob(g,x,y,x+pw,y,1.2,y);g.stroke()}
 for(const y of[fy*.06,fy-14]){g.fillStyle=mGr(g,0,y,0,y+12,['#4a4678','#24203e']);g.fillRect(2,y,pw+12,12);g.strokeStyle=MFINK;g.strokeRect(2,y,pw+12,12)}
 g.globalAlpha=.3;g.strokeStyle=MFINK;g.lineWidth=.6;g.beginPath();for(let y=0;y<fy;y+=3){g.moveTo(x+pw*.72,y);g.lineTo(x+pw,y+pw*.28)}g.stroke();g.globalAlpha=1;
 g.strokeStyle='#120e22';g.lineWidth=1;g.beginPath();mWob(g,x+pw*.4,fy*.3,x+pw*.55,fy*.42,3,fy);g.stroke();
 const ty=fy*.4;g.fillStyle='#5a4a3a';g.beginPath();g.moveTo(x+pw*.5,ty);g.lineTo(x+pw*.5+12,ty-4);g.lineTo(x+pw*.5+12,ty+2);g.closePath();g.fill();g.fillStyle='#e8dcc0';g.fillRect(x+pw*.5+8,ty-14,5,10);g.strokeStyle=MFINK;g.lineWidth=1;g.strokeRect(x+pw*.5+8,ty-14,5,10)})})}
function mFloor(W,H,fy){return memo(`mf${W}x${H}`,()=>mCanvas(W*2,H-fy,g=>{const w=W*2,h=H-fy;g.fillStyle=mGr(g,0,0,0,h,['#2e2a4e','#1a1630','#0c0a18']);g.fillRect(0,0,w,h);
 g.strokeStyle='#0a0818';g.lineWidth=1.2;for(let r=0,y=0;y<h;r++){const rh=8+r*5;g.beginPath();mWob(g,0,y,w,y,1.4,r*5);g.stroke();const cw=rh*3.2;for(let x=(r%2)*cw/2;x<w;x+=cw){g.beginPath();mWob(g,x,y,x-rh*.3,y+rh,1.2,x+r);g.stroke();if(rs(x+r*3)>.75){g.strokeStyle='#08061280';g.beginPath();mWob(g,x+cw*.3,y+2,x+cw*.6,y+rh-2,3,x*3);g.stroke();g.strokeStyle='#0a0818'}}y+=rh}
 g.fillStyle=mGr(g,0,0,0,6,['#8a84c0','#3a3460']);g.fillRect(0,0,w,2);for(let i=0;i<3;i++){const cx=w*(i+.5)/3+W*.12,gr=g.createRadialGradient(cx,h*.2,0,cx,h*.2,W*.3);gr.addColorStop(0,'rgba(140,155,255,0.18)');gr.addColorStop(1,'rgba(140,155,255,0)');g.fillStyle=gr;g.save();g.scale(1,.35);g.fillRect(cx-W*.3,0,W*.6,h*2.6);g.restore()}}))}
function mFog(W,H){return memo(`mg${W}x${H}`,()=>mCanvas(W*2,H*.3,g=>{const w=W*2,h=H*.3;for(let i=0;i<40;i++){const x=rs(i*3.1)*w,y=h*.35+rs(i*7.7)*h*.5,r=W*(.08+rs(i*1.3)*.14);const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(150,150,200,0.16)');gr.addColorStop(1,'rgba(150,150,200,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);
  /* wrap the edge so the tile repeats */if(x+r>w){g.save();g.translate(-w,0);g.fillRect(x-r,y-r,r*2,r*2);g.restore()}}}))}
const mTile=(c,img,off,y,W2,h)=>{const o=((off%W2)+W2)%W2;c.drawImage(img,-o,y,W2,h);c.drawImage(img,W2-o,y,W2,h)};
/* ---------- the scene ---------- */
function mfPaintHD(c,s,W,H,part){const fy=Math.round(H*.8),u=Math.min(H*.15,W*.2)/40,hx=Math.round(W*.2),sx=hx+u*22,bp=u*20,spb=60/s.bpm,kc=DK(),boss=s.boss,ph=boss?boss.ph:'walk',walk=!boss||ph=='enter',wx=(s.wx||0)*W/250;
 if(part!='fg'){
 mTile(c,mHall(W,H,fy),wx*.35,0,W*2,fy);
 const P=mPillar(W,fy),pw=P.width/(MLOW?1:Math.min(3,window.devicePixelRatio||1)),gap=W*.46;for(let i=-1;i<W/gap+2;i++){const x=i*gap-((wx*.75)%gap);c.drawImage(P,x,0,pw,fy);
  const tx2=x+8+(pw-16)*.5+10.5,ty=fy*.4-14,fl=Math.sin(s.k*11+i*2)*.8+Math.sin(s.k*17+i)*.5;c.fillStyle='#ffb040';c.beginPath();c.ellipse(tx2,ty-3+fl*.3,2.2,4+fl,0,0,7);c.fill();c.fillStyle='#fff4c0';c.beginPath();c.ellipse(tx2,ty-2,1,2,0,0,7);c.fill();mGlow(c,tx2,ty-3,40+fl*4,'#ff9a40',.35)}
 mTile(c,mFloor(W,H,fy),wx,fy,W*2,H-fy);
 /* fog over the floor, two layers drifting */
 const fg=mFog(W,H);c.globalAlpha=.9;mTile(c,fg,wx*1.2+s.k*8,fy-H*.16,W*2,H*.3);c.globalAlpha=.6;mTile(c,fg,wx*.6-s.k*5+W*.7,fy-H*.2,W*2,H*.3);c.globalAlpha=1;
 /* the edges darken: a vignette */
 const vg=memo(`mv${W}x${H}`,()=>mCanvas(W,H,g=>{const gr=g.createRadialGradient(W/2,H*.55,Math.min(W,H)*.3,W/2,H*.55,Math.max(W,H)*.75);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(4,2,10,0.75)');g.fillStyle=gr;g.fillRect(0,0,W,H)}));c.drawImage(vg,0,0,W,H);
 }
 if(part!='bg'){s.mfL=[];s.mfK=[];
 /* monsters */
 for(const a of s.N||[]){if(a.ok)continue;const x=sx+(a.t/spb)*bp;if(x>W+30)continue;const fly=a.s>=3,y=fly?fy-u*(24+(a.s-3)*6)+Math.sin(s.k*4+a.b)*u*2:fy;
  if(fly)mBat(c,x,y,u*.9,s.k+a.b);else mBones(c,x,y,u*.95,s.k+a.b*.37,a.ct,kc);s.mfL.push({x,y:fly?y-u*7:y-u*40,l:dLab(a),ct:a.ct})}
 for(const k of s.K||[]){if(k.done||!k.R||k.skip)continue;const x=sx+(k.t/spb)*bp+u*4;if(x>W+40)continue;mKnight(c,x,fy,u,s.k,kc);s.mfK.push({x,y:fy-u*51,l:cname(k.R,k.q),k})}
 if(boss){const bx=W*(boss.x||.72),by=fy-u*34+Math.sin(s.k*1.8)*u*2;mBoss(c,bx,by,u*1.25,s.k,boss.hp,boss.hurt||0);boss.px=bx;boss.py=by-u*10}
 /* the hunter */
 mHero(c,hx,fy,u,s.k,walk&&!s.over,s.wh>0,s.hurt>0&&Math.floor(s.k*20)%2);
 if(s.wh>0&&s.wt)mWhip(c,hx+u*9,fy-u*27,s.wt.x,s.wt.y,u,1-s.wh/.2,s.pw>0);
 if(s.pw>0&&s.pt){const r=(1-s.pw/.5);mGlow(c,s.pt.x,s.pt.y,u*30*r+u*4,kc,s.pw*1.6);c.strokeStyle='#fff2c0';c.lineWidth=u*.6;c.globalAlpha=s.pw*2;c.beginPath();for(let i=0;i<8;i++){const a=i*.785+s.k;c.moveTo(s.pt.x+Math.cos(a)*u*4,s.pt.y+Math.sin(a)*u*4);c.lineTo(s.pt.x+Math.cos(a)*u*(8+r*16),s.pt.y+Math.sin(a)*u*(8+r*16))}c.stroke();c.globalAlpha=1}
 }
 s.mfGeo={fy,hx,sx,bp,u}}
/* sparks and score pop-ups, drawn at full resolution */
function mfFx(c,s,W,H){for(const p of s.fx){const a=1-p.t/p.d,x=p.x*W,y=p.y*H;if(p.ring){c.strokeStyle=p.c;c.globalAlpha=1-a;c.lineWidth=2;c.beginPath();c.ellipse(x,y,8+a*p.ring*1.6,(8+a*p.ring*1.6)*.7,0,0,7);c.stroke();c.globalAlpha=1}else if(p.lite)mGlow(c,x,y,p.lite*1.4,p.c,1-a);else{const z=p.z*(1-a*.7)*1.1;c.fillStyle=a<.25?'#fff8dc':p.c;c.beginPath();c.moveTo(x,y-z);c.lineTo(x+z*.35,y);c.lineTo(x,y+z);c.lineTo(x-z*.35,y);c.fill()}}
 }
function mfPops(c,s,W,H){for(const p of s.pop){const a=1-p.t/p.d;c.globalAlpha=Math.min(1,p.t*3);tx(c,p.s,p.x*W,(p.y-a*.09)*H,p.z,p.c);c.globalAlpha=1}}
/* K-031: pixel art. The scene is drawn at about 220 pixels across, every pixel snapped to a fixed night palette with a
   4x4 ordered dither (the classic way 16-bit games shaded gradients), then scaled up with hard edges. */
let MLOW=0;const MPAL0=['#0a0610','#120a10','#1a121e','#0c0b1e','#171634','#1e1a38','#2a2648','#3a3660','#4a4678','#5a5a80','#8a84c0','#2e2a4e','#1a1630','#1a2450','#0e1430','#0a0c22','#8a9ad8','#d8d4ff','#fffbe8','#e8e0c0','#b8b090','#ffb040','#fff4c0','#ff9a40','#c06020','#e8dcc0','#5a4a3a','#8a3238','#5a1c26','#30101a','#22080f','#8a1c24','#c08a50','#d8b060','#f0dcc4','#c89a80','#241a2a','#3a2c44','#24161c','#3a2418','#f2ead6','#c8bea4','#8a8270','#5a5446','#ff3040','#a01828','#4a2a4e','#22101e','#6a4a6a','#5a3460','#2a1230','#7a5a80','#b8c0d4','#6a7288','#2e3242','#9aa4bc','#6a4a30','#3a1430','#ffffff','#fff2c0','#ffe080','#dfe6ff','#b8404a','#7a2430','#4a1420','#5a4466','#6a3a70','#2a2030','#2a1428'];
let MPAL=null,MPK='',MCACHE=null;const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function mPal(){const k=DK();if(k===MPK&&MPAL)return;MPK=k;const h=x=>[parseInt(x.slice(1,3),16),parseInt(x.slice(3,5),16),parseInt(x.slice(5,7),16)],kc=h(k);
 MPAL=[...MPAL0.map(h),kc,kc.map(v=>v*.55|0),kc.map(v=>Math.min(255,v+(255-v)*.5)|0)];MCACHE=new Int16Array(32768).fill(-1)}
function mQuant(g,w,h,amp=2.6){mPal();const im=g.getImageData(0,0,w,h),d=im.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,o=(BAYER[(y&3)*4+(x&3)]-7.5)*amp;
  let r=d[i]+o,gg=d[i+1]+o,b=d[i+2]+o;r=r<0?0:r>255?255:r;gg=gg<0?0:gg>255?255:gg;b=b<0?0:b>255?255:b;const key=(r>>3)<<10|(gg>>3)<<5|(b>>3);let p=MCACHE[key];
  if(p<0){let bd=1e9;for(let j=0;j<MPAL.length;j++){const c=MPAL[j],dr=r-c[0],dg=gg-c[1],db=b-c[2],dd=2*dr*dr+4*dg*dg+3*db*db;if(dd<bd){bd=dd;p=j}}MCACHE[key]=p}const c=MPAL[p];d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255}
 g.putImageData(im,0,0)}
let MLB=null,MLS=null;
/* the sprite layer: solid pixels only, snapped to the palette without dither, then a 1-pixel dark outline around every shape */
function mSprite(g,w,h){mPal();const im=g.getImageData(0,0,w,h),d=im.data,on=new Uint8Array(w*h);for(let i=0,p=0;p<w*h;p++,i+=4){if(d[i+3]<110){d[i+3]=0;continue}on[p]=1;const a=d[i+3]/255,r=Math.min(255,d[i]/a),gg=Math.min(255,d[i+1]/a),b=Math.min(255,d[i+2]/a),key=(r>>3)<<10|(gg>>3)<<5|(b>>3);let q=MCACHE[key];
  if(q<0){let bd=1e9;for(let j=0;j<MPAL.length;j++){const c=MPAL[j],dr=r-c[0],dg=gg-c[1],db=b-c[2],dd=2*dr*dr+4*dg*dg+3*db*db;if(dd<bd){bd=dd;q=j}}MCACHE[key]=q}const c=MPAL[q];d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=y*w+x;if(on[p])continue;if((x>0&&on[p-1])||(x<w-1&&on[p+1])||(y>0&&on[p-w])||(y<h-1&&on[p+w])){const i=p*4;d[i]=10;d[i+1]=6;d[i+2]=16;d[i+3]=255}}
 g.putImageData(im,0,0)}
function mfDraw(c,s,W,H){const kc=DK();if(!s.dr){c.fillStyle='#0c0b1e';c.fillRect(0,0,W,H);return}
 const r=c.getTransform().a||1,q=Math.max(1,Math.round(W/220*r)/r),w=Math.ceil(W/q),h=Math.ceil(H/q);s.lw=w;s.lh=h;s.mfQ=q;
 if(!MLB||MLB.width!==w||MLB.height!==h)MLB=mkc(w,h);const g=MLB.getContext('2d',{willReadFrequently:true});g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
 MLOW=1;mfPaintHD(g,s,w,h,'bg');mQuant(g,w,h,1.3);if(!MLS||MLS.width!==w||MLS.height!==h)MLS=mkc(w,h);const g2=MLS.getContext('2d',{willReadFrequently:true});g2.setTransform(1,0,0,1,0,0);g2.clearRect(0,0,w,h);mfPaintHD(g2,s,w,h,'fg');mSprite(g2,w,h);g.drawImage(MLS,0,0);mfFx(g,s,w,h);MLOW=0;
 const j=s.shake>0&&!calm?Math.round(Math.sin(s.k*90)*s.shake*5):0;c.imageSmoothingEnabled=false;c.drawImage(MLB,j*q,0,w*q,h*q);mfPops(c,s,W,H);
 const lz=Math.max(13,Math.min(17,W*.038));
 for(const l of s.mfL||[])if(l.l!=='')tx(c,l.l,l.x*q,l.y*q,lz,l.ct?kc:'#fffaf0','center','#0a0610');
 for(const k of s.mfK||[])tx(c,k.l,k.x*q,k.y*q,lz+4,kc,'center','#0a0610');
 const b=s.boss;if(b&&b.riff&&b.px){const n=b.riff.length,gap=Math.min(46,W*.11),x0=b.px*q-gap*(n-1)/2,y=(b.py-(s.mfGeo?s.mfGeo.u*22:60))*q;
  for(let i=0;i<n;i++){const e=b.riff[i];if(!e.shown)continue;const col=e.got?kc:e.bad?'#8a7aa8':'#fffaf0';c.save();c.fillStyle='#0a061099';c.strokeStyle=e.got?kc:'#ffffff55';c.lineWidth=2;c.beginPath();c.roundRect(x0+i*gap-gap*.4,y-lz,gap*.8,lz*1.7,5);c.fill();c.stroke();c.restore();tx(c,O.dlab=='deg'?dDeg(e.m):dName(e.m),x0+i*gap,y,lz+2,col,'center','#0a0610')}
  const msg=b.ph=='enter'?'A boss! Watch its riff':b.ph=='call'?'Watch the riff':b.ph=='resp'?'Your turn: play it back':'';if(msg)tx(c,msg,W/2,H*.2,Math.min(22,W*.055),'#fffaf0','center','#0a0610')}
 const y=H*.05,bt=Math.floor(s.tb)%4;c.save();for(let i=0;i<4;i++){c.beginPath();c.arc(16+i*16,y,i==bt?6:4,0,7);c.fillStyle=i==bt?kc:'#ffffff55';c.fill()}c.restore();
 const e=s.chordAt&&s.chordAt(s.tb);tx(c,dPair()+(e&&s.tb>=s.firstB?`   ${cname(e.R,e.q)}`:''),W-12,y,14,kc,'right');tx(c,`${MFS[s.mst].n} · ${DSC[O.dsc].n}`,W-12,y+18,12,'#cdbff0','right');
 if(s.tb<s.firstB&&s.tb>=0)tx(c,String(Math.floor(s.tb)+1),W/2,H*.45,110,kc);
 if(!b&&s.endN){const p=Math.max(0,Math.min(1,s.si/s.endN));c.fillStyle='#ffffff22';c.fillRect(0,0,W,4);c.fillStyle=kc;c.fillRect(0,0,W*p,4)}
 heard(c,W,H-22,s)}
