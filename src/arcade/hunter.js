/* ---------- K-084: the hunter. Owner 2026-12-30: "Should have more detail and like look like vampire hunter [...] more gothic medieval"; 2026-12-31: "Yes prefer C . Maybe drop the crossbow unless we use it".
   A slayer in a wolf pelt, with stakes across his chest, one steel arm and a leather whip. He is drawn once per frame at 112 x 124 and put on the screen after the castle, at the screen's own fine pixels,
   so he has about twice the detail of the old sprite at the same height. Moonfall Castle and Fret Keep share him. ---------- */
const HUW=112,HUH=124,HUX=52,HUY=122,HUC=new Map();
function huParts(mode,f,arm){const F='#7d7884',F2='#a9a4ae',S='#c99a7c',HR='#4a3a40',CO='#3a2430',GOLD='#d8aa4a',STL='#93a0b8',STD='#5f6b86',LTH='#4a2e22',w=mode=='walk',ph=f/8*TAU,b=w?-Math.round(Math.abs(Math.sin(ph))*2):[0,1,1,0][f&3],sw=w?Math.sin(ph)*4:[0,1,2,1][f&3],
 stake=(x,y,r)=>[['l',x,y,x+r,y+9,1.3,.5,'#c9a878'],['d',x-1,y-1,3,2,'#8a6a48']],
 boot=(x,y,c)=>[['l',x,y-17,x-1,y-4,4.6,4,c],['p',[[x-5,y-6],[x+3,y-7],[x+11,y-2],[x+11,y],[x-6,y]],c,.4],['d',x-6,y,17,1,'#0e0c16'],['d',x-5,y-10,9,1,GOLD]],
 leg=(front,p)=>{const hx=front?52:44,fx=w?hx+Math.cos(p)*15:front?61:31,up=w?Math.max(0,-Math.sin(p))*9:0,fy=118-up,kx=w?(hx+fx)/2+3+up*.6:front?60:35,ky=88-up*.45;return front?[['l',hx,64+b,kx,ky,6.6,5.2,'#3a3548'],['l',kx,ky,fx,fy-15,5,4.4,'#5c3a2a'],...boot(fx,fy,'#4a2e22'),['p',[[kx-4,ky-4],[kx+2,ky-8],[kx+7,ky-2],[fx+4,fy-22],[fx-1,fy-17],[fx-4,fy-24]],STL],['l',kx+1,ky-6,fx,fy-19,.8,.8,'#d8e2f2']]
  :[['l',hx,64+b,kx,ky,6.4,5,'#2e2a3a'],['l',kx,ky,fx,fy-16,4.8,4.2,LTH],...boot(fx,fy,'#3a241c')]},
 up=[['p',[[36,32],[60,32],[61,58],[37,58]],'#5a2430',.2],...[36,41,46,51].flatMap((y,j)=>[39,44,49,54,58].map(x=>['d',x+(j%2?-2:0),y,2,2,GOLD])),['l',49,33,49,58,.7,.7,'#2e121a'],
  ['p',[[36,58],[60,58],[67-sw*.4,84],[60-sw*.4,80],[56-sw*.4,88],[50,72],[46-sw*.6,86],[38-sw*.6,82],[33-sw*.6,86]],'#4a2030'],['l',42,62,40-sw*.5,80,.8,.8,'#2e121a'],['l',57,62,61-sw*.4,78,.8,.8,'#2e121a'],['l',50,60,66-sw*.4,83,.8,.8,GOLD],['l',49,60,46-sw*.6,85,.8,.8,GOLD],
  ['l',37,36,60,55,2,2,LTH],...[[41,38],[46,42],[51,46],[56,50]].flatMap(([x,y])=>stake(x,y-2,-2)),
  ['p',[[36,56],[61,55],[61,60],[36,61]],LTH,.4],['d',47,55,5,6,GOLD],['e',57,64,3,3.6,'#5ab8d8',0,.4],['d',56,59,2,2,'#c9a878'],['e',41,65,2.8,3.4,'#c83a4a',0,.4],['d',40,60,2,2,'#c9a878'],
  ['l',38,40,32-sw*.6,52,4.8,4.2,CO],['l',32-sw*.6,52,37-sw,62,4,3.6,LTH],['e',38-sw,63,3.8,3.8,S],
  ...(arm?[['l',59,39,75,37,5,4.4,STL],['e',75,37,4.8,4.8,'#c8d2e4'],['l',76,37,89,32,4.4,3.6,STL],['l',77,35,88,30,.8,.8,'#e0e8f4'],['e',91,31,3.8,3.8,STD],['l',89,35,95,25,1.4,1.4,'#6a4228']]
   :[['l',59,39,66,51,5,4.4,STL],['e',66,52,4.8,4.8,'#c8d2e4'],['l',67,52,76,45,4.2,3.6,STL],['e',78,44,3.8,3.8,STD],['l',77,50,79,36,1.4,1.4,'#6a4228'],...[...Array(30).keys()].map(i=>{const t=i/29,y=36+48*t;return['e',79+7*t+Math.sin(y*.13)*4-sw*t*.7,y,i%2?1.5:1.1,i%2?1:1.5,'#a8743f']}),['l',87-sw*.7,84,90-sw*.8,92,1,.5,'#c9a878']]),
  ['p',[[24,42],[22,32],[30,25],[44,22],[60,24],[71,31],[72,41],[66,38],[64,45],[58,39],[53,44],[47,38],[42,45],[37,39],[32,47],[30,40]],F],...[[26,34],[31,29],[37,31],[43,28],[56,29],[62,31],[67,35],[34,36],[49,33]].map(([x,y])=>['p',[[x-3,y-2],[x+3,y-3],[x,y+6]],F2,.2]),...[[29,36],[40,35],[59,35],[65,39]].map(([x,y])=>['l',x,y,x-1,y+4,.6,.4,'#4a4652']),
  /* the wolf's head on his shoulder */['e',30,30,7,5,F2,-.3],['p',[[25,28],[23,21],[30,26]],F],['d',26,30,2,1,'#1a1420'],['p',[[22,30],[17,34],[24,35]],F2],['d',17,33,2,1,'#1a1420'],
  ['e',53,15,9.4,11,S],['p',[[42,22],[42,8],[48,2],[58,2],[63,8],[61,11],[52,9],[48,14],[48,26],[44,32],[40,30]],HR,.2],['l',44,8,43,28,.8,.8,'#5a5664'],['l',50,3,46,26,1,.8,'#b8b4c0'],['l',43,28,40-sw*.3,40,2.2,1.2,HR],['d',39,34,4,1,GOLD],
  ['p',[[48,15],[52,18],[56,20],[64,18],[64,24],[61,28],[56,28],[51,25]],HR,.3],['l',58,24,59,28,.8,.6,'#b8b4c0'],['d',58,21,5,1,'#8a4a44'],['l',57,18.4,63,18,.8,.8,'#3a2c32'],
  ['d',55,13,3,2,'#f4f0e4'],['d',57,13,1,2,'#24364a'],['d',61,13,2,2,'#f4f0e4'],['d',62,13,1,2,'#24364a'],['d',54,11,5,2,'#2e2228'],['d',60,11,4,2,'#2e2228'],['d',58,13,1,1,'#2e2228'],['p',[[60,13],[65,18],[60,18]],'#d8aa8c'],['l',55,9,57,18,.5,.5,'#8a3a34'],
  ['p',[[43,8],[63,7],[64,10],[43,11]],STL,.3],['d',53,7,3,4,'#8c1f2c'],['l',36,38,40,45,.7,.7,GOLD],['d',50,36,2,8,'#e8d8a0'],['d',48,38,6,2,'#e8d8a0']],
 cloak=[['p',[[35,34],[52,32],[46,60],[42,84],[37-sw,108],[31-sw,99],[25-sw*1.4,110],[22-sw*1.4,99],[14-sw*1.6,104],[20-sw,78],[27,50]],CO],['p',[[36,42],[43,42],[36,74],[30-sw,100],[25-sw,94],[30,68]],'#583444',.2],['l',38,56,31-sw,98,1,1,'#22141c']],
 mv=(L,dy)=>L.map(q=>{q=q.slice();if(q[0]=='p')q[1]=q[1].map(([x,y])=>[x,y+dy]);else{q[2]+=dy;if(q[0]=='l')q[4]+=dy}return q});
 return mv([...mv(cloak,b),...leg(0,ph+Math.PI),...leg(1,ph),...mv(up,b)],4).map(q=>{if(q[0]=='p')q[1]=q[1].map(([x,y])=>[x+4,y]);else{q[1]+=4;if(q[0]=='l')q[3]+=4}return q})}
const huSprite=(mode,f,arm)=>{const k=mode+f+(arm?'a':'');let c=HUC.get(k);if(!c)HUC.set(k,c=sculpt(HUW,HUH,huParts(mode,f,arm)));return c};
/* his height in castle pixels is 50 x u, as before; the size on screen snaps to whole device pixels when there are enough of them, so his pixels stay even */
const huScale=(u,q,r)=>{const k=50*u*q*r/112;return(k<1.6?k:Math.round(k))/r/q};
/* s.hq holds him until the castle is on the screen. hand: where the whip starts, in castle pixels */
function huPut(s,u,q,r,mode,f,arm,x,y){const k=huScale(u,q,r);s.hq={c:huSprite(mode,f,arm),x,y,k};return{x:x+Math.round(47*k),y:y-Math.round(94*k)}}
function huShow(c,s,q,j){const h=s.hq;if(!h)return;s.hq=null;const r=c.getTransform().a||1,n=v=>Math.round(v*r)/r;c.imageSmoothingEnabled=false;c.drawImage(h.c,n(h.x*q-HUX*h.k*q)+j*q,n(h.y*q-HUY*h.k*q),HUW*h.k*q,HUH*h.k*q)}
