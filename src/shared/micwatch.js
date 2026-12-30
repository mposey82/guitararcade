/* ---------- K-061: a call, another app or a lost headset can take the microphone away in the middle of a game. Then: say so, stop the clocks (MICOUT), and open it again, by itself if the phone allows it, else with a tap ---------- */
(function(){
let cur=null,open=null,busy=false,bar=null;window.MICOUT=false;
const dead=()=>cur&&cur.getAudioTracks().every(t=>t.readyState=='ended'||t._gone),show=v=>{window.MICOUT=v;if(v&&!bar){bar=document.createElement('button');bar.className='micout';bar.innerHTML='<b>The microphone stopped.</b> Tap to turn it on again.';bar.addEventListener('click',e=>{e.stopPropagation();again()});document.body.append(bar)}else if(!v&&bar){bar.remove();bar=null}};
async function again(){if(busy||!open)return;busy=true;const was=cur;try{await open()}catch(e){}busy=false;show(cur===was&&dead())}
const gone=t=>{t._gone=1;if(!dead())return;show(true);if(window.onMicOut)onMicOut();if(!document.hidden)again()};
window.MicWatch=(str,reopen)=>{cur=str;open=reopen;show(false);for(const t of str.getAudioTracks())t.addEventListener('ended',()=>{if(cur===str)gone(t)})};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&cur&&dead()&&cur.getAudioTracks().some(t=>t._gone))again()});
const css=document.createElement('style');css.textContent='.micout{position:fixed;left:50%;top:calc(8px + env(safe-area-inset-top));transform:translateX(-50%);z-index:120;width:min(420px,calc(100vw - 24px));min-height:52px;padding:8px 16px;border:3px solid #ff5a4a;border-radius:12px;background:#1a1236;color:#fff6e0;font:500 16px/1.3 system-ui,sans-serif}';document.head.append(css);
})();
