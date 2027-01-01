// Parkour World: pictures, sounds, buttons
{
const $=i=>document.getElementById(i),T=THREE,KEY='parkour-world-1';
let save={done:{},roads:{},v:0,snd:true,name:'Player'};try{save=Object.assign(save,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}};
const nDone=()=>LV.filter(l=>save.done[l.i]).length,allDone=()=>nDone()>=100;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// ---------- stage
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio||1,1.75));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.1,260);scene.fog=new T.Fog(0xffffff,45,150);
const hemi=new T.HemisphereLight(0xffffff,0x9a86c8,.72);scene.add(hemi);
const sun=new T.DirectionalLight(0xfff3da,.72);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:1,far:90});sun.shadow.bias=-.0012;scene.add(sun,sun.target);
function size(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?68:56;cam.updateProjectionMatrix()}addEventListener('resize',size);size();
const mats={},M=(c,o={})=>{const k=c+JSON.stringify(o);return mats[k]||(mats[k]=new T.MeshLambertMaterial({color:c,...o}))},Glow=(c,o=1)=>mats['g'+c+o]||(mats['g'+c+o]=new T.MeshBasicMaterial({color:c,transparent:o<1,opacity:o}));
const mesh=(g,m,x=0,y=0,z=0)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;return q};
const box=(w,h,d,m,x,y,z)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z),cyl=(r,r2,h,m,x,y,z,n=28)=>mesh(new T.CylinderGeometry(r,r2,h,n),m,x,y,z),ball=(r,m,x,y,z)=>mesh(new T.SphereGeometry(r,20,14),m,x,y,z);
const dark=(c,k=.72)=>'#'+new T.Color(c).multiplyScalar(k).getHexString(),lite=(c,k=.4)=>'#'+new T.Color(c).lerp(new T.Color('#fff'),k).getHexString();
function flat(pts,h,m,smooth){const s=new T.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));const g=new T.ExtrudeGeometry(s,{depth:h-.16,bevelEnabled:true,bevelThickness:.08,bevelSize:.08,bevelSegments:2});g.rotateX(-Math.PI/2);g.translate(0,-h+.08,0);return mesh(g,m)}
const polar=(n,f)=>Array.from({length:n},(_,i)=>{const a=i/n*6.2832,r=f(a,i);return[Math.cos(a)*r,Math.sin(a)*r]});
const HUE=['#ff4b4b','#ff9330','#ffd92e','#45cf5d','#37a6ff','#5a5be8','#b05cf0'];
// ---------- how each platform looks (top of it is y=0)
function look(s,i,land){
  const g=new T.Group(),C=land.c,c=C[i%C.length],w=s.w0,d=s.sl?Math.hypot(s.d0,s.sl):s.d0,h=s.h,r=w/2,k=s.k;
  const slab=(top,side,hh=h)=>{g.add(box(w,.22,d,M(top),0,-.11,0),box(w-.12,Math.max(.1,hh-.22),d-.12,M(side||dark(top)),0,-.22-(hh-.22)/2,0))};
  const disc=(top,side,hh=h)=>g.add(cyl(r,r,.22,M(top),0,-.11,0),cyl(r-.06,r*.86,hh-.2,M(side||dark(top)),0,-.2-(hh-.2)/2,0));
  const dots=(n,rr,m,size=.16)=>{for(let j=0;j<n;j++){const a=j*2.4,q=rr*Math.sqrt((j+.5)/n);g.add(ball(size,m,Math.cos(a)*q,.0,Math.sin(a)*q))}};
  const stripes=(m,n)=>{for(let j=0;j<n;j++)g.add(box(w+.02,.24,d/n/2.2,m,0,-.11,-d/2+(j+.5)*d/n))};
  switch(k){
   case'pad':slab('#9b5cff','#6a34c9');g.add(box(w-.7,.03,d-.7,M('#c39bff'),0,.0,0));if(i)for(const x of[-1,1]){g.add(cyl(.09,.09,2,M('#fff'),x*(w/2-.25),1,d/2-.3,8));s.flag=s.flag||[];const f=box(.75,.45,.05,M('#d9c6ff').clone(),x*(w/2-.25)-x*.42,1.7,d/2-.3);s.flag.push(f);g.add(f)}break;
   case'goal':slab('#ffd23f','#d99a12');g.add(box(w-.8,.03,d-.8,M('#fff0a8')));{const a=mesh(new T.TorusGeometry(2.3,.24,12,36,Math.PI),M('#ff4fa3'),0,.1,.8);g.add(a,mesh(new T.TorusGeometry(1.95,.14,10,36,Math.PI),M('#9b5cff'),0,.1,.8));const st=flat(polar(10,(a,i)=>i%2?.35:.8),.3,Glow('#fff27a'));st.rotation.x=Math.PI/2;st.position.set(0,2.6,.8);st.name='spin';g.add(st)}break;
   case'cookie':disc('#e0a35c','#b87a38');dots(9,r*.85,M('#5b3216'),.2);break;
   case'donut':g.add(mesh(new T.TorusGeometry(r*.62,r*.36,14,36).rotateX(Math.PI/2).scale(1,.55,1),M('#d99650'),0,-.42,0),cyl(r*.95,r*.95,.2,M(c),0,-.1,0),cyl(r*.3,r*.3,.03,M(dark(c)),0,.02,0));for(let j=0;j<16;j++){const a=j*2.4,q=r*(.45+.4*((j*7)%10)/10),e=box(.07,.07,.26,M(HUE[j%7]),Math.cos(a)*q,.03,Math.sin(a)*q);e.rotation.y=a*3;g.add(e)}break;
   case'cane':g.add(box(w,h,d,M('#fff'),0,-h/2,0));for(let j=0;j<d;j++)g.add(box(w+.03,h+.03,.45,M('#ff3d5a'),0,-h/2,-d/2+j+.5));break;
   case'jelly':case'jellyb':{const m=new T.MeshLambertMaterial({color:k==='jelly'?c:'#39ff9c',transparent:true,opacity:.86});const b=s.disc?cyl(r,r*1.05,h,m,0,-h/2,0):box(w,h,d,m,0,-h/2,0);g.add(b);s.disc?g.add(cyl(r*.6,r*.6,.04,M('#fff'),0,.02,0)):g.add(box(w*.6,.04,d*.6,M('#fff'),0,.02,0));s.squash=1;break}
   case'choc':slab('#7a4322','#56290f');for(const x of[-1,0,1])g.add(box(w/3-.25,.12,d-.5,M('#935632'),x*w/3,.0,0));break;
   case'wafer':case'card':case'tile':if(k==='wafer'){slab('#f0bd6d','#c98b3a');for(let j=-1;j<2;j++)g.add(box(w,.03,.08,M('#b5762b'),0,.01,j*.8),box(.08,.03,d,M('#b5762b'),j*.8,.01,0))}else if(k==='card'){slab('#fff','#d6dbe8',.3);const q=flat(polar(28,a=>{const t=a-Math.PI/2;return .75*(1-Math.abs(((a/6.2832*2)%1)-.5)*.5)}),.12,M(i%2?'#ef3e4a':'#222'));q.position.y=.06;g.add(q)}else slab('#b98d5a','#8a6236');break;
   case'ftile':slab('#b98d5a','#8a6236');{const f=flat(polar(40,a=>.5+.28*Math.cos(a*5)),.16,M('#ff5fa8'));f.position.y=.1;g.add(f,ball(.2,M('#ffd23f'),0,.12,0))}break;
   case'lolly':disc(c,'#fff');for(let j=0;j<6;j++){const e=box(.22,.03,r*.9,M('#fff'),Math.sin(j*1.047)*r*.5,.02,Math.cos(j*1.047)*r*.5);e.rotation.y=j*1.047;g.add(e)}g.add(cyl(.14,.14,7,M('#fff'),0,-4,0,10));break;
   case'road':slab(C[1],C[0]);for(const x of[-1,1])g.add(box(.25,.3,d,M('#fff'),x*(w/2-.1),.02,0));break;
   case'cream':slab('#ffe1f0','#ff9fc9',1.2);stripes(M('#ffc4e1'),5);break;
   case'cake':for(let j=0;j<3;j++){g.add(cyl(r-j*.55,r-j*.55,h/3,M(['#ff9fd0','#fff3da','#a66bff'][j]),0,-h+h/6+j*h/3,0),cyl(r-j*.55+.1,r-j*.55+.1,.35,M('#fff'),0,-h+h/3*(j+1),0))}for(let j=0;j<6;j++)g.add(cyl(.12,.12,1.2,M(HUE[j]),Math.cos(j)*1.2,.6,Math.sin(j)*1.2),ball(.17,Glow('#ffe45c'),Math.cos(j)*1.2,1.4,Math.sin(j)*1.2));break;
   case'lily':g.add(flat(polar(36,a=>a>.25&&a<6.03?r:r*.25),.3,M('#43b649')),ball(.3,M('#ff8fc6'),-r*.4,.08,r*.3));break;
   case'log':{const e=mesh(new T.CylinderGeometry(d/2,d/2,w,20).rotateZ(Math.PI/2),M('#8d5a34'),0,-d/2,0);for(const a of[0,1.57,3.14,4.71])e.add(box(w,.1,.14,M('#5f3a1d'),0,Math.cos(a)*d/2,Math.sin(a)*d/2));e.name='roll';e.userData.v=s.cv[0];g.add(e);break}
   case'vine':case'icewall':case'lavawall':{const q={vine:['#3fa34d','#74d14c'],icewall:['#7cc8ff','#e9faff'],lavawall:['#6b3a3a','#ff8a2a']}[k];slab(q[0],q[0]);for(let j=0;j<h;j+=.8)g.add(box(w-.4,.22,.2,M(q[1]),0,-j-.4,-d/2-.06));break}
   case'plank':slab('#c98d4e','#8f5d2b');stripes(M('#b3783b'),Math.round(d));break;
   case'mush':g.add(mesh(new T.SphereGeometry(r,26,12,0,6.3,0,1.57).scale(1,.4,1),M('#ef3e4a'),0,-r*.4,0),cyl(r*.35,r*.5,2.4,M('#fff1dc'),0,-r*.4-1.2,0));for(let j=0;j<5;j++)g.add(cyl(.25,.25,.05,M('#fff'),Math.cos(j*1.26)*r*.5,-.09,Math.sin(j*1.26)*r*.5));s.squash=1;break;
   case'snake':slab(i%2?'#7ed321':'#ffcf33','#3f8f2f');if(i===10)for(const x of[-.5,.5])g.add(ball(.25,M('#fff'),x,.2,d/2-.3),ball(.13,M('#111'),x,.25,d/2-.1));break;
   case'rock':if(s.disc)g.add(cyl(r,r*.7,h+.5,M(land===LANDS[6]?'#7a5050':'#9aa3b5'),0,-(h+.5)/2,0,9));else slab('#8b6060','#5a3a3a',1);if(land===LANDS[6])g.add(box(w*.6,.03,.12,Glow('#ff9a2e'),0,.02,0));break;
   case'raft':for(let j=0;j<5;j++)g.add(mesh(new T.CylinderGeometry(w/10,w/10,d,12).rotateX(1.5708),M(j%2?'#d59a55':'#b87b3b'),-w/2+(j+.5)*w/5,-w/10,0));break;
   case'whale':g.add(mesh(new T.SphereGeometry(r*1.12,26,16).scale(1,.62,1.25),M('#3c7fd9'),0,-r*.66,0),cyl(r*.9,r,.14,M('#5d9bec'),0,-.07,0));for(const x of[-1,1])g.add(ball(.2,M('#fff'),x*r*.75,-.75,-r*1.05),ball(.1,M('#111'),x*r*.76,-.75,-r*1.2));{const q=box(2.2,.2,.8,M('#3c7fd9'),0,-.3,r*1.5);g.add(q)}break;
   case'bubble':g.add(mesh(new T.SphereGeometry(r*1.2,24,16),new T.MeshLambertMaterial({color:'#bff4ff',transparent:true,opacity:.5}),0,-r*.95,0),cyl(r,r,.08,new T.MeshLambertMaterial({color:'#fff',transparent:true,opacity:.75}),0,-.04,0));break;
   case'sand':slab('#ffe3a1','#d9a95a');dots(10,r*.8,M('#ff8f8f'),.13);break;
   case'coral':g.add(box(w,h,d,M('#ff6f7d'),0,-h/2,0),box(w+.1,.25,d+.1,M('#ffb3a8'),0,-.12,0));break;
   case'crab':g.add(box(w,h,d,M('#ef4b3d'),0,-h/2,0));for(const z of[-.4,.4])g.add(ball(.24,M('#fff'),-w/2,.1,z),ball(.12,M('#111'),-w/2-.18,.12,z));break;
   case'push':g.add(box(w,h,d,M('#5b6070'),0,-h/2,0));for(const x of[-1,1])g.add(box(.3,h+.02,d+.04,M('#ffc02e'),x*(w/2-.15),-h/2,0));break;
   case'wall':g.add(box(w,h,d,M(c),0,-h/2,0));break;
   case'sub':g.add(mesh(new T.SphereGeometry(1,20,14),M('#ffcb1f'),0,-1.1,0));g.children[0].scale.set(w/2,1.05,d/1.7);g.add(box(w*.9,.16,d*.9,M('#ff8f1f'),0,-.08,0));for(const z of[-1.2,0,1.2])for(const x of[-1,1])g.add(ball(.3,M('#bff4ff'),x*w*.43,-.9,z));break;
   case'glow':g.add(box(w,h,d,Glow('#fff27a'),0,-h/2,0));stripes(Glow('#ff9be0'),5);break;
   case'wave':slab(i%2?'#37c6e8':'#8fe9ff','#0f86d6',1);break;
   case'arm':slab('#ff9b54','#d9622b');dots(8,w/2,M('#ffd9a8'),.15);g.add(cyl(1.3,1.1,h+.05,M('#ff7f3a'),0,-h/2+.02,0));break;
   case'brick':slab(c);for(const x of[-1,1])for(const z of[-1,1])g.add(cyl(.38,.38,.16,M(c),x*w/4,.06,z*d/4,16));break;
   case'train':slab(c,dark(c),1.1);for(const x of[-1,1])for(const z of[-1,1])g.add(mesh(new T.CylinderGeometry(.45,.45,.2,18).rotateZ(1.5708),M('#333'),x*w/2,-1.1,z*d/3));break;
   case'pencil':g.add(box(w,w,d-.8,M(c),0,-w/2,-.4),mesh(new T.CylinderGeometry(.08,w*.6,.9,4).rotateY(.785).rotateX(1.5708),M('#ffd9a8'),0,-w/2,d/2-.35),box(w+.05,w+.05,.5,M('#ff9fc9'),0,-w/2-.0,-d/2+.2));break;
   case'domino':g.add(box(w,2.4,d,M('#fff'),0,-1.2,0));for(const x of[-.7,.7])g.add(cyl(.2,.2,.04,M('#222'),x,.02,0));break;
   case'top':disc(c);g.add(cyl(r*.86,.1,2.2,M(lite(c)),0,-1.8,0),cyl(r*.6,r*.6,.03,M('#fff'),0,.02,0));break;
   case'jack':slab(c);{const st=flat(polar(10,(a,i)=>i%2?.4:.9),.15,Glow('#fff27a'));st.position.y=.12;g.add(st)}break;
   case'button':g.add(cyl(r,r,h,M('#ff2e4d'),0,-h/2,0),cyl(r+.25,r+.25,.12,M('#fff'),0,-h+.05,0));break;
   case'yoyo':disc(c,lite(c));g.add(box(.06,40,.06,M('#fff'),r*.9,20,0));break;
   case'moon':g.add(cyl(r,r*.5,1.4,M('#d9dcf2'),0,-.7,0,20));dots(5,r*.7,M('#b2b6d9'),.3);break;
   case'rocket':disc('#fff','#e6e6f5',1);for(let j=0;j<3;j++)g.add(box(.2,1.2,1,M('#ff4b6b'),Math.cos(j*2.1)*r,-1,Math.sin(j*2.1)*r));{const f=mesh(new T.ConeGeometry(.7,2,14).rotateX(Math.PI),Glow('#ffab2e'),0,-2.1,0);g.add(f)}break;
   case'metal':slab('#aeb9cf','#5f6b86');g.add(box(w-.4,.02,d-.4,M('#c5cfe2'),0,.01,0));break;
   case'ring':slab(i%2?'#ffd28a':'#ff9fdc','#8f5fd6');break;
   case'planet':g.add(mesh(new T.SphereGeometry(r*1.0,30,20),M('#ffb35c'),0,-1,0));g.add(mesh(new T.TorusGeometry(r*1.01,.25,8,40).rotateX(1.57),M('#ff7f7f'),0,-1,0));break;
   case'star':g.add(flat(polar(10,(a,i)=>i%2?r*.78:r*1.25),.5,M('#ffe14d',{emissive:'#a86a00',emissiveIntensity:.5})));break;
   case'belt':slab('#474d66','#ff77e1');for(let j=0;j<6;j++){const e=box(w-.6,.03,.25,Glow(s.cv[1]>0?'#36e0ff':'#ffb03b'),0,.02,0);e.name='belt';e.userData={v:s.cv[1],o:j/6,d};g.add(e)}break;
   case'saucer':g.add(cyl(w*.55,w*.3,.7,M('#b8c2ff'),0,-.35,0),mesh(new T.TorusGeometry(w*.55,.14,8,32).rotateX(1.57),Glow('#36e0ff'),0,-.1,0));break;
   case'ice':if(s.disc)disc('#d8f6ff','#6fc6f5');else slab('#d8f6ff','#6fc6f5');g.add(box(w*.4,.02,.1,M('#fff'),.2,.01,.3),box(w*.25,.02,.1,M('#fff'),-.3,.01,-.4));break;
   case'snow':if(h>1.2||s.y>99||h===.5)g.add(box(w,h,d,new T.MeshLambertMaterial({color:'#eaf8ff',transparent:h===.5,opacity:h===.5?.3:1}),0,-h/2,0));else slab('#fff','#a9dcf7');break;
   case'cannon':slab('#3b4a78','#28345a');g.add(mesh(new T.TorusGeometry(.9,.2,10,24).rotateX(1.57),M('#ffd23f'),0,.05,0));break;
   case'ghost':{const m=new T.MeshLambertMaterial({color:'#8fd4ff',transparent:true,opacity:.5});g.add(box(w,.4,d,m,0,-.2,0));s.gm=m;break}
   case'flake':disc('#ffffff','#7cc8ff');for(let j=0;j<6;j++){const e=box(.2,.03,r*1.8,M('#5aa9ff'),0,.02,0);e.rotation.y=j*.524;g.add(e)}break;
   case'lava':disc('#7a4a4a','#4a2626');g.add(mesh(new T.TorusGeometry(r*.9,.14,8,40).rotateX(1.57),Glow('#ff8a2a'),0,0,0));break;
   case'rockb':slab('#8a5b5b','#4f2f2f',1);for(const x of[-1,1])g.add(box(.18,.1,d,Glow('#ff8a2a'),x*(w/2-.05),0,0));break;
   case'geyser':disc('#ffb35c','#7a4a4a');{const f=cyl(r*.6,r*.4,4,Glow('#ffffff',.45),0,2,0);f.castShadow=false;g.add(f)}break;
   case'scale':slab('#3fae5a','#2a7a40',1.2);for(let j=0;j<4;j++)for(const x of[-1,1])g.add(mesh(new T.ConeGeometry(.22,.6,4),M('#ffc02e'),x*(w/2),.15,-d/2+(j+.5)*d/4));break;
   case'cart':slab('#a86b3a','#6d4020',.9);for(const x of[-1,1])for(const z of[-1,1])g.add(mesh(new T.CylinderGeometry(.4,.4,.2,16).rotateZ(1.5708),M('#444'),x*w/2,-1,z*d/3));break;
   case'cone':g.add(cyl(r*.5,r*2,h,M('#5a3232'),0,-h/2,0,14),cyl(r*.45,r*.45,.3,Glow('#ff7a1f'),0,0,0));break;
   case'wkey':slab('#fff','#cfd3e6',1);break;case'bkey':slab('#2b2540','#14101f',1.2);break;
   case'drum':g.add(cyl(r,r,.12,M('#fff'),0,-.06,0),cyl(r*.96,r*.96,1.3,M(c==='#ffffff'?'#ef3e4a':c),0,-.75,0),mesh(new T.TorusGeometry(r,.1,8,30).rotateX(1.57),M('#ffd23f'),0,-.1,0));s.squash=1;break;
   case'string':g.add(box(w,.3,d,M(HUE[i%7]),0,-.15,0),box(.12,.05,d,Glow('#fff'),0,.02,0));break;
   case'xylo':g.add(box(w,.4,d,M(HUE[i%7]),0,-.2,0));for(const x of[-1,1])g.add(cyl(.13,.13,.06,M('#fff'),x*(w/2-.4),.02,0,12));break;
   case'disco':g.add(box(w,.4,d,Glow(HUE[(i*3+(s.bx*7|0)+70)%7]),0,-.2,0));break;
   case'disco2':slab('#ff4f8b','#5a1fa8');break;
   case'record':g.add(cyl(r,r,.3,M('#26212f'),0,-.15,0,40),cyl(r*.4,r*.4,.04,M(c),0,.02,0));for(const q of[.6,.75,.9])g.add(mesh(new T.TorusGeometry(r*q,.03,4,44).rotateX(1.57),M('#5b5470'),0,.01,0));g.add(box(.25,.05,r*.3,M('#fff'),0,.03,r*.25));break;
   case'note':disc(HUE[i%7]);g.add(cyl(.1,.1,2.2,M('#fff'),r*.9,.9,0,8),box(.7,.35,.1,M('#fff'),r*.9-.3,1.9,0));break;
   case'roof':slab('#ff9a76','#5b74b0',h);for(let j=0;j<4;j++)for(const x of[-1.5,0,1.5])g.add(box(.9,1.1,.06,Glow('#ffe9a0'),x,-2-j*2.6,-d/2));g.add(box(w,.4,.2,M('#fff'),0,.0,d/2+.0));break;
   case'crane':slab('#ffc02e','#b87d00');g.add(box(.1,30,.1,M('#444'),0,15,0));for(const x of[-1,1]){const e=box(.07,3,.07,M('#444'),x*.7,1.4,-w*.45);g.add(e)}break;
   case'ledge':slab('#e8edf5','#8fa3b8');break;
   case'tower':g.add(box(w,h+12,d,M('#7d93c9'),0,-(h+12)/2,0));for(const z of[-2,0,2])for(const y of[-.8,-3.2,-5.6])g.add(box(.08,1.3,1.1,Glow('#ffe9a0'),-w/2,y,z));break;
   case'lift':slab('#ffd34e','#4b6cb7',.5);for(const x of[-1,1])g.add(box(.08,40,.08,M('#556'),x*w/2,0,d/2));break;
   case'car':g.add(box(w,1,d,M(HUE[i%7]),0,-1.5,0),box(w*.6,1,d*.92,M(lite(HUE[i%7],.25)),0,-.5,0),box(w*.62,.5,d*.7,M('#2e3c5c'),0,-.55,0),box(w,.12,d,M(lite(HUE[i%7],.5)),0,-.06,0));for(const x of[-1,1])for(const z of[-1,1])g.add(mesh(new T.CylinderGeometry(.42,.42,.25,16).rotateX(1.5708),M('#222'),x*w*.32,-2,z*d/2));break;
   case'sign':g.add(box(w,h,d,M(c),0,-h/2,0),box(w-.6,h-.7,d+.05,M('#fff'),0,-h/2,0),flatStar(c,-h/2,-d/2-.05));break;
   case'rope':g.add(mesh(new T.CylinderGeometry(w/2,w/2,d,10).rotateX(1.5708).scale(1,.5,1),M('#f3e2b8'),0,-w/4,0));for(let j=0;j<4;j++)g.add(box(.05,.8,.8,M(HUE[j*2]),w/2+.0,-.6,-d/2+1+j*1.4));break;
   case'traffic':slab('#3ddc63','#1f8f3d');g.add(cyl(.9,.9,.04,Glow('#c4ffce'),0,.02,0));break;
   case'beam':slab('#ff8f1f','#a84f00',.6);stripes(M('#2b2b33'),4);break;
   case'cloud':for(let j=0;j<7;j++)g.add(mesh(new T.SphereGeometry(r*.55,14,10).scale(1,.55,1),M('#fff'),j?Math.cos(j*1.05)*r*.62:0,-r*.3,j?Math.sin(j*1.05)*r*.62:0));break;
   case'hue':slab(HUE[s.hue]);break;
   case'kite':slab(c);g.add(box(.12,.03,d,M('#fff'),0,.01,0),box(w,.03,.12,M('#fff'),0,.01,0));break;
   case'balloon':disc('#c98d4e','#8f5d2b',1);for(let j=0;j<3;j++){const a=j*2.1+1;g.add(mesh(new T.SphereGeometry(.8,18,14).scale(1,1.2,1),M(HUE[(i*2+j*2)%7]),Math.cos(a)*r*1.1,3.6+j*.5,Math.sin(a)*r*1.1),box(.04,3.4,.04,M('#fff'),Math.cos(a)*r*1.0,1.5,Math.sin(a)*r*1.0))}break;
   case'wing':for(const x of[-1,1]){const e=flat(polar(30,a=>r*(.75+.2*Math.cos(a*3))),.25,M(i%2?'#ff77e1':'#ffb03b'));e.position.x=x*r*.45;g.add(e);g.add(cyl(.35,.35,.04,M('#fff'),x*r*.6,.05,0))}g.add(box(.35,.4,r*2,M('#5b2a9d'),0,-.15,0));break;
   case'neon':case'neonr':case'boost':case'liftb':{const e=k==='boost'?'#ffe600':k==='neonr'?'#ff4fd8':k==='liftb'?'#39ff9c':'#36e0ff';if(s.disc){disc('#3a2b7a','#22184d');g.add(mesh(new T.TorusGeometry(r-.1,.13,6,44).rotateX(1.57),Glow(e),0,.02,0))}else{slab(k==='boost'?'#b98a00':'#3a2b7a','#22184d',1);for(const x of[-1,1])g.add(box(.25,.2,d,Glow(e),x*(w/2-.13),.03,0));const n=Math.max(1,Math.round(d/5));for(let j=0;j<n;j++)for(const x of[-1,1]){const q=box(1.5,.03,.35,Glow(k==='neon'?'#6b55d9':e),x*.5,.02,-d/2+(j+.5)*d/n);q.rotation.y=x*.7;g.add(q)}}break}
   default:s.disc?disc(lite(c,.2)):slab(lite(c,.2),c);
  }
  if(s.sl)g.rotation.x=-Math.atan(s.sl/s.d0);
  const o=new T.Group();o.add(g);o.rotation.y=s.a;return o}
