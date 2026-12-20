/* ---------- Moonfall Castle (K-022): a side-scrolling castle run in finer pixels.
   Notes from the scale position are the monsters (low strings walk, high strings fly), a chord is the power strike
   against an armoured knight, and each stage ends with a boss that plays a riff you answer. Built on Night Drive's
   note engine (dInit, dFill, dPlay, band), so timing, scoring and weak-spot stats are the same. ---------- */
const MFS=[{n:'The Gate',box:0,bpm:60},{n:'The Great Hall',box:1,bpm:62},{n:'The Chapel',box:2,bpm:64},{n:'The Library',box:3,bpm:66},{n:'The Bell Tower',box:4,bpm:68},{n:'The Moon Stair',box:'walk',bpm:64}];
const MFN=36,MFSC=['mpent','Mpent','minor','major','blues'];
let MFJ={un:0,best:{},runs:[]};try{MFJ={...MFJ,...JSON.parse(localStorage.getItem('ga-moon')||'{}')}}catch(e){}
const mfSave=()=>put('ga-moon',MFJ);let MFST=0;
if(typeof GNAME=='object')GNAME.moon='Moonfall Castle';
/* outlined parts: every part gets a 1-pixel dark rim first, like the old 8-bit sprites */
function mfParts(g,x,y,parts,flip){const X=(a,w)=>flip?x-a-w:x+a;for(const p of parts)F(g,X(p[0],p[2])-1,y+p[1]-1,p[2]+2,p[3]+2,'#0c0816');for(const p of parts)F(g,X(p[0],p[2]),y+p[1],p[2],p[3],p[4])}
/* the hunter: teal hood and coat, a silver string for a whip; feet at (x,y), facing right */
function mfHero(g,x,y,k,walk,atk){const B='#5a3420',Pn='#3a2a4a',C='#24706a',c='#3fa08a',d='#154a48',S='#e8b48a',H='#1d5a5a',h='#3a9a8a',G='#e8c070',st=walk?Math.floor(k*8)%4:0,l=[0,1,0,-1][st],r=-l;
 const P=[[-6,-22,3,11,d],[-5+l,-4,4,4,B],[1+r,-4,4,4,B],[-4+l,-11,3,7,Pn],[1+r,-11,3,7,Pn],[-6,-15,12,5,C],[-6,-15,2,5,c],[-5,-23,10,9,C],[-5,-23,2,9,c],[-1,-23,1,8,G],[-5,-15,10,1,'#6a3a1a'],[-3,-30,7,7,S],[-3,-24,7,1,'#b67a5a'],[-4,-33,8,3,H],[-4,-31,2,5,H],[-5,-31,11,1,h]];
 P.push(atk?[4,-22,6,2,C]:[3,-21,3,7,C]);P.push(atk?[10,-23,3,3,S]:[4,-15,2,2,S]);mfParts(g,x,y,P);F(g,x+2,y-28,1,1,'#14101e');if(atk)F(g,x+12,y-25,1,4,'#6a3a1a')}
/* a skeleton walking left */
function mfBones(g,x,y,k,col){const b=col||'#e8e0c8',sh='#a89c80',st=Math.floor(k*6)%2;
 mfParts(g,x,y,[[-5,-2,3,2,b],[2,-2,3,2,b],[-4+st,-9,1,7,b],[3-st,-9,1,7,b],[-3,-14,1,5,b],[2,-14,1,5,b],[-3,-16,7,2,sh],[0,-25,1,9,b],[-3,-24,7,1,b],[-3,-22,7,1,b],[-3,-20,7,1,b],[-5,-24,1,8,b],[5,-24,1,8,b],[-3,-31,7,6,b]]);
 F(g,x-2,y-29,2,2,'#14101e');F(g,x+1,y-29,2,2,'#14101e');F(g,x-2,y-26,5,1,sh)}
