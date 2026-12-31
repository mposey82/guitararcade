/* ---------- K-036: every game menu leads with two easy ways in: its Journey (levels to climb) and "Surprise me" (a random
   setup at your level). All the detailed choices fold away under "Choose everything yourself". Owner 2026-12-21:
   "Overwhelming options for fret keep. Should have a randomize selection option and /or a levels to progress type option.
   Ok to have these details but should have both of those ... Check across games for same sort of thing". ---------- */
const MORE={};
const rpick=a=>a[Math.random()*a.length|0];
function surpriseSay(txt){if(!S)return;S.say='Surprise: '+txt;(S.pop=S.pop||[]).push({x:.5,y:.32,s:txt,t:3.2,d:3.2,z:17,c:'#fff6e0'})}
const SURP={
 /* scales games: a random key pair, a voice weighted toward the easier ones, a position or a route, a pattern */
 road:g=>dSurprise(g),keep:g=>dSurprise(g),gal:g=>dSurprise(g),
 blast:()=>{O.mode=Math.random()<.6?'M':'m';const K=O.mode=='m'?MINK2:MAJK;O.key=rpick(K);const ok=stage(O.key,O.mode,'open').length>2,cl=id=>(+LV[(O.key+(O.mode=='m'?'m':''))+':'+id]||0)>=20;
  /* open chords, power chords or the first triads; a cleared level opens the next one up for surprises too */const ids=STG.map(x=>x[0]).filter(id=>id!='mix'&&(id!='open'||ok));let top=Math.min(ids.length,3);while(top<ids.length&&cl(ids[top-1]))top++;O.stg=rpick(ids.slice(0,top));
  put('ga-set',O);const txt=`${O.key}${O.mode=='m'?'m':''} family, ${STG.find(x=>x[0]==O.stg)[1].toLowerCase()}`;$('#pick').hidden=true;start(GAMES.findIndex(x=>x.id=='blast')).then(()=>surpriseSay(txt))},
 moon:()=>{O.dkey=rpick(CIRC);O.dsc=rpick(MFSC);MFST=Math.random()*(Math.min(MFJ.un,MFS.length-1)+1)|0;put('ga-set',O);const txt=`${O.dkey} / ${relMin(O.dkey)}m, ${DSC[O.dsc].n}, ${MFS[MFST].n}`;$('#pick').hidden=true;start(GAMES.indexOf(MF)).then(()=>surpriseSay(txt))}};
for(const g of Object.keys(TJL))SURP[g]=tSurprise;
function dSurprise(gid){const GAL=gid=='gal',w=Math.random(),has=k=>DSC[k],E=['mpent','Mpent'].filter(has),M=['minor','major','blues'].filter(has),X=Object.keys(DSC).filter(k=>!E.includes(k)&&!M.includes(k));
 O.dkey=rpick(CIRC);O.dsc=rpick(w<.55||!M.length?E:w<.85||!X.length?M:X);const rr=Math.random();O.droute=rr<.72?String(Math.random()*5|0):rr<.88?'walk':rr<.95?'diag':'str';
 if(GAL)O.gpat=rpick(Object.keys(PSK));else O.dpat=rpick(Object.keys(PATS));put('ga-set',O);
 const where=/^\d$/.test(O.droute)?PN(O.dsc,+O.droute):{walk:'all five positions',diag:'climbing the neck',str:'along one string'}[O.droute],txt=`${O.dkey} / ${relMin(O.dkey)}m, ${DSC[O.dsc].n}, ${where}`;
 $('#pick').hidden=true;start(GAMES.findIndex(x=>x.id==gid)).then(()=>surpriseSay(txt))}
/* technique games and Lantern Catch: free play at a random level you have reached (or the next one up); nothing is recorded as a Journey round */
function tSurprise(g){const j=tjGet(g),L=TJL[g],top=Math.min(L.length-1,(j.lv||0)+1),l=L[Math.random()*(top+1)|0],saved={};if(g=='harm'){saved.hpat=O.hpat;O.hpat=rpick(['mix','along','across','both'])}for(const k in l.o){saved[k]=O[k];O[k]=l.o[k]}TJRUN={g,saved,l};$('#pick').hidden=true;
 start(GAMES.findIndex(x=>x.id==g)).then(()=>{if(!S||G.id!=g){tjRestore();return}surpriseSay(l.d+(g=='harm'?', '+{mix:'mixed',along:'along one string',across:'across the strings',both:'along and across'}[O.hpat]:''))})}
