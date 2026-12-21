// The built-in bot plays every game for 12 s. It must score, so a game that starts but never gives you a note fails.
module.exports=async(L,url)=>{const b=await L.browser();try{const p0=await L.open(b,url+'arcade/'),ids=await p0.evaluate(()=>GAMES.map(g=>g.id));await p0.close();
 for(const id of ids){const p=await L.open(b,url+'arcade/');await p.evaluate(id=>{window.AUTO=1;$('#pick').hidden=true;start(GAMES.findIndex(g=>g.id==id))},id);await p.waitForTimeout(12000);
  const r=await p.evaluate(()=>({score:S?S.score:0,lives:S?S.lives:0}));L.check('bot '+id,r.score>0&&!p.errs.length,`score ${r.score}, ${r.lives} hearts`+(p.errs.length?' '+p.errs[0]:''));await p.close()}}finally{await b.close()}};