/* a bat */
function mfBat(g,x,y,k){const f=Math.floor(k*10)%2,w='#6a3a82',d='#2a1238';mfParts(g,x,y,[[-2,-2,4,4,d],...(f?[[-8,-5,6,2,w],[2,-5,6,2,w],[-9,-4,2,3,w],[7,-4,2,3,w]]:[[-8,0,6,2,w],[2,0,6,2,w],[-9,1,2,2,w],[7,1,2,2,w]])]);F(g,x-1,y-1,1,1,'#ff6a8a');F(g,x+1,y-1,1,1,'#ff6a8a')}
/* an armoured knight with a shield; the chord is written above it */
function mfKnight(g,x,y,k,kc){const st=Math.floor(k*4)%2,s='#9aa4c0',d='#5a6280',hi='#d8e0f0';
 mfParts(g,x,y,[[-5,-11+st,4,11-st,d],[1,-11,4,11,d],[-6,-26,12,15,s],[4,-26,2,15,d],[-6,-26,2,15,hi],[-4,-34,8,8,s],[-1,-38,2,4,'#c03050'],[-12,-28,9,16,kc],[-11,-27,1,14,'#ffffff55'],[7,-40,1,36,'#8a6a4a'],[6,-42,3,3,hi]]);
 F(g,x-3,y-31,6,1,'#14101e');F(g,x-8,y-21,1,4,'#fff6')}
/* the boss: a great moon bat, wings drawn row by row so the edges stay sharp */
function mfBoss(g,x,y,k,hp,hurt){const f=Math.sin(k*5),w=hurt>0&&Math.floor(k*20)%2?'#ffffff':'#4a2a62',w2='#2e1844',b='#3a1f50';
 for(let r=0;r<22;r++){const span=Math.round(30-r*.9+f*4*(1-r/22)),yy=y-12+r+Math.round(f*3*(1-r/22));for(const sd of[-1,1]){const x0=sd<0?x-8-span:x+8;F(g,x0,yy,span,1,r%5==0?w2:w)}}
 for(const sd of[-1,1])for(let i=0;i<4;i++){const xx=x+sd*(14+i*7),yy=y+8-i*2;F(g,xx,yy,1,6,w2)}
 mfParts(g,x,y,[[-8,-14,16,22,b],[-6,-23,12,10,b],[-6,-27,3,5,b],[3,-27,3,5,b]]);F(g,x-4,y-19,2,2,'#ff4060');F(g,x+2,y-19,2,2,'#ff4060');F(g,x-2,y-15,1,2,'#fff');F(g,x+1,y-15,1,2,'#fff');
 for(let i=0;i<3;i++)F(g,x-7+i*5,y-33,4,2,i<hp?'#ff4060':'#3a2a4a')}
/* the hall, cached per size: brick wall with tall windows and the moon, pillars with torches, a stone floor */
function mfWall(w,h){return memo('mfw'+w+'x'+h,()=>{const W2=w*2,c=mkc(W2,h),g=c.getContext('2d');F(g,0,0,W2,h,'#171230');
 for(let y=0;y<h;y+=4){const o=(y/4)%2?3:0;for(let x=-6;x<W2;x+=7){const r=rs(x*.31+y*1.7);F(g,x+o,y,6,3,r>.85?'#241c44':r>.5?'#1d1739':'#1a1434')}}
 for(let i=0;i<3;i++){const x=Math.round(W2*(i+.5)/3),ww=Math.round(w*.12),y0=Math.round(h*.1),hh=Math.round(h*.42);F(g,x-ww/2-2,y0-2,ww+4,hh+4,'#2c2450');F(g,x-ww/2,y0,ww,hh,'#0b0d26');
  for(let r=0;r<ww/2;r++){const q=Math.round(Math.sqrt((ww/2)**2-r*r));F(g,x-q,y0-ww/2+r,q*2,1,'#0b0d26')}
  for(let s=0;s<9;s++)F(g,x-ww/2+Math.round(rs(i*9+s)*ww),y0+Math.round(rs(i*7+s*3)*hh),1,1,'#c8c0ff');
  F(g,x-1,y0-ww/2,2,hh+ww/2,'#2c2450');F(g,x-ww/2,y0+Math.round(hh*.45),ww,2,'#2c2450');
  if(i==1){const mx=x+Math.round(ww*.2),my=y0+Math.round(hh*.2),R=Math.round(ww*.28);for(let r=-R;r<=R;r++){const q=Math.round(Math.sqrt(R*R-r*r));F(g,mx-q,my+r,q*2,1,'#f2ecc8')}F(g,mx-2,my-2,3,2,'#d8d0a8');F(g,mx+3,my+3,2,2,'#d8d0a8')}}
 return c})}
