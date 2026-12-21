/* ---------- Missions: three at a time, written from your own play. One works a weak spot, one tries something new, one stretches a skill ---------- */
const GNAME={blast:'Chord Blaster',lamp:'Lantern Catch',road:'Night Drive',keep:'Fret Keep',gal:'Neon Gallery',bend:'Bell Tower'};
let MS={act:[],done:[],n:0};try{MS={...MS,...JSON.parse(localStorage.getItem('ga-miss')||'{}')}}catch(e){}const saveM=()=>put('ga-miss',MS);
const MDEG=k=>{const[sc,st,dg]=k.split(':');return`the ${dg} on the ${STR[st]} string (${DSC[sc]?DSC[sc].n.toLowerCase():sc})`};
function mWeak(){const o=[];for(const[k,c]of Object.entries(JS.cs||{}))if(c.n>=4)o.push({g:'blast',k,r:c.h/c.n+.3*(c.ob/Math.max(1,c.h)),txt:`Land ${k.replace(/(maj|min|dim)$/,m=>({maj:'',min:'m',dim:'°'})[m])} 12 times in Chord Blaster`});
 for(const[nm,J]of[['road',JDN],['gal',JDS]])for(const[k,c]of Object.entries(J.ns||{}))if(c.n>=4)o.push({g:nm,k,r:c.h/c.n+.3*(c.ob/Math.max(1,c.h)),txt:`Land ${MDEG(k)} 12 times in ${GNAME[nm]}`});
 return o.sort((a,b)=>a.r-b.r).filter(x=>!MS.act.some(m=>m.k==x.k))[0]}
const TRY=[{g:'road',set:{dpat:'p3'},txt:'Play Night Drive in groups of three'},{g:'road',set:{dpat:'th'},txt:'Play Night Drive in thirds, skipping a note'},{g:'keep',set:{droute:'walk'},txt:'Walk all five positions in Fret Keep'},{g:'keep',set:{droute:'diag'},txt:'Climb a diagonal run in Fret Keep'},{g:'road',set:{droute:'str'},txt:'Travel along one string in Night Drive'},
 {g:'gal',set:{gpat:'oct'},txt:'Shoot octaves in Neon Gallery'},{g:'gal',set:{gpat:'arp'},txt:'Arpeggiate the band\'s chords in Neon Gallery'},{g:'blast',set:{shape:'2'},txt:'Play Chord Blaster by numbers only (I, IV, V)'},{g:'blast',set:{shape:'4'},txt:'Read Chord Blaster\'s chords from the staff'},{g:'blast',set:{bpc:'2'},txt:'Change chords every 2 beats in Chord Blaster'},
 {g:'road',set:{dsc:'dor'},txt:'Hear Dorian in Night Drive'},{g:'road',set:{dsc:'mix'},txt:'Hear Mixolydian in Night Drive'},{g:'keep',set:{dsc:'blues'},txt:'Find the blue note in Fret Keep'},{g:'lamp',set:{},txt:'Score 150 in Lantern Catch'},{g:'bend',set:{},txt:'Land 8 bends in Bell Tower'}];
function mNew(kind){const lv=1+Math.floor(MS.n/3);
 if(kind=='weak'){const w=mWeak();if(w)return{t:'weak',g:w.g,k:w.k,goal:12,p:0,txt:w.txt}}
 if(kind=='try'){const c=TRY.filter(x=>!MS.act.some(m=>m.txt==x.txt)&&!MS.done.slice(0,6).includes(x.txt));const x=c[Math.random()*c.length|0];if(x)return{t:'try',g:x.g,set:x.set,goal:x.n||(x.g=='lamp'?150:x.g=='bend'?8:1),p:0,txt:x.txt}}
 const g=['blast','road','keep','gal'][Math.random()*4|0],r=Math.random();
 if(r<.4)return{t:'beat',g,goal:8+lv*4,p:0,txt:`Land ${8+lv*4} on the beat in one ${GNAME[g]} run`};
 if(r<.7)return{t:'combo',g,goal:6+lv*3,p:0,txt:`Reach a ${6+lv*3} combo in ${GNAME[g]}`};
 if(g=='gal')return{t:'clean',g,goal:1,p:0,txt:'Finish a Neon Gallery run of 24 notes with no strings left ringing'};
 const bpm=Math.round((g=='blast'?+O.bpm:+O.dbpm)/5)*5+5;return{t:'tempo',g,goal:bpm,p:0,txt:`Finish a ${GNAME[g]} run at ${bpm} BPM or faster, with 80% landed`}}
