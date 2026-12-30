/* ---------- K-033: inside a building you see the room and the person in it. Owner 2026-12-21: "when I visit someone I don't see
   them. Should see them and if like a shop have like a shop look." Pixel art in the town's style: flat colours, a light edge,
   a dark outline. ---------- */
let room=null;
const RK={shop:['mara','brask'],inn:['sela','wren'],hall:['wren','oren'],book:['oren','sela'],home:['brask','mara','oren','sela','wren']};
function roomOf(o,i){const pool=RK[o.s]||RK.home,pick=o.s=='home'?pool[((o.v||0)+i)%pool.length]:pool[i%2];CUS=CUL=clock;return{k:o.s,who:WHO[pick]?pick:'wren',f:REG[i].f,v:o.v||0}}
/* a box with a light top edge and a dark outline */
const rbox=(g,x,y,w,h,c,hi,lo)=>{PXR(g,x-1,y-1,w+2,h+2,'#1a1430');PXR(g,x,y,w,h,c);if(hi)PXR(g,x,y,w,1,hi);if(lo)PXR(g,x,y+h-1,w,1,lo)};
function drawRoom(g,lab){const R=room,f=Math.floor(clock*3.2)%4,cx=Math.round(W/2),fy=Math.round(H*.7);
 const wall={shop:['#7a4a3a','#6a3e30'],inn:['#4a5a7a','#3e4c6a'],hall:['#5a4a7a','#4c3e6a'],book:['#3a5a4a','#304c3e'],home:['#8a6a4a','#7a5c3e']}[R.k]||['#6a5a4a','#5a4c3e'];
 /* back wall in planks, a floor of boards */
 PXR(g,0,0,W,fy,wall[0]);for(let x=0;x<W;x+=9){PXR(g,x,0,1,fy,wall[1]);if(((x/9)|0)%3==0)PXR(g,x+4,(x*7)%fy,1,2,wall[1])}PXR(g,0,fy-3,W,3,'#2a1e1a');
 PXR(g,0,fy,W,H-fy,'#8a5e3a');for(let y=fy+4;y<H;y+=5){PXR(g,0,y,W,1,'#6e4a2e');for(let x=((y/5)&1)*12;x<W;x+=24)PXR(g,x,y-4,1,4,'#6e4a2e')}
 /* a window with the land's light, and a lamp */
 const wx=Math.round(W*.14),wy=Math.round(fy*.18);rbox(g,wx,wy,22,20,'#2a3a5a');PXR(g,wx,wy,22,10,clr(V.loc)?'#8ab8e0':'#4a5a80');PXR(g,wx+10,wy,2,20,'#5a3a2a');PXR(g,wx,wy+9,22,2,'#5a3a2a');
 const lx=W-26,ly=Math.round(fy*.2),fl=Math.sin(clock*9)>0;PXR(g,lx,ly,2,8,'#3a2a2a');rbox(g,lx-3,ly+8,8,6,'#e8c070','#fff2b0');g.globalAlpha=.18+(fl?.04:0);g.fillStyle='#ffd27a';g.beginPath();g.arc(lx+1,ly+11,18,0,7);g.fill();g.globalAlpha=1;
 const kp=()=>{};/* K-073: the keeper is the portrait in front, see the end */
 if(R.k=='shop'){/* shelves of tea tins, oil bottles and instruments on the wall */
  for(const sy of[Math.round(fy*.3),Math.round(fy*.52)]){rbox(g,cx-46,sy,92,3,'#6a3e24','#9a6a3a');for(let i=0;i<11;i++){const x=cx-44+i*8,k=(i+sy)%3;if(k==0)rbox(g,x,sy-7,5,7,'#4a8a5a','#7ac08a');else if(k==1){rbox(g,x+1,sy-9,3,9,'#c8a040','#f0d070');PXR(g,x+1,sy-11,3,2,'#6a4a2a')}else rbox(g,x,sy-5,6,5,'#b04a3a','#e07a5a')}}
  rbox(g,cx+30,Math.round(fy*.05),8,22,'#c88a48','#e8b06a');PXR(g,cx+33,Math.round(fy*.05)-6,2,7,'#7a4a2a');for(let i=0;i<3;i++)PXR(g,cx+31+i*2,Math.round(fy*.05)+4,1,14,'#f0e8d0');
  rbox(g,cx-42,Math.round(fy*.05),12,10,'#e8dcc0');PXR(g,cx-40,Math.round(fy*.05)+3,8,1,'#7a4a2a');PXR(g,cx-40,Math.round(fy*.05)+6,6,1,'#7a4a2a');
  kp(fy-6);/* the counter in front of the keeper */rbox(g,cx-54,fy-14,108,16,'#8a5230','#c07a48','#5a3420');for(let x=cx-50;x<cx+50;x+=14)PXR(g,x,fy-10,1,10,'#6a3c22');rbox(g,cx-8,fy-20,9,6,'#c8a040','#f0d070');PXR(g,cx+8,fy-19,6,5,'#e8e0c8');lab.push(['Shop',cx,Math.round(fy*.05)-4,13,'#fff6e0'])}
 else if(R.k=='inn'){rbox(g,cx+18,fy-16,40,12,'#f0e8d8','#ffffff');rbox(g,cx+18,fy-12,40,10,'#4a7ac0','#7aa8e0');rbox(g,cx+14,fy-24,6,24,'#7a4a2a','#a8703a');
  const fx2=cx-48;rbox(g,fx2,fy-30,30,30,'#6a6a7a','#9a9aaa');PXR(g,fx2+6,fy-18,18,18,'#1a1018');for(let i=0;i<5;i++){const h2=4+((i*7+Math.floor(clock*10))%6);PXR(g,fx2+8+i*3,fy-h2,2,h2,i%2?'#ffb03a':'#ff7a2a')}
  kp(fy+6);lab.push(['Inn',cx,Math.round(fy*.05)+4,13,'#fff6e0'])}
 else if(R.k=='hall'){rbox(g,cx-40,Math.round(fy*.12),80,34,'#2a4a3a');for(let i=0;i<5;i++)PXR(g,cx-36,Math.round(fy*.12)+6+i*5,72,1,'#d8e8d8');for(let i=0;i<4;i++)rbox(g,cx-30+i*18,Math.round(fy*.12)+5+((i*3)%4)*4,3,3,'#f0f0e0');
  kp(fy-2);rbox(g,cx-8,fy-18,16,18,'#7a4a2a','#a8703a');lab.push(['Hall',cx,Math.round(fy*.05),13,'#fff6e0'])}
 else if(R.k=='book'){for(const bx of[cx-58,cx+26])for(let r=0;r<4;r++){rbox(g,bx,Math.round(fy*.1)+r*16,32,2,'#5a3a24','#8a5a3a');for(let i=0;i<8;i++){const c=['#b04a3a','#4a7ac0','#4a8a5a','#c8a040','#7a4a8a'][(i*3+r+bx)%5];PXR(g,bx+1+i*4,Math.round(fy*.1)+r*16-10+((i+r)%3),3,10-((i+r)%3),c)}}
  kp(fy+4);rbox(g,cx-14,fy-6,28,6,'#7a4a2a','#a8703a');rbox(g,cx-6,fy-10,12,4,'#f0e8d0');lab.push(['Books',cx,Math.round(fy*.05),13,'#fff6e0'])}
 else{rbox(g,cx-20,fy-12,40,6,'#8a5230','#c07a48');PXR(g,cx-18,fy-6,2,6,'#5a3420');PXR(g,cx+16,fy-6,2,6,'#5a3420');rbox(g,cx-6,fy-19,12,7,'#4a4a5a','#7a7a8a');if(Math.sin(clock*3)>0)PXR(g,cx-1,fy-24,2,3,'#e8e8f0');kp(fy+8)}
 /* K-073: the keeper, close up, across a counter */
 const ct=Math.max(10,Math.round(H*.09)),by=H-ct+2;cuBust(g,R.who,cx,by,1,2);rbox(g,-2,H-ct,W+4,ct+2,'#8a5230','#c98a54','#5a3420');PXR(g,0,H-ct+3,W,1,'#6a3c22');for(let x=7;x<W;x+=22)PXR(g,x,H-ct+4,1,ct,'#6a3c22');
 if(R.k=='shop'){rbox(g,cx+48,H-ct-9,10,9,'#4a8a5a','#7ac08a');rbox(g,cx-60,H-ct-11,4,11,'#c8a040','#f0d070')}else if(R.k=='inn')rbox(g,cx+50,H-ct-5,12,5,'#e8e0c8','#ffffff');else if(R.k=='book')rbox(g,cx-64,H-ct-5,20,5,'#7a4a8a','#a87ac0');
 if(typeof NAME=='object'&&NAME[R.who])lab.push([NAME[R.who],cx,H-Math.round(ct*.42)+1,14,'#ffe27a'])}