function mfFloor(w,h,fy){return memo('mff'+w+'x'+h,()=>{const W2=w*2,c=mkc(W2,h-fy),g=c.getContext('2d');F(g,0,0,W2,h-fy,'#2a2246');
 for(let y=0;y<h-fy;y+=6){const o=(y/6)%2?8:0;for(let x=-16;x<W2;x+=16){const r=rs(x*.17+y*.9);F(g,x+o,y,15,5,r>.7?'#3a3060':'#322a56');F(g,x+o,y,15,1,'#4a4078')}}
 F(g,0,0,W2,2,'#8a7cc0');F(g,0,2,W2,1,'#4a4078');return c})}
const mfTile=(g,img,off,y)=>{const iw=img.width,o=((off%iw)+iw)%iw;g.drawImage(img,-o,y);g.drawImage(img,iw-o,y)};
function mfPaint(g,s,w,h){const fy=Math.round(h*.8),hx=Math.round(w*.22),sx=hx+40,bp=30,spb=60/s.bpm,kc=DK(),boss=s.boss,ph=boss?boss.ph:'walk',walk=!boss||ph=='enter';
 s.mfL=[];s.mfK=[];const wx=s.wx||0;mfTile(g,mfWall(w,h),wx*.35,0);
 /* pillars with torches, nearer than the wall */
 const pw=96;for(let i=-1;i<w/pw+2;i++){const x=Math.round(i*pw-((wx*.7)%pw));F(g,x-1,0,12,fy,'#0c0816');F(g,x,0,10,fy,'#2e2652');F(g,x,0,2,fy,'#4a4078');F(g,x+8,0,2,fy,'#221c40');F(g,x-3,Math.round(fy*.08),16,4,'#3a3264');
  const ty=Math.round(fy*.42),fl=Math.floor(s.k*9+i)%3;F(g,x+2,ty,6,3,'#6a5a3a');F(g,x+3,ty-4-fl,4,4+fl,'#ff9a30');F(g,x+4,ty-6-fl,2,3,'#ffe27a');lite(g,'#ff9a40',x+5,ty-3,22,.55)}
 mfTile(g,mfFloor(w,h,fy),wx,fy);
 if(s.tb!=null&&s.tb<s.firstB){/* count-in: nothing comes yet */}
 /* monsters: one per note, arriving at the whip's reach on their beat */
 for(const a of s.N||[]){if(a.ok)continue;const x=Math.round(sx+(a.t/spb)*bp);if(x>w+16)continue;const fly=a.s>=3,y=fly?Math.round(fy-30-(a.s-3)*9+Math.sin(s.k*5+a.b)*3):fy;
  if(fly)mfBat(g,x,y,s.k+a.b);else mfBones(g,x,y,s.k+a.b*.37,a.ct?'#f4ecd0':null);if(a.ct)lite(g,kc,x,y-(fly?0:16),10,.5);
  s.mfL.push({x,y:fly?y-9:y-36,l:dLab(a),ct:a.ct})}
 for(const k of s.K||[]){if(k.done||!k.R||k.skip)continue;const x=Math.round(sx+(k.t/spb)*bp+6);if(x>w+20)continue;mfKnight(g,x,fy,s.k,kc);s.mfK.push({x,y:fy-46,l:cname(k.R,k.q),k})}
 /* the boss */
 if(boss){const bx=Math.round(w*(boss.x||.74)),by=Math.round(fy-58+Math.sin(s.k*2)*4);mfBoss(g,bx,by,s.k,boss.hp,boss.hurt||0);boss.px=bx;boss.py=by}
 /* the hunter and the whip */
 const blink=s.hurt>0&&Math.floor(s.k*24)%2;if(!blink)mfHero(g,hx,fy,s.k,walk&&!s.over,s.wh>0);
 if(s.wh>0&&s.wt){const u=1-s.wh/.2,x0=hx+12,y0=fy-24,x1=s.wt.x,y1=s.wt.y,n=28,reach=Math.min(1,u*2.2);for(let i=0;i<=n*reach;i++){const t=i/n,xx=x0+(x1-x0)*t,yy=y0+(y1-y0)*t-Math.sin(t*3.14)*(6-u*6);F(g,xx,yy,1,1,s.pw>0?'#ffe27a':'#e8e8f8');F(g,xx,yy+1,1,1,'#5a5a7a')}}
 if(s.pw>0&&s.pt){const r=Math.round((1-s.pw/.5)*26);for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])F(g,s.pt.x+Math.min(0,dx*r),s.pt.y+Math.min(0,dy*r),dx?r:2,dy?r:2,'#fff2b0');lite(g,kc,s.pt.x,s.pt.y,30,s.pw*1.6)}
 s.mfGeo={fy,hx,sx,bp}}