/* K-047: ONE MENU TEMPLATE for all 12 games (owner 2026-12-21: "Should at least attempt to use a template", "Yes shorter just enough to use").
   Whatever a game's own picker draws, this reshapes it into the same order:
   title, short intro (what you do with the guitar), Journey card, Surprise me, Play with, the one choice that matters,
   "Choose everything yourself" fold (Key pair, Voice/Scale, Pattern, Tempo, the rest), "How it works" fold, sticky button row.
   The intro text of each game lives here (MENU); the long rules that used to be the intro live in its How it works. */
const JSCALE='Journey: starts with the minor pentatonic, first position, at 60 BPM, in the key you choose. As notes land it raises the tempo, then changes the pattern, then moves you up the neck, joins the positions, and opens new scales and modes.';
const MENU={
 blast:{i:'Learn a key\'s chords as a family. Play each chord as it arrives, on the beat.',h:['Chords in a key belong together, so learn them as a family. A band plays along in the key, and the chords come as real progressions. Tap a shape in the key\'s list to hear it.','Journey: starts in the key you choose, with three chords at 60 BPM, and moves you on as they land: a new chord, then more speed, then a new way to play them, then the next key.']},
 road:{i:'Play each note as it reaches your car, on the beat, with the band.',h:['Play each note as it reaches your car, on the beat. Scales live in a key pair, like chords do. A band plays the key\'s progressions under you, chord tones glow, and the whole position stays in view below the road. The car speeds up as you go. The journey is shared between Night Drive and Fret Keep.',JSCALE]},
 keep:{i:'A map of your fretboard. When a bat reaches a candle, play it.',h:['Read it like tab: each floor is a string, named at its left edge, with high E on top and low E at the bottom, and the number under a candle is the fret. The candles just show every note of the scale, so you see the whole shape; you don\'t play them all. Watch the bats: each one flies to one candle and gets there on the beat. Play that string and fret as it arrives, and the whip takes it. Chord tones burn in the key colour as the band changes chords. The journey is shared between Night Drive and Fret Keep.',JSCALE]},
 gal:{i:'Play each target on its string. Mute the string you just played.',h:['String skipping. The booth is your fretboard: six rails are six strings, high E on top. A target pops up on its string, ringed to show when to hit it. Jump over the strings between and mute the one you just played, or it keeps ringing and costs you. Patterns skip a string, play octaves, or arpeggiate the chord the band is on. This game keeps its own journey.',JSCALE]},
 moon:{i:'Play each monster\'s note, strum a knight\'s chord, answer the boss\'s riff.',h:['Walk the castle in your key. Play each monster\'s note as it reaches your whip, strum the chord on a knight\'s shield, and answer the boss\'s riff. Low strings walk in as skeletons, high strings fly in as bats. Every stage is one scale position; the last climbs through all five.']},
 slide:{i:'Pick the first station, then slide to the next without picking again.',h:['Pick the first station, then slide to the next without picking again. The car rides your pitch.']},
 leg:{i:'Pick one note, then pull off or hammer on to the next. No second pick.',h:['A river of stones. Each note is a stone: a pick is a jump with a splash, a hammer-on or pull-off is a light skip with no splash. Under Technique, practise hammer-ons or pull-offs on their own, both together, then trills, then runs through a scale position: going up, pick the first note on each string and hammer the rest; coming down, pick the first note and pull off the rest. Legato strictness decides how quiet your finger\'s snap must be next to your pick.']},
 harm:{i:'Touch the string lightly over the fret, pick, lift. Each harmonic lights a star.',h:['Lay a finger lightly on the string right over the fret, pick, and lift. Each harmonic lights a star.']},
 run:{i:'Pick the note as fast as you can to run. Mute the strings to jump the gap.',h:['Pick the note as fast as you can to run. When the gap comes, mute the strings to jump.']},
 dyn:{i:'Strum soft, then loud, to set your range. Then fly the kite through the lanterns.',h:['First strum soft, then loud, so the kite learns your range. Then fly it through soft, medium and loud lanterns. Hush means mute.']}};
