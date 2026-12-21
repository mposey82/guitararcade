// One menu template in every game (K-047), and a top bar that holds a long score and a combo (K-028).
const ORDER=['title','intro','journey','surprise','play with','choices','everything','how','buttons'];
module.exports=async(L,url)=>{const b=await L.browser();try{for(const z of L.SIZES){const p=await L.open(b,url+'arcade/',z);const ids=await p.evaluate(()=>GAMES.map(g=>g.id));
 for(const id of ids){const m=await p.evaluate(async id=>{({road:()=>dpick('road'),keep:()=>dpick('keep'),gal:()=>dpick('gal'),moon:()=>mfPick(),blast:()=>pick()}[id]||(()=>tpick(id)))();await new Promise(r=>setTimeout(r,250));
   const w=document.querySelector('#pick .w'),kind=n=>n.tagName=='H1'?0:n.classList.contains('intro')?1:n.classList.contains('jc')?2:n.classList.contains('qk')?3:n.getAttribute('aria-label')=='Play with'?4:n.classList.contains('how')?7:n.tagName=='DETAILS'?6:n.classList.contains('go2')?8:5;
   const k=[...w.children].map(kind),it=w.querySelector('.intro'),lines=it?Math.round(it.getBoundingClientRect().height/parseFloat(getComputedStyle(it).lineHeight)):0;w.querySelectorAll('details').forEach(d=>d.open=true);
   const over=[...w.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).length;return{k,lines,over}},id);
  const sorted=m.k.every((x,i)=>!i||x>=m.k[i-1]),need=[0,1,3,7,8].every(x=>m.k.includes(x));
  L.check(`menu ${id} ${z[0]}`,sorted&&need&&m.lines<=2&&!m.over,(sorted&&need?'':m.k.map(x=>ORDER[x]).join(' > '))+(m.lines>2?` intro ${m.lines} lines`:'')+(m.over?` ${m.over} past the edge`:''));
  await p.evaluate(id=>{$('#pick').hidden=true;$('#home').inert=false;start(GAMES.findIndex(g=>g.id==id));window.AUTO=1},id);await p.waitForTimeout(1500);
  await p.evaluate(()=>{S.score=12450;S.combo=24;if(S.st)S.st.combo=24});await p.waitForTimeout(400);
  const t=await p.evaluate(()=>{const h=document.querySelector('.hud'),e=[...h.querySelectorAll('*')].filter(x=>x.getBoundingClientRect().width>0&&![...x.children].some(c=>c.getBoundingClientRect().width>0)),q=e.map(x=>x.getBoundingClientRect()),o=[];
   for(let i=0;i<q.length;i++)for(let j=i+1;j<q.length;j++)if(Math.min(q[i].right,q[j].right)-Math.max(q[i].left,q[j].left)>1&&Math.min(q[i].bottom,q[j].bottom)-Math.max(q[i].top,q[j].top)>1)o.push((e[i].textContent||e[i].tagName)+' on '+(e[j].textContent||e[j].tagName));return{o,n:q.length,right:Math.max(...q.map(x=>x.right)),w:innerWidth,shown:$('#sc').textContent}});
  L.check(`top bar ${id} ${z[0]}`,t.n>4&&+t.shown>=12450&&!t.o.length&&t.right<=t.w,`score ${t.shown}`+(t.o.length?', '+t.o.slice(0,3).join(', '):''));
  await p.evaluate(()=>{window.AUTO=0;try{leave()}catch(e){}});await p.waitForTimeout(150)}
 L.check('no page error '+z[0],!p.errs.length,p.errs.join(' / '));await p.close()}}finally{await b.close()}};