function mfDraw(c,s,W,H){s.lw=250;s.lh=210;const kc=DK(),q=low(c,W,H,s,(g,w,h)=>{if(!s.dr){F(g,0,0,w,h,'#171230');return}mfPaint(g,s,w,h)});if(!s.dr)return;
 const lz=Math.max(12,Math.min(16,W*.036));
 for(const l of s.mfL||[])if(l.l!=='')tx(c,l.l,l.x*q,l.y*q,lz,l.ct?kc:'#fffaf0','center','#0c0816');
 for(const k of s.mfK||[])tx(c,k.l,k.x*q,k.y*q,lz+3,kc,'center','#0c0816');
 const b=s.boss;if(b&&b.riff&&b.px){const n=b.riff.length,gap=Math.min(46,W*.11),x0=b.px*q-gap*(n-1)/2,y=(b.py-44)*q;
  for(let i=0;i<n;i++){const e=b.riff[i];if(!e.shown)continue;const col=e.got?kc:e.bad?'#8a7aa8':'#fffaf0';c.save();c.strokeStyle=e.got?kc:'#ffffff66';c.lineWidth=2;c.strokeRect(x0+i*gap-gap*.4,y-lz,gap*.8,lz*1.7);c.restore();tx(c,O.dlab=='deg'?dDeg(e.m):dName(e.m),x0+i*gap,y,lz+2,col,'center','#0c0816')}
  const msg=b.ph=='enter'?'A boss! Watch its riff':b.ph=='call'?'Watch the riff':b.ph=='resp'?'Your turn: play it back':'';if(msg)tx(c,msg,W/2,H*.2,Math.min(22,W*.055),'#fffaf0','center','#0c0816')}
 /* top: beat dots left, key pair and chord right, stage under it */
 const y=H*.05,bt=Math.floor(s.tb)%4;c.save();for(let i=0;i<4;i++){c.beginPath();c.arc(16+i*16,y,i==bt?6:4,0,7);c.fillStyle=i==bt?kc:'#ffffff55';c.fill()}c.restore();
 const e=s.chordAt&&s.chordAt(s.tb);tx(c,dPair()+(e&&s.tb>=s.firstB?`   ${cname(e.R,e.q)}`:''),W-12,y,14,kc,'right');tx(c,`${MFS[s.mst].n} · ${DSC[O.dsc].n}`,W-12,y+18,12,'#cdbff0','right');
 if(s.tb<s.firstB&&s.tb>=0)tx(c,String(Math.floor(s.tb)+1),W/2,H*.45,110,kc);
 if(!b&&s.endN){const p=Math.max(0,Math.min(1,s.si/s.endN));c.fillStyle='#ffffff22';c.fillRect(0,0,W,4);c.fillStyle=kc;c.fillRect(0,0,W*p,4)}
 heard(c,W,H-22,s)}