function flatStar(c,y,z){const q=flat(polar(10,(a,i)=>i%2?.35:.75),.1,M(c));q.rotation.x=Math.PI/2;q.position.set(0,y,z);return q}
// ---------- things floating around
function decor(li,r){const g=new T.Group(),q=LANDS[li].c,c=q[r*q.length|0],L=['candy','tree','fish','blocks','planet','pine','cone','note','tower','cloud'][li];
  const isle=(a,b)=>g.add(cyl(2.6,.5,2.6,M(b),0,-1.5,0,9),cyl(2.7,2.6,.4,M(a),0,-.1,0,9));
  if(L==='candy'){isle('#ffd6ec','#c98d6a');g.add(cyl(.15,.15,3.4,M('#fff'),0,1.7,0,8),mesh(new T.CylinderGeometry(1.4,1.4,.4,26).rotateX(1.57),M(c),0,4,0),mesh(new T.TorusGeometry(.8,.13,8,26),M('#fff'),0,4,.2),mesh(new T.TorusGeometry(.8,.13,8,26),M('#fff'),0,4,-.2))}
  if(L==='tree'){isle('#7ed957','#8d5a34');g.add(cyl(.3,.45,3,M('#8d5a34'),0,1.5,0,8));for(let j=0;j<4;j++)g.add(ball(1.3-j*.15,M(j%2?'#3fa34d':'#5cc264'),Math.cos(j*1.7)*.9,3.3+j*.45,Math.sin(j*1.7)*.9))}
  if(L==='fish'){g.add(mesh(new T.SphereGeometry(1.4,18,12).scale(1.4,.9,.6),M(c)),mesh(new T.ConeGeometry(.9,1.4,4).rotateZ(-1.57).scale(1,1,.35),M(dark(c,.85)),-2.3,0,0),ball(.25,M('#fff'),1.2,.3,.55),ball(.12,M('#111'),1.32,.32,.75))}
  if(L==='blocks'){for(let j=0;j<3;j++){const b=box(2.2,2.2,2.2,M(q[(j+(r*4|0))%4]),j===1?.4:0,j*2.2-1,0);b.rotation.y=j*.5+r;g.add(b)}g.add(ball(1.1,M(c),2.6,-1,.5))}
  if(L==='planet'){const R0=1.4+r*2.6;g.add(ball(R0,M(c)));if(r>.4)g.add(mesh(new T.TorusGeometry(R0*1.6,.18,6,40).rotateX(1.2),M('#ffd28a')))}
  if(L==='pine'){isle('#fff','#9cc9ea');for(let j=0;j<3;j++)g.add(mesh(new T.ConeGeometry(1.7-j*.4,1.8,10),M(j%2?'#e9faff':'#3f9f8f'),0,1.3+j*1.1,0))}
  if(L==='cone')g.add(cyl(.8,2.6,4.5,M('#5a3232'),0,0,0,10),cyl(.75,.75,.2,Glow('#ff7a1f'),0,2.25,0,10),ball(.4,M('#8a6a6a'),.3,3.6,0),ball(.6,M('#9a7a7a'),-.2,4.6,0));
  if(L==='note')g.add(mesh(new T.SphereGeometry(.9,16,12).scale(1.2,.8,.8),M(c)),box(.2,3.4,.2,M(c),.95,1.7,0),mesh(new T.SphereGeometry(.9,16,12).scale(1.2,.8,.8),M(c),3,.3,0),box(.2,3.4,.2,M(c),3.95,2,0),box(3.2,.6,.22,M(c),2.45,3.5,0));
  if(L==='tower'){const h=14+r*16;g.add(box(6,h,6,M(lite(c,.15)),0,-h/2+4,0));const e=new T.BoxGeometry(.9,1.1,6.1);for(let y=3;y>4-h&&y>-14;y-=2.6)for(const x of[-1.8,0,1.8])g.add(mesh(e,M('#ffeeb0'),x,y,0))}
  if(L==='cloud'){if(r>.7){HUE.forEach((h,j)=>g.add(mesh(new T.TorusGeometry(6-j*.45,.23,6,36,Math.PI),M(h))))}else for(let j=0;j<5;j++)g.add(mesh(new T.SphereGeometry(1.7,14,10).scale(1.2,.75,1),M('#fff'),j*1.5-3,Math.sin(j*1.5)*.6,0))}
  g.traverse(o=>{o.castShadow=false});return g}
