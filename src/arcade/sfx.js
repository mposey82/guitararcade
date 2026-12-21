/* ---------- sound effects (K-025). Owner, 2026-12-20: "add some sound effects like a laser blasting or whatever - things distinctly not the chords",
   "only after my note was recognized like on the rpg". They play only from hit(), after the game has heard you, and only above the
   guitar: every effect runs through a 2.2 kHz high-pass, and is marked as the game's own sound so it is never taken for a pick. ---------- */
O={sfx:'on',...O};if(O.smus=='bells')O.smus='between';
let FXO=null;
function fxOut(){if(!AC)return null;if(!FXO||FXO.context!==AC){let n=AC.createGain();n.gain.value=.9;const out=n;for(let k=0;k<2;k++){const f=AC.createBiquadFilter();f.type='highpass';f.frequency.value=2200;f.Q.value=.707;n.connect(f);n=f}n.connect(AC.destination);FXO=out}return FXO}
function fxTone(at,f0,f1,dur,v,type='sine'){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,at);o.frequency.exponentialRampToValueAtTime(f1,at+dur);g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(v,at+.004);g.gain.exponentialRampToValueAtTime(.0001,at+dur);o.connect(g);g.connect(fxOut());o.start(at);o.stop(at+dur+.02)}
function fxNoise(at,dur,v,hp=3000,bp=0){const s=AC.createBufferSource();s.buffer=noise();const f=AC.createBiquadFilter();f.type=bp?'bandpass':'highpass';f.frequency.value=bp||hp;f.Q.value=bp?2:.7;const g=AC.createGain();g.gain.setValueAtTime(v,at);g.gain.exponentialRampToValueAtTime(.0001,at+dur);s.connect(f);f.connect(g);g.connect(fxOut());s.start(at);s.stop(at+dur+.02)}
const FX={
 blast:at=>{fxTone(at,5200,2500,.13,.14,'sawtooth');fxTone(at+.02,6400,3000,.1,.06,'square');fxNoise(at+.05,.22,.12,3200)},          /* laser, then the ship pops */
 road:at=>{fxNoise(at,.12,.08,4000);fxTone(at+.01,3500,4200,.12,.09)},                                                            /* a bright whoosh-ping */
 keep:at=>{fxNoise(at,.05,.22,4500);fxTone(at+.01,4200,2600,.05,.06,'square')},                                                   /* the whip cracks */
 gal:at=>{fxTone(at,3100,3080,.28,.1);fxTone(at,4650,4600,.2,.05)},                                                               /* a tin target rings */
 slide:at=>{fxTone(at,2800,2800,.3,.07);fxTone(at+.08,3700,3700,.3,.06)},                                                         /* the car arrives */
 harm:at=>{for(let i=0;i<4;i++)fxTone(at+i*.04,3000+Math.random()*3000,3000+Math.random()*3000,.18,.05)},                          /* sparkle */
 run:at=>{fxTone(at,2600,3800,.12,.08)},                                                                                          /* a light hop */
 dyn:at=>{fxNoise(at,.18,.06,0,3200)},                                                                                            /* wind in the kite */
 leg:at=>{fxTone(at,2600,3800,.12,.08)},                                                                                           /* the same light hop as the runner, measured already */
 lamp:at=>{fxTone(at,3300,3300,.35,.07);fxTone(at,4400,4400,.25,.04)},
 bend:at=>{fxTone(at,2900,2900,.5,.07);fxTone(at,3870,3870,.4,.04)}};
let fxLast=0;
function sfxHit(){if(O.sfx=='off'||!AC||!G||!FX[G.id])return;const now=performance.now();if(now-fxLast<70)return;fxLast=now;try{const at=AC.currentTime+.01;FX[G.id](at);selfHits.push(now+10)}catch(e){}}