/* knights stand on the first beat of every second bar; the notes around them make room */
function mfKnights(s){s.K=[];for(let b=12;b<4+s.endN;b+=8)s.K.push({b})}
const mfWin=s=>{const spb=60/s.bpm;return Math.min(.11,.22*spb)*[1.45,1,.7][+O.mgn]};
function mfKill(s,k,onT){const spb=60/s.bpm,lat=s.tap?+O.latT/1000:(O.lat===''?.07:+O.lat/1000),tOn=s.tb-((performance.now()-onT)/1000+lat)/spb,ob=Math.abs((tOn-k.b)*spb)<mfWin(s);
 k.done=1;k.ok=1;s.kst.h++;if(s.lives<5)s.lives++;s.kst.n++;if(ob)s.kst.ob++;const p=hit(s,ob?30:20);rimK(ob?'good':'part');const G2=s.mfGeo||{};const x=G2.sx!=null?Math.round(G2.sx+(k.t/spb)*G2.bp+6):150;
 s.wh=.2;s.pw=.5;s.wt={x,y:(G2.fy||160)-22};s.pt={x,y:(G2.fy||160)-22};boom(s,x/(s.lw||250),((G2.fy||160)-22)/(s.lh||210),DK(),ob?24:16,p);
 s.say=`${cname(k.R,k.q)}: power strike`+(ob?', on the beat':'');if(s.on)s.on([])}
function mfNoteHit(s,c,ob,p){const G2=s.mfGeo;if(!G2)return;const spb=60/s.bpm,x=Math.round(G2.sx+(c.t/spb)*G2.bp),fly=c.s>=3,y=fly?Math.round(G2.fy-30-(c.s-3)*9):G2.fy-18;s.wh=.2;s.pw=0;s.wt={x,y};boom(s,x/(s.lw||250),y/(s.lh||210),c.ct?DK():'#e8e0c8',ob?16:11,p)}
/* ---------- the boss: it plays a riff from your position, you answer it in the next bar ---------- */
function mfRiff(s,lv){const a=[...new Map(dPos(s.box).map(x=>[OPEN[x.s]+x.f,x])).values()].sort((x,y)=>(OPEN[x.s]+x.f)-(OPEN[y.s]+y.f)),rp=dRootPc(),roots=a.map((x,i)=>mod(OPEN[x.s]+x.f-rp,12)==0?i:-1).filter(i=>i>=0);
 const P=[[[0,1,2,3],[3,2,1,0],[0,1,2,1]],[[0,2,1,3],[2,1,0,1],[0,1,3,2]],[[0,2,4,3],[4,2,1,0],[0,3,1,2]]][Math.min(2,lv)],pat=P[Math.random()*P.length|0],span=Math.max(...pat);
 let i0=roots.filter(i=>i+span<a.length);i0=i0.length?i0[Math.random()*i0.length|0]:Math.max(0,Math.min(a.length-1-span,Math.random()*(a.length-span)|0));
 return pat.map(d=>{const x=a[Math.min(a.length-1,i0+d)];return{s:x.s,f:x.f,m:OPEN[x.s]+x.f,box:s.box}})}
