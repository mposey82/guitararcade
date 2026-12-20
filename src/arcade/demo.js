/* ---------- demo: watch a game play itself. No mic, and nothing it does is saved (scores, levels, missions, stats) ---------- */
let DEMOT=null;
function demo(i){window.DEMOF=1;start(i,false).then(()=>{window.DEMOF=0;if(!S)return;S.demo=1;window.AUTO=1;const d=$('#demo');d.hidden=false;d.querySelector('b').textContent=GAMES[i].name;clearTimeout(DEMOT);DEMOT=setTimeout(stopDemo,45000)})}
function stopDemo(){clearTimeout(DEMOT);if(!S||!S.demo)return;window.AUTO=0;$('#demo').hidden=true;leave()}
document.addEventListener('click',e=>{if(e.target.id=='dstop')stopDemo()});
/* K-026: while Chord Blaster is paused, choose what each chord shows; the same setting as the menu and the home Settings */
const SHOWS=[['1','Name, number and shape'],['0','Name only'],['2','Number in the key'],['3','Shape only'],['4','Notes on a staff']];
function pShow(){const el=$('#pshow');if(!el)return;const on=paused&&G&&G.id=='blast'&&S&&!S.over&&!S.demo;el.hidden=!on;if(!on)return;el.querySelector('div').innerHTML=SHOWS.map(([v,t])=>`<button data-sh="${v}" aria-pressed="${O.shape==v}">${t}</button>`).join('')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sh]');if(!b)return;O.shape=b.dataset.sh;put('ga-set',O);const sel=document.getElementById('o-shape');if(sel)sel.value=O.shape;pShow()});
