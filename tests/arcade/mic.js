// The game listens to generated recordings through Chromium's fake microphone. These are NOT a real guitar: a pass here means "not broken", not "works on the owner's guitar".
const fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process');
const PICK='That was a new pick',CASES=[ // recording, frets on the B string, technique, what the game should say
 ['pull_soft',[3,0],'1','legato'],['pull_loud',[3,0],'1','legato'],['repick_low',[3,0],'1',PICK],
 ['hammer',[3,5],'2','legato'],['repick_high',[3,5],'2',PICK],['repick_gap',[3,5],'2',PICK],['trill',[3,5,3,5,3],'3','legato'],['died',[3,0],'1','died']];
module.exports=async(L,url)=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'gawav-'));try{execFileSync('python3',[path.join(__dirname,'wavs.py'),dir]);
 {const b=await L.browser(path.join(dir,'strings.wav'));try{const p=await L.open(b,url+'arcade/');const got=await p.evaluate(async()=>{const seen=[],o=listen;listen=function(n){o(n);if(inp.note!=null&&seen[seen.length-1]!=inp.note)seen.push(inp.note)};$('#pick').hidden=true;await start(GAMES.findIndex(g=>g.id=='lamp'));S.lives=99;await new Promise(r=>setTimeout(r,21000));return seen});
   const want=[40,45,50,55,59,64],n={};want.forEach(m=>n[m]=got.filter(x=>x==m).length);const extra=got.filter(x=>!want.includes(x));
   for(const m of want)L.check('hears open string '+['E','A','D','G','B','high E'][want.indexOf(m)],n[m]>0,n[m]+' times in 2 loops');L.check('hears no other note',!extra.length,extra.join(' '));L.check('notes: no page error',!p.errs.length,p.errs.join(' / '))}finally{await b.close()}}
 {const b=await L.browser(path.join(dir,'silence.wav'));try{const p=await L.open(b,url+'arcade/');const n=await p.evaluate(async()=>{let n=0;const o=listen;listen=function(t){o(t);if(inp.onset||inp.note!=null)n++};$('#pick').hidden=true;await start(GAMES.findIndex(g=>g.id=='lamp'));await new Promise(r=>setTimeout(r,6000));return n});L.check('silence: hears nothing',n==0,n+' events')}finally{await b.close()}}
 for(const [wav,frets,mode,want,known] of CASES){const b=await L.browser(path.join(dir,wav+'.wav'));try{const p=await L.open(b,url+'arcade/');
  await p.evaluate(async([frets,mode])=>{window.LOG=[];O.leg='n';O.lmode=mode;const d=lgDone,f=lgFail;lgDone=function(s,E){LOG.push('legato');return d(s,E)};lgFail=function(s,E,m,r){LOG.push(m);return f(s,E,m,r)};
   lgNext=function(s){const seq=frets.map(f=>lgN(4,f));s.E={mode,seq,pos:[lgN(4,Math.min(...frets)),lgN(4,Math.max(...frets))],adv:4,sb:.5,dl:99,b0:s.tb,l1:'test',l2:'test',ph:0,i:0,hold:0,quiet:0,snaps:0,need:frets.length-1};s.nb=s.tb+6};
   const so=LG.step;LG.step=function(s,dt){if(s.E&&s.E.ph==0){s.E.b0=s.tb;s.E.dl=s.tb+3.5}return so.call(this,s,dt)};$('#pick').hidden=true;await start(GAMES.findIndex(g=>g.id=='leg'));S.lives=99},[frets,mode]);
  await p.waitForTimeout(60000);const log=await p.evaluate(()=>LOG),hit=log.filter(x=>x.includes(want)).length;
  L.check(`legato ${wav}: "${want}"`,log.length>=8&&hit==log.length,`${hit} of ${log.length}`+(hit<log.length?' ('+[...new Set(log.filter(x=>!x.includes(want)))].join(' | ')+')':''),known);if(known)L.check(`legato ${wav}: no worse than 1 in 3`,log.length>=8&&hit*3>=log.length,`${hit} of ${log.length}`);if(p.errs.length)L.check(wav+': no page error',false,p.errs[0])}finally{await b.close()}}
 }finally{fs.rmSync(dir,{recursive:true,force:true})}};
