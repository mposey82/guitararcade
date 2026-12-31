import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))  # run from anywhere; paths below are relative to this folder
import re
o=open('base.html').read()
def r(a,b,n=1):
    global o; assert o.count(a)==n,(o.count(a),a[:90]); o=o.replace(a,b)
rp=open('../vendor/rpg4.html').read().split('\n')
ls=o.split('\n')
for pre in ['const TPL=','function isChord(']:
    i=next(k for k,l in enumerate(ls) if l.startswith(pre));j=next(k for k,l in enumerate(rp) if l.startswith(pre))
    ls[i]=rp[j]
    if pre[0]=='f': ls[i+1]=rp[j+1]; print(rp[j+1][:200])
o='\n'.join(ls)
r("/* ---------- games ---------- */",open('fam.js').read()+"/* ---------- games ---------- */")
r("let O={pace:'1.4',","let O={key:'G',mode:'M',stg:'open',tap:'0',pace:'1.4',")
r("{'1':'Show the shape','0':'Names only'}","{'1':'Name, number and shape','0':'Name only','2':'Number in the key only (I, ii, V)','3':'Shape only','4':'Notes on a staff'}")
r("['chords','Chords to blast'","['chords','Free mix chords'")
# shape diagrams: slide the window up the neck and label the first fret
i=o.index("function shape(c,fr,x,y,u){");j=o.index("const laneY=")
o=o[:i]+"""function shape(c,fr,x,y,u){const p=fr.filter(f=>f),hi=Math.max(...p,0),o=hi>4?Math.min(...p)-1:0,w=u*5;c.fillStyle='#0d1a33d0';c.strokeStyle='#6fe3ff';c.lineWidth=2;c.beginPath();c.rect(x-u*(o?1.75:1.1),y-u*1.6,w+u*(o?2.85:2.2),u*6.7);c.fill();c.stroke();c.fillStyle='#9fe9ff';for(let i=0;i<6;i++)c.fillRect(x+i*u-.75,y,1.5+(5-i)*.2,u*4.4);for(let i=0;i<5;i++)c.fillRect(x-1,y+i*u*1.1-(i||o?.75:2),w+2,i||o?1.5:4);
 if(o)tx(c,o+1,x-u*1.05,y+u*.55,u*(o>8?1:1.2),'#ffffff','center',null);const lo=Math.min(...p),bar=p.length>3&&fr.filter(f=>f==lo).length>1&&!fr.includes(0)?fr.map((f,i)=>f==lo?i:-1).filter(i=>i>=0):0;if(bar){c.fillStyle='#ffe27a';c.beginPath();c.roundRect(x+bar[0]*u-u*.4,y+(lo-o-.5)*u*1.1-u*.36,(bar[bar.length-1]-bar[0])*u+u*.8,u*.72,u*.36);c.fill()}
 fr.forEach((f,i)=>{if(f){c.fillStyle='#ffe27a';c.beginPath();c.arc(x+i*u,y+(f-o-.5)*u*1.1,u*.44,0,7);c.fill()}else tx(c,f==null?'×':'○',x+i*u,y-u*.82,u*1.15,f==null?'#ff8a94':'#ffffff','center',null)})}
"""+o[j:]
# the game itself
r("make:()=>({ships:[],next:.2,beams:[],kick:0})","make:()=>({ships:[],next:.2,beams:[],kick:0,grp:stage(O.key,O.mode,O.stg)})")
r("{const p=POOL().filter(([R,q])=>!s.ships.some(h=>h.R==R)&&!(s.last==R+q));const[R,q,t]=p[Math.random()*p.length|0],xs=","{const C=nextShip(s),xs=")
r("s.last=R+q;s.ships.push({R,q,fr:sh(t),x:","s.last=C.R+C.q;s.ships.push({...C,x:")
r("const cap=s.hits<6?1:s.hits<16?2:3;if(s.next<=0&&s.ships","const cap=s.drill||walks(O.stg)?1:s.hits<6?1:s.hits<16?2:3;if(s.next<=0&&s.ships")
r("for(const h of s.ships)h.y+=dt*.8/pace(13,5,s);","for(const h of s.ships)if(s.drill)h.y+=(.3-h.y)*Math.min(1,dt*2.5);else h.y+=dt*.8/pace(s.tap?9:13,s.tap?3.5:5,s);")
r("if(t&&s.n>=4)zap(s,t);","if(t&&s.n>=4){if(t.bass){const b=bass();t.off=b!=null&&Math.abs(b-t.bass)>.6}zap(s,t)}")
r("s.say=cname(h.R,h.q)+' got through'","s.say=(h.rn?h.rn+', ':'')+cname(h.R,h.q)+' got through'")
i=o.index("s.say='Hit: '+cname(t.R,t.q);");print(o[i-40:i+260])
r("s.say='Hit: '+cname(t.R,t.q);","s.say=t.off?`Right chord. This shape has the ${t.tag.split(' ')[0]} lowest`:`${cname(t.R,t.q)}${t.rn?', the '+t.rn:''}`;")
r("tx(c,cname(h.R,h.q),x,y+q*2,z*(h.q=='maj'||h.q=='min'?1:.85),'#fffaf0');if(O.shape=='1'){","const SH=O.shape,bare=SH=='3'||SH=='4',tl=SH=='2'?(h.rn||(s.tap?'?':cname(h.R,h.q))):bare?'':s.tap?(s.n2%2&&h.rn&&SH!='1'?h.rn:SH=='1'?'?':h.rn||'?'):cname(h.R,h.q);if(tl)tx(c,tl,x,y+q*2,z*(h.q=='maj'||h.q=='min'?1:.85),'#fffaf0');if(s.tap&&O.shape=='1'&&h.rn)tx(c,h.rn,x,y-q*21,z*.8,'#ffe27a');if(!s.tap&&SH=='1'&&h.rn&&n<3)tx(c,h.rn+(h.tag&&h.tag!='open'?' · '+h.tag:''),x,y-q*23,Math.max(13,z*.5),'#ffe27a');if(SH=='4')staffDraw(c,h,x,y+q*24,q,W);if(SH=='1'||SH=='3'){")
r("x-u*2.5,y+q*25+u*1.8,u)","x-u*2.5,y+q*27+u*1.8,u)")
r("s.on(sh(OPENC.find(o=>o[0]==t.R&&o[1]==t.q)[2]).map(","s.on(t.fr.map(")
r(":'Listening');tx(c,t,W/2",":s.tap?'Tap its name':'Listening');tx(c,t,W/2")
r("so open this page in Safari or Chrome.'","so use the downloaded file in Chrome on a computer, or pick Tap, no mic in Chord Blaster.'")
# starting, leaving, ending
r("async function start(i){if(!an&&!await mic()){$('#off').scrollIntoView({block:'center'});return}G=GAMES[i];S=fresh(G);","async function start(i,drill){const tp=!i&&O.tap=='1';if(!tp&&!an&&!await mic()){$('#pick').hidden=true;$('#home').inert=false;$('#off').scrollIntoView({block:'center'});return}$('#pick').hidden=true;if(!i)LAST=drill;G=GAMES[i];S=fresh(G);S.drill=!!drill;S.tap=tp;")
r("S.count=3;$('#play').hidden=false;","S.count=drill?.01:3;$('#play').hidden=false;pads();")
r("function leave(){G=S=null;","function leave(){const b=G&&G.id=='blast';if(b&&S.hits&&!S.over)keepLv();G=S=null;$('#pads').hidden=true;")
r("lock=null}tiles()}","lock=null}tiles();if(b)pick()}")
r("let lock=null;","let lock=null,LAST=false;const keepLv=()=>{if(S.drill)return;const k=lvk();if(S.hits>(+LV[k]||0)){LV[k]=S.hits;put('ga-fam',LV)}};")
r("S.over=true;$('#end')","S.over=true;$('#pads').hidden=true;const fb2=G.id=='blast';if(fb2)keepLv();$('#end')")
r("`Your best is ${b}.`}</p>","`Your best is ${b}.`}${fb2&&O.stg!='mix'?(S.hits>=20?' Level cleared.':` ${20-S.hits} more hits would clear this level.`):''}</p>") if "`Your best is ${b}.`}</p>" in o else r("` Your best is ${b}.`}</p>","` Your best is ${b}.`}${fb2&&O.stg!='mix'?(S.hits>=20?' Level cleared.':` Land 20 to clear this level.`):''}</p>")
r("""<button id="bk">All games</button>""","""<button id="bk">${fb2?'Pick a level':'All games'}</button>""")
r("$('#ag').onclick=()=>start(GAMES.indexOf(G));","$('#ag').onclick=()=>start(GAMES.indexOf(G),false);")
r("if(b)start(+b.dataset.g)}","if(b)+b.dataset.g?start(+b.dataset.g):pick()}")
r("if(G&&e.key=='Escape')leave()","if(e.key=='Escape'){if(G)leave();else if(!$('#pick').hidden)$('#px').click()}")
r('<canvas id="cv"></canvas>','<canvas id="cv"></canvas><div id="pads" hidden></div>')
r('<script>\n/* ---------- music theory','<div id="pick" hidden></div>\n<script>\n/* ---------- music theory')
r("if(paused&&!an){","if(paused&&!an&&!S.tap){")
r("if(G)pause(true)}","if(G&&!S.tap)pause(true)}")
r("how:'Strum the chord on a ship to shoot it down.'","how:'Pick a key and learn its chords, from open shapes to triads and barres.'")
r("[hidden]{display:none!important}","""#pick{position:fixed;inset:0;background:#150d2b;overflow:auto;-webkit-overflow-scrolling:touch}#pick h1{font-size:clamp(28px,8vw,44px);line-height:1;letter-spacing:-.04em;color:#ffe27a;margin:20px 0 8px}#pick h2{margin-top:24px}
#pick [aria-pressed=true]{background:#ffe27a;color:#2c1448}#pick [aria-pressed=true] span,#pick [aria-pressed=true] em{color:#4a2a5a}.seg,.keys{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.seg button{min-width:110px;font-weight:700}.keys button{flex:1 1 52px;padding:6px 4px;font-weight:800;font-size:19px}
.stg{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:8px}.stg button{display:grid;gap:2px;align-content:start;text-align:left;padding:10px 14px}.stg b{font-size:18px}.stg span{color:#cdbff0;font-size:15px;line-height:1.35}.stg em{font-style:normal;font-size:15px;color:#8ff0b8;font-weight:700}.stg button:disabled{opacity:.6;cursor:default}
.fam p{margin:14px 0 4px}.fam b{font-size:22px;color:#ffe27a}.shs{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px}.shb{flex:none;width:124px;padding:8px 6px;display:grid;justify-items:center;gap:4px;background:#2a1b54;font-size:14px;line-height:1.2}
.go2{position:sticky;bottom:0;background:#150d2b;display:flex;flex-wrap:wrap;gap:8px;align-items:end;padding:12px 0 max(14px,env(safe-area-inset-bottom));margin-top:16px;border-top:3px solid #3a2870}.go2 .go{flex:1}
#pads{display:grid;grid-template-columns:repeat(auto-fit,minmax(78px,1fr));gap:8px;padding:10px;background:#2a1b54;border-top:4px solid #0c0719}#pads button{min-height:56px;font-weight:800;font-size:20px;padding:4px}
[hidden]{display:none!important}""")
r("tiles();hero(1);if(document.fonts",open('beat.js').read()+"\ntiles();hero(1);if(document.fonts")
r("if(sh>gate*1.3&&sh>env*1.7&&now-lastOn>90){","if(sh>gate*1.3&&sh>env*1.7&&now-lastOn>90&&!(window.selfHit&&selfHit(now))){")
r('<button id="pz">Pause</button>','<span id="bpmw" hidden><button id="bm" aria-label="Slower">−</button><b id="bp"></b><button id="bpl" aria-label="Faster">+</button></span><button id="pz">Pause</button>')
r("S.count=drill?.01:3;","S.count=drill||!i?.01:3;$('#play').style.setProperty('--key',keyCol());")
r("$('#pz').textContent='Pause';awake();","$('#pz').textContent='Pause';awake();hudB();")
r("function pause(v){paused=v;","function pause(v){paused=v;if(BM)BM.gain.setTargetAtTime(v?.0001:.7,AC.currentTime,.05);")
r("function leave(){","function leave(){bandOff();JSTART=false;")
r("function finish(){","function finish(){bandOff();")
r("if(h){strum(h.fr);zap(S,h)}","if(h){strum(h.fr);S.bt?zapB(S,h,performance.now()):zap(S,h)}")
r("$('#qt').onclick=leave;","$('#qt').onclick=leave;$('#bm').onclick=()=>{if(S&&S.bt){S.bpm=Math.max(40,S.bpm-5);if(!S.jn){O.bpm=String(S.bpm);put('ga-set',O)}hudB()}};$('#bpl').onclick=()=>{if(S&&S.bt){S.bpm=Math.min(220,S.bpm+5);if(!S.jn){O.bpm=String(S.bpm);put('ga-set',O)}hudB()}};")
r("st.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;","st.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(xtra(b,d))return;")
r("st.innerHTML=`<div class=\"w\"><h1>Chord Blaster</h1><p class=\"soft\">Chords in a key belong together, so learn them as a family. Pick a key, then how to play it.</p>","st.style.setProperty('--key',keyCol());st.innerHTML=`<div class=\"w\"><h1>Chord Blaster</h1><p class=\"soft\">Chords in a key belong together, so learn them as a family. A band plays along in the key, and the chords come as real progressions.</p>${journeyUI()}")
r('<button data-m="M" aria-pressed="${O.mode!=\'m\'}">Major</button><button data-m="m" aria-pressed="${O.mode==\'m\'}">Minor</button>','<button data-m="M" aria-pressed="${O.mode!=\'m\'}">Major home</button><button data-m="m" aria-pressed="${O.mode==\'m\'}">Minor home</button>')
r('${K.map(k=>`<button data-k="${k}" aria-pressed="${k==O.key}">','${K.map(k=>`<button data-k="${k}" style="--kc:${KCOL[relMaj(k,O.mode)]}" aria-pressed="${k==O.key}">')
r("<h2>${mix?'Free mix':`${O.key} ${O.mode=='m'?'minor':'major'}`}</h2>","<h2>${mix?'Free mix':`<span class=\"pp\">${O.mode=='m'?`${relMaj(O.key,'m')} / ${O.key}m`:`${O.key} / ${relMin(O.key)}m`}</span> counting from ${O.key}${O.mode=='m'?'m':''}`}</h2>")
r('<p><b>${cname(a[0].R,a[0].q)}</b>','<p><b>${cname(a[0].R,a[0].q)}</b>${/^i$/i.test(a[0].rn||\'\')?\' <i class="hm">home</i>\':\'\'}')
r('<div class="go2"><button class="go" id="pb">Blast</button>','${mix?\'\':rhythmUI()}<div class="go2"><button class="go" id="pb">Blast</button>')
r("[hidden]{display:none!important}",""".pp{display:inline-block;background:var(--key,#ffe27a);color:#2c1448;border-radius:8px;padding:2px 10px;font-weight:800}#pick [aria-pressed=true]{background:var(--key,#ffe27a)}.keys button{border-bottom:5px solid var(--kc)}
.jc{display:flex;gap:14px;align-items:center;justify-content:space-between;flex-wrap:wrap;background:#2a1b54;border:3px solid #3d2f6e;border-radius:14px;padding:14px 16px;margin:14px 0}.jc>div:first-child{display:grid;gap:6px;flex:1 1 260px}.jc b{font-size:24px;color:var(--k)}.jc .pp{background:var(--k)}.jcs,.jr{display:flex;flex-wrap:wrap;gap:5px}.jcs i{font-style:normal;background:#150d2b;border-radius:6px;padding:2px 8px;font-weight:700}.jr i{font-style:normal;font-size:13px;min-width:30px;text-align:center;border-radius:5px;padding:1px 4px;background:#3a2870}.jr .up{background:#2f8f6a}.jr .dn{background:#8a3a4a}.jb{display:grid;gap:8px}.jb .go{min-width:150px;font-size:20px}h2.or{margin-top:22px}
.seg .sl{flex:1 0 100%;color:#cdbff0;font-size:15px;margin-bottom:-4px}.bpv{min-width:5.5em;text-align:center;align-self:center;font-size:20px;color:var(--key,#ffe27a)}.hm{font-style:normal;font-size:13px;background:var(--key,#ffe27a);color:#2c1448;border-radius:5px;padding:1px 6px;vertical-align:middle}
.sync{background:#2a1b54;border:3px solid var(--key);border-radius:12px;padding:12px 16px;margin:12px 0}.sync .go{min-width:200px;min-height:80px;font-size:24px}
#bpmw{display:flex;align-items:center;gap:4px}#bpmw b{font-size:16px;color:var(--key,#ffe27a);min-width:4.6em;text-align:center}#bpmw button{min-width:42px;padding:2px 8px;font-size:20px}
.jg{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0}#end .jg{display:flex;flex-wrap:wrap;justify-content:center}#end .jg div{flex:0 1 auto;min-width:74px}#end .row{justify-content:center}.jg div{display:grid;background:#2a1b54;border-radius:10px;padding:8px;text-align:center}.jg b{font-size:28px;color:var(--key,#ffe27a)}.jg span{font-size:14px;color:#cdbff0}
#play.good{--rc:#5fe08f}#play.part{--rc:#ffd04a}#play.bad{--rc:#ff5a4a}
#play.good .hud,#play.part .hud,#play.bad .hud{border-bottom-color:var(--rc);box-shadow:0 3px 0 0 var(--rc),0 8px 22px -4px var(--rc);animation:rimT .3s ease-out}
#play.good #pads,#play.part #pads,#play.bad #pads{border-top-color:var(--rc);box-shadow:0 -3px 0 0 var(--rc),0 -8px 22px -4px var(--rc);animation:rimB .3s ease-out}
@keyframes rimT{from{box-shadow:0 8px 0 0 var(--rc),0 14px 36px 4px var(--rc)}}@keyframes rimB{from{box-shadow:0 -8px 0 0 var(--rc),0 -14px 36px 4px var(--rc)}}
@media (prefers-reduced-motion:reduce){#play .hud,#play #pads{animation:none!important}}
#pz,#qt{min-width:44px;font-size:18px}#pads{gap:6px;padding:8px}#pads button{min-height:48px;font-size:19px}#bpmw b{white-space:nowrap}
@media (max-width:480px){.hud{gap:6px;padding:5px 8px}.hud b{font-size:24px}#li{gap:2px}#li i{width:12px;height:14px}#bpmw{gap:2px}#bpmw b{font-size:14px;min-width:3.7em}#bpmw button{min-width:36px;padding:2px 4px}.hud button{padding:4px 8px}}
#pads.dv{display:block;padding:6px 10px 8px}
.fb{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:3px 0;max-width:520px;margin:0 auto}
.fb .c{height:15px;display:flex;align-items:center;justify-content:center;background:linear-gradient(#8a7cc0,#8a7cc0) center/100% 1.5px no-repeat;border:0;border-right:2px solid #5a4e8c;padding:0;margin:0;min-height:0;min-width:0;border-radius:0;box-shadow:none}
.fb .c b{width:15px;height:15px;border-radius:50%;background:#e6ecff;color:#1b1238;font-size:9px;font-weight:800;display:grid;place-items:center;line-height:1}
.fb .c b.r{background:var(--key,#ffe27a)}
.fb .c.nx b{box-shadow:0 0 0 3px #150d2b,0 0 0 5px var(--key,#ffe27a);transform:scale(1.2)}
.fb .c.hit b{animation:dh .4s ease-out}@keyframes dh{from{box-shadow:0 0 0 9px var(--key,#ffe27a)}}
.fb em{font-style:normal;font-size:10px;color:#9a8fc8;text-align:center;line-height:12px}
.fb.tap .c{height:26px}.fb.tap .c b{width:24px;height:24px;font-size:11px}.fb.tap button.c:active b{transform:scale(.9)}
.prev{display:grid;gap:10px;margin:8px 0 14px;background:#1e1440;border-radius:10px;padding:10px}.prev .soft{font-size:13px}.prev .fb .c{height:20px}.prev .fb .c b{width:19px;height:19px;font-size:10px}
@media (prefers-reduced-motion:reduce){.fb .c.hit b{animation:none}}
.prev .fb{width:100%}#bp::after{content:' bpm';font-size:10px;font-weight:600;opacity:.8}@media (max-width:480px){.hud #hd{font-size:16px}#bpmw b{min-width:3.2em}}
/* K-028: score and hearts sit together; on a phone the hearts stack under the score, the buttons never shrink, only the combo gives way */
#hl{display:flex;align-items:center;gap:12px;flex:none}.hud>button,#bpmw,#bpmw button{flex-shrink:0}.hud #hd{min-width:0;overflow:hidden;white-space:nowrap}
@media (max-width:480px){#hl{flex-direction:column;align-items:flex-start;gap:3px}.hud b#sc{font-size:22px}#li i{width:11px;height:12px}.hud{gap:6px}}
#pads .fb button.c{min-height:0;font-size:inherit;padding:0;height:15px}#pads .fb.tap button.c{height:26px}
.miss{margin:6px 0 22px}.miss h2{margin-bottom:4px}.ml{display:grid;gap:10px}.mi{display:grid;grid-template-columns:1fr auto;gap:4px 12px;align-items:center;background:#2a1b54;border-radius:12px;padding:10px 14px;border-left:5px solid var(--key,#ffe27a)}
.mi .mg{grid-column:1/-1;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#cdbff0}.mi b{font-size:17px;line-height:1.3}.mi .mb{grid-column:1;height:8px;background:#ffffff1a;border-radius:4px;overflow:hidden}.mi .mb i{display:block;height:100%;background:var(--key,#ffe27a)}.mi .soft{grid-column:1;font-size:13px}.mi button{grid-column:2;grid-row:2/5;min-width:84px}
#mtoast{position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 70px);transform:translateX(-50%);z-index:50;background:#2a1b54;border:3px solid #ffe27a;border-radius:12px;padding:8px 16px;max-width:92vw;box-shadow:0 8px 30px #0008}#mtoast p{margin:4px 0}#mtoast b{color:#ffe27a;margin-right:6px}
[hidden]{display:none!important}""")
r("s.score+=p;s.good=true;return'+'+p}","s.score+=p;s.good=true;rimK&&rimK('good');return'+'+p}")
r("s.lives--;s.shake=.35;s.good=false};","s.lives--;s.shake=.35;s.good=false;rimK&&rimK('bad')};")
r("tx(c,t,W/2,H-20,19,s.good?'#8ff0b8':'#fff6e0')","tx(c,t,W/2,H-20,19,'#fff6e0')")
r("$('#pz').textContent=v?'Resume':'Pause'}","$('#pz').textContent=v?'▶':'❚❚';$('#pz').setAttribute('aria-label',v?'Resume':'Pause')}")
r('<button id="pz">Pause</button><button id="qt">Quit</button>','<button id="pz" aria-label="Pause">❚❚</button><button id="qt" aria-label="Quit">✕</button>')
r("s.combo=0;s.good=false;const b=rank(inp.chroma)[0].t;s.say='Sounded closest","s.combo=0;s.good=false;rimK&&rimK('bad');const b=rank(inp.chroma)[0].t;s.say='Sounded closest")
r("S.count=drill||!i?.01:3;","rimK&&rimK(null);S.count=drill||!i?.01:3;")
r("$('#pz').textContent='Pause';","$('#pz').textContent='❚❚';$('#pz').setAttribute('aria-label','Pause');")
r("tiles();hero(1);if(document.fonts",open('drive.js').read()+"\n"+open('keep.js').read()+"\n"+open('gal.js').read()+"\n"+open('miss.js').read()+"\n"+open('tech.js').read()+"\n"+open('legato.js').read()+"\n"+open('demo.js').read()+"\n"+open('sfx.js').read()+"\n"+open('tjourney.js').read()+"\n"+open('hear.js').read()+"\n"+open('moonart.js').read()+"\n"+open('moonpix.js').read()+"\n"+open('hunter.js').read()+"\n"+open('runart.js').read()+"\n"+open('keepart.js').read()+"\n"+open('moon.js').read()+"\n"+open('quick.js').read()+"\n"+open('techtip.js').read()+"\ntiles();hero(1);if(document.fonts")
r("const X=.3,sp=.7/2.9;","const X=.3,sp=.7/2.9*(s.spk||1);")
r("lite(g,r?'#ff5a6a':'#8fd8ff',x,y,18,.6);g.drawImage(orb(r?'#f0506a':'#e6ecff')","lite(g,r?DK():'#8fd8ff',x,y,18,.6);g.drawImage(orb(r?DK():'#e6ecff')")
r("F(g,lx-1,h*.12,3,h*.74,'#ffe27a');lite(g,'#ffe27a'","F(g,lx-1,h*.12,3,h*.74,DK());lite(g,DK()")
r("tx(c,a.f,x,laneY(a.s,H),15*q*.9,mod(OPEN[a.s]+a.f-O.root,12)==0?'#fff':'#1b1238','center',null)","tx(c,dLab(a),x,laneY(a.s,H),15*q*.9,'#1b1238','center',null)")
r("const tp=!i&&O.tap=='1';","const tp=!i&&O.tap=='1'||/^(road|keep|gal)$/.test(GAMES[i].id)&&O.dtap=='1';")
r("S.count=drill||!i?.01:3;","S.count=drill||!i||/^(road|keep|gal|slide|harm|run|dyn)$/.test(GAMES[i].id)?.01:3;")
r("function pads(){const el=$('#pads');","function pads(){const el=$('#pads');if(G&&/^(road|keep|gal)$/.test(G.id)){el.hidden=true;return}el.classList.remove('dv');")
r("function pick(){","function pick(){window.PICKER=null;")
r("setTimeout(()=>{if(!$('#pick').hidden)pick()},2600)","setTimeout(()=>{if(!$('#pick').hidden)(window.PICKER||pick)()},2600)")
r("if(!BM||s!==S||!G||G.id!='blast'||!s.bt)return;","if(!BM||s!==S||!G||(G.id!='blast'&&!/^(road|keep|gal|slide|harm|run|dyn)$/.test(G.id))||!s.bt)return;")
r("const on=G&&G.id=='blast'&&S&&!S.drill;","const on=G&&S&&(G.id=='blast'&&!S.drill||/^(road|keep|gal|slide|harm|run|dyn)$/.test(G.id)&&(S.dr||S.ti));")
r("if(b)+b.dataset.g?start(+b.dataset.g):pick()};","if(b){const gi=+b.dataset.g;gi==0?pick():/^(road|keep|gal)$/.test(GAMES[gi].id)?dpick(GAMES[gi].id):start(gi)}};")
r("$('#set').innerHTML=SETS.map(","$('#set').innerHTML=SETS.filter(x=>!['root','scale','box'].includes(x[0])).map(")
r('<div class="tiles" id="tiles"></div>','<section class="miss" id="miss"></section><div class="tiles" id="tiles"></div>')
r("function tiles(){","function tiles(){if(window.mUI)mUI();")
r("const hit=(s,n=10)=>{s.hits++;s.combo++;","const hit=(s,n=10)=>{s.hits++;s.combo++;s.mc=Math.max(s.mc||0,s.combo);s.dd=(s.dd||0)+1;")
r("miss=s=>{s.combo=0;","miss=s=>{s.dd=Math.max(0,(s.dd||0)-3);s.combo=0;")
r("pace=(a,b,s)=>Math.max(b,a*.94**(s.hits/5))*O.pace","pace=(a,b,s)=>Math.max(b,a*.94**((s.dd||0)/5))*O.pace")
r("function finish(){bandOff();","function finish(){bandOff();if(G&&S)mRun(S,G.id);")
r("function leave(){bandOff();","function leave(){bandOff();if(G&&S&&!S.over)mRun(S,G.id);")
r("function isChord(c,root,q){","function isChord(c,root,q){if(q=='5')return isPow(c,root);")
# K-019 Journeys for Lantern Catch, Bell Tower and the technique games
r("dpick(GAMES[gi].id):start(gi)}};","dpick(GAMES[gi].id):TJL[GAMES[gi].id]?tpick(GAMES[gi].id):start(gi)}};")
r("miss=s=>{s.dd=Math.max(0,(s.dd||0)-3);","miss=s=>{s.mi=(s.mi||0)+1;s.dd=Math.max(0,(s.dd||0)-3);")
r("function leave(){bandOff();","function leave(){tjRestore();bandOff();")
r("const[c,W,H]=ctxOf(cv);G.draw(c,S,W,H);if(S.count>0)","tjTick(S);const[c,W,H]=ctxOf(cv);G.draw(c,S,W,H);if(S.count>0)")
r("i+(Math.random()<.5?1:2)*","i+(TJRUN&&TJRUN.l.far==1?1:Math.random()<.5?1:2)*")
r("s.last6=[...s.last6,ok?1:0].slice(-6);if(s.last6.length==6){","s.last6=[...s.last6,ok?1:0].slice(-6);if(s.last6.length==6&&!s.jn){")
# K-022 Moonfall Castle
r("TJL[GAMES[gi].id]?tpick(GAMES[gi].id):start(gi)}};","GAMES[gi].id=='moon'?mfPick():TJL[GAMES[gi].id]?tpick(GAMES[gi].id):start(gi)}};")
r("(G.id!='blast'&&!/^(road|keep|gal|slide|harm|run|dyn)$/.test(G.id))||!s.bt)return;","(G.id!='blast'&&!/^(road|keep|gal|slide|harm|run|dyn|moon|leg)$/.test(G.id))||!s.bt)return;")
r("/^(road|keep|gal|slide|harm|run|dyn)$/.test(GAMES[i].id)?.01:3;","/^(road|keep|gal|slide|harm|run|dyn|moon|leg)$/.test(GAMES[i].id)?.01:3;")
r("/^(road|keep|gal|slide|harm|run|dyn)$/.test(G.id)&&(S.dr||S.ti)","/^(road|keep|gal|slide|harm|run|dyn|moon|leg)$/.test(G.id)&&(S.dr||S.ti)")
r("if(G&&/^(road|keep|gal)$/.test(G.id)){el.hidden=true;return}","if(G&&/^(road|keep|gal|moon)$/.test(G.id)){el.hidden=true;return}")
r("/^(road|keep|gal)$/.test(GAMES[i].id)&&O.dtap=='1'","/^(road|keep|gal|moon)$/.test(GAMES[i].id)&&O.dtap=='1'")
r("if(!G||G.id!='road'||!S||!S.dr){return}","if(!G||(G.id!='road'&&G.id!='moon')||!S||!S.dr){return}")
r("function dPlay(s,m,onT){","function dPlay(s,m,onT){if(s.mPlay&&s.mPlay(m,onT))return;")
r("rimK(ob?'good':'part');if(s.kind=='gal'){gHit(s,c,ob,p)}","rimK(ob?'good':'part');if(s.kind=='moon'){mfNoteHit(s,c,ob,p)}else if(s.kind=='gal'){gHit(s,c,ob,p)}")
r("if(s.endN&&s.si>=s.endN&&!s.N.length&&!s.over)dEnd(s)","if(s.endN&&s.si>=s.endN&&!s.N.length&&!s.over&&s.kind!='moon')dEnd(s)")
# K-030 Lantern Catch: hear a new note under a ringing string; a faster climb
r("let cnt=0,cand=null,held=null,env=0,lastOn=0,silent=0,lost=0;","let cnt=0,cand=null,held=null,env=0,lastOn=0,silent=0,lost=0,xd=0,xc=null,xn=0;\n/* K-030: the correlation at one note's period; a new note under a string still ringing shows up here when the plain detector hears a blur */\nfunction nsdfAt(b,sr,m){const n=b.length>>1,r=sr/2,T=r/(440*2**((m-69)/12));if(T>n*2/3||T<3)return 0;let mean=0;const x=new Float32Array(n);for(let i=0;i<n;i++)mean+=x[i]=(b[2*i]+b[2*i+1])/2;mean/=n;for(let i=0;i<n;i++)x[i]-=mean;let best=0;for(let t=Math.floor(T)-1;t<=Math.ceil(T)+1;t++){let a=0,q=0;for(let i=0;i<n-t;i++){a+=x[i]*x[i+t];q+=x[i]*x[i]+x[i+t]*x[i+t]}best=Math.max(best,q?2*a/q:0)}return best}\nfunction xHear(){const L=window.EXPECT&&EXPECT();if(!L||!L.length||(inp.note!=null&&L.includes(inp.note)))return;const sr=AC.sampleRate;let bm=null,bv=0,sv=0;for(const m of new Set(L)){const v=nsdfAt(tb,sr,m);if(v>bv){sv=bv;bv=v;bm=m}else if(v>sv)sv=v}\n if(bm!=null&&bv>=.6&&bv-sv>=.25&&nsdfAt(tb,sr,bm+12)<bv-.15&&Math.max(nsdfAt(tb,sr,bm-1),nsdfAt(tb,sr,bm+1))<bv-.05){if(xc===bm)xn++;else{xc=bm;xn=1}if(xn>=2){xd=1;held=bm;inp.note=bm}}else{xc=null;xn=0}}")
r("inp.onset=true;lastOn=now;cnt=0;held=null}","inp.onset=true;lastOn=now;cnt=0;held=null;xd=0;xc=null;xn=0}")
r("if(cnt>=3&&r!==held){held=r;inp.note=r}}else if(++lost>5){inp.midi=null;cand=null;cnt=0;if(rms<gate)held=null}","if(cnt>=3&&r!==held){held=r;inp.note=r}}else if(++lost>5){inp.midi=null;cand=null;cnt=0;if(rms<gate)held=null}if(!xd&&inp.since<.6&&rms>gate&&window.EXPECT)xHear();")
r("step(s,dt){s.next-=dt;const cap=s.hits<8?1:s.hits<20?2:3;","step(s,dt){s.next-=dt;const cap=s.hits<5?1:s.hits<14?2:3;")
r("s.L.push(a);s.next=1.4}for(const a of s.L)a.x-=dt/pace(9,3.5,s);","s.L.push(a);s.next=Math.max(.55,1.3*.95**((s.dd||0)/3))}for(const a of s.L)a.x-=dt/(Math.max(2.4,6.5*.92**((s.dd||0)/3))*O.pace);")
# K-034 Hollowstring at the top of the arcade (owner 2026-12-21: "put Hollowstring on same launch page as the others? Put on top it's my fav so far")
import base64 as _b64
_hj=_b64.b64encode(open('img/hollow.jpg','rb').read()).decode()
r('<h1>Guitar arcade</h1></div>','<h1>Guitar arcade</h1><a class="hubl" href="../">All games</a></div><a class="feat" href="../hollowstring/"><img alt="" src="data:image/jpeg;base64,'+_hj+'"><span><b>Hollowstring</b><small>A JRPG on the circle of fifths. Twelve lands, twelve spell families, and chord progressions as combos.</small><i>Play</i></span></a>')
# K-036 quick ways in on every menu
r("</head>","<style>.tt{width:min(420px,calc(100vw - 32px));border:3px solid #3d2f6e;border-radius:16px;background:#2a1b54;color:#fff6e0;padding:20px}.tt::backdrop{background:#150d2bd9}.tt .ttn{margin:0;color:#c9bde8;font-size:14px}.tt h2{margin:10px 0 4px;color:#ffe27a;font-size:26px}.tt p{margin:0 0 8px;font-size:17px;line-height:1.45}.tt .go{width:100%;min-height:48px;margin-top:12px}</style></head>")
r("</head>","<style>.qk{margin:14px 0}.sur{display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:100%;text-align:left;padding:12px 16px;border-radius:12px;background:#2a1f4a;border:2px solid #3d2f6e;color:#fff6e0}.sur b{font-size:18px}.sur span{font-size:14px;opacity:.85}details.more{margin:16px 0;border-top:1px solid #ffffff22;padding-top:8px}details.more>summary{cursor:pointer;list-style:none;padding:12px 4px;font-weight:700;font-size:16px;color:#e0d6ff;min-height:44px}details.more>summary::-webkit-details-marker{display:none}details.more>summary::before{content:'\\25B8  '}details.more[open]>summary::before{content:'\\25BE  '}</style></head>")
r("</head>","<style>.hubl{position:absolute;left:12px;bottom:10px;display:inline-flex;align-items:center;min-height:44px;padding:4px 14px;border-radius:22px;background:#150d2bcc;border:2px solid #3d2f6e;color:#fff6e0;font:700 15px/1 \"Trebuchet MS\",Verdana,sans-serif;text-decoration:none}.hubl:focus-visible{outline:3px solid #ffe27a}.feat{display:flex;gap:14px;align-items:center;margin:0 0 18px;padding:10px;border-radius:14px;background:#1c655c;color:#fff6e0;text-decoration:none;border:2px solid #2f9a8a}.feat img{width:42%;max-width:220px;aspect-ratio:3/2;object-fit:cover;border-radius:8px;image-rendering:pixelated}.feat span{display:flex;flex-direction:column;gap:4px;flex:1}.feat b{font-size:22px}.feat small{font-size:14px;opacity:.9}.feat i{font-style:normal;align-self:flex-start;margin-top:4px;padding:8px 16px;border-radius:8px;background:#fff6e0;color:#1d1238;font-weight:700}.feat:focus-visible{outline:3px solid #ffe27a}</style></head>")
r("</head>","<script>window.CLOUD={file:'arcade.json',match:/^ga-/}</script><script>"+open('../shared/sync.js').read()+open('../shared/rec.js').read()+open('../shared/micwatch.js').read()+"</script></head>")
r('<h2 style="margin-top:38px">Settings</h2><section class="set" id="set"></section>','<h2 style="margin-top:38px">Settings</h2><section class="set" id="set"></section><h2 style="margin-top:30px">Cloud save</h2><section id="cloud"></section><h2 style="margin-top:30px">Record a session</h2><section id="rec"></section>')
r("tiles();hero(1);if(document.fonts","if(window.CloudSave)CloudSave.panel($('#cloud'));if(window.Rec)Rec.panel($('#rec'));tiles();hero(1);if(document.fonts")
r("const tp=!i&&O.tap=='1'||","const tp=window.DEMOF||!i&&O.tap=='1'||")
r("const b=+B[G.id]||0,n=S.score>b;if(n){","const b=+B[G.id]||0,n=S.score>b&&!S.demo;if(n){")
r("const fb2=G.id=='blast';if(fb2)keepLv();","const fb2=G.id=='blast';if(fb2&&!S.demo)keepLv();if(S.demo){$('#demo').hidden=true;window.AUTO=0}")
r("JSTART=false;const b=G&&G.id=='blast';if(b&&S.hits&&!S.over)keepLv();","JSTART=false;const dm=S&&S.demo?GAMES.indexOf(G):-1;const b=G&&G.id=='blast'&&dm<0;if(b&&S.hits&&!S.over)keepLv();$('#demo').hidden=true;window.AUTO=0;")
r("tiles();if(b)pick()}","tiles();if(b)pick();if(dm>=0)setTimeout(()=>{const c=document.querySelector(`[data-w=\"${dm}\"]`);if(c)c.focus()},0)}")
r("$('#tiles').innerHTML=GAMES.map((g,i)=>`<button class=\"cab\"","$('#tiles').innerHTML=GAMES.map((g,i)=>`<div class=\"cabw\"><button class=\"cab\"")
r("<em>${B[g.id]?'Best: '+(+B[g.id]):'No score yet'}</em></span></button>`).join('')","<em>${B[g.id]?'Best: '+(+B[g.id]):'No score yet'}</em></span></button><button class=\"watch\" data-w=\"${i}\" aria-label=\"Watch ${g.name} play itself\">▶ Watch a demo</button></div>`).join('')")
r("$('#tiles').onclick=e=>{const b=e.target.closest('[data-g]');","$('#tiles').onclick=e=>{const w=e.target.closest('[data-w]');if(w){demo(+w.dataset.w);return}const b=e.target.closest('[data-g]');")
r('<div id="pads" hidden>','<div id="demo" hidden role="status"><span>Demo: <b></b> · not saved</span><button id="dstop">Stop</button></div><div id="pads" hidden>')
r("[hidden]{display:none!important}",".cabw{display:flex;flex-direction:column;gap:6px}.cabw .cab{margin:8px 8px 4px}.watch{align-self:center;min-height:44px;padding:6px 16px;font-size:15px;background:transparent;border:2px solid #4a3e7a;color:#cdbff0;border-radius:22px}.watch:hover,.watch:focus-visible{border-color:var(--key,#ffe27a);color:#fff6e0}#demo{position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 118px);z-index:30;display:flex;align-items:center;gap:10px;background:#231a46ee;border:2px solid #ffe27a;border-radius:24px;padding:3px 4px 3px 14px;font-size:14px;white-space:nowrap;max-width:94vw}#demo span{overflow:hidden;text-overflow:ellipsis}#demo button{min-height:36px;padding:2px 14px}\n[hidden]{display:none!important}")
r("s.tap?'Tap its name':'Listening'","s.demo?'Demo':s.tap?(G&&G.id=='blast'?'Tap its name':'Tap the note'):'Listening'")
# K-016 UI scan fixes
r("if(!T&&s.ring>0)tx(c,'In tune!',W*(px+pw/2),H*.5,Math.min(34,W*.075),'#8ff0b8');","if(!T&&s.ring>0)tx(c,'In tune!',W*(px+pw/2),H*.5,Math.min(34,W*.075),'#fff6e0');")
r("['pace','Speed',","['pace','Speed (Lantern, Bell, practice)',")
r("['chords','Free mix chords',","['chords','Chord Blaster free mix',")
r("['shape','Chord shapes',","['shape','Chord Blaster shows',")
r("['neck','Frets up to',","['neck','Lantern Catch: frets up to',")
r("['bend','Bends',","['bend','Bell Tower: bends',")
r("$('#pz').setAttribute('aria-label','Pause');awake();hudB();$('#pz').focus()}","$('#pz').setAttribute('aria-label','Pause');awake();hudB();if(window.KB)$('#pz').focus()}")
r("let fc=false,lastCh=0;","let fc=false,lastCh=0;addEventListener('keydown',()=>window.KB=1,true);addEventListener('pointerdown',()=>window.KB=0,true);")
r(".fb em{font-style:normal;font-size:10px;",".fb em{font-style:normal;font-size:12px;")
r(".fb .c{height:15px;",".fb .c{height:18px;")
r(".fb .c b{width:15px;height:15px;border-radius:50%;background:#e6ecff;color:#1b1238;font-size:9px;",".fb .c b{width:18px;height:18px;border-radius:50%;background:#e6ecff;color:#1b1238;font-size:12px;")
r(".fb.tap .c{height:26px}.fb.tap .c b{width:24px;height:24px;font-size:11px}",".fb.tap .c{height:24px}.fb.tap .c b{width:22px;height:22px;font-size:13px}")
r("#pads .fb.tap button.c{height:26px}","#pads .fb.tap button.c{height:24px}#pads.dv .fb.tap{gap:2px 0}#pads.dv{padding:4px 10px 6px}")
r(".prev .fb .c{height:20px}.prev .fb .c b{width:19px;height:19px;font-size:10px}",".prev .fb .c{height:22px}.prev .fb .c b{width:21px;height:21px;font-size:12px}")
r("#pads .fb button.c{min-height:0;font-size:inherit;padding:0;height:15px}","#pads .fb button.c{min-height:0;font-size:inherit;padding:0;height:18px}")
r("function finish(){bandOff();","function finish(){bandOff();riffEnd();")
r("s.score+=p;s.good=true;rimK&&rimK('good');return'+'+p}","s.score+=p;s.good=true;rimK&&rimK('good');if(s===S&&window.sfxHit)sfxHit();return'+'+p}")
r("['bend','Bell Tower: bends',","['sfx','Sound effects',{on:'On',off:'Off'}],['bend','Bell Tower: bends',")
r('<div id="demo" hidden role="status">','<div id="pshow" hidden role="group" aria-label="Each chord shows"><span>Each chord shows</span><div></div></div><div id="demo" hidden role="status">')
r("function pause(v){paused=v;","function pause(v){paused=v;pShow();")
r("[hidden]{display:none!important}","#pshow{position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 74px);z-index:31;width:min(94vw,520px);background:#231a46f2;border:2px solid #4a3e7a;border-radius:14px;padding:10px 12px}#pshow>span{display:block;font-weight:700;margin-bottom:8px}#pshow>div{display:flex;flex-wrap:wrap;gap:6px}#pshow button{min-height:40px;padding:4px 10px;font-size:15px}#pshow button[aria-pressed=true]{background:#ffe27a;color:#2c1448}\n[hidden]{display:none!important}")
# K-043 Stepping Stones: how hard each onset was, so a pull-off's snap can be told from a new pick
r("lost=0,xd=0,xc=null,xn=0;","lost=0,xd=0,xc=null,xn=0,onE=0,onP=0,onN=0;")
r("function listen(now){inp.note=null;inp.onset=false;","function listen(now){inp.note=null;inp.onset=false;inp.onDone=false;")
r("if(sh>gate*1.3&&sh>env*1.7&&now-lastOn>90&&!(window.selfHit&&selfHit(now))){","inp.sh=sh;if(onN>0){onP=Math.max(onP,sh);if(--onN==0){inp.onK=onP;inp.onDone=true}}/* K-043: the strength of an onset = the loudest short-window level (sh, the last 512 samples) in its first four frames, so a pull-off or hammer-on can be compared with the pick that started the note; inp.onDone is true once, on the frame it is known */\nif(sh>gate*1.3&&sh>env*1.7&&now-lastOn>90&&!(window.selfHit&&selfHit(now))){onE=env;onP=sh;onN=4;")
r("&&inp.since<.6&&rms>gate&&window.EXPECT)xHear();","&&inp.since<(G&&G.id=='leg'?3:.6)&&rms>gate&&window.EXPECT)xHear();")
r("const KEEP=['note','midi','onset','chroma','since'];","const KEEP=['note','midi','onset','chroma','since','onDone','onK','sh'];")
r("function botStep(g,s,dt){const o=KEEP.map(k=>inp[k]);inp.note=null;inp.onset=false;","function botStep(g,s,dt){const o=KEEP.map(k=>inp[k]);inp.note=null;inp.onset=false;inp.onDone=false;")
# K-066: a real note swells for about 0.1 s, and the loudness rule took that for a second pick; so within 0.2 s only a new attack (hfJump) counts, or a level that fell by 8 dB and came back.
# K-063: a strum was heard only if it was 1.7 times louder than what still rang, so strums in a row were missed. A pick's attack also jumps in the high
# frequencies. The pitch path is filtered (K-024), so this listens to the raw mic (ar), and not just after a sound of the game's own (selfHits), which jumps
# there too: then only the old rule counts. Left out: Stepping Stones, Cable Line and Bell Tower, where a finger noise taken for a pick is marked wrong.
r("s.connect(af);tb=new","s.connect(af);ar=AC.createAnalyser();ar.fftSize=2048;s.connect(ar);hfL=[];tb=new")
r("function listen(now){","""let ar=null,hfL=[],hiS=0,loS=0,dipd=false;const hfB=new Float32Array(2048);
function hfJump(now){if(!ar)return 0;ar.getFloatTimeDomainData(hfB);let h=0;/* the loudest quarter of the last 43 ms, so a slow frame can't skip a pick */for(let k=0;k<4;k++){let e=0;for(let i=k*512+2;i<k*512+512;i++){const v=hfB[i]-2*hfB[i-1]+hfB[i-2];e+=v*v}h=Math.max(h,e)}h=Math.sqrt(h/510);hfL=hfL.filter(q=>now-q[0]<130);const lo=hfL.length>1?Math.min(...hfL.map(q=>q[1])):h;hfL.push([now,h]);
 const j=selfHits.some(t=>now-t>-30&&now-t<230)?0:h/Math.max(3e-5,lo);inp.hj=j;/* K-049: Stepping Stones reads it to tell a pick from a pull-off */return !G||paused||/^(leg|slide|bend)$/.test(G.id)?0:j}
function listen(now){""")
r("if(sh>gate*1.3&&sh>env*1.7&&now-lastOn>90&&!(window.selfHit&&selfHit(now))){onE","const hj=hfJump(now);if(loS<hiS*.4)dipd=true;if(sh>hiS){hiS=sh;loS=sh}else loS=Math.min(loS,sh);if(sh>gate*1.3&&now-lastOn>90&&(sh>env*1.7&&(now-lastOn>200||dipd)||hj>5&&now-lastOn>(G.id=='run'?90:150))&&!(window.selfHit&&selfHit(now))){hfL=[];hiS=loS=sh;dipd=false;onE")
# K-066: read the chord a quarter second after the strum, not .16 s. The false second count used to delay it by .1 s, and sooner a real Am was read as A
r("inp.since>.16&&inp.since<2.5","inp.since>.25&&inp.since<2.5")
open('../../arcade/index.html','w').write(o)