// ---------- the girl
function girl(){const g=new T.Group(),sk=M('#e8b48c'),pu=M('#8f4dff'),hr=M('#6b3f22');const b=new T.Group();g.add(b);
  b.add(cyl(.2,.42,.62,pu,0,.82,0,18),cyl(.43,.43,.07,M('#ffd23f'),0,.54,0,18));const hd=new T.Group();hd.position.y=1.36;b.add(hd);
  hd.add(ball(.29,sk,0,0,0),mesh(new T.SphereGeometry(.325,20,14,0,6.3,0,1.75),hr,0,.03,-.05),ball(.17,hr,0,.12,-.36),mesh(new T.SphereGeometry(.13,12,10).scale(1,2,1),hr,0,-.12,-.44),ball(.07,M('#ff4fa3'),0,.13,-.24));hd.children[1].rotation.x=-.42;
  for(const x of[-.1,.1])hd.add(ball(.05,M('#2b1a3a'),x,.0,.265));hd.add(box(.11,.025,.03,M('#c23a5a'),0,-.11,.27));
  const limb=(x,y,c,l,c2)=>{const p=new T.Group();p.position.set(x,y,0);p.add(cyl(.075,.075,l,c,0,-l/2,0,10),ball(.1,c2,0,-l,.03));b.add(p);return p};
  g.u={b,hd,la:limb(-.28,1.08,sk,.42,sk),ra:limb(.28,1.08,sk,.42,sk),ll:limb(-.13,.55,M('#ffd23f'),.45,M('#ff4fa3')),rl:limb(.13,.55,M('#ffd23f'),.45,M('#ff4fa3'))};return g}
