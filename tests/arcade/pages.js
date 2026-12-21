// All five pages open at both phone sizes with no error, nothing past the right edge, and nothing loaded from another site.
module.exports=async(L,url)=>{const b=await L.browser();try{for(const pg of ['','arcade/','hollowstring/','guide/','cards/'])for(const z of L.SIZES){const p=await L.open(b,url+pg,z),n=(pg||'hub')+' '+z[0];
 const wide=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
 L.check(n,!p.errs.length&&wide<=0&&!p.hosts.size,[p.errs.join(' / '),wide>0?`scrolls ${wide}px sideways`:'',[...p.hosts].join(' ')].filter(Boolean).join('; '));await p.close()}}finally{await b.close()}};
