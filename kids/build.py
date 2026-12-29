#!/usr/bin/env python3
"""Turns a game made in Claude into its website version.
Usage: python3 build.py SOURCE_DIR   (SOURCE_DIR holds one folder per game, e.g. ant-size/index.html)
Adds the home screen files, offline cache and local 3D library."""
import sys,os,re,json,hashlib,shutil
HERE=os.path.dirname(os.path.abspath(__file__));SRC=sys.argv[1]
G={ # folder: (name, short name, colour, colour 2, emoji, line on the games page)
'dog-police-escape':('Dog Police Escape','Dog Police','#1f4fd8','#7fd6f7','🐶','Break out of the cage and run 40 levels'),
'kingdom-city':('Kingdom City','Kingdom City','#7a3fc4','#ffd76a','🏰','Castles, a playground and big monsters'),
'monster-city-attack':('Monster City Attack','Monster City','#e0559c','#ffc4e1','👸','A princess, her rainbow house and monsters'),
'ant-size':('Ant Size','Ant Size','#3f7a26','#b9e36b','🐜','Shrunk to ant size in a giant garden'),
'dragonfall-ops':('Dragonfall Ops','Dragonfall','#7a1f12','#ff9a3c','🐉','Save Ember Island from the dragons'),
'battleforge-opus':('Battleforge Opus','Battleforge','#3d4a35','#c9b98a','🪖','You against 99 computer players'),
'blend-and-bounce':('Blend and Bounce','Blend Bounce','#ff3d7f','#ffd12e','🦎','Hide and seek with paint and trampolines'),
'moonbell-ronin':('Moonbell Ronin','Moonbell','#2b2a63','#ff9ad0','🐱','A cat with swords, shields and powers')}
LIBS=[('https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js','../lib/three-147.js'),('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js','../lib/three-160.js'),('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','../lib/three-128.js'),('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js','../lib/three-170.module.js'),('"three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"','"three/addons/utils/":"../lib/"')]
SW='''// Offline cache for one game. V changes whenever the game changes.
const P='kids-%s-',V=P+'%s',CORE=%s;
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(P)&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url),mine=u.origin===location.origin;
  if(!mine&&!/^fonts\\.(googleapis|gstatic)\\.com$/.test(u.hostname))return;
  const save=x=>{if(x.ok||x.type==='opaque'){const c=x.clone();caches.open(V).then(k=>k.put(r,c))}return x};
  // Pages and game code: newest first, saved copy when there is no internet. Pictures, fonts and libraries: saved copy first.
  if(r.mode==='navigate'||(mine&&/\\.(js|html)$/.test(u.pathname)&&!u.pathname.includes('/lib/')))
    e.respondWith(fetch(r.mode==='navigate'?r:new Request(r,{cache:'no-cache'})).then(save).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('./'))));
  else e.respondWith(caches.match(r).then(m=>m||fetch(r).then(save)))});
'''
def head(n,s,c,d):return f'''<meta name="robots" content="noindex"><meta name="description" content="{d}"><link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-192.png"><link rel="icon" href="icon-192.png"><meta name="theme-color" content="{c}"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="{s}"><meta property="og:title" content="{n}"><meta property="og:description" content="{d}"><script>if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{{}}))</script>
'''
def files(o):return sorted(os.path.relpath(os.path.join(a,f),o) for a,_,fs in os.walk(o) for f in fs if f not in('sw.js',))
def finish(o,key,n,s,c,extra):
    json.dump({'name':n,'short_name':s,'id':'./','start_url':'./','scope':'./','display':'standalone','background_color':c,'theme_color':c,'icons':[{'src':f'icon-{z}.png','sizes':f'{z}x{z}','type':'image/png','purpose':p} for z in(192,512) for p in('any','maskable')]},open(o+'/manifest.webmanifest','w'),indent=1)
    fs=[f for f in files(o)] if key!='home' else ['index.html','manifest.webmanifest','icon-192.png','icon-512.png']
    h=hashlib.sha256()
    for f in fs+extra:
        p=os.path.normpath(os.path.join(o,f))
        if os.path.exists(p):h.update(open(p,'rb').read())
    open(o+'/sw.js','w').write(SW%(key,h.hexdigest()[:10],json.dumps(['./']+[f for f in fs if f!='index.html']+extra)))
if __name__=='__main__':
    for k,(n,s,c,c2,e,d) in G.items():
        o=os.path.join(HERE,k)
        if os.path.isdir(os.path.join(SRC,k)):
            os.makedirs(o,exist_ok=True)
            shutil.copytree(os.path.join(SRC,k),o,dirs_exist_ok=True)
            t=open(o+'/index.html').read()
            for a,b in LIBS:t=t.replace(a,b)
            swaps=os.path.join(SRC,k+'.swaps.json') # real names to leave out: kept beside the source, never in this folder
            if os.path.exists(swaps):
                for a,b in json.load(open(swaps)):t=re.sub(a,b,t)
            t=re.sub(r'<meta name="claude:search"[^>]*>\n?','',t)
            i=t.index('</title>')+8;t=t[:i]+'\n'+head(n,s,c,d)+t[i:]
            if k=='battleforge-opus':t=t.replace('</head>','<style>#friendsB{display:none!important}</style></head>') # needs Claude's servers
            open(o+'/index.html','w').write(t)
        libs=['../lib/'+x for x in re.findall(r'\.\./lib/([\w.-]+\.js)',open(o+'/index.html').read())]
        if k=='battleforge-opus':libs.append('../lib/BufferGeometryUtils.js')
        finish(o,k,n,s,c,libs)
    cards=''.join(f'<a href="{k}/" style="--c:{c};--d:{c2}"><img src="{k}/icon-192.png" alt="" width="84" height="84"><span><b>{n}</b>{d}</span></a>' for k,(n,s,c,c2,e,d) in G.items())
    open(HERE+'/index.html','w').write('<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><title>Our Games</title>\n<meta name="viewport" content="width=device-width,initial-scale=1">\n'+head('Our Games','Our Games','#12324a','Games to play on your phone')+'''<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@700&display=swap">
<style>*{box-sizing:border-box;margin:0}body{min-height:100vh;background:#12324a;color:#fff;font:700 16px/1.35 Nunito,system-ui,sans-serif;padding:34px max(16px,env(safe-area-inset-right)) 40px max(16px,env(safe-area-inset-left));color-scheme:dark}
main{max-width:860px;margin:auto}h1{font:400 clamp(44px,12vw,72px)/1 "Lilita One",sans-serif}p{margin:8px 0 24px;color:#cfe6f5}
div{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr));gap:14px}
a{display:flex;gap:16px;align-items:center;padding:14px;border-radius:22px;background:var(--c);color:#fff;text-decoration:none;min-width:0}a:active{transform:scale(.98)}a:focus-visible{outline:4px solid #ffd23c}
img{border-radius:18px;flex:none;border:3px solid var(--d)}span{min-width:0}b{display:block;font:400 25px/1.1 "Lilita One",sans-serif;margin-bottom:4px}</style></head><body><main><h1>Our Games</h1><p>Tap a game to play.</p><div>'''+cards+'</div></main></body></html>\n')
    finish(HERE,'home','Our Games','Our Games','#12324a',[])