// ---------- the 5 vehicles
const VEH=[{n:'Car',speed:15,turn:2.9,jump:10,s:.55},{n:'Motorbike',speed:18,turn:3.3,jump:11,s:.75},{n:'Monster truck',speed:14,turn:2.7,jump:12.5,s:1.35},{n:'Scooter',speed:13,turn:3.8,jump:11,s:.3},{n:'Hover board',speed:16,turn:3.5,jump:13,s:.42}];
function vehicle(i){const g=new T.Group(),wh=[];const wheel=(r,w,x,z)=>{const q=new T.Group();q.position.set(x,r,z);q.add(mesh(new T.CylinderGeometry(r,r,w,20).rotateZ(1.5708),M('#25222e')),mesh(new T.CylinderGeometry(r*.5,r*.5,w+.04,6).rotateZ(1.5708),M('#ffd23f')));q.r=r;g.add(q);wh.push(q)};
  if(i===0){g.add(box(1.7,.5,3.1,M('#8f4dff'),0,.6,0),box(1.5,.12,1.1,M('#b88bff'),0,.88,1),box(1.4,.5,.08,M('#bff4ff'),0,1.1,.45),box(1.2,.5,.2,M('#ff4fa3'),0,1.05,-.75),box(1.7,.12,.35,M('#ffd23f'),0,1.15,-1.4));for(const x of[-.5,.5])g.add(ball(.17,Glow('#fff9c4'),x,.68,1.55));for(const x of[-.85,.85])for(const z of[-1,1])wheel(.4,.3,x,z)}
  if(i===1){wheel(.5,.22,0,-.95);wheel(.5,.22,0,.95);g.add(box(.36,.4,1.1,M('#ff2e6d'),0,.8,.15),box(.34,.14,.9,M('#25222e'),0,.98,-.5),box(.2,.2,1.4,M('#c5cfe2'),0,.52,0),box(1,.08,.08,M('#25222e'),0,1.32,.72),box(.12,.8,.12,M('#c5cfe2'),0,.95,.85),ball(.18,Glow('#fff9c4'),0,1.08,.95))}
  if(i===2){for(const x of[-1.05,1.05])for(const z of[-1.1,1.1])wheel(.8,.65,x,z);g.add(box(1.5,.2,2.8,M('#5f6b86'),0,1.05,0),box(1.8,.6,3.2,M('#1fbf5f'),0,1.55,0),box(1.5,.5,.1,M('#bff4ff'),0,2.05,.5),box(1.84,.2,1,M('#ffe600'),0,1.6,.9),box(1.6,.1,.1,M('#ffe600'),0,2.6,-.7));for(const x of[-.75,.75])g.add(box(.1,.8,.1,M('#ffe600'),x,2.2,-.7),ball(.18,Glow('#fff9c4'),x*.8,1.6,1.62))}
  if(i===3){wheel(.24,.12,0,-.65);wheel(.24,.12,0,.7);g.add(box(.34,.1,1.3,M('#19c7c0'),0,.32,0),box(.09,1.15,.09,M('#ff8f1f'),0,.88,.68),box(.7,.08,.08,M('#25222e'),0,1.45,.66));for(const x of[-.35,.35])g.add(ball(.07,M('#ff4fa3'),x,1.45,.66))}
  if(i===4){g.add(flat(polar(30,a=>.6),.2,M('#ff77e1')));g.children[0].scale.set(.8,1,1.9);g.children[0].position.y=.5;const e=mesh(new T.TorusGeometry(.45,.09,8,24).rotateX(1.57),Glow('#36e0ff'),0,.22,.6);g.add(e,mesh(e.geometry,Glow('#36e0ff'),0,.22,-.6))}
  g.wh=wh;return g}
