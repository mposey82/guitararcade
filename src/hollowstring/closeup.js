/* ---------- K-073: a close-up of whoever is talking. Owner 2026-12-29: "when we are in villages and talking to people should show like a close up of them JRPG style. Right now goes to a black field
   like the battle field", "a zoom in is what is most typical JRPG". The camera moves in on the spot where you stand, and the portrait, drawn again at three times the detail, fills the scene in front of the village (twice, across the counter, in a shop or a house). They blink, and their mouth moves while the line is new ---------- */
/* the six villagers had only a map figure: same hair, coat and skin, now with a face */
{const HR=[c=>[['p',[[12,40],[11,14],[20,4],[36,4],[46,14],[46,40],[40,36],[40,18],[29,12],[17,19],[17,36]],c]],c=>[['p',[[13,20],[12,9],[22,2],[36,3],[45,11],[44,22],[39,13],[26,10],[17,14]],c],['e',28,2,7,5,c]],
 c=>[['p',[[13,21],[13,9],[24,3],[38,5],[45,13],[43,22],[38,13],[30,16],[24,11],[17,15]],c]],c=>[['p',[[12,26],[12,10],[24,3],[38,5],[45,14],[44,26],[40,16],[22,10],[17,16]],c],['l',12,24,7,44,3.6,2.4,c],['l',45,24,50,44,3.6,2.4,c]],
 c=>[['p',[[11,34],[12,12],[22,3],[36,3],[45,12],[47,34],[41,26],[39,16],[28,14],[17,16],[16,28]],c],['e',12,34,4,5,c],['e',46,34,4,5,c]],c=>[['p',[[13,22],[11,10],[19,8],[21,1],[30,6],[39,1],[41,8],[47,12],[43,24],[39,14],[28,12],[18,14]],c]]];
for(let n=0;n<6;n++){const q=WHO['v'+n];FACE['v'+n]=bust({skin:q.s,coat:q.c,shirt:q.x,brow:q.h,eye:['#3a2a20','#4a3020','#2a4a5a','#3a2320','#3b5f3a','#2a2140'][n],hair:HR[n](q.h),mw:5+n%3,top:n%2?[['p',[[17,40],[39,40],[43,46],[13,46]],q.x]]:[]})}}
const CU={},big2=CUZ=>o=>{const[k,...a]=o;if(k=='p')return[k,a[0].map(p=>[p[0]*CUZ,p[1]*CUZ]),...a.slice(1)];const n={l:6,e:4,d:4}[k]||0;return[k,...a.map((v,i)=>i<n&&typeof v=='number'?v*CUZ:v)]};
/* frames: 0 as drawn, 1 eyes shut, 2 mouth open. Every bust has its eyes at 19 and 30 and its mouth at 33 */
function closeUp(n,fr,z=3){const k=n+fr+'x'+z;if(CU[k])return CU[k];let L=FACE[n];if(!L)return null;const eye=o=>o[0]=='d'&&(o[1]>=18&&o[1]<=20||o[1]>=29&&o[1]<=31)&&o[2]>=21&&o[2]<=26&&o[3]<=5&&o[4]<=5&&!(n=='wren'&&o[5]=='#c79a3f'),mouth=o=>o[0]=='d'&&o[2]==33&&o[4]==1;
 if(fr==1)L=L.flatMap(o=>eye(o)?o[3]==5&&o[4]==5?[['d',o[1],o[2]+1,5,1,'#2a1c30']]:[]:[o]);if(fr==2)L=L.map(o=>mouth(o)?['d',o[1]+.5,o[2]-.5,o[3]-1,2.5,'#5a1c2a']:o);return CU[k]=sculpt(56*z,56*z,L.map(big2(z)))}
/* who is in view: the speaker, or the last one while the story is told in between. The king, Tacet and Aubade have whole figures of their own */
let CUN=null,CUT=0,CUL=0,CUS=0;
function cuSay(n,isNew){const c=n&&FACE[n]&&!/^(king|tacet|aub)$/.test(n)?n:null;if(n&&!c)CUN=null;if(c){if(!CUN)CUT=clock;if(c!=CUN)CUS=clock;CUN=c}CUL=n?clock:-9;return CUN&&!stage}
const cuOff=()=>{CUN=null};
function drawClose(g,lab){const tw=Pl&&Pl.k=='town',p=calm?1:Math.min(1,(clock-CUT)/.35),e=1-(1-p)**3,z=1+1.6*e,u=calm||!tw?1:Math.max(0,Math.min(1,(clock-CUT-.25)/.3));g.imageSmoothingEnabled=false;
 /* first the map comes closer, then you are standing there, at eye level */
 if(tw&&u<1){const m=paintPlace(Pl),x=Pl.x*TS+8,y=Pl.y*TS+2,w=W/z,h=H/z,cl=(v,s,q)=>Math.max(0,Math.min(q-s,v));g.fillStyle='#1a1430';g.fillRect(0,0,W,H);const sw=Math.min(w,m.width),sh=Math.min(h,m.height);g.drawImage(m,cl(x-sw/2,sw,m.width),cl(y-sh/2,sh,m.height),sw,sh,0,0,W,H)}
 if(u>0){const m=scene(B?B.bg:tw?REG[V.loc].bg:caveB||REG[V.loc].bg,W,H),q=1.45,w=W/q,h=H/q;g.globalAlpha=u;g.drawImage(m,(W-w)/2,(H-h)*.72,w,h,0,0,W,H);g.globalAlpha=1}
 g.fillStyle='#120c24';g.globalAlpha=.3*e;g.fillRect(0,0,W,H);g.globalAlpha=1;cuBust(g,CUN,Math.round(W/2),H,e)}
/* the bust, standing on the bottom edge. It slides in when somebody new speaks */
function cuBust(g,n,x,y,e=1,z=3){const t=clock-CUL,b=Math.sin(clock*.9+n.length)>.985||clock%4.3<.13,fr=b?1:t>=0&&t<1.8&&Math.floor(clock*7)&1?2:0,s=closeUp(n,fr,z);if(!s)return;const q=calm?0:Math.max(0,1-(clock-CUS)/.25),bob=calm?0:Math.round(Math.sin(clock*1.8)*.8+.8);g.globalAlpha=Math.min(1,e*1.5);g.imageSmoothingEnabled=false;g.drawImage(s,Math.round(x-s.width/2+q*q*26),Math.round(Math.max(z>2?12:4,y-s.height+2)+bob+(1-e)*22));g.globalAlpha=1}