function mfBossStart(s){const B0=Math.ceil(s.tb/4+.25)*4;s.boss={hp:3,ph:'enter',b0:B0,x:1.15,lv:0,tries:0};s.nx=null;dMark(s);s.say='Something stirs in the dark'}
function mfCycle(s,B){const b=s.boss;b.c=B;b.riff=mfRiff(s,b.lv).map((e,i)=>({...e,cb:B+i,rb:B+4+i}));b.got=0;b.ph='call'}
function mfBossStep(s,dt){const b=s.boss,spb=60/s.bpm;b.hurt=Math.max(0,(b.hurt||0)-dt);
 if(b.ph=='enter'){b.x=Math.max(.74,1.15-(s.tb-b.b0+4)/4*.41);if(s.tb>=b.b0)mfCycle(s,b.b0);return}
 if(b.ph=='won')return;
 if(b.ph=='call'){for(const e of b.riff)if(s.tb>=e.cb&&!e.shown){e.shown=1;s.nx=e;dMark(s);s.say=`It plays ${dName(e.m)}`}if(s.tb>=b.c+3.8&&s.nx){s.nx=null;dMark(s)}if(s.tb>=b.c+4-.35){b.ph='resp';s.say='Your turn'}return}
 if(b.ph=='resp'){if(inp.onset&&!s.tap)s.onT=performance.now();if(inp.note!=null&&!s.tap)mfPlay(s,inp.note,s.onT&&performance.now()-s.onT<260?s.onT:performance.now());
  const e=b.riff[b.got];if(e&&s.tb>e.rb+1.1){e.bad=1;b.fail=1}
  if(b.got>=b.riff.length||b.fail||s.tb>b.c+8.6){const ok=b.got>=b.riff.length;b.ph='rest';b.rest=b.c+12;s.bst.n++;
   if(ok){s.bst.h++;b.hp--;if(s.lives<5)s.lives++;b.hurt=.6;b.lv++;const x=b.px||180,y=b.py||120;s.wh=.2;s.pw=.5;s.wt={x,y:y-6};s.pt={x,y:y-6};boom(s,x/(s.lw||250),y/(s.lh||210),DK(),28,hit(s,40));rimK('good');s.say=b.hp?'The riff lands. Again!':'The moon bat falls!';
    if(!b.hp){b.ph='won';setTimeout(()=>{if(S===s&&!s.over)mfEnd(s,true)},1600)}}
   else{s.hurt=.7;miss(s);s.say=`The riff got away. It went ${b.riff.map(x=>dName(x.m)).join(' ')}`}}
  return}
 if(b.ph=='rest'&&s.tb>=b.rest-.01)mfCycle(s,b.rest)}
function mfPlay(s,m,onT){const b=s.boss;if(!b||b.ph!='resp')return true;const e=b.riff[b.got];if(!e)return true;const spb=60/s.bpm,lat=s.tap?+O.latT/1000:(O.lat===''?.07:+O.lat/1000),tNow=s.tb-((performance.now()-onT)/1000+lat)/spb,off=(tNow-e.rb)*spb;
 if(m==e.m&&tNow>e.rb-1){b.got++;e.got=1;const ob=Math.abs(off)<mfWin(s);if(ob)s.bst.ob++;rimK(ob?'good':'part');s.wh=.2;s.pw=0;s.wt={x:b.px||180,y:(b.py||120)-4};if(s.on)s.on([m]);s.say=ob?'On the beat':off<0?'A little early':'A little late';return true}
 rimK('bad');s.combo=0;s.say=mod(m-e.m,12)==0?`Right note, other octave: ${STR[e.s]} string, fret ${e.f}`:`That was ${dName(m)}. The riff wants ${dName(e.m)}`;return true}