// ---------- sound
let ac;const tone=(f,t=.12,ty='triangle',v=.12,sl=0,at=0)=>{if(!save.snd||!ac)return;try{const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+at;o.type=ty;o.frequency.setValueAtTime(f,n);if(sl)o.frequency.exponentialRampToValueAtTime(Math.max(40,f+sl),n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+t)}catch(e){}};
const wake=()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){}};addEventListener('pointerdown',wake);addEventListener('keydown',wake);
const SC=[262,294,330,349,392,440,494,523,587,659,698,784,880,988,1047,1175];
const SND={jump:()=>tone(330,.14,'triangle',.1,260),boing:()=>tone(180,.32,'sine',.2,520),bonk:()=>tone(160,.18,'square',.06,-80),fall:()=>tone(500,.4,'sine',.12,-380),zap:()=>tone(900,.25,'sawtooth',.05,-700),cp:()=>{tone(660,.12);tone(880,.18,'triangle',.12,0,.1)},btn:()=>{tone(440,.1,'square',.06);tone(660,.2,'square',.06,0,.1)},key:()=>{tone(988,.1);tone(1319,.25,'triangle',.12,0,.08)},portal:()=>tone(300,.4,'sine',.15,900),boom:()=>tone(120,.5,'sawtooth',.1,300),zip:()=>tone(500,.9,'sine',.07,500),help:()=>tone(520,.4,'sine',.12,500),win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.28,'triangle',.14,0,i*.12))};
// ---------- build a level on the stage
const tagV=new T.Vector3();let zipM=[],S=null,cur=null,L=null,grp=null,solidM=[],hazM=[],fanM=[],keyM=[],misc=[],state='menu',vis={},cy=0,oy=0,oyT=0,winT=0,acc=0,confetti=[],veh=null;
const hero=girl();scene.add(hero);const arrow=new T.Group();{const m=Glow('#a44dff');arrow.add(mesh(new T.ConeGeometry(.42,.7,4),m),mesh(new T.CylinderGeometry(.16,.16,.6,8),m,0,.6,0));arrow.children[0].rotation.x=Math.PI;arrow.traverse(o=>o.castShadow=false);scene.add(arrow)}
function rng(s){return()=>(s=(s*16807)%2147483647)/2147483647}
function clear(){if(!grp)return;scene.remove(grp);grp.traverse(o=>{if(o.geometry)o.geometry.dispose()});if(veh){hero.remove(veh);veh=null}}
function load(def){
  clear();cur=def;grp=new T.Group();scene.add(grp);solidM=[];hazM=[];fanM=[];keyM=[];misc=[];confetti=[];zipM=[];L=buildLevel(def);
  const road=def.road!==undefined,li=road?4:def.land,land=road?{...LANDS[4],sky:['#0b0633','#7a1fa8'],g:'#1a0b52'}:LANDS[li];
  document.body.style.background=`linear-gradient(${land.sky[0]},${land.sky[1]} 75%)`;scene.fog.color.set(land.sky[1]);
  hemi.intensity=road||li===4?.85:.72;
  S=new Sim(L,{veh:road?VEH[save.v]:null});S.upd(0);
  L.solids.forEach((s,i)=>{const m=look(s,s.i??i,land);m.position.set(s.x,s.y,s.z);grp.add(m);solidM.push(m)});
  for(const h of L.haz){let m;if(h.t==='bar'){m=new T.Group();m.add(mesh(new T.CylinderGeometry(.2,.2,h.len,12).rotateZ(1.5708),M('#ff3d5a')),cyl(.3,.4,.9,M('#fff'),0,-.1,0));for(let x=-h.len/2+.5;x<h.len/2;x+=1.4)m.add(mesh(new T.CylinderGeometry(.215,.215,.5,12).rotateZ(1.5708),M('#fff'),x,0,0))}
    else if(h.t==='zap'){m=new T.Group();const z=new T.Group();for(const y of[.4,1.1,1.8,2.5])z.add(box(h.w,.12,.12,Glow('#ff2e6d'),0,y,0));m.add(z);m.z=z;for(const x of[-1,1])m.add(box(.35,3.1,.5,M('#5f6b86'),x*(h.w/2+.05),1.5,0));m.rotation.y=h.a}
    else if(h.t==='bump')m=ball(h.r,M('#ff4f8b'));
    else{const l=li;const c={0:HUE[hazM.length*2%7],1:'#8b5a2b',5:'#ffffff',6:'#6b4a4a'}[l]||'#ff4b4b';m=new T.Group();m.add(ball(h.r,M(c)));for(let j=0;j<4;j++){const e=ball(h.r*.3,M(l===5?'#cfeeff':dark(c,.8)),Math.cos(j*1.57)*h.r*.8,Math.sin(j*1.57)*h.r*.8,j%2?.2*h.r:-.2*h.r);m.add(e)}if(h.t==='ball'){const rp=box(.08,12,.08,M('#fff'),0,6,0);m.rp=rp;grp.add(rp)}}
    grp.add(m);hazM.push(m)}
  for(const f of L.fans){const m=new T.Group(),n=Math.min(40,8+f.d*f.w/6|0);m.position.set(f.x,f.y,f.z);m.f=f;const r=rng(9);for(let j=0;j<n;j++){const e=mesh(new T.BoxGeometry(f.vy?.07:.05,f.vy?1.2:.05,f.vy?.07:.05),Glow('#ffffff',.6));e.castShadow=e.receiveShadow=false;if(!f.vy){e.scale.set(1,1,30);e.rotation.y=Math.atan2(f.vx,f.vz)}e.p=[(r()-.5)*f.w,r()*f.h*.8-1,(r()-.5)*f.d];m.add(e)}
    if(f.vy)m.add(mesh(new T.CylinderGeometry(f.w*.35,f.w*.5,f.h,24,1,true),new T.MeshBasicMaterial({color:'#c9ff8f',transparent:true,opacity:.25,side:2,depthWrite:false}),0,f.h/2-1,0));grp.add(m);fanM.push(m)}
  for(const p of L.ports){const a=mesh(new T.TorusGeometry(1.15,.22,12,36),Glow('#c14dff'),p.x,p.y+1.3,p.z),b=mesh(new T.CircleGeometry(1.05,30),new T.MeshBasicMaterial({color:'#ff9bf5',transparent:true,opacity:.6,side:2}),p.x,p.y+1.3,p.z);a.rotation.y=b.rotation.y=p.a;grp.add(a,b)}
  for(const z of L.zips)if(z.z){const A=new T.Vector3(...z.a),B=new T.Vector3(...z.b);A.y+=2.9;B.y+=2.9;const l=mesh(new T.CylinderGeometry(.06,.06,A.distanceTo(B),6).rotateX(1.5708),M('#5b2a9d'));l.position.copy(A).lerp(B,.5);l.lookAt(B);grp.add(l);const hd=new T.Group();hd.add(box(1.3,.14,.14,M('#ff4fa3'),0,0,0),box(.1,.75,.1,M('#ffd23f'),0,.4,0));hd.rotation.y=Math.atan2(B.x-A.x,B.z-A.z);grp.add(hd);zipM.push({z,m:hd,A,B});for(const q of[A,B])grp.add(cyl(.14,.14,3,M('#8d5a34'),q.x+.7,q.y-1.5,q.z,8))}
  for(const k of L.keys){const m=ball(.4,M('#fff',{emissive:'#ff9be0',emissiveIntensity:.5}),k.x,k.y,k.z);grp.add(m);keyM.push(m)}
  // scenery
  const r=rng((def.i??def.road)*37+11+(road?5000:0)),P=L.path;let lo=1e9;P.forEach(p=>lo=Math.min(lo,p.y));
  for(let j=0,t=0;j<(road?26:20)&&t<200;t++){const p=P[r()*P.length|0],a=r()*6.283,d=13+r()*26,x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;if(P.some(q=>Math.hypot(q.x-x,q.z-z)<(li===8?11:9)+(q.d||0)/2))continue;const m=decor(li,r());m.position.set(x,p.y-5+r()*(li===8?3:9),z);m.rotation.y=li===8?0:r()*6.28;grp.add(m);if(li!==8)misc.push({m,y:m.position.y,p:r()*6});j++}
  const fl=new T.Mesh(new T.CircleGeometry(240,40).rotateX(-1.5708),new T.MeshBasicMaterial({color:land.g}));fl.position.set(P[P.length>>1].x,lo-(li===8?15:13),P[P.length>>1].z);if(li!==4&&!road)grp.add(fl);
  if(li===4){const pos=[];for(let j=0;j<500;j++){const a=r()*6.283,e=r()*2-1;pos.push(P[P.length>>1].x+Math.cos(a)*120*Math.sqrt(1-e*e),e*110,P[P.length>>1].z+Math.sin(a)*120*Math.sqrt(1-e*e))}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));grp.add(new T.Points(g,new T.PointsMaterial({color:'#fff',size:1.6,sizeAttenuation:false,fog:false})))}
  if(road){veh=vehicle(save.v);hero.add(veh)}
  cy=heading();oy=0;vis={x:S.x,y:S.y,z:S.z,f:S.face,w:0};winT=0;acc=0}
