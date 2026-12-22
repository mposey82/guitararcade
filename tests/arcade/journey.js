// Hollowstring from Begin to the ending, all 14 lands in order (K-053). The bot reads the story, lets the map walk it from stone to stone, and plays every chord it is asked for.
// Two shortcuts, to finish in minutes: monsters have 1 health left, and inside a cave it goes straight to the boss instead of walking the maze. So this proves the way through, not the balance.
const {wait,look,tap,board,skip}=require('./hollow');
module.exports=async(L,url)=>{const b=await L.browser(),p=await L.open(b,url+'hollowstring/'),MAX=40*60e3,t0=Date.now(),took=[];let stuck='',same=0,last='',end=false,land=-1,tl=t0;try{await skip(p);await p.evaluate(()=>{window.ENDED=0;const f=fin2;fin2=function(){window.ENDED=1;return f()}});const n=await p.evaluate(()=>NR);
 while(Date.now()-t0<MAX){const s=await p.evaluate(()=>({loc:V.open,ended:window.ENDED,pos:Math.round((PL.x||0)*4)+','+Math.round((PL.y||0)*4),pl:Pl&&mode=='place'?Pl.k:'',names:REG[V.open].n}));if(s.ended){end=true;break}
  if(s.loc!=land){if(land>=0){took.push(Math.round((Date.now()-tl)/1000));console.log('  ... cleared land '+took.length+' in '+took[took.length-1]+' s; next '+s.names)}land=s.loc;tl=Date.now()}
  const d=await look(p),k=d.mode+d.t+s.pos;same=k==last?same+1:0;last=k;if(same>120){stuck=`stuck at land ${land+1}, ${s.names}: ${d.mode}: ${d.t.slice(0,240)} [${d.b.join(' ')}]`;break}if(p.errs.length)break;
  if(d.mode=='battle'){await p.evaluate(()=>{if(B)B.foes.forEach(f=>{if(f.hp>1)f.hp=1})});const c=d.b.filter(a=>/^k[1-7]$/.test(a));if(d.frets&&d.b.includes('go')){await board(p,true)}else if(c.length)await tap(p,c[Math.random()*c.length|0]);else if(d.b.includes('st')&&d.b.includes('br'))await tap(p,'br');else if(d.b.includes('scl')&&d.b.includes('leg'))await tap(p,'me')||await p.evaluate(()=>{pass('')});else if(d.b.includes('n'))await tap(p,'n');else if(d.b.includes('y'))await tap(p,'y');else if(d.b.includes('go'))await tap(p,'go');else await p.evaluate(()=>{const b=$('#win button');b?b.click():$('#win').click()})}
  else if(d.mode=='song')await p.evaluate(()=>{const q=SONG[Sg.i];songHit(q?OPEN[q[1]]+q[2]:60,true)});
  else if(d.mode=='place')await p.evaluate(()=>{if($('#win .pad')){if(Pl.k=='dun'){const o=Pl.O.find(o=>o.k=='boss');ptouch(o)}else pleave()}else{const b=$('#win .go')||$('#win button');b&&b.click()}});
  else if(d.mode=='world'&&d.b.includes('map')){if(!/Walking to/.test(d.t))await tap(p,'map')}
  else if(d.mode=='atlas')await tap(p,'w')||await tap(p,'x');
  else if(d.b.includes('z')&&d.b.includes('n'))await tap(p,Math.random()<.3?'z':'n');
  else for(const a of['n','c0','go','g','w','bk','x','y'])if(d.b.includes(a)){await tap(p,a);break}
  await wait(p,120)}
 L.check('Hollowstring can be played from Begin to the ending',end,end?`${n} lands in ${Math.round((Date.now()-t0)/60e3)} minutes`:stuck||p.errs[0]||`still in land ${land+1} after ${Math.round((Date.now()-t0)/60e3)} minutes`);
 const v=await p.evaluate(()=>({fam:Object.values(V.deg).filter(d=>d.length==7).length,party:V.party.length,won:V.won}));if(end)L.check('every family of seven chords learned, all three friends along',v.fam==12&&v.party==3&&v.won>0,JSON.stringify(v));L.check('no page error on the way',!p.errs.length,p.errs.slice(0,2).join(' / '));
 if(!end)await p.screenshot({path:require('path').join(require('os').tmpdir(),'journey_stuck.png')})}finally{await b.close()}};
