// Every scale x 12 keys x 5 positions has exactly its notes, no repeated pitch, playable frets. The intervals here are written out by hand, not read from the app.
const IV={Mpent:[0,2,4,7,9],Mblues:[0,2,3,4,7,9],major:[0,2,4,5,7,9,11],mpent:[0,3,5,7,10],blues:[0,3,5,6,7,10],minor:[0,2,3,5,7,8,10],harm:[0,2,3,5,7,8,11],mel:[0,2,3,5,7,9,11],dor:[0,2,3,5,7,9,10],phr:[0,1,3,5,7,8,10],lyd:[0,2,4,6,7,9,11],mix:[0,2,4,5,7,9,10],loc:[0,1,3,5,6,8,10],pdom:[0,1,4,5,7,8,10]};
const TUNE=[40,45,50,55,59,64];
module.exports=async(L,url)=>{const b=await L.browser();try{for(const app of ['arcade','cards']){const p=await L.open(b,url+app+'/');
 const r=await p.evaluate(([IV,TUNE,app])=>{const m=x=>((x%12)+12)%12,o={};o._tuning=OPEN.length==6&&OPEN.every((x,i)=>m(x-TUNE[i])==0);o._new=app=='arcade'?DORD.filter(k=>!IV[k]):[];
  for(const k in IV){if(!PF[k]){o[k]=null;continue}const bad=[];let span=0;for(let r=0;r<12;r++)for(let i=0;i<5;i++){const a=PF[k](i,r),pc=new Set(a.map(x=>m(TUNE[x.s]+x.f-r))),ps=a.map(x=>TUNE[x.s]+x.f),fs=a.map(x=>x.f);
   if(pc.size!=IV[k].length||IV[k].some(x=>!pc.has(x)))bad.push(`root ${r} position ${i+1}: notes`);if(new Set(ps).size!=ps.length)bad.push(`root ${r} position ${i+1}: repeated pitch`);if(fs.some(f=>f<0||f>22))bad.push(`root ${r} position ${i+1}: fret`);span=Math.max(span,Math.max(...fs)-Math.min(...fs))}
   if(span>5)bad.push('spans '+span+' frets');o[k]=bad}return o},[IV,TUNE,app]);
 L.check(app+': standard tuning',r._tuning);if(app=='arcade')L.check('arcade: every scale on the menu is tested here',!r._new.length,r._new.join(' '));
 for(const k in IV)if(r[k])L.check(`${app}: ${k}, 60 shapes`,!r[k].length,r[k].slice(0,3).join('; '));else if(app=='arcade')L.check(`arcade: ${k} exists`,false);
 L.check(app+': no page error',!p.errs.length,p.errs.join(' / '));await p.close()}}finally{await b.close()}};