function heading(){const P=L.path;let a=P[Math.min(P.length-1,S.pi+1)],b=P[Math.min(P.length-1,S.pi+2)];if(a.pt)b=a;const x=(a.x+b.x)/2-S.x,z=(a.z+b.z)/2-S.z;if(Math.hypot(x,z)<1.5)return cy;return Math.atan2(x,z)}
// ---------- controls
const key={},joy={id:null,x:0,y:0},look2={id:null};let jumpHold=false,jumpHit=false;
const map={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',Space:'j'};
addEventListener('keydown',e=>{if(paused)return;const k=map[e.code];if(k&&state==='play'){e.preventDefault();if(k==='j'&&!e.repeat)jumpHit=true;key[k]=1}if(e.code==='Escape'&&state==='play')menu()});
addEventListener('keyup',e=>{const k=map[e.code];if(k)key[k]=0});addEventListener('blur',()=>{for(const k in key)key[k]=0;joy.id=null;joy.x=joy.y=0});
const pad=$('touch');
pad.addEventListener('pointerdown',e=>{e.preventDefault();try{pad.setPointerCapture(e.pointerId)}catch(_){}if(e.clientX<innerWidth*.55&&e.pointerType!=='mouse'){joy.id=e.pointerId;joy.ox=e.clientX;joy.oy=e.clientY;$('joy').style.cssText=`left:${e.clientX}px;top:${e.clientY}px;opacity:1`}else{look2.id=e.pointerId;look2.x=e.clientX}});
pad.addEventListener('pointermove',e=>{if(e.pointerId===joy.id){let x=e.clientX-joy.ox,y=e.clientY-joy.oy;const l=Math.hypot(x,y),m=46;if(l>m){x*=m/l;y*=m/l}joy.x=x/m;joy.y=y/m;$('knob').style.transform=`translate(${x}px,${y}px)`}else if(e.pointerId===look2.id){oy-=(e.clientX-look2.x)*.008;look2.x=e.clientX;oyT=2}});
const up=e=>{if(e.pointerId===joy.id){joy.id=null;joy.x=joy.y=0;$('joy').style.cssText='';$('knob').style.transform=''}if(e.pointerId===look2.id)look2.id=null};pad.addEventListener('pointerup',up);pad.addEventListener('pointercancel',up);pad.addEventListener('lostpointercapture',up);
const jb=$('jump');jb.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();jumpHit=jumpHold=true;jb.classList.add('on')});for(const n of['pointerup','pointercancel','pointerleave'])jb.addEventListener(n,()=>{jumpHold=false;jb.classList.remove('on')});
document.addEventListener('contextmenu',e=>{if(state==='play')e.preventDefault()});document.addEventListener('touchmove',e=>{if(state==='play')e.preventDefault()},{passive:false});
let gpA=false;function input(){let x=joy.x+(key.r?1:0)-(key.l?1:0),y=-joy.y+(key.u?1:0)-(key.d?1:0);const gp=[...(navigator.getGamepads?navigator.getGamepads():[])].find(Boolean);if(gp){if(Math.hypot(gp.axes[0],gp.axes[1])>.2){x+=gp.axes[0];y-=gp.axes[1]}const a=gp.buttons[0]?.pressed;if(a&&!gpA)jumpHit=true;gpA=a}
  const a=cy+oy,s=Math.sin(a),c=Math.cos(a);const o={x:s*y-c*x,z:c*y+s*x,jump:jumpHit||jumpHold||!!key.j};jumpHit=false;return o}
// ---------- each frame
let last=0;function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000||.016);last=now;if(!S)return;
  tick();if(paused){R.render(scene,cam);return}
  if(state==='play'){acc+=dt;let inp=input();while(acc>=1/60){S.step(inp,1/60);inp={...inp,jump:inp.jump&&(jumpHold||key.j)};acc-=1/60}events()}else if(state==='menu'){S.t+=dt;S.upd(dt)}
  draw(dt)}
function events(){for(const e of S.ev){if(e==='land'){const n=S.g&&S.g.note;if(n!==undefined)tone(SC[n%16],.35,'triangle',.16)}else if(SND[e])SND[e]();
    if(e==='boing'&&S.last)S.last.sq=1;if(e==='help'||e==='fall'||e==='zap'){vis.x=S.x;vis.y=S.y+(e==='help'?0:0);vis.z=S.z;S.falls===3&&e!=='help'&&say('Stuck? Tap Help me')}
    if(e==='key'){const n=L.keys.filter(k=>!k.got).length;say(n?n+' more to find':'You found them all!')}if(e==='btn')say('A new road!');if(e==='win')won()}S.ev.length=0}
