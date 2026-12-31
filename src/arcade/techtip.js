/* ---------- K-051 (owner 2026-12-21: "I don't even know what a trill is" ... "Yes good idea"): the first time a technique comes up, say what it is in one line, before the count-in.
   Every way into a round goes through start(), so one wrapper covers menus, Journeys, missions and Surprise me. Seen techniques are saved in ga-tech, so cloud save carries them to other devices. ---------- */
const TECH={
 pull:['Pull-off','Pick a fretted note, then pull that finger off, slightly sideways, so the lower note sounds without a new pick.'],
 hammer:['Hammer-on','Pick a note, then snap another finger down on a higher fret so it sounds without a new pick.'],
 trill:['Trill','Pick once, then hammer on and pull off between the same two notes, over and over.'],
 legrun:['Legato run','Play along a scale but pick only the first note on each string. Your fretting hand sounds the rest.'],
 bend:['Bend','Push the string across the fretboard with your fretting finger until the note rises. A half step sounds one fret higher, a whole step two.'],
 slide:['Slide','Pick a note, keep the finger pressed down, and move it along the string to the next fret.'],
 harm:['Harmonic','Touch the string lightly right over the metal fret without pressing down, pick, then lift off. It rings like a bell.'],
 trem:['Tremolo picking','Pick one note again and again, fast and even. Keep the motion small and the wrist loose.'],
 mute:['Muting','Rest your hand lightly on the strings to stop them ringing.'],
 dyn:['Dynamics','How softly or loudly you play. Change how hard you strum, not the volume knob.'],
 skip:['String skipping','Jump over a string on the way to the next note, and stop the last one ringing as you go.'],
 oct:['Octave','The same note, higher or lower: both have the same name.'],
 arp:['Arpeggio','A chord played one note at a time instead of strummed.'],
 power:['Power chord','Just two notes, the root and its fifth, with the root again an octave higher. Three strings, one shape that slides anywhere. Strum only those three.']};
let TSEEN={};try{TSEEN=JSON.parse(localStorage.getItem('ga-tech')||'{}')||{}}catch(e){}
/* the techniques the round about to start will ask for */
function techOf(id){return({leg:{1:['pull'],2:['hammer','pull'],3:['trill'],4:['legrun'],5:['hammer']}[O.lmode||'1'],bend:['bend'],slide:['slide'],harm:['harm'],run:['trem','mute'],dyn:['dyn','mute'],
 gal:[{oct:'oct',arp:'arp'}[DSTART&&JD.jn?JD.jn.pat:O.gpat]||'skip'],blast:O.stg=='pow'?['power']:[]})[id]||[]}
/* every technique a game can ask for, for its How it works fold */
const TECHALL={leg:['pull','hammer','trill','legrun'],bend:['bend'],slide:['slide'],harm:['harm'],run:['trem','mute'],dyn:['dyn','mute'],gal:['skip','oct','arp'],blast:['power']};
function techShow(ks){return new Promise(ok=>{const d=document.createElement('dialog');d.className='tt';d.setAttribute('aria-labelledby','tth');
 d.innerHTML=`<p class="ttn" id="tth">New technique${ks.length>1?'s':''}</p>${ks.map(k=>`<h2>${TECH[k][0]}</h2><p>${TECH[k][1]}</p>`).join('')}<button class="go" autofocus>Got it, play</button>`;
 d.querySelector('button').onclick=()=>d.close();d.addEventListener('close',()=>{d.remove();ks.forEach(k=>TSEEN[k]=1);put('ga-tech',TSEEN);ok()});document.body.append(d);d.showModal()})}
const start0=start;let TTOPEN=false;
start=async function(i,drill){if(TTOPEN)return;if(!window.DEMOF&&!window.AUTO&&!window.NOTIPS){const ks=techOf(GAMES[i].id).filter(k=>!TSEEN[k]);if(ks.length){TTOPEN=true;try{await techShow(ks)}finally{TTOPEN=false}}}return start0(i,drill)};
