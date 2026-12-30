import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))  # run from anywhere; paths below are relative to this folder
# Theory cards: the app is index.html here; the build adds cloud save (keys gtc*) and serves it at cards/.
s = open('index.html', encoding='utf-8').read()
assert s.count('/*BUILDER*/') == 1
s = s.replace('/*BUILDER*/', open('builder.js', encoding='utf-8').read())  # K-076
sync = open('../shared/sync.js', encoding='utf-8').read()
import sys;sys.path.insert(0,'../shared');from fontface import style
G='<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700&display=swap">'
assert s.count(G)==1  # K-048: bundled Jost instead of Google fonts
s = s.replace(G, style(*[('Jost','jost-latin-%d-normal.woff2'%w,w) for w in (400,500,600,700)]))
assert s.count('</head>') == 1 and s.count('</body>') == 1
s = s.replace('</head>', '<script>window.CLOUD={file:"cards.json",match:/^gtc/}</script><script>' + sync + '</script></head>')
s = s.replace('</body>', '<p style="text-align:center;margin:28px 0 40px"><button type="button" onclick="CloudSave.open()" style="font:inherit;padding:10px 18px;border-radius:22px;cursor:pointer">Cloud save</button></p></body>')
os.makedirs('../../cards', exist_ok=True)
open('../../cards/index.html', 'w', encoding='utf-8').write(s)
