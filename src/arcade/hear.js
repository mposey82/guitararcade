/* ---------- K-030: which notes the game is waiting for, so the listener can find a new note under a string still ringing ---------- */
window.EXPECT=()=>{if(!G||!S||S.tap||paused||S.over)return null;
 if(G.id=='lamp')return(S.L||[]).filter(a=>a.x<1.03).map(a=>OPEN[a.s]+a.f);
 if(G.id=='leg'){const E=S.E;return E&&E.ph<2?[E.ph==0?E.seq[0].m:E.seq[Math.min(E.i,E.seq.length-1)].m]:null}
 if(/^(road|keep|gal|moon)$/.test(G.id)&&S.N){if(S.boss){const b=S.boss,e=b.ph=='resp'&&b.riff&&b.riff[b.got];return e?[e.m]:null}return S.N.filter(a=>!a.ok&&Math.abs(a.t)<.45).map(a=>a.m)}
 return null};
