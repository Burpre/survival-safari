#!/usr/bin/env python3
"""Turns a game made in Claude into its website version.
Usage: python3 build.py SOURCE_DIR   (SOURCE_DIR holds one folder per game, e.g. ant-size/index.html)
Adds the home screen files, offline cache and local 3D library."""
import sys,os,re,json,hashlib,shutil
HERE=os.path.dirname(os.path.abspath(__file__));SRC=sys.argv[1]
G={ # folder: (name, short name, colour, colour 2, emoji, line on the games page)
'fox-hunters':('Fox Hunters','Fox Hunters','#8a2c1c','#7fe3ff','🦊','Cross a giant round world with up to 10 wild pets and face the massive nine-tailed fox'),
'robots-vs-the-virus-king':('Robots vs the Virus King','Virus King','#8c1f18','#3fd0c0','🤖','Invent a giant robot army, build your own robot suit and stop the Virus King'),
'inventor-battle-lab':('Inventor Battle Lab','Inventor Lab','#a5401a','#ffc83a','🛠️','Be the inventor! Build weapons and robots from endless parts, print them and go to battle'),
'parkour-challenge-world':('Parkour Challenge World','Parkour World','#7a35ea','#ffd23f','🏃‍♀️','Jump through 100 different parkours in 10 lands and win 5 vehicles to drive'),
'robot-vs-kaiju':('Robot vs Kaiju','Robot vs Kaiju','#a3123a','#ffd23b','🤖','Design a robot, fight giant kaiju in rainy Tokyo and combine 5,760 weapons in the lab'),
'bushveld-marksman':('Bushveld Marksman','Bushveld','#7a4a1a','#ff8a2e','🦁','Walk six wild places, meet 50 kinds of animals, and fill your own zoo with sleep darts'),
'king-of-the-mountain':('King of the Mountain','King Mountain','#7a3fd0','#ffc81f','⛰️','Shove everyone off the rainbow mountain, keep the crown and grow bigger'),
'robot-teleport-arena':('Robot Teleport Arena','Robot Arena','#0f6f86','#ffcf2e','🤖','Design a robot, build it in your garage, then teleport in, fly and fight for Blue team'),
'blood-hole-diamond':('Blood Hole Diamond','Blood Diamond','#6e1024','#ff4a5e','💎','Swords, magic and 48 pistols! Explore seven lands and hunt for one hidden diamond'),
'tower-defender':('Tower Defender','Tower Defender','#1c5fb8','#ffd21f','🏰','Guard a massive mansion with 1,000 of every trap, super gear and a shop'),
'alien-ship-2':('Alien Ship Apocalypse 2','Alien Ship 2','#7a1f80','#ffb52e','🐙','The aliens sent their cousins! Beat 40 rounds, grow a log lodge and stop Captain Tangle'),
'alien-ship-apocalypse':('Alien Ship Apocalypse','Alien Ship','#8a4a1c','#a6f04b','👽','Beat 40 rounds of silly aliens, grow a house in the forest and find their ship'),
'rainbow-roads':('Rainbow Roads','Rainbow Roads','#6a2bd0','#ffd33d','🌈','Jump through 60 cloud levels and drive on rainbow roads to a big surprise'),
'shark-pick':('Shark Pick','Shark Pick','#0d4a57','#e0402c','🦈','One player is the shark! Fish for harpoons and patch your boat on a stormy sea'),
'hero-training':('Hero Training','Hero Training','#b3301c','#ffc814','🌪️','Escape, climb and rescue your way through 12 disasters with a new map every time'),
'tiny-planets':('Tiny Planets','Tiny Planets','#2b3fbf','#ffd23f','🪐','Run right around 11 little planets, even upside down, and light the fireworks'),
'elemental-target-practice':('Elemental Target Practice','Target Practice','#a8431a','#8fdcff','🎯','Hit ice, fire and earth targets, win new guns and play with a controller'),
'toy-soldier-battle':('Toy Soldier Battle','Toy Soldiers','#4b6b1f','#ffc21f','🎖️','Step inside your toy soldiers and out-think the black army in a 3D sandbox'),
'hot-dog-escape':('Hot Dog Escape','Hot Dog','#b81d14','#ffc81f','🌭','A sausage dog that stretches! Escape the giant kitchen and fly home'),
'sky-block-war':('Sky Block War','Sky Block War','#0f6fc0','#ff3b48','⚔️','Break your magic block, build bridges and win the war in the red zone'),
'flip-the-sky':('Flip the Sky','Flip the Sky','#3a2f94','#ffc928','🌗','Turn day into night to climb 8 levels and make the Sun and Moon friends'),
'big-city-challenge':('Big City Challenge','Big City','#6a1fc2','#ffc928','🚗','Drive, dress up, meet a Queen Mermaid and beat 4 challenges'),
'attack-of-the-poodles':('Attack of the Poodles','Poodles','#0b5fc4','#ffc400','🐩','Dodge poodles in a maze, find the keys and save 5 kittens'),
'evil-babysitter-escape':('Evil Babysitter Escape','Babysitter','#a81f5c','#ffd83d','👶','You are the baby! Find 3 keys, leave the house and beat 20 rooms'),
'dog-pound-breakout':('Dog Pound Breakout','Dog Pound','#0d6c74','#ffc22e','🐾','You are the dog! Climb the tower, save 8 puppies and slide home'),
'games-in-the-city':('Games in the City','City Games','#7b3fc4','#ffd23f','👑','A princess, a secret castle, animals to ride and four vehicle shops'),
'moonlight-greenhouse':('Moonlight Greenhouse','Greenhouse','#8a2f7a','#ffe05c','🍄','Collect glow-seeds and hide from three garden monsters'),
'island-racers':('Island Racers','Island Racers','#0b4f8a','#ffd21f','🏎️','Find your favourite vehicle, hop in and win new paint'),
'smiley':('Smiley','Smiley','#1c1b2e','#ffd21f','🙂','Turn everyone into a Smiley in a five-floor studio maze'),
'rainbow-city-monster-attack':('Rainbow City Monster Attack','Rainbow City','#b03fa8','#ffd23f','🌈','A princess, a huge pool, zip lines and silly monsters'),
'giant-treehouse-tag':('Giant Treehouse Tag','Treehouse Tag','#13805a','#ffd23c','🌳','Tag, zip lines and imposters in a massive tree house'),
'dog-police-escape':('Dog Police Escape','Dog Police','#1f4fd8','#7fd6f7','🐶','Break out of the cage and run 40 levels'),
'kingdom-city':('Kingdom City','Kingdom City','#7a3fc4','#ffd76a','🏰','Castles, a playground and big monsters'),
'monster-city-attack':('Monster City Attack','Monster City','#e0559c','#ffc4e1','👸','A princess, her rainbow house and monsters'),
'ant-size':('Ant Size','Ant Size','#3f7a26','#b9e36b','🐜','Shrunk to ant size in a giant garden'),
'dragonfall-ops':('Dragonfall Ops','Dragonfall','#7a1f12','#ff9a3c','🐉','Save Ember Island from the dragons'),
'battleforge-opus':('Battleforge Opus','Battleforge','#3d4a35','#c9b98a','🪖','You against 99 computer players'),
'blend-and-bounce':('Blend and Bounce','Blend Bounce','#ff3d7f','#ffd12e','🦎','Hide and seek with paint and trampolines'),
'moonbell-ronin':('Moonbell Ronin','Moonbell','#2b2a63','#ff9ad0','🐱','A cat with swords, shields and powers')}
LIBS=[('https://cdn.jsdelivr.net/npm/three@0.159.0/build/three.min.js','../lib/three-159.js'),('https://cdn.jsdelivr.net/npm/three@0.150.1/build/three.min.js','../lib/three-150.js'),('https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js','../lib/three-147.js'),('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js','../lib/three-160.js'),('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','../lib/three-128.js'),('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js','../lib/three-170.module.js'),('"three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"','"three/addons/utils/":"../lib/"'),('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js','../lib/three-160.module.js'),('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/','../lib/addons-160/')]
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
    json.dump({'name':n,'short_name':s,'id':'/survival-safari/kids/'+('' if key=='home' else key+'/'),'start_url':'./?app' if key=='home' else './','scope':'./','display':'standalone','background_color':c,'theme_color':c,'icons':[{'src':f'icon-{z}.png','sizes':f'{z}x{z}','type':'image/png','purpose':p} for z in(192,512) for p in('any','maskable')]},open(o+'/manifest.webmanifest','w'),indent=1)
    fs=[f for f in files(o)] if key!='home' else ['index.html','manifest.webmanifest','icon-192.png','icon-512.png']
    h=hashlib.sha256()
    for f in fs+extra:
        p=os.path.normpath(os.path.join(o,f))
        if os.path.exists(p):h.update(open(p,'rb').read())
    open(o+'/sw.js','w').write(SW%(key,h.hexdigest()[:10],json.dumps(['./']+[f for f in fs if f!='index.html']+extra)))
