/* ---------- demo: watch a game play itself. No mic, and nothing it does is saved (scores, levels, missions, stats) ---------- */
let DEMOT=null;
function demo(i){window.DEMOF=1;start(i,false).then(()=>{window.DEMOF=0;if(!S)return;S.demo=1;window.AUTO=1;const d=$('#demo');d.hidden=false;d.querySelector('b').textContent=GAMES[i].name;clearTimeout(DEMOT);DEMOT=setTimeout(stopDemo,45000)})}
function stopDemo(){clearTimeout(DEMOT);if(!S||!S.demo)return;window.AUTO=0;$('#demo').hidden=true;leave()}
document.addEventListener('click',e=>{if(e.target.id=='dstop')stopDemo()});
