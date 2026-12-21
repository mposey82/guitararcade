// Chords through the fake microphone (K-052). Generated strums, not a real guitar.
const fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process');
const SH=['Gmaj','Cmaj','Dmaj','Amaj','Emaj','Fmaj','Emin','Amin','Dmin','E5','A5'];
module.exports=async(L,url)=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'gawav-'));try{execFileSync('python3',[path.join(__dirname,'wavs.py'),dir]);
 for(const id of SH){const root=id.replace(/maj|min|5/,''),q=id.slice(root.length),b=await L.browser(path.join(dir,'ch_'+id+'.wav'));try{const p=await L.open(b,url+'arcade/');
  /* the game's own rule: the same chord accepted on 4 frames running. Every major, minor (or power) chord is offered, so a wrong one shows up too */
  const r=await p.evaluate(async([root,q])=>{const hit={},run={};let on=0,done={};const o=listen;listen=function(t){o(t);if(inp.onset){on++;for(const k in run)run[k]=0;done={}}if(!inp.chroma)return;for(const R of ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'])for(const x of q=='5'?['5']:['maj','min']){const k=R+x;run[k]=isChord(inp.chroma,R,x)?(run[k]||0)+1:0;if(run[k]==4&&!done[k]){done[k]=1;hit[k]=(hit[k]||0)+1}}};
   $('#pick').hidden=true;await start(GAMES.findIndex(g=>g.id=='lamp'));S.lives=99;await new Promise(r=>setTimeout(r,11000));return{hit,on}},[root,q]);
  const want=r.hit[id]||0,wrong=Object.entries(r.hit).filter(([k])=>k!=id);
  L.check('hears '+id,want>=3,want+' of about 4 strums');L.check('takes '+id+' for nothing else',!wrong.length,wrong.map(([k,n])=>k+' '+n).join(', '));if(p.errs.length)L.check(id+': no page error',false,p.errs[0])}finally{await b.close()}}
 /* the real game, key of G, with someone strumming nothing but G: only G chords may ever fall */
 {const b=await L.browser(path.join(dir,'ch_Gmaj.wav'));try{const p=await L.open(b,url+'arcade/');const r=await p.evaluate(async()=>{const log=[],z=zapB;zapB=function(s,t,on){log.push(t.R+t.q);return z(s,t,on)};Object.assign(O,{key:'G',mode:'M',stg:'open',tap:'0',shape:'1'});$('#pick').hidden=true;await start(0,false);const asked=new Set(),t0=performance.now();while(performance.now()-t0<45000){if(S){S.lives=99;S.ships.forEach(h=>asked.add(h.R+h.q))}await new Promise(r=>setTimeout(r,200))}return{log,asked:[...asked]}});
  L.check('Chord Blaster asked for other chords too',r.asked.length>1,r.asked.join(' '));L.check('Chord Blaster: strumming G lands G and nothing else',r.log.length>=2&&r.log.every(x=>x=='Gmaj'),r.log.join(' ')||'nothing landed');L.check('Chord Blaster: no page error',!p.errs.length,p.errs.join(' / '))}finally{await b.close()}}
 }finally{fs.rmSync(dir,{recursive:true,force:true})}};