function draw(dt){const t=S.t,k=Math.min(1,dt*18);
  L.solids.forEach((s,i)=>{const m=solidM[i];m.position.set(s.x,s.y,s.z);m.rotation.y=s.a;if(s.shr)m.scale.set(s.sh,1,s.sh);
    let v=s.on;if(s.cr){const f=s.ct/s.cr;if(f>0&&f<1&&!calm)m.position.x+=Math.sin(t*60)*.05;if(!s.on){const q=s.ct-s.cr;m.position.y-=q*q*9;v=q<1.1}}
    if(s.bl){const g=(t+(s.bl[2]||0))%(s.bl[0]+s.bl[1]);if(!s.on){v=true;m.scale.setScalar(.22)}else m.scale.setScalar(s.warn&&!calm?(.93+.06*Math.sin(t*22)):Math.min(1,.22+g*5))}
    if(s.fake&&s.hit)v=false;if(s.fake&&!s.hit){const [lx,lz]=S.loc(s);if(Math.abs(lx)<1.2&&Math.abs(lz)<1.2&&S.y<s.y+.1&&S.y>s.y-3)s.hit=1}
    if(s.sq){s.sq=Math.max(0,s.sq-dt*3);m.scale.y=1-.45*Math.sin(s.sq*3.14)}
    if(s.gm)s.gm.opacity=Math.max(.05,Math.abs(Math.sin(t*.8+s.i*.5))*.8);if(s.need&&s.on){m.scale.x=Math.min(1,(m.scale.x===1&&!m.gr?(m.gr=1,.05):m.scale.x)+dt*2)}
    if(s.flag)s.flag.forEach(f=>f.material.color.set(S.cp.i>=s.i?'#ffd23f':'#d9c6ff'));
    m.visible=v;if(s.k==='belt'||s.k==='log'||s.k==='goal')m.traverse(o=>{if(o.name==='belt'){const u=o.userData,q=((t*u.v/u.d+u.o)%1+1)%1;o.position.z=(q-.5)*(u.d-.3)}if(o.name==='roll')o.rotation.x=0,o.rotation.z=0,o.rotation.x=t*o.userData.v;if(o.name==='spin')o.rotation.z=t*2})});
  L.haz.forEach((h,i)=>{const m=hazM[i];if(h.t==='zap'){m.position.set(h.x,h.y,h.z);m.z.visible=h.on||h.soon;m.z.scale.y=h.soon?.15:1}else{m.position.set(h.x,h.y,h.z);if(h.t==='bar')m.rotation.y=h.a;if(h.t==='roll'){m.rotation.y=Math.atan2(h.b0[0]-h.a0[0],h.b0[2]-h.a0[2]);m.children.forEach((c,j)=>{if(j){const a=j*1.57+t*4;c.position.set((j%2?.4:-.4)*h.r,Math.cos(a)*h.r*.8,Math.sin(a)*h.r*.8)}})}if(m.rp)m.rp.position.set(h.x,h.y+6,h.z)}});
  fanM.forEach(m=>{const f=m.f;m.visible=f.on;m.children.forEach(e=>{if(!e.p)return;const l=Math.hypot(f.vx,f.vz);if(f.vy)e.position.set(e.p[0]*.6,(e.p[1]+t*7)%f.h-.5,e.p[2]*.6);else{const D=l>0&&Math.abs(f.vx*Math.sin(f.a)+f.vz*Math.cos(f.a))>l*.7?f.d:f.w,q=((t*l*1.2+e.p[2]*3+50)%D)-D/2,c=Math.cos(f.a),s=Math.sin(f.a);if(D===f.d)e.position.set(e.p[0]*c+q*s,e.p[1],-e.p[0]*s+q*c);else{const o=e.p[2];e.position.set(o*s+f.vx/l*q,e.p[1],o*c+f.vz/l*q)}}})});
  L.keys.forEach((q,i)=>{keyM[i].visible=!q.got;keyM[i].position.y=q.y+Math.sin(t*3+i)*.15});if(!calm)misc.forEach(q=>q.m.position.y=q.y+Math.sin(t*.7+q.p)*.5);
  // girl
  const jumpy=Math.abs(S.y-vis.y)>3||Math.hypot(S.x-vis.x,S.z-vis.z)>4;vis.x=jumpy&&!S.ride?S.x:S.x;vis.z=S.z;vis.y+=(S.y-vis.y)*(jumpy?1:Math.min(1,dt*30));let df=S.face-vis.f;df=Math.atan2(Math.sin(df),Math.cos(df));vis.f+=df*Math.min(1,dt*14);
  hero.position.set(vis.x,vis.y,vis.z);hero.rotation.y=vis.f;const u=hero.u,sp=Math.hypot(S.vx,S.vz);
  if(veh){const V=VEH[save.v],st=save.v>2;u.b.position.y=V.s-(st?0:.2);u.b.position.z=save.v===1?-.25:save.v===3?-.1:st?0:-.3;u.ll.rotation.x=u.rl.rotation.x=st?0:-1.4;u.la.rotation.x=u.ra.rotation.x=save.v===4?0:-1.35;u.la.rotation.z=save.v===4?-1.1:0;u.ra.rotation.z=save.v===4?1.1:0;veh.wh.forEach(q=>q.rotation.x+=S.spd*dt/q.r);const tl=S.g&&S.g.sl?-Math.atan(S.g.sl/S.g.d0)*Math.cos(S.face-S.g.a):S.g?0:-Math.max(-.3,Math.min(.35,S.vy*.03));hero.rotation.order='YXZ';hero.rotation.x+=(tl-hero.rotation.x)*Math.min(1,dt*8);hero.rotation.z+=((save.v===1||save.v>2?-df*.6:0)-hero.rotation.z)*Math.min(1,dt*8)}
  else{u.b.position.set(0,0,0);hero.rotation.x=hero.rotation.z=0;vis.w+=sp*dt*2.1;const party=S.done||state==='menu',a=S.climbing?Math.sin(t*12):Math.sin(vis.w)*Math.min(1,sp/4);if(S.ride&&S.ride.z){u.la.rotation.set(0,0,-2.9);u.ra.rotation.set(0,0,2.9);u.ll.rotation.x=.3;u.rl.rotation.x=.1}else if(!S.g&&!party&&!S.climbing){u.la.rotation.set(0,0,-2.2);u.ra.rotation.set(0,0,2.2);u.ll.rotation.x=-.7;u.rl.rotation.x=.5}else if(party){const q=Math.sin(t*7);u.la.rotation.set(0,0,-2.2-q*.5);u.ra.rotation.set(0,0,2.2+q*.5);u.ll.rotation.x=q*.25;u.rl.rotation.x=-q*.25;u.b.position.y=Math.abs(q)*.15}else{u.la.rotation.set(S.climbing?-2.6+a*.4:-a,0,-.15);u.ra.rotation.set(S.climbing?-2.6-a*.4:a,0,.15);u.ll.rotation.x=a*.9;u.rl.rotation.x=-a*.9;u.b.position.y=Math.abs(a)*.05}}
  zipM.forEach(q=>{const k=S.ride&&S.ride.zip===q.z?Math.min(1,S.ride.k):0;q.m.position.copy(q.A).lerp(q.B,k);q.m.position.y=k?S.y+1.72:q.A.y-.85+(calm?0:Math.sin(t*4)*.06)});
  // name above her head
  if(state==='play'){cam.updateMatrixWorld();tagV.set(S.x,vis.y+(veh?VEH[save.v].s:0)+1.95,S.z).project(cam);const e=$('tag'),on=tagV.z<1&&!(S.ride&&S.ride.z);e.style.visibility=on?'visible':'hidden';e.style.transform=`translate(${((tagV.x+1)/2*innerWidth).toFixed(1)}px,${((1-tagV.y)/2*innerHeight).toFixed(1)}px) translate(-50%,-100%)`}
  // arrow over the next step
  const n=S.next(S.pi);arrow.visible=state==='play'&&!!n&&!S.done&&!S.ride;if(n){let q=n;const g=L.path[S.pi];if(n.jumpin){q=L.ports.find(p=>Math.hypot(p.x-g.x,p.z-g.z)<4&&Math.abs(p.y-g.y)<1)||(L.zips.find(z=>z.from===g)||{}).a||n;if(Array.isArray(q))q={x:q[0],y:q[1],z:q[2]}}arrow.position.set(q.x,q.y+(q===n?2.6:3.6)+Math.sin(t*4)*.2,q.z);arrow.rotation.y=t*2;arrow.scale.setScalar(veh?1.8:1)}
  // camera
  oyT-=dt;if(oyT<0&&look2.id===null)oy+=(0-oy)*Math.min(1,dt*2);const wide=innerWidth>innerHeight;
  if(state==='menu'){const a=calm?.6:.6+Math.sin(t*.25)*.5,d=wide?6:7.5;const h=heading(),x=S.x+Math.sin(h+a)*d,z=S.z+Math.cos(h+a)*d;cam.position.set(x,S.y+2.6,z);cam.lookAt(S.x,S.y+(wide?.9:.1),S.z)}
  else{let d=heading()-cy;d=Math.atan2(Math.sin(d),Math.cos(d));if(S.done)cy+=dt*.8;else cy+=d*Math.min(1,dt*(veh?2.2:1.7));const D=(veh?(wide?11:14):(wide?8.6:10.5)),H=veh?6:5.2,a=cy+oy,cx=S.x-Math.sin(a)*D,cz=S.z-Math.cos(a)*D,yy=(vis.cy===undefined||jumpy)?vis.y:vis.cy+(vis.y-vis.cy)*Math.min(1,dt*7);vis.cy=yy;cam.position.set(cx,yy+H,cz);cam.lookAt(S.x+Math.sin(a)*2.2,yy+1,S.z+Math.cos(a)*2.2)}
  sun.position.set(S.x+9,S.y+32,S.z-7);sun.target.position.set(S.x,S.y,S.z);
  confetti.forEach(c=>{c.v.y-=7*dt;c.m.position.addScaledVector(c.v,dt);c.m.rotation.x+=dt*6;c.m.rotation.y+=dt*4});
  R.render(scene,cam);
  if(winT>0&&state==='play'){winT-=dt;if(winT<=0)next()}}
// ---------- winning and going on
function won(){const road=cur.road!==undefined;if(road)save.roads[cur.road]=1;else save.done[cur.i]=1;store();winT=2.4;show('win',true);$('win').textContent=road?cur.n+' done!':['Yes! You did it!','Super jumping!','Wow, so good!','You made it!','Hooray!'][cur.i%5];
  if(!calm)for(let i=0;i<70;i++){const m=mesh(new T.BoxGeometry(.18,.02,.28),M(HUE[i%7]),S.x,S.y+1.6,S.z);m.castShadow=false;grp.add(m);confetti.push({m,v:new T.Vector3((Math.random()-.5)*9,4+Math.random()*7,(Math.random()-.5)*9)})}hud()}
function next(){show('win',false);if(cur.road!==undefined){const n=ROADS.find(r=>!save.roads[r.road]&&r.road>cur.road)||ROADS.find(r=>!save.roads[r.road]);if(n)return play(n);return garage()}
  if(allDone()){return garage(true)}
  let n=null;for(let k=1;k<=100&&!n;k++){const q=LV[(cur.i+k)%100];if(!save.done[q.i])n=q}play(n)}
