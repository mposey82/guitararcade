import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))  # run from anywhere; paths below are relative to this folder
import json,sys
sys.path.insert(0,'../shared');from fontface import style
FONTS=style(('Pixelify Sans','pixelify-sans-latin-700-normal.woff2',700),('Nunito Sans','nunito-sans-latin-400-normal.woff2',400),('Nunito Sans','nunito-sans-latin-700-normal.woff2',700))  # K-048
D=json.load(open('data.json'))
W={
0:("Pond and mill","Reed beds, stilt houses and a millwheel that has stopped. Everything here is ordinary, which is the point. It is the land you are trying to get back to.","Creatures of still water: frogs, herons, snails with bells for shells, a rat in a miller’s hat. They know one trick each, or none."),
1:("Deep forest","Full summer leaf, and not one leaf moving. The flat 7th gives the land its old, earthy dance feel, as if the trees once had a fiddle band.","Everything here grew out of the ground or lives under something that did. Most of them heal, so a slow fight gets slower."),
2:("Wind and storm","Open moor under a sky that flashes without thunder. Dorian is minor with a window open, so it sounds like weather you could walk through.","Wind, lightning and whatever runs in front of them. They are quick, and many strike twice."),
3:("Forge and fire","A city of furnaces and falling hammers. The flat 2nd sits one fret above the resting note and leans on it, like heat on the back of your neck.","Things the fire left behind: slag, soot, a tortoise with an anvil for a shell. They hit harder as they get weaker, so finish what you start."),
4:("Mountain and stone","Canyons where people shout the names of their dead and wait for the answer. Plain natural minor, because that is how people mourn.","Cut from the cliffs or living on them. Hard shells everywhere. Crack them with a diminished chord first."),
5:("Harbor and tide","Salt flats, bell buoys and a sea that has forgotten to make a noise. Dorian again, but this time with a deck rolling under it.","Wreck dwellers and deep water. Like the tide, they take something from you each time they go out."),
6:("The clockwork band","Brass streets, wound up every morning. B flat is home for real brass bands, so the marches here are straight, bright major.","A whole band with nobody in it. They are loud, and their attacks often hit everyone at once."),
8:("Sleep and dreams","Always night, always comfortable. The raised 4th keeps Lydian floating just off the floor, so nothing quite lands.","Counted sheep, a cat curled in the moon, a tapir that eats dreams. They make Tam drowsy, which costs you chords."),
9:("Snow and ice","A white land where nobody noticed the quiet at first, because snow is quiet. Natural minor again, with the warmth taken out.","Built of ice or dressed for it. Slow and tough, and some of them leave no footprints."),
10:("The masked ball","Velvet, roses and candlelight, and a dance that nobody can end. The flat 2nd of Phrygian turns from menace into flirtation.","Guests, staff and furniture. They hide behind veils and fans, so your first hit on them each round does half."),
11:("Stars and deep space","The bottom of the wheel, where sharps and flats meet. No ground, only a path and a great many stars. Lydian again, looking up instead of drifting off.","Planets, comets and things that look back. They swallow sound, and drain the meter you save for the big finish."),
12:("Living glass","Glass trees that each grew around a sound and kept it. Locrian’s resting chord is cracked, so the music never settles, however beautiful it gets.","Each one is made of glass and remembers something. Veils, reflections, and hard, clear shells."),
}
Q={'q':'name the chord','u':'say if it went up or down','i':'name the interval','h':'say if it came home'}
for d in D:
    d['th'],d['look'],d['cr']=W[d['i']]
    d['mt']=d['mt'].split('. ',1)[1]
    for m in d['ms']: m['q']=Q[m['q']]