/* ---------- the stage ---------- */
function mfStep(s,dt){if(s.over)return;
 if(!s.dr){dInit(s);const S0=MFS[s.mst];s.route=String(S0.box);s.pat='up';s.sub=1;s.bpm=S0.bpm;s.seq=dSeq(s);s.si=0;s.box=s.seq[0].box;s.endN=S0.box=='walk'?(i=>i>0?i:s.seq.length)(s.seq.findIndex((x,i)=>i>0&&x.box<s.seq[i-1].box)):MFN;s.lives=5;s.kst={n:0,h:0,ob:0};s.bst={n:0,h:0,ob:0};s.wx=0;mfKnights(s);s.mPlay=(m,onT)=>s.boss?mfPlay(s,m,onT):false;dpads();hudB()}
 s.hurt=Math.max(0,(s.hurt||0)-dt);s.wh=Math.max(0,(s.wh||0)-dt);s.pw=Math.max(0,(s.pw||0)-dt);const spb=60/s.bpm;
 if(s.boss){const tb0=s.tb;s.tb+=dt/spb;if(Math.floor(s.tb)>Math.floor(tb0))s.pulse=1;s.pulse=Math.max(0,s.pulse-dt*4);if(s.boss.ph=='enter')s.wx+=dt/spb*12;if(s===S)bandTick(s);mfBossStep(s,dt);return}
 const L0=s.lives;dStep(s,dt);if(s.lives<L0)s.hurt=.7;if(s.tb>=s.firstB)s.wx+=dt/spb*12;
 s.N=s.N.filter(a=>!s.K.some(k=>a.b>=k.b-1&&a.b<=k.b+1));
 for(const k of s.K){k.t=(k.b-s.tb)*spb;if(k.done)continue;if(!k.R&&k.t<6*spb){const e=s.chordAt&&s.chordAt(k.b);if(e){k.R=e.R;k.q=e.q;if(e.q=='dim')k.skip=k.done=1}}
  if(k.R&&k.t<-Math.max(.6,1.2*spb)){k.done=1;s.kst.n++;s.hurt=.7;miss(s);s.say=`The ${cname(k.R,k.q)} knight got through. Strum ${cname(k.R,k.q)} when it reaches you`}}
 if(inp.onset){s.ku=false;s.kn=0;s.konT=performance.now()}
 if(inp.chroma&&!s.ku&&!s.tap){const k=s.K.find(k=>!k.done&&k.R&&k.t<spb*1.1);if(k&&isChord(inp.chroma,k.R,k.q)){s.kn=(s.kn||0)+1;if(s.kn>=4){s.ku=true;mfKill(s,k,s.konT||performance.now())}}}
 if(s.si>=s.endN&&!s.N.length&&s.K.every(k=>k.done))mfBossStart(s)}
function mfBot(s,dt){if(!s.dr)return;const lat=s.tap?+O.latT:(O.lat===''?70:+O.lat),now=performance.now()+lat;
 if(s.boss){const b=s.boss;if(b.ph=='resp'){const e=b.riff[b.got];if(e&&s.tb>=e.rb-.02)mfPlay(s,e.m,now)}return}
 const n=s.N.find(a=>!a.ok);if(n&&n.t<.01&&n.t>-.1)dPlay(s,n.m,now);
 const k=s.K.find(k=>!k.done&&k.R&&k.t<.01&&k.t>-.1);if(k)mfKill(s,k,now)}
function mfEnd(s,won){s.over=true;bandOff();riffEnd();mRun(s,'moon');const st=s.st,acc=st.n?st.h/st.n:0,ob=st.h?st.ob/st.h:0,i=s.mst;
 if(won&&!s.demo){MFJ.un=Math.max(MFJ.un,Math.min(MFS.length-1,i+1));MFJ.best[i]=Math.max(MFJ.best[i]||0,s.score);MFJ.runs=[{t:Date.now(),st:i,acc:Math.round(acc*100),ob:Math.round(ob*100),k:s.kst.h+'/'+s.kst.n,sc:s.score},...MFJ.runs].slice(0,30);mfSave()}
 const nx=i+1<MFS.length;$('#pads').hidden=true;
 $('#end').innerHTML=`<h1>${MFS[i].n}: cleared</h1><div class="jg"><div><b>${Math.round(acc*100)}%</b><span>notes landed</span></div><div><b>${Math.round(ob*100)}%</b><span>on the beat</span></div><div><b>${s.kst.h}/${s.kst.n}</b><span>chord strikes</span></div><div><b>${s.score}</b><span>points</span></div></div><p>${nx?`Next: ${MFS[i+1].n}, ${MFS[i+1].box=='walk'?'all five positions, climbing the neck':posName(MFS[i+1].box)}.`:'The castle is yours in this key. Try another key pair or voice.'}</p><div class="row">${nx?'<button class="go" id="ag">Next stage</button>':''}<button${nx?'':' class="go"'} id="bk">Castle menu</button></div>`;
 $('#end').hidden=false;if(nx)$('#ag').onclick=()=>{MFST=i+1;start(GAMES.indexOf(MF))};$('#bk').onclick=()=>{leave();mfPick()};($('#ag')||$('#bk')).focus()}