/* the six technique games keep the game's own one-line text (G.how) as the intro when it is short enough */
function menuHow(id){const m=MENU[id]||{},G2=GAMES.find(x=>x.id==id),own=G2&&G2.how||'',h=(m.h||[]).slice();
 if(TJL[id])h.push(`Journey: rounds of ${TJN} notes. Land 90%${TJBEAT[id]?', with half on the beat,':''} to move up a level.`);(TECHALL[id]||[]).forEach(k=>h.push(`<b>${TECH[k][0]}:</b> ${TECH[k][1]}`));return{i:m.i||own,h}}
/* reshape a menu after it is drawn */
function quickMenu(){const st=$('#pick'),w=st&&st.querySelector('.w');if(!w||w.dataset.q)return;w.dataset.q=1;const t=(w.querySelector('h1')||{}).textContent||'',G2=GAMES.find(x=>x.name==t);if(!G2||!SURP[G2.id])return;const id=G2.id,M=menuHow(id),el=(h,c,tag='div')=>{const n=document.createElement(tag);if(c)n.className=c;n.innerHTML=h;return n};
 const kids=[...w.children],h1=kids.find(n=>n.tagName=='H1'),intro=kids.find(n=>n.matches('p.soft')),jc=kids.find(n=>n.classList.contains('jc')),go=kids.find(n=>n.classList.contains('go2')),fp=kids.find(n=>n.classList.contains('fp'));
 intro.textContent=M.i;intro.classList.add('intro');
 const by=l=>kids.find(n=>n.getAttribute&&n.getAttribute('aria-label')==l);
 /* Surprise me */
 const row=el(`<button class="sur" id="sur"><b>Surprise me</b><span>${id=='blast'?'A random key and a way to play its chords, at your level':id=='moon'?'A random key, voice and stage you have opened':TJL[id]?'A random level you have reached, or the next one':'A random key, scale, position and pattern'}</span></button>`,'qk');row.querySelector('#sur').onclick=e=>{e.stopPropagation();SURP[id](id)};
 /* Play with: same label and same two words everywhere */
 let play=kids.find(n=>n.classList.contains('seg')&&n.querySelector('[data-t],[data-o="dtap"],[data-mo="dtap"]'));
 if(play){if(!play.querySelector('.sl')){play.setAttribute('aria-label','Play with');play.prepend(el('Play with','sl','span'))}const b=play.querySelectorAll('button');if(b[1])b[1].textContent='Tap, no mic'}
 /* the one choice that matters most */
 const sec=[];const add=n=>{if(n)sec.push(n)};
 if(id=='moon'){const h=kids.find(n=>n.tagName=='H2'&&/Stage/.test(n.textContent));let n=h;while(n&&n!==go){add(n);n=n.nextElementSibling}}
 else if(id=='blast'){const s=kids.find(n=>n.classList.contains('stg'));add(el('How to play it','','h2'));add(s)}
 else if(id=='harm')add(by('Pattern'));
 else if(id=='leg')add(by('Technique'));
 else if(/^(road|keep|gal|run)$/.test(id)){add(by('Where on the neck'));add(kids.find(n=>n.classList.contains('prev')))}
 /* everything else goes in the fold, in the order the game drew it (key pair, voice/scale, pattern, tempo, the rest) */
 const front=new Set([h1,intro,jc,play,go,fp,...sec]),rest=kids.filter(n=>!front.has(n)&&!n.classList.contains('or'));
 const fold=el('<summary>Choose everything yourself</summary>','more','details');if(MORE[id])fold.open=true;fold.addEventListener('toggle',()=>{MORE[id]=fold.open});fold.append(...rest);
 const how=el('<summary>How it works</summary>'+M.h.concat(fp?[fp.innerHTML]:[]).map(x=>`<p class="soft">${x}</p>`).join(''),'more how','details');
 w.replaceChildren(...[h1,intro,jc,row,play,...sec,rest.length?fold:null,M.h.length||fp?how:null,go].filter(Boolean))}
new MutationObserver(quickMenu).observe($('#pick'),{childList:true,subtree:false});

/* K-039: the owner asked for all five positions in Night Drive and Rooftop Runner; switch the shared route to it once */
try{if(!localStorage.getItem('ga-k039')){O.droute='walk';put('ga-set',O);localStorage.setItem('ga-k039','1')}}catch(e){}
