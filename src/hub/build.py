import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))  # run from anywhere; paths below are relative to this folder
import base64
d=lambda p:base64.b64encode(open(p,'rb').read()).decode()
L='https://mposey82.github.io/guitararcade/'
items=[('Guitar arcade','#e8437a','arc','Ten games and a tuner: Chord Blaster (with power chords), Night Drive, Fret Keep, Neon Gallery, Lantern Catch, Bell Tower, Cable Line, Star Chimes, Rooftop Runner and Kite Night. A band plays in your key, Missions and Journeys pick what to practise, and your real guitar is the controller.',[('Play with your guitar',L+'arcade/'),('Play by tapping','https://claude.ai/artifact/6FeLFWgYV6a1j4jQoHrAYY')],'Tapping works for Chord Blaster, Night Drive, Fret Keep and Neon Gallery. The technique games (bends, slides, harmonics, tremolo, dynamics) and Lantern Catch need the microphone.'),
('Hollowstring','#2f9a8a','rpg','A JRPG on the circle of fifths. Twelve lands, twelve spell families, and chord progressions as combos.',[('Play with your guitar',L+'hollowstring/'),('Play by tapping','https://claude.ai/artifact/D77kAeHu7C2EHw442x8Tqc'),('Field guide',L+'guide/')],'Each version keeps its own save. Use a save code to move between them.'),
('Guitar theory cards','#17649a','card','Spaced repetition for scales, chords, the circle of fifths and ear training, with pattern drills and quick games.',[('Open the cards','https://claude.ai/artifact/EoP4ysFE7Yzubi6a8Rzuwo')],'Opens in Claude and saves to your account.')]
h='''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Guitar games</title>
<meta name="claude:search" content="Launcher page that links to three guitar practice games: a microphone-controlled mini-game arcade, a pixel art role-playing game and a set of spaced repetition theory cards. Three large picture panels on a dark purple page, each with play buttons. A home page or game menu.">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="theme-color" content="#150d2b">
<style>@font-face{font-family:Silkscreen;src:url(data:font/woff2;base64,%s) format("woff2");font-weight:700}
*{box-sizing:border-box;min-width:0}html{color-scheme:dark}body{margin:0;background:#150d2b;color:#fff6e0;font:17px/1.45 "Trebuchet MS",Verdana,sans-serif}
main{max-width:1180px;margin:auto;padding:26px 16px 40px}h1,h2{font-family:Silkscreen,"Trebuchet MS",sans-serif;letter-spacing:-.04em;line-height:1.05;margin:0}h1{font-size:clamp(34px,9vw,60px);color:#ffe27a;text-shadow:0 4px 0 #a8305a;text-align:center;margin-bottom:26px}h2{font-size:25px}
.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%%,330px),1fr));gap:24px}article{display:flex;flex-direction:column;background:var(--c);border-radius:14px;overflow:hidden}img{display:block;width:100%%;aspect-ratio:3/2;object-fit:cover;object-position:top}
div.t{padding:16px 18px 20px;display:flex;flex-direction:column;gap:8px;flex:1}p{margin:0}.s{font-size:15px}.a{display:flex;flex-wrap:wrap;gap:8px;margin-top:auto;padding-top:8px}
a{display:inline-flex;align-items:center;min-height:48px;padding:8px 18px;border-radius:8px;background:#fff6e0;color:#1d1238;font-weight:700;text-decoration:none}a+a{background:#150d2b;color:#fff6e0}a:hover{text-decoration:underline}:focus-visible{outline:3px solid #7df0ff;outline-offset:3px}</style></head><body><main><h1>Guitar games</h1><div class="g">'''%d('../shared/fonts/silkscreen-latin-700-normal.woff2')
for n,c,i,t,ls,s in items:
    c={'#e8437a':'#b02a5c','#2f9a8a':'#1c655c','#17649a':'#17649a'}[c]
    h+=f'<article style="--c:{c}"><img alt="" src="data:image/jpeg;base64,{d("img/cap_"+i+".jpg")}"><div class="t"><h2>{n}</h2><p>{t}</p><p class="s">{s}</p><div class="a">'+''.join(f'<a href="{u}">{l}</a>' for l,u in ls)+'</div></div></article>'
open('../../index.html','w').write(h+'</div></main></body></html>\n')