const MF={id:'moon',name:'Moonfall Castle',c:'#5a7ad8',skill:'Scales, chords and riffs',how:'Walk the castle in your key. Play each monster\'s note as it reaches your whip, strum the chord on a knight\'s shield, and answer the boss\'s riff.',
 make:()=>({N:[],K:[],lane:0,d:0,kind:'moon',mst:MFST}),bot:mfBot,step:mfStep,draw:mfDraw};
GAMES.push(MF);
/* tap a knight when playing without a guitar */
document.addEventListener('pointerdown',e=>{if(!G||G.id!='moon'||!S||!S.tap||!S.dr||paused||e.target.id!='cv'||!S.mfK)return;const r=e.target.getBoundingClientRect(),d=window.devicePixelRatio||1,q=Math.max(1,Math.round(Math.max(1,Math.min(r.width/250,r.height/210))*d)/d),px=(e.clientX-r.left)/q;
 const k=S.mfK.map(x=>({...x,d:Math.abs(x.x-px)})).sort((a,b)=>a.d-b.d)[0];if(k&&k.d<30&&k.k.t<60/S.bpm*1.1){e.preventDefault();mfKill(S,k.k,performance.now())}},{passive:false});
/* ---------- the menu ---------- */
function mfPick(){window.PICKER=mfPick;const st=$('#pick'),un=Math.min(MFJ.un,MFS.length-1);if(!MFSC.includes(O.dsc))O.dsc='mpent';if(MFST>un)MFST=un;
 const sg=(k,l,opts)=>`<div class="seg" role="group" aria-label="${l}"><span class="sl">${l}</span>${opts.map(([v,t])=>`<button data-mo="${k}" data-v="${v}" aria-pressed="${O[k]==v}">${t}</button>`).join('')}</div>`;
 st.hidden=false;$('#home').inert=true;st.style.setProperty('--key',DK());st.innerHTML=`<div class="w"><h1>Moonfall Castle</h1><p class="soft">${MF.how} Low strings walk in as skeletons, high strings fly in as bats. Every stage is one scale position; the last climbs through all five.</p>
 ${sg('dtap','Play with',[['0','My guitar'],['1','Tap the notes']])}
 <h2>Key pair</h2><div class="keys" role="group" aria-label="Key pair">${CIRC.map(k=>`<button data-mk="${k}" style="--kc:${KCOL[k]}" aria-pressed="${k==O.dkey}">${k} / ${relMin(k)}m</button>`).join('')}</div>
 ${sg('dsc','Voice',MFSC.map(k=>[k,DSC[k].n]))}
 <h2>Stage</h2><div class="seg" role="group" aria-label="Stage">${MFS.map((x,i)=>`<button data-ms="${i}" aria-pressed="${i==MFST}" ${i>un?'disabled':''}>${i+1}. ${x.n}${i>un?' (locked)':''}</button>`).join('')}</div>
 <p class="soft">${MFS[MFST].n}: ${MFS[MFST].box=='walk'?'all five positions, climbing the neck':posName(MFS[MFST].box)}, ${MFS[MFST].bpm} BPM.${MFJ.best[MFST]?` Best: ${MFJ.best[MFST]}.`:''} Clear the boss to open the next stage.</p>
 <div class="prev"><div>${boardHTML(MFS[MFST].box=='walk'?dPos(0):dPos(MFS[MFST].box))}</div></div>
 <div class="go2"><button class="go" id="mfgo">Enter ${MFS[MFST].n}</button><button id="mfx">Back</button></div></div>`;
 st.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.mo){O[b.dataset.mo]=b.dataset.v;put('ga-set',O);return mfPick()}if(b.dataset.mk){O.dkey=b.dataset.mk;put('ga-set',O);return mfPick()}
  if(b.dataset.ms!=null){MFST=+b.dataset.ms;return mfPick()}if(b.id=='mfgo'){st.hidden=true;return start(GAMES.indexOf(MF))}if(b.id=='mfx'){st.hidden=true;$('#home').inert=false;window.PICKER=null;tiles()}}}