function mFill(){let g=0;const no=new Set();while(MS.act.length<3&&g++<12){const have=MS.act.map(m=>m.t=='weak'?'weak':m.t=='try'?'try':'skill'),k=['weak','try','skill'].find(x=>!have.includes(x)&&!no.has(x))||'skill';if(k=='weak'&&!mWeak()){no.add('weak');continue}const m=mNew(k);if(!m)continue;if(MS.act.some(x=>x.txt==m.txt||(m.t!='weak'&&m.t!='try'&&x.t==m.t)))continue;MS.act.push(m)}saveM()}
/* live: a hit on a weak spot counts at once */
function mItem(k,ok){if(S&&S.demo)return;if(!ok)return;for(const m of MS.act)if(m.t=='weak'&&m.k==k&&m.p<m.goal)m.p++}
/* at the end of a run, check the rest */
function mRun(s,gid){if(!s||s.mDone||s.demo)return[];s.mDone=1;const st=s.st||{n:s.hits,h:s.hits,ob:0},acc=st.n?st.h/st.n:0,run=st.n||s.hits||0;if(run<6)return[];const got=[];
 for(const m of MS.act){if(m.p>=m.goal||m.g!=gid)continue;
  if(m.t=='beat')m.p=Math.max(m.p,st.ob||0);else if(m.t=='combo')m.p=Math.max(m.p,s.mc||0);
  else if(m.t=='tempo'){if(acc>=.8&&run>=16&&(s.bpm||0)>=m.goal)m.p=m.goal}
  else if(m.t=='clean'){if(run>=24&&!(st.rg>0)&&acc>=.7)m.p=1}
  else if(m.t=='try'){if(gid=='lamp'){m.p=Math.max(m.p,s.score)}else if(gid=='bend'){m.p=Math.max(m.p,s.hits)}else if(/^(slide|harm|run|dyn|leg)$/.test(gid)){m.p=Math.max(m.p,s.st.h)}else if(Object.entries(m.set).every(([k,v])=>String(O[k])==String(v)||k=='dpat'&&s.pat==v||k=='gpat'&&s.pat==v||k=='droute'&&s.route==v)&&acc>=.6)m.p=1}}
 for(const m of[...MS.act])if(m.p>=m.goal){got.push(m.txt);MS.act=MS.act.filter(x=>x!==m);MS.done=[m.txt,...MS.done].slice(0,40);MS.n++}
 mFill();if(got.length)mToast(got);return got}
function mToast(L){let el=$('#mtoast');if(!el){el=document.createElement('div');el.id='mtoast';el.setAttribute('role','status');document.body.appendChild(el)}el.innerHTML=L.map(t=>`<p><b>Mission done</b> ${t}</p>`).join('');el.hidden=false;clearTimeout(el.tm);el.tm=setTimeout(()=>el.hidden=true,4200)}
/* open the right game with the mission's settings ready */
function mGo(i){const m=MS.act[i];if(!m)return;if(m.set)Object.assign(O,m.set);put('ga-set',O);const gi=GAMES.findIndex(g=>g.id==m.g);if(m.g=='blast')pick();else if(/^(road|keep|gal)$/.test(m.g))dpick(m.g);else start(gi)}
function mUI(){mFill();const el=$('#miss');if(!el)return;el.innerHTML=`<h2>Missions</h2><p class="soft">Written from how you play: one works your weakest spot, one tries something new, one stretches a skill. ${MS.n?`${MS.n} done so far.`:''}</p><div class="ml">${MS.act.map((m,i)=>`<div class="mi"><span class="mg">${GNAME[m.g]}</span><b>${m.txt}</b><span class="mb"><i style="width:${Math.round(100*Math.min(1,m.p/m.goal))}%"></i></span><span class="soft">${m.t=='try'&&m.goal==1||m.t=='tempo'||m.t=='clean'?(m.p>=m.goal?'Done':'Not yet'):`${Math.min(m.p,m.goal)} of ${m.goal}`}</span><button data-mi="${i}">Play</button></div>`).join('')}</div>`;el.onclick=e=>{const b=e.target.closest('[data-mi]');if(b)mGo(+b.dataset.mi)}}
