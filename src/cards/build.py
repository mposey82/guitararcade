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
s = s.replace('</head>', '<script>window.CLOUD={file:"cards.json",match:/^gtc/,join:function(k,a,b){if(k!="gtc1")return;var A=JSON.parse(a),B=JSON.parse(b),pick=function(x,y){var o={},i;x=x||{};y=y||{};Object.keys(Object.assign({},x,y)).sort().forEach(function(i){o[i]=!y[i]||x[i]&&+x[i].t>=+y[i].t?x[i]:y[i]});return o},s=B.set&&(!A.set||+B.set.t>+A.set.t)?B.set:A.set,g=A.game||{t:0,b:{}},h=B.game||{t:0,b:{}},r=+(s||{}).resetAt||0,m={};[g,h].forEach(function(z){if(+z.t>r)for(var i in z.b||{})m[i]=Math.max(m[i]||0,+z.b[i]||0)});return JSON.stringify({cards:pick(A.cards,B.cards),days:pick(A.days,B.days),set:s,game:{t:Math.max(+g.t||0,+h.t||0),b:m}})}}</script><script>' + sync + '</script></head>')
s = s.replace('</body>', '<p style="text-align:center;margin:28px 0 40px"><button type="button" onclick="CloudSave.open()" style="font:inherit;padding:10px 18px;border-radius:22px;cursor:pointer">Cloud save</button></p></body>')
os.makedirs('../../cards', exist_ok=True)
open('../../cards/index.html', 'w', encoding='utf-8').write(s)