let sayT;function say(s){$('say').textContent=s;show('say',true);clearTimeout(sayT);sayT=setTimeout(()=>show('say',false),3200)}
function show(i,v){$(i).classList.toggle('hide',!v)}
function hud(){$('where').textContent=cur.road!==undefined?'Road '+(cur.road+1):'Task '+(cur.i+1)}
function play(def){load(def);state='play';show('board',false);show('garage',false);show('hud',true);show('win',false);hud();say(def.n+': '+def.h);try{$('c').focus()}catch(e){}}
function menu(){show('sure',false);show('fresh',true);show('hud',false);show('garage',false);show('win',false);state='menu';const n=LV.find(l=>!save.done[l.i])||LV[99];load(n);paint();show('board',true);$('board').scrollTop=0}
function paint(){const d=nDone(),n=LV.find(l=>!save.done[l.i]);$('go').textContent=n?(d?'Play task '+(n.i+1):'Play'):'Play again';$('go').onclick=()=>play(n||LV[0]);$('bar').style.width=d+'%';$('cnt').textContent=d+' of 100 tasks done';
  $('gar').querySelector('span').textContent=allDone()?'Pick your ride and drive the Electric Challenge':'Do all 100 tasks to win 5 vehicles';
  $('lands').innerHTML=LANDS.map((l,i)=>`<section style="--a:${l.sky[0]};--b:${l.sky[1]};--t:${[4,6,7].includes(i)?'#fff':'#2a1050'}"><h2>${l.n}</h2><div class="g">${LV.slice(i*10,i*10+10).map(q=>`<button data-i="${q.i}" class="${save.done[q.i]?'ok':''}"><b>${q.i+1}</b><span>${q.n}</span>${save.done[q.i]?'<svg viewBox="0 0 24 24" aria-label="done"><path d="M12 2l3 6.6 7.2.8-5.400 4.900 1.500 7.100L12 17.800 5.700 21.400l1.500-7.100L1.800 9.400 9 8.600z"/></svg>':''}</button>`).join('')}</div></section>`).join('')}
$('lands').addEventListener('click',e=>{const b=e.target.closest('button');if(b)play(LV[+b.dataset.i])});
let pics=null;function thumbs(){if(pics)return;const sc=new T.Scene(),cm=new T.PerspectiveCamera(32,1.4,.1,50);sc.add(new T.HemisphereLight('#fff','#9a86c8',.9));const l=new T.DirectionalLight('#fff',.7);l.position.set(3,6,5);sc.add(l);const pr=R.getPixelRatio();R.setPixelRatio(1);R.setSize(336,240,false);pics=VEH.map((v,i)=>{const m=vehicle(i);sc.add(m);const d=[6.6,5.4,9.2,4.6,4.4][i],y=[.7,.7,1.25,.75,.4][i];cm.position.set(d*.62,y+d*.36,d*.7);cm.lookAt(0,y,0);R.render(sc,cm);const u=R.domElement.toDataURL();sc.remove(m);return u});R.setPixelRatio(pr);size()}
function garage(party){thumbs();state='garage';const ok=allDone();show('hud',false);show('board',false);show('win',false);show('garage',true);$('garage').classList.toggle('lock',!ok);$('garage').scrollTop=0;
  $('gt').textContent=ok?(party?'You did all 100! Pick your ride':'Pick your ride'):'Your 5 vehicles';$('gs').textContent=ok?'Then drive the Electric Challenge. It is easier than the parkour!':'Finish all 100 tasks to win them. You have '+nDone()+' so far.';
  $('cars').innerHTML=VEH.map((v,i)=>`<button data-v="${i}" ${ok?'':'disabled'} class="${ok&&save.v===i?'sel':''}"><img alt="" src="${pics[i]}"><span>${v.n}</span></button>`).join('');
  $('roads').innerHTML=ROADS.map((r,i)=>`<button data-r="${i}" ${ok?'':'disabled'} class="${save.roads[i]?'ok':''}"><b>${i+1}</b><span>${r.n}</span></button>`).join('');if(party)SND.win()}
$('cars').addEventListener('click',e=>{const b=e.target.closest('button');if(b){save.v=+b.dataset.v;store();garage()}});$('roads').addEventListener('click',e=>{const b=e.target.closest('button');if(b)play(ROADS[+b.dataset.r])});
$('again').onclick=()=>{if(state==='play'&&!S.done)play(cur)};
const ask=v=>{show('sure',v);show('fresh',!v)};$('fresh').onclick=()=>ask(true);$('keep').onclick=()=>ask(false);$('wipe').onclick=()=>{save.done={};save.roads={};store();ask(false);menu()};
$('gar').onclick=()=>garage();$('back').onclick=menu;$('home').onclick=menu;$('help').onclick=()=>{if(state==='play'&&!S.done)S.help()};
const sn=()=>{for(const i of['snd2'])$(i).textContent=save.snd?'Sound on':'Sound off'};for(const i of['snd2'])$(i).onclick=()=>{save.snd=!save.snd;store();sn()};sn();
// ---------- play timer: 10 minutes, then it asks. left=null means no limit
let paused=false,left=600,tickAt=performance.now();
function tick(){const n=performance.now(),d=(n-tickAt)/1000;tickAt=n;if(paused||left===null||d>5)return;left-=d;const s=Math.max(0,Math.ceil(left)),t=(s/60|0)+':'+String(s%60).padStart(2,'0');if($('clock').textContent!==t)$('clock').textContent=t;
  if(left<=0){paused=true;for(const k in key)key[k]=0;joy.id=look2.id=null;joy.x=joy.y=0;jumpHold=jumpHit=false;$('joy').style.cssText='';$('knob').style.transform='';$('jump').classList.remove('on');show('ask',true);$('ask').scrollTop=0;SND.cp()}}
// ---------- your name: tap it to change it
const READY=['Star','Rainbow','Princess','Tiger','Sunny','Rocket','Panda','Speedy','Butterfly','Ninja','Cupcake','Lucky','Unicorn','Lion','Sparkle','Captain','Bunny','Dragon','Flower','Jumper','Kitten','Comet','Honey','Champion'];let nAt=0;
function names(){$('tag').firstChild.textContent=save.name;$('name2').textContent='Name: '+save.name}names();
function rename(){if(paused)return;paused=true;for(const k in key)key[k]=0;joy.id=look2.id=null;joy.x=joy.y=0;jumpHold=jumpHit=false;$('joy').style.cssText='';$('knob').style.transform='';$('nin').value=save.name==='Player'||READY.includes(save.name)?'':save.name;spell(false);list();show('namer',true);$('namer').scrollTop=0}
function spell(v){show('npick',!v);show('nform',v);if(v)$('nin').focus()}
function list(){$('nlist').innerHTML=READY.slice(nAt,nAt+8).map(n=>`<button>${n}</button>`).join('')}
function named(ok,pick){if(ok){save.name=(pick||$('nin').value).trim().slice(0,12)||'Player';store();names();SND.cp()}$('nin').blur();show('namer',false);paused=false;acc=0;tickAt=performance.now();scrollTo(0,0)}
$('tag').onclick=rename;$('name2').onclick=rename;$('nno').onclick=()=>{$('nin').blur();spell(false)};$('nback').onclick=()=>named(false);$('nspell').onclick=()=>spell(true);$('nmore').onclick=()=>{nAt=(nAt+8)%READY.length;list()};$('nlist').onclick=e=>{const b=e.target.closest('button');if(b)named(true,b.textContent)};$('nform').onsubmit=e=>{e.preventDefault();named(true)};
function stay(min){left=min===null?null:min*60;show('clock',min!==null);show('ask',false);show('bye',false);paused=false;acc=0}
$('mins').innerHTML=[5,10,15,20,25,30].map(m=>`<button data-m="${m}"><b>${m}</b>minutes</button>`).join('');
$('mins').onclick=e=>{const b=e.target.closest('button');if(b)stay(+b.dataset.m)};
$('tkeep').onclick=()=>stay(5);$('tfree').onclick=()=>stay(null);
$('tdone').onclick=()=>{show('ask',false);const d=nDone();$('byet').textContent=d?'Well done! You have '+d+(d===1?' star.':' stars.')+' See you next time!':'Well done! See you next time!';show('bye',true)};
$('tback').onclick=()=>{menu();stay(10)};
// ---------- start, and keep your place if the page updates
const start=d=>{menu();if(d&&d.i!==undefined&&(d.r?ROADS:LV)[d.i])play((d.r?ROADS:LV)[d.i])};
window.__pw={set left(v){left=v},get left(){return left},play:i=>play(i>99?ROADS[i-100]:LV[i]),get S(){return S},cam,set cy(v){cy=v},key,garage,menu,save,paint,R};
const hot=window.claude&&window.claude.hot;try{hot&&hot.snapshot&&hot.snapshot(()=>state==='play'?{r:cur.road!==undefined,i:cur.road??cur.i}:{})}catch(e){}
if(hot&&hot.ready)hot.ready(start);else start(hot&&hot.data);
requestAnimationFrame(frame)}