html='''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Hollowstring field guide</title>
<meta name="claude:search" content="Illustrated field guide to the lands and creatures of Hollowstring, a pixel art guitar role-playing game. Twelve full-width sections, one per land, each with its scene, key and mode, a description, its seven chords, eight creatures with their abilities, and its boss. Buttons play each mode aloud. A bestiary or monster book.">
'''+FONTS+'''
<style>
:root{color-scheme:dark}*{box-sizing:border-box;min-width:0}html{scroll-padding-top:64px;scroll-behavior:smooth}
body{margin:0;background:#150f2c;color:#f6efe2;font:17px/1.55 "Nunito Sans","Trebuchet MS",sans-serif;overflow-x:clip}
h1,h2,h3{font-family:"Pixelify Sans","Trebuchet MS",sans-serif;line-height:1.05;margin:0;text-wrap:balance}
img{display:block;max-width:100%;image-rendering:pixelated}
header{padding:36px max(5vw,16px) 22px}.hubl{display:inline-flex;align-items:center;min-height:44px;padding:4px 14px;margin:-18px 0 10px;border-radius:22px;border:2px solid #4a3f7a;color:inherit;font-weight:700;text-decoration:none}.hubl:focus-visible{outline:3px solid #ffe27a}h1{font-size:clamp(34px,7vw,52px);color:#ffd98a}header p{max-width:62ch;margin:12px 0 0}
nav{position:sticky;top:0;z-index:2;background:#150f2c;display:flex;gap:6px;overflow-x:auto;padding:8px max(5vw,16px);scrollbar-width:none}
nav a{flex:none;display:grid;place-items:center;min-width:46px;padding:0 12px;white-space:nowrap;height:44px;border-radius:8px;background:var(--c);color:#150f2c;font-weight:700;text-decoration:none}
a:focus-visible,button:focus-visible{outline:3px solid #fff;outline-offset:2px}
section{background:color-mix(in oklab,var(--c) 17%,#120d26);padding-bottom:44px}
.sc{width:100%;height:clamp(190px,36vw,440px);object-fit:cover;object-position:30% 100%}
.in{max-width:1240px;margin:auto;padding:22px max(5vw,16px) 0}
h2{font-size:clamp(32px,5.5vw,46px);color:var(--c)}.md{font-weight:700;font-size:20px;margin:6px 0 0}
.tx{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:28px;margin-top:12px}.tx p{margin:0 0 12px;max-width:66ch}
aside{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:14px;align-items:end;align-self:start}aside img{height:150px;width:auto;max-width:170px;object-fit:contain}
aside h3,h3{font-size:22px}aside p{margin:4px 0 0}
.ch{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 14px;padding:0;list-style:none}.ch li{background:#0d0a1c;border-radius:6px;padding:4px 10px;font-weight:700}.ch .h{background:var(--c);color:#150f2c}
.bt{display:flex;flex-wrap:wrap;gap:8px}button{font:700 17px "Nunito Sans",sans-serif;min-height:46px;padding:8px 18px;border:0;border-radius:8px;background:var(--c);color:#150f2c;cursor:pointer}
.mg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin-top:26px}figure{margin:0}.mg img{width:100%;border-radius:8px}figcaption{margin-top:6px}figcaption b{color:var(--c);font-size:20px}.ms{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:22px 18px;margin:26px 0 0;padding:0;list-style:none}
.ms img{width:168px;height:148px;margin:0 auto 6px}.ms b{display:block;font-size:18px;color:var(--c)}.ms p{margin:2px 0 0;font-size:15px;line-height:1.4}.ms .wk{color:var(--w);font-weight:700}.ms .u{display:inline-block;font-size:13px;font-weight:700;background:#0d0a1c;border-radius:5px;padding:1px 8px;margin-top:4px}
@media(max-width:560px){.mg{grid-template-columns:minmax(0,1fr)}}@media(max-width:820px){.tx{grid-template-columns:minmax(0,1fr)}.ms{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style></head><body>
<header><a class="hubl" href="../">All games</a><h1>Hollowstring field guide</h1><p>Each land has a key pair and a mode. The pair is a major key and its relative minor: the same seven notes with two homes. The mode is the land’s own voice. It uses those same notes, and it sets the mood, the look, the music and what lives there. Each home has its own magic, 24 in all, called by playing its scale. Five creatures in each land are found nowhere else.</p></header>
<nav aria-label="Lands by key" id="nv"></nav><main id="m"></main>
<script>{
const D=__D__;
const $=s=>document.querySelector(s);
$('#nv').innerHTML=D.map(d=>`<a href="#land-${d.i}" style="--c:${d.c}" aria-label="${d.n}, ${d.key} major and ${d.rel} minor">${d.key} / ${d.rel}m</a>`).join('');
$('#m').innerHTML=D.map(d=>`<section id="land-${d.i}" style="--c:${d.c}"><img class="sc" src="${d.scene}" alt="${d.n}: ${d.th.toLowerCase()}, with Tam facing two of its creatures"><div class="in"><h2>${d.n}</h2><p class="md">${d.key} major / ${d.rel} minor, humming in ${d.mode}</p><div class="tx"><div><p><b>${d.th}.</b> ${d.look}</p><p>${d.cr}</p><p>${d.mt}</p><ul class="ch" aria-label="Chords in this land">${d.chords.map(c=>`<li class="${c.replace(/[m°]$/,'')==d.home?'h':''}">${c}</li>`).join('')}</ul><div class="bt"><button data-i="${d.i}">Hear ${d.mode}</button><button data-i="${d.i}" data-h="0">Home on ${d.key}</button><button data-i="${d.i}" data-h="1">Home on ${d.rel}m</button></div></div><aside><div><h3>${d.boss.n}</h3><p>The boss at the bottom of the cave.</p></div><img src="${d.boss.img}" alt="${d.boss.n}"></aside></div><div class="mg">${d.mg.map(m=>`<figure><img src="${m.img}" alt="${m.n} in battle"><figcaption><b>${m.n}</b>, the magic of ${m.k}. ${m.t}</figcaption></figure>`).join('')}</div><ul class="ms">${d.ms.map(m=>`<li><img src="${m.img}" alt=""><b>${m.n}</b><p>Level ${m.lv[0]} to ${m.lv[1]}. ${m.hp[0]} to ${m.hp[1]} hit points, ${m.at[0]} to ${m.at[1]} attack.</p><p class="wk" style="--w:${m.wk[2]}">Weak to ${m.wk[0]} (${m.wk[1]})</p><p>${m.t?m.t[0]+'. '+m.t[1]:'No tricks.'}</p><p>${m.an}: ${m.q} to parry.</p>${m.uq?'<span class="u">Only here</span>':''}</li>`).join('')}</ul></div></section>`).join('');
let A=null,G=null;const PC={C:0,'D♭':1,'C♯':1,D:2,'E♭':3,E:4,F:5,'F♯':6,G:7,'A♭':8,A:9,'A♯':10,'B♭':10,B:11},MJ=[0,2,4,5,7,9,11];
$('#m').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=D.find(x=>x.i==b.dataset.i);A=A||new(window.AudioContext||window.webkitAudioContext)();A.resume();if(G)G.gain.setTargetAtTime(0,A.currentTime,.03);G=A.createGain();G.gain.value=.5;G.connect(A.destination);
 const k=PC[d.key],h=PC[d.home],deg=MJ.findIndex(x=>(x+k)%12==h),base=48+((h+3)%12)-3,S=[...Array(8)].map((_,i)=>{const j=deg+i;return base+MJ[j%7]+12*Math.floor(j/7)-MJ[deg]}),n=(m,t,l,v)=>{const o=A.createOscillator(),g=A.createGain(),T=A.currentTime+.05+t;o.type='triangle';o.frequency.value=440*2**((m-69)/12);g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(v,T+.01);g.gain.exponentialRampToValueAtTime(.001,T+l);o.connect(g);g.connect(G);o.start(T);o.stop(T+l+.05)};
 if(b.dataset.h){const s=+b.dataset.h,K=48+((k+3)%12)-3;(s?[[5,-12],[3,-12],[4,-12],[5,-12]]:[[0,0],[3,0],[4,-12],[0,0]]).forEach(([d,o],i)=>[0,2,4].forEach((q,j)=>{const x=d+q;n(K+o+12+MJ[x%7]+12*Math.floor(x/7),i*.7+j*.03,i==3?2.6:1,.22)}));return}
 n(S[0]-12,0,5.2,.28);S.forEach((m,i)=>n(m+12,.2+i*.34,.9,.3));[0,2,4].forEach(i=>n(S[i]+12,3.1,2.4,.2))});
}</script></body></html>'''
open('../../guide/index.html','w').write(html.replace('__D__',json.dumps(D,ensure_ascii=False).replace('</','<\\/')))