GET='''<script>
{const box=document.getElementById('get'),q=new URLSearchParams(location.search),alone=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
let own=q.has('app');try{if(own)sessionStorage.ourGames='1';own=own||sessionStorage.ourGames=='1'}catch(e){}
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1),android=/Android/.test(navigator.userAgent),url=location.origin+location.pathname;
let ask=null,done=false;const keepAll=()=>{if('serviceWorker'in navigator)document.querySelectorAll('main div a').forEach(a=>navigator.serviceWorker.register(a.getAttribute('href')+'sw.js',{scope:a.getAttribute('href')}).catch(()=>{}))};
const chrome='intent://'+location.host+location.pathname+'#Intent;scheme=https;package=com.android.chrome;end';
function copyBtn(){const b=document.getElementById('copy');if(b)b.onclick=async()=>{try{await navigator.clipboard.writeText(url);b.textContent='Copied!'}catch(e){b.textContent=url}}}
function show(){if(done)return;
 if(ask){box.innerHTML='<h2>Put all the games on this phone</h2><p>You get one icon, and the games work without internet.</p><button id="inst">Install</button>';
  document.getElementById('inst').onclick=async()=>{const e=ask;e.prompt();const c=await e.userChoice;ask=null;if(c.outcome=='accepted')ready();else show()};return}
 if(alone&&own){box.innerHTML='';return}
 if(ios){box.innerHTML=alone?'':'<h2>Put all the games on this phone</h2><ol><li>Open this page in Safari.</li><li>Tap the Share button.</li><li>Tap Add to Home Screen.</li></ol>';return}
 if(android){box.innerHTML='<h2>Put all the games on this phone</h2><p>'+(alone?'This page opened inside another app, so it can\\'t be installed from here.':'If you see no Install button, this page is open inside another app.')+' Open it in Chrome, then tap Install.</p><a href="'+chrome+'">Open in Chrome</a><button class="b" id="copy">Copy the link</button><p style="margin-top:12px">Already in Chrome? If Survival Safari is on this phone, remove its icon and open this page again. You can add Survival Safari back afterwards.</p>';copyBtn()}}
function ready(){done=true;keepAll();box.innerHTML='<h2>All done!</h2><p>Look for the Our Games icon on your phone. Leave this page open for a minute while the games are saved.</p>'}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;show()});addEventListener('appinstalled',ready);
if(alone&&own)addEventListener('load',()=>setTimeout(keepAll,3000));
setTimeout(show,ios||alone?0:2500)}
</script>'''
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
            if k=='games-in-the-city':t=t.replace('</head>','<style>[data-o=multi]{display:none!important}</style></head>') # needs Claude's servers
            if k=='shark-pick':t=t.replace('</head>','<style>#multi{display:none!important}.two{grid-template-columns:1fr!important}</style></head>') # needs Claude's servers
            if k=='battleforge-opus':t=t.replace('</head>','<style>#friendsB{display:none!important}</style></head>') # needs Claude's servers
            open(o+'/index.html','w').write(t)
        libs=['../lib/'+x for x in re.findall(r'\.\./lib/([\w.-]+\.js)',open(o+'/index.html').read())]
        if k=='battleforge-opus':libs.append('../lib/BufferGeometryUtils.js')
        if k=='rainbow-city-monster-attack':libs+=['../lib/addons-160/utils/BufferGeometryUtils.js','../lib/addons-160/geometries/RoundedBoxGeometry.js']
        if k=='island-racers':libs+=['../lib/addons-160/utils/BufferGeometryUtils.js','../lib/addons-160/objects/Sky.js']
        if k in('elemental-target-practice','robots-vs-the-virus-king'):libs+=['../lib/addons-160/'+x for x in ['geometries/RoundedBoxGeometry.js','postprocessing/EffectComposer.js','postprocessing/MaskPass.js','postprocessing/OutputPass.js','postprocessing/Pass.js','postprocessing/RenderPass.js','postprocessing/ShaderPass.js','postprocessing/UnrealBloomPass.js','shaders/CopyShader.js','shaders/LuminosityHighPassShader.js','shaders/OutputShader.js','utils/BufferGeometryUtils.js']]
        if k=='robots-vs-the-virus-king':libs.append('../lib/addons-160/environments/RoomEnvironment.js')
        finish(o,k,n,s,c,libs)
    cards=''.join(f'<a href="{k}/" style="--c:{c};--d:{c2}"><img src="{k}/icon-192.png" alt="" width="84" height="84"><span><b>{n}</b>{d}</span></a>' for k,(n,s,c,c2,e,d) in G.items())
    open(HERE+'/index.html','w').write('<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><title>Our Games</title>\n<meta name="viewport" content="width=device-width,initial-scale=1">\n'+head('Our Games','Our Games','#12324a','Games to play on your phone')+'''<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@700&display=swap">
<style>*{box-sizing:border-box;margin:0}body{min-height:100vh;background:#12324a;color:#fff;font:700 16px/1.35 Nunito,system-ui,sans-serif;padding:34px max(16px,env(safe-area-inset-right)) 40px max(16px,env(safe-area-inset-left));color-scheme:dark}
main{max-width:860px;margin:auto}h1{font:400 clamp(44px,12vw,72px)/1 "Lilita One",sans-serif}p{margin:8px 0 24px;color:#cfe6f5}
div{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr));gap:14px}
a{display:flex;gap:16px;align-items:center;padding:14px;border-radius:22px;background:var(--c);color:#fff;text-decoration:none;min-width:0}a:active{transform:scale(.98)}a:focus-visible{outline:4px solid #ffd23c}
img{border-radius:18px;flex:none;border:3px solid var(--d)}span{min-width:0}#get:empty{display:none}#get{background:#fff;color:#12324a;border-radius:22px;padding:18px;margin-bottom:20px}#get h2{font:400 25px/1.15 "Lilita One",sans-serif;margin-bottom:6px}#get p,#get ol{margin:0 0 12px;color:#12324a}#get ol{padding-left:22px}#get p:last-child{margin:0}#get button,#get a{display:block;width:100%;text-align:center;border:0;border-radius:16px;background:#ffd23c;color:#12324a;font:400 23px/1.1 "Lilita One",sans-serif;padding:16px;margin-top:10px;cursor:pointer}#get .b{background:#dcebf5}
b{display:block;font:400 25px/1.1 "Lilita One",sans-serif;margin-bottom:4px}</style></head><body><main><h1>Our Games</h1><p>Tap a game to play.</p><section id="get"></section><div>'''+cards+'</div></main>'+GET+'</body></html>\n')
    finish(HERE,'home','Our Games','Our Games','#12324a',[])
