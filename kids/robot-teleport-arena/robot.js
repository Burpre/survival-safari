// Materials, geometry helpers, robot parts and enemy machines.
const $=i=>document.getElementById(i),T=THREE,R=Math.random,PI=Math.PI,V=(x,y,z)=>new T.Vector3(x,y,z);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pick=a=>a[R()*a.length|0],lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ---------- catalogue: every shape comes in 5 x 5 x 10 = 250 versions, so 8 shapes make 2,000 designs ---------- */
const DIM=[8,5,5,10],dec=n=>[n/250|0,(n/50|0)%5,(n/10|0)%5,n%10],enc=a=>a[0]*250+a[1]*50+a[2]*10+a[3];
const CAT={
 head:[['Shape','Dome','Visor','Horned','Cyclops','Lynx','Wedge','Sensor tower','Helmet','Human, short hair','Human, long hair','Human, bald','Android face'],['Size','Compact','Standard','Wide','Tall','Heavy'],['Armour','Bare','Cheek plates','Brow guard','Full mask','Crest'],['Add-on','None','Antenna','Twin antennas','Side horns','Radar dish','Searchlight','Ear pods','Spikes','Cables','Periscope']],
 body:[['Shape','Reactor','Fortress','Racer','Sphere','Arrowhead','Roll cage','Twin core','Layered','Human, casual','Human, jacket'],['Build','Slim','Standard','Broad','Tall','Huge'],['Armour','Light','Chest plate','Side plates','Full plate','Reactive blocks'],['Add-on','None','Exhausts','Spiked shoulders','Shoulder pads','Fuel tanks','Cables','Flood lights','Ammo belts','Vents','Spare tyre']],
 legs:[['Drive','Four wheels','Six wheels','Monster truck','Tracks','Walker','Raptor','Spider','Hover','One wheel','Two wheels','Three wheels','Motorbike','Human legs'],['Stance','Low','Standard','Wide','Tall','Heavy'],['Armour','Bare','Plates','Skirts','Full armour','Spikes'],['Tyres','Slick','Street','Knobbly','Mud bogger','Chunky block','Paddle','Spiked','Chained','Twin','Beadlock']],
 back:[['Type','Jetpack','Wings','Rotor','Turbines','Delta wing','Rocket boosters','Quad fans','Grav coil','Belt jets'],['Size','Mini','Standard','Wide','Tall','Giant'],['Armour','Bare','Cowling','Fins','Armoured','Ribbed'],['Add-on','None','Smoke stacks','Lights','Tail','Cables','Winglets','Tanks','Spikes','Antenna','Vents']],
 a:[['Weapon','Laser','Rockets','Lightning','Freeze ray','Saw disc','Flamer','Plasma sword','Mega hammer','Power fists'],['Build','Snub','Standard','Long','Heavy','Oversized'],['Casing','Bare','Shroud','Box casing','Ribbed','Armoured'],['Add-on','None','Scope','Laser sight','Side tank','Bayonet','Coils','Heat fins','Cables','Twin rails','Muzzle brake']]};
CAT.b=CAT.a;const numOf=k=>k[0]=='m'?FIN.length*200:(CAT[k][0].length-1)*250;
const WEP=[
 {n:'Laser',k:'shot',cd:.14,dmg:7,sp:80,c:'#ff4a3a'},{n:'Rockets',k:'shot',cd:.85,dmg:34,sp:34,c:'#ffb02e',splash:5,home:1},{n:'Lightning',k:'bolt',cd:.5,dmg:18,rng:26,c:'#9adfff'},{n:'Freeze ray',k:'shot',cd:.24,dmg:8,sp:55,c:'#9be8ff',slow:2.5},
 {n:'Saw disc',k:'shot',cd:.75,dmg:22,sp:36,c:'#ffd9a0',saw:1},{n:'Flamer',k:'cone',cd:.06,dmg:3.8,rng:11,c:'#ff8a2b'},{n:'Plasma sword',k:'melee',cd:.36,dmg:32,rng:5.5,c:'#5dffd8'},{n:'Mega hammer',k:'melee',cd:.95,dmg:62,rng:7,c:'#ffb84a',slam:1},{n:'Power fists',k:'melee',cd:.26,dmg:24,rng:5,c:'#ffd24a'}];
const WM=[[.85,.8],[1,1],[1.12,1.1],[1.32,1.3],[1.6,1.6]];
const weaponOf=n=>{const d=dec(n),w=WEP[d[0]],m=WM[d[1]];return{...w,dmg:w.dmg*m[0]*(1+d[2]*.02),cd:w.cd*m[1]}};
const HP=[100,145,80,118,105,85,120,130,105,110],BS=[1,.86,1.18,.96,1.05,1.14,.95,.93,1.1,1.05],LS=[1.22,1.14,1.1,.9,1,1.1,1.06,1.2,1.32,1.26,1.2,1.36,1.06],LH=[0,8,12,28,8,0,6,-8,-14,-6,0,-8,4];
const LIFT=[30,26,24,31,27,34,26,28,29],BURN=[1,.62,.45,.9,.58,1.15,.55,.7,.9];
const spec=c=>{const b=dec(c.body),l=dec(c.legs),k=dec(c.back);return{hp:HP[b[0]]*[.9,1,1.06,1.05,1.18][b[1]]+b[2]*5+LH[l[0]]+l[2]*3,sp:11*BS[b[0]]*[1.08,1,.98,.98,.9][b[1]]*LS[l[0]]*(1-l[2]*.012-b[2]*.012),lift:LIFT[k[0]],burn:BURN[k[0]]*[1.1,1,.95,.95,.85][k[1]]}};
const COLS=('e8e6df b9bcbd 7d8285 4a4f53 23272a 0f1113 5b6238 3f4a2c 7c7a4b a39a6b c2a878 d8c39a 8a6b45 5f4630 3a2a20 7d1a1a a82020 d13224 e2552a f07f22 f2a516 f5c518 e8dd5a 9fbf3b 4f8f3a 1f6b45 0e4a3a 0f7f7c 2aa7b0 7cc5d4 2c7fc4 1f52a3 16305f 0e1a33 4b3a8c 6f45a8 9b5fc0 c24a86 e58aaa 7a2347').split(' ').map(c=>'#'+c);
const GLOW=Array.from({length:40},(_,i)=>i<36?`hsl(${i*10},100%,62%)`:['#ffffff','#ffe2b0','#c8e6ff','#ffd24a'][i-36]);
// name, metalness, roughness, bump strength, rust, pattern (1 camo, 2 carbon, 3 brushed), hammered
const FIN=[['Painted',.3,.62,.7,.1,0],['Matte',.05,1,.5,.08,0],['Gloss',.25,.22,.25,0,0],['Brushed metal',1,.5,.5,.04,3],['Chrome',1,.09,.15,0,0],['Rusted',.5,1,1,.95,0],['Carbon fibre',.35,.35,.3,0,2],['Camo',.1,.95,.6,.08,1],['Hammered',.95,.5,1.3,.04,0,1],['Rubber',0,1.1,.5,0,0],['Skin',0,.62,.35,-2,0,0,1],['Cloth and hair',0,1.05,.9,-2,0,0,1]];
const WEAR=['New','Used','Scratched','Battered','Wrecked'];
const SKIN=Array.from({length:40},(_,i)=>{const t=i/39,a=new T.Color('#f6d3bd'),b=new T.Color('#c98a5e'),c=new T.Color('#3b2015');return'#'+(t<.5?a.lerp(b,t*2):b.lerp(c,t*2-1)).getHexString()}),matCol=d=>d[0]==10?SKIN[d[2]]:COLS[d[2]];
const matDec=n=>[n/200|0,(n/40|0)%5,n%40],matEnc=a=>a[0]*200+a[1]*40+a[2];

/* ---------- procedural textures ---------- */
const N=512,NN=N*N;
function fbm(seed,f0,oct){const r=rng(seed),out=new Float32Array(NN);let amp=1,f=f0;for(let o=0;o<oct;o++,f*=2,amp*=.52){const L=Float32Array.from({length:f*f},r),ix=new Int32Array(N),ix2=new Int32Array(N),fx=new Float32Array(N);for(let i=0;i<N;i++){const p=i/N*f,k=p|0,t=p-k;ix[i]=k;ix2[i]=(k+1)%f;fx[i]=t*t*(3-2*t)}
  for(let y=0,i=0;y<N;y++){const a=ix[y]*f,b=ix2[y]*f,ty=fx[y];for(let x=0;x<N;x++,i++){const c=ix[x],d=ix2[x],tx=fx[x],m=L[a+c]+(L[a+d]-L[a+c])*tx,n=L[b+c]+(L[b+d]-L[b+c])*tx;out[i]+=amp*(m+(n-m)*ty)}}}
 let lo=9,hi=-9;for(const v of out){if(v<lo)lo=v;if(v>hi)hi=v}for(let i=0;i<NN;i++)out[i]=(out[i]-lo)/(hi-lo);return out}
const F1=fbm(7,4,7),F2=fbm(21,8,6);
const dtex=(fn,srgb)=>{const d=new Uint8Array(NN*4);for(let i=0;i<NN;i++){const c=fn(i);d[i*4]=c[0];d[i*4+1]=c[1];d[i*4+2]=c[2];d[i*4+3]=255}const t=new T.DataTexture(d,N,N,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;if(srgb)t.encoding=T.sRGBEncoding;t.needsUpdate=true;return t};
const nrm=(h,k)=>dtex(i=>{const x=i%N,y=i/N|0,a=h[y*N+(x+1)%N]-h[y*N+(x+N-1)%N],b=h[(y+1)%N*N+x]-h[(y+N-1)%N*N+x],q=1/Math.hypot(a*k,b*k,1);return[127.5-a*k*q*127,127.5-b*k*q*127,127.5+q*127]});
const paintCv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f(x);return c};
const redCh=c=>{const d=c.getContext('2d').getImageData(0,0,N,N).data,o=new Float32Array(NN);for(let i=0;i<NN;i++)o[i]=d[i*4]/255;return o};
const pr=rng(5);
const panel=redCh(paintCv(N,N,x=>{x.fillStyle='#c8c8c8';x.fillRect(0,0,N,N);const g=v=>`rgb(${v},${v},${v})`;(function split(a,b,w,h,d){if(d&&(w>90||h>90)){const t=.3+pr()*.4;if(w>h){split(a,b,w*t,h,d-1);split(a+w*t,b,w*(1-t),h,d-1)}else{split(a,b,w,h*t,d-1);split(a,b+h*t,w,h*(1-t),d-1)}return}
 x.fillStyle=g(190+pr()*22|0);x.fillRect(a,b,w,h);x.strokeStyle=g(70);x.lineWidth=2.5;x.strokeRect(a+1,b+1,w-2,h-2);x.fillStyle=g(238);for(const[u,v]of[[9,9],[w-9,9],[9,h-9],[w-9,h-9]]){x.beginPath();x.arc(a+u,b+v,2.6,0,7);x.fill()}if(pr()<.28&&w>44&&h>44){x.fillStyle=g(60);for(let k=0;k<4;k++)x.fillRect(a+w*.25,b+h*.3+k*h*.11,w*.5,h*.05)}})(0,0,N,N,5)}));
const scratch=redCh(paintCv(N,N,x=>{x.fillStyle='#000';x.fillRect(0,0,N,N);for(let i=0;i<170;i++){x.strokeStyle=`rgba(255,255,255,${.2+pr()*.8})`;x.lineWidth=.5+pr()*1.3;x.beginPath();const a=pr()*N,b=pr()*N,t=pr()*6;x.moveTo(a,b);x.lineTo(a+Math.cos(t)*(8+pr()*60),b+Math.sin(t)*(8+pr()*60));x.stroke()}}));
const dents=redCh(paintCv(N,N,x=>{x.fillStyle='#999';x.fillRect(0,0,N,N);for(let i=0;i<900;i++){const a=pr()*N,b=pr()*N,r=12+pr()*14,g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,'rgba(40,40,40,.75)');g.addColorStop(1,'rgba(200,200,200,0)');x.fillStyle=g;for(const u of[0,-N,N])for(const v of[0,-N,N]){if(u||v)continue;x.fillRect(a-r,b-r,2*r,2*r)}}}));
const grain=Float32Array.from({length:NN},pr);
const TX={map:dtex(i=>{const v=255*clamp((.8+.24*F1[i])*(panel[i]<.45?.5:1),0,1);return[v,v*.99,v*.97]},1),
 orm:dtex(i=>[255*clamp((F1[i]-.5)*1.5+.5+scratch[i]*.45,0,1),255*(.68+.32*F2[i]),255*F2[i]]),
 nrm:nrm(panel.map((v,i)=>v+F1[i]*.12-scratch[i]*.05),2.4),ham:nrm(dents,3.2),
 plain:dtex(i=>{const v=236+18*(F2[i]-.5);return[v,v,v]},1),pnrm:nrm(grain.map((v,i)=>v*.25+F2[i]*.3),.7),
 gmap:dtex(i=>{const cr=Math.abs(F1[i]-.5)<.005?.68:1,g=(.55+.35*F2[i]+.22*(grain[i]-.5))*cr*255;return[g,g*.95,g*.88]},1),
 gnrm:nrm(F2.map((v,i)=>v*1.1+grain[i]*.12-(Math.abs(F1[i]-.5)<.005?.2:0)),2.6)};

/* ---------- worn metal and paint shader on top of the standard PBR material ---------- */
const VWP='vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvWP=(modelMatrix*wq).xyz;';
const vivid=c=>{const a=new T.Color(c);return a.clone().convertSRGBToLinear().lerp(a,.3)};
function paint(col,f=0,w=1,o={}){const q=FIN[f],u={value:new T.Vector4(q[7]?-3:w*.25,o.rust!=null?o.rust:q[4]+w*w*.005,q[5],o.dust!=null?o.dust:.1+w*.08)};
 const m=new T.MeshStandardMaterial({color:vivid(col),map:q[7]?TX.plain:TX.map,normalMap:q[7]?TX.pnrm:q[6]?TX.ham:TX.nrm,roughnessMap:TX.orm,metalness:q[1],roughness:q[2],envMapIntensity:o.env||1});m.normalScale.set(q[3],q[3]);
 m.onBeforeCompile=s=>{s.uniforms.uA=u;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float wear;varying float vW;varying vec3 vWP;').replace('#include <project_vertex>','#include <project_vertex>\nvW=wear;'+VWP);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vW;varying vec3 vWP;uniform vec4 uA;')
  .replace('#include <color_fragment>',`#include <color_fragment>
vec4 q=texture2D(roughnessMap,vUv),q2=texture2D(roughnessMap,vUv*.23+.31);
if(uA.z>2.5)diffuseColor.rgb*=.75+.5*texture2D(roughnessMap,vUv*vec2(.4,11.)).r;
else if(uA.z>1.5){vec2 g=vUv*34.;float c=step(.5,fract((floor(g.x)+floor(g.y))*.5));diffuseColor.rgb*=mix(.3,1.,mix(sin(fract(g.x)*3.14),sin(fract(g.y)*3.14),c));}
else if(uA.z>.5){float n=texture2D(roughnessMap,vUv*.31).b;diffuseColor.rgb*=mix(1.,.38,smoothstep(.5,.53,n))*mix(1.,1.7,smoothstep(.44,.41,n));}
float wr=smoothstep(.62,.72,q.r*.55+q2.b*.3+vW*uA.x*.62+uA.x*.13),ru=smoothstep(.55,.76,(q2.r*.5+q.b*.5)*.8+uA.y*.5),du=uA.w*smoothstep(1.7,.0,vWP.y-floor(vWP.y/60.)*60.)*(.35+.65*q.b);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.40,.37),wr*(1.-ru));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.12,.04,.015),vec3(.30,.12,.045),q.b),ru);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.13,.095),du);`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(mix(mix(mix(roughnessFactor,.34,wr),.92,ru),.95,du),.04,1.);')
  .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,1.,wr)*(1.-ru*.85)*(1.-du);')};return m}
const mc={},pm=(c,f=0,w=1,o)=>mc[c+f+'_'+w+(o?JSON.stringify(o):'')]||(mc[c+f+'_'+w+(o?JSON.stringify(o):'')]=paint(c,f,w,o));
const glow=c=>mc['g'+c]||(mc['g'+c]=new T.MeshBasicMaterial({color:c,toneMapped:false}));
const softTex=new T.CanvasTexture(paintCv(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.18,'rgba(255,255,255,.55)');g.addColorStop(.5,'rgba(255,255,255,.13)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}));
const halo=(p,c,s,x=0,y=0,z=0,a=.8)=>{const k='h'+c+a,m=mc[k]||(mc[k]=new T.SpriteMaterial({map:softTex,color:c,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:a,toneMapped:false,fog:false})),o=new T.Sprite(m);o.position.set(x,y,z);o.scale.setScalar(s);p.add(o);return o};

/* ---------- geometry with bevelled, wear-marked edges ---------- */
function buf(P,Nn,U,W){const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('wear',new T.Float32BufferAttribute(W,1));return g}
function plateG(w,h,d,o={}){const b=Math.min(o.b||.03,w/3,h/3,d/3),X=w/2,Y=h/2,Z=d/2,P=[],n=[],U=[],W=[];
 const tp=(x,y,z)=>{const t=(y+Y)/h;return[x*lerp(1,o.tx||1,t)+(o.sx||0)*t,y,z*lerp(1,o.tz||1,t)+(o.sz||0)*t]};
 const pt=(a,sx,sy,sz)=>a==0?tp(sx*X,sy*(Y-b),sz*(Z-b)):a==1?tp(sx*(X-b),sy*Y,sz*(Z-b)):tp(sx*(X-b),sy*(Y-b),sz*Z);
 const tri=(A,B,C,k)=>{let ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C[0]-A[0],vy=C[1]-A[1],vz=C[2]-A[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz)||1;const cx=A[0]+B[0]+C[0]-(o.sx||0)*1.5,cy=A[1]+B[1]+C[1],cz=A[2]+B[2]+C[2]-(o.sz||0)*1.5;if(nx*cx+ny*cy+nz*cz<0){[B,C]=[C,B];l=-l}nx/=l;ny/=l;nz/=l;const ax=Math.abs(nx),ay=Math.abs(ny),az=Math.abs(nz);for(const q of[A,B,C]){P.push(...q);n.push(nx,ny,nz);W.push(k);ax>=ay&&ax>=az?U.push(q[2],q[1]):ay>=az?U.push(q[0],q[2]):U.push(q[0],q[1])}};
 const qd=(a,b1,c,d1,k)=>{tri(a,b1,c,k);tri(a,c,d1,k)},S=[-1,1];
 for(const s of S){qd(pt(0,s,-1,-1),pt(0,s,1,-1),pt(0,s,1,1),pt(0,s,-1,1),0);qd(pt(1,-1,s,-1),pt(1,1,s,-1),pt(1,1,s,1),pt(1,-1,s,1),0);qd(pt(2,-1,-1,s),pt(2,1,-1,s),pt(2,1,1,s),pt(2,-1,1,s),0);
  for(const t of S){qd(pt(0,s,t,-1),pt(0,s,t,1),pt(1,s,t,1),pt(1,s,t,-1),1);qd(pt(0,s,-1,t),pt(0,s,1,t),pt(2,s,1,t),pt(2,s,-1,t),1);qd(pt(1,-1,s,t),pt(1,1,s,t),pt(2,1,s,t),pt(2,-1,s,t),1);for(const r of S)tri(pt(0,s,t,r),pt(1,s,t,r),pt(2,s,t,r),1)}}
 return buf(P,n,U,W)}
function revG(pf,sg=16){const P=[],n=[],U=[],W=[];for(let i=0;i<pf.length-1;i++){const[a,y0]=pf[i],[b,y1]=pf[i+1],dr=b-a,dy=y1-y0,l=Math.hypot(dr,dy)||1,nr=dy/l,ny=-dr/l,w=l<.045?1:0;for(let k=0;k<sg;k++){const t0=k/sg*PI*2,t1=(k+1)/sg*PI*2,q=(r,y,t)=>{P.push(Math.cos(t)*r,y,Math.sin(t)*r);n.push(Math.cos(t)*nr,ny,Math.sin(t)*nr);W.push(w);Math.abs(dy)>Math.abs(dr)?U.push(t*Math.max(a,b),y):U.push(Math.cos(t)*r,Math.sin(t)*r)};q(a,y0,t0);q(b,y1,t0);q(b,y1,t1);q(a,y0,t0);q(b,y1,t1);q(a,y0,t1)}}return buf(P,n,U,W)}
const conv=(g,k=1)=>{g=g.toNonIndexed();const c=g.attributes.position.count,u=g.attributes.uv;for(let i=0;i<c;i++)u.setXY(i,u.getX(i)*k*3,u.getY(i)*k*1.6);g.setAttribute('wear',new T.BufferAttribute(new Float32Array(c),1));return g};
let uo=0;const add=(p,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0,sc)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);if(sc)o.scale.set(...sc);p.add(o);uo+=.37;o.userData.u=uo%7;return o};
const bx=(p,m,w,h,d,x,y,z,o={})=>add(p,plateG(w,h,d,o),m,x,y,z,o.rx||0,o.ry||0,o.rz||0);
const cy=(p,m,rt,rb,h,x,y,z,rx=0,rz=0,sg=16)=>{const c=Math.min(.022,h/4,Math.max(rt,rb)/3);return add(p,revG([[0,-h/2],[Math.max(0,rb-c),-h/2],[rb,-h/2+c],[rt,h/2-c],[Math.max(0,rt-c),h/2],[0,h/2]],sg),m,x,y,z,rx,0,rz)};
const cz=(p,m,rt,rb,h,x,y,z,sg)=>cy(p,m,rt,rb,h,x,y,z,PI/2,0,sg),cx=(p,m,r,h,x,y,z,sg)=>cy(p,m,r,r,h,x,y,z,0,PI/2,sg);
const sp=(p,m,r,x,y,z,s,seg=20)=>add(p,conv(new T.SphereGeometry(r,seg,seg*.7|0),r),m,x,y,z,0,0,0,s);
const tor=(p,m,r,t,x,y,z,rx=0,ry=0,sg=26)=>add(p,conv(new T.TorusGeometry(r,t,8,sg),r),m,x,y,z,rx,ry);
const hose=(p,m,r,...pts)=>add(p,conv(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>V(...q))),12,r,6),.4),m);
const spike=(p,m,r,h,x,y,z,rx=0,rz=0)=>cy(p,m,.004,r,h,x,y,z,rx,rz,8);
const bone=(p,x=0,y=0,z=0)=>{const g=new T.Group;g.position.set(x,y,z);g.userData.bone=1;p.add(g);return g};
// merges all plates of a bone that share a material, so one robot costs few draw calls
function bake(root,uvk=.6){const bones=[];root.traverse(o=>{if(o===root||o.userData.bone)bones.push(o)});for(const b of bones){const by=new Map;for(const o of[...b.children])if(o.isMesh&&!o.userData.keep){by.has(o.material)||by.set(o.material,[]);by.get(o.material).push(o);b.remove(o)}
 for(const[m,L]of by){let n=0;for(const o of L)n+=o.geometry.attributes.position.count;const A=[new Float32Array(n*3),new Float32Array(n*3),new Float32Array(n*2),new Float32Array(n)];let i=0;for(const o of L){o.updateMatrix();const g=o.geometry;g.applyMatrix4(o.matrix);A[0].set(g.attributes.position.array,i*3);A[1].set(g.attributes.normal.array,i*3);const u=g.attributes.uv.array,f=o.userData.u||0;for(let k=0;k<u.length;k+=2){A[2][i*2+k]=u[k]*uvk+f;A[2][i*2+k+1]=u[k+1]*uvk+f*.61}A[3].set(g.attributes.wear.array,i);i+=g.attributes.position.count;g.dispose()}
  const o=new T.Mesh(buf(...A),m);o.castShadow=!m.isMeshBasicMaterial;o.receiveShadow=true;b.add(o)}}return root}
const free=g=>g.traverse(o=>{if(o.isMesh&&!o.geometry.shared)o.geometry.dispose()});

/* ---------- human shapes ---------- */
const lim=(p,m,pts,x=0,y=0,z=0,rx=0,sc=null,sg=20,sm=0)=>add(p,conv(new T.LatheGeometry(new T.SplineCurve(pts.map(q=>new T.Vector2(...q))).getPoints(sm?26:16).map(v=>(v.x=Math.max(.001,v.x),v)),sg),.45),m,x,y,z,rx,0,0,sc);
const EW=new T.MeshStandardMaterial({color:'#e9e6e0',roughness:.18}),PU=new T.MeshBasicMaterial({color:'#050505'}),LI=paint('#a5524b',10,0);
function faceG(){const g=new T.SphereGeometry(1,56,44),p=g.attributes.position,G=(x,y,a,b,s,t)=>Math.exp(-((x-a)**2)/(s*s)-((y-b)**2)/(t*t));for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),X=x*.222,Y=y*.285,Z=z*.245;const lo=Math.max(0,-y),f=smooth(.15,.75,z);X*=1-.30*lo**1.6;if(z<0)Z*=1-.45*lo**1.4;else Z*=1-.12*lo**2.2;const a=Math.abs(X);
  Z+=f*(.05*G(X,Y,0,-.045,.022,.034)+.026*G(X,Y,0,.015,.017,.055)-.030*G(a,Y,.078,.036,.042,.03)+.012*G(a,Y,.07,.092,.07,.022)+.013*G(a,Y,.115,-.03,.045,.04)+.014*G(X,Y,0,-.13,.055,.032)-.008*G(X,Y,0,-.165,.05,.013)+.022*G(X,Y,0,-.215,.05,.035)+.010*G(a,Y,.022,-.055,.013,.014));p.setXYZ(i,X,Y,Z)}g.computeVertexNormals();return conv(g,.5)}

/* ---------- tyres ---------- */
function tyre(p,m,r,w,tr,x,y,z){const t=bone(p,x,y,z),{Y,S,F,X}=m,one=(o,ww)=>{
  add(t,revG([[r*.55,-ww/2],[r*.8,-ww*.54],[r*.95,-ww*.45],[r,-ww*.3],[r,ww*.3],[r*.95,ww*.45],[r*.8,ww*.54],[r*.55,ww/2]],26),Y,o,0,0,0,0,PI/2);
  const lug=(n,off,sz,xx,skew=0,mt=Y)=>{for(let i=0;i<n;i++){const a=(i+off)/n*PI*2,k=add(t,plateG(...sz,{b:.012}),mt,o+xx,Math.cos(a)*(r+sz[1]*.32),Math.sin(a)*(r+sz[1]*.32));k.rotation.order='XYZ';k.rotation.set(a,0,0);k.rotateY(skew)}};
  if(tr==1)for(const q of[-.3,0,.3])lug(20,q?0:.5,[ww*.22,.03,r*.2],q*ww);
  if(tr==2||tr==8||tr==9){for(const q of[-.42,-.14,.14,.42])lug(15,Math.abs(q)>.3?0:.5,[ww*.2,.12,r*.22],q*ww)}
  if(tr==3)for(const q of[-1,1])lug(11,q>0?0:.5,[ww*.56,.17,r*.17],q*ww*.27,q*.55);
  if(tr==4)for(const q of[-1,1])lug(13,q>0?0:.5,[ww*.5,.11,r*.32],q*ww*.28);
  if(tr==5)lug(13,0,[ww*1.05,.2,r*.07],0);
  if(tr==6)for(const q of[-.32,0,.32])for(let i=0;i<12;i++){const a=(i+(q?0:.5))/12*PI*2;spike(t,X,.035,.15,o+q*ww,Math.cos(a)*(r+.05),Math.sin(a)*(r+.05),a)}
  if(tr==7){for(const q of[-1,1])lug(12,0,[ww*.62,.06,.05],q*ww*.26,q*.6,X);tor(t,X,r*.93,.02,o-ww*.5,0,0,0,PI/2);tor(t,X,r*.93,.02,o+ww*.5,0,0,0,PI/2)}};
 if(tr==8){one(-w*.34,w*.62);one(w*.34,w*.62)}else one(0,w);
 const e=tr==8?w*.6:w*.42;for(const s of[-1,1]){cx(t,F,r*.56,.05,s*e*.6,0,0,20);tor(t,S,r*.55,.03,s*e,0,0,0,PI/2);cx(t,S,r*.17,.08,s*e,0,0,10);for(let i=0;i<6;i++){const a=i*PI/3;bx(t,S,.05,r*.42,r*.13,s*e*.92,Math.cos(a)*r*.33,Math.sin(a)*r*.33,{rx:a});if(tr==9)for(const d of[0,.5])cx(t,X,.022,.05,s*(e+.03),Math.cos(a+d)*r*.56,Math.sin(a+d)*r*.56,6)}}
 return t}

/* ---------- weapon, sits in the hand and points along +z ---------- */
function weapon(p,n,m,lite){const[s,z,c,a]=dec(n),w=WEP[s],G=glow(w.c),{M,S,F,K,X}=m,q=[[.85,.7],[1,1],[1,1.35],[1.25,1.1],[1.5,1.35]][z],g=new T.Group,L=1;
 if(s==0){bx(g,F,.2,.24,.55,0,0,.12);cz(g,F,.075,.09,.7,0,.02,.62);for(let k=0;k<4;k++)cz(g,X,.105,.105,.03,0,.02,.45+k*.13);cz(g,G,.045,.045,.03,0,.02,.985,10);bx(g,G,.215,.03,.3,0,.03,.12)}
 if(s==1){bx(g,F,.44,.44,.85,0,.02,.32,{b:.05});for(const x of[-.11,.11])for(const y of[-.09,.13]){cz(g,K,.085,.085,.05,x,y,.74);cz(g,S,.055,.02,.1,x,y,.76)}bx(g,S,.47,.08,.5,0,.2,.25)}
 if(s==2){cz(g,F,.1,.17,.6,0,0,.2);for(let k=0;k<4;k++)tor(g,k%2?X:S,.19-k*.025,.035,0,0,.25+k*.14);sp(g,G,.085,0,0,.86,null,10);for(const r of[0,2.1,4.2])cz(g,X,.012,.02,.5,Math.cos(r)*.14,Math.sin(r)*.14,.68,6)}
 if(s==3){cz(g,F,.17,.13,.6,0,0,.2);cz(g,X,.09,.15,.3,0,0,.65);cz(g,G,.06,.06,.03,0,0,.81,10);cz(g,S,.1,.1,.42,0,.24,.15);cz(g,G,.104,.104,.05,0,.24,.15)}
 if(s==4){bx(g,F,.24,.14,.6,0,0,.2);cy(g,X,.42,.42,.035,0,.1,.55,0,0,28);for(let k=0;k<16;k++){const r=k*PI/8;bx(g,X,.1,.03,.1,Math.cos(r)*.42,.1,.55+Math.sin(r)*.42,{ry:-r+.6,b:.008})}cy(g,S,.12,.12,.09,0,.1,.55);bx(g,S,.9,.05,.4,0,.18,.4,{tz:.8})}
 if(s==5){cz(g,F,.07,.1,.9,0,.04,.45);cz(g,X,.11,.085,.2,0,.04,.9);cz(g,G,.05,.05,.02,0,.04,1.0,10);cz(g,S,.13,.13,.5,-.14,-.13,.15);cz(g,S,.13,.13,.5,.14,-.13,.15);hose(g,K,.03,[.14,-.13,.4],[.16,.02,.55],[0,.04,.7])}
 if(s==6){cz(g,F,.055,.065,.45,0,0,.05);bx(g,S,.42,.09,.12,0,0,.3);bx(g,X,.05,.24,1.7,0,0,1.18,{b:.015});bx(g,G,.06,.035,1.72,0,.125,1.18);bx(g,G,.06,.035,1.72,0,-.125,1.18)}
 if(s==7){cz(g,F,.06,.06,1.5,0,0,.55);for(let k=0;k<5;k++)cz(g,K,.072,.072,.06,0,0,-.05+k*.1);bx(g,X,.5,.95,.5,0,0,1.32,{b:.07});bx(g,S,.54,.3,.54,0,0,1.32);for(const y of[-.5,.5])bx(g,F,.56,.1,.56,0,y,1.32,{b:.04});bx(g,G,.52,.05,.3,0,.22,1.32)}
 if(s==8){bx(g,M,.24,.27,.2,0,0,.02,{b:.05});for(let k=0;k<4;k++){const y=.1-k*.066;cz(g,F,.036,.036,.14,0,y,.16,10);sp(g,X,.04,0,y,.24,null,10);cx(g,F,.034,.1,-.05,y,.24,10);cz(g,F,.032,.032,.09,-.1,y,.18,10);bx(g,G,.05,.03,.02,.03,y,.285,{b:.006})}cy(g,F,.036,.036,.14,-.02,.15,.14,1.1,.5,10);cz(g,S,.14,.12,.16,0,0,-.12);tor(g,G,.135,.012,0,0,-.05)}
 const me=s>5,o=me?-.05:.12;
 if(c==1)cz(g,M,.17,.17,.4,0,.02,o);if(c==2)bx(g,M,.36,.36,.5,0,.02,o,{b:.05});if(c==3)for(let k=0;k<5;k++)cz(g,M,.18,.18,.045,0,.02,o-.18+k*.09);if(c==4)for(const x of[-1,1])bx(g,M,.07,.42,.62,x*.24,.02,o+.05,{b:.03,rz:x*.12});
 const y=.2+(c==2?.03:0);
 if(a==1){cz(g,F,.055,.055,.34,0,y+.1,o);cz(g,glow('#7fd0ff'),.04,.04,.01,0,y+.1,o+.17,10);bx(g,F,.04,.1,.1,0,y,o)}
 if(a==2){cz(g,F,.03,.03,.25,.2,.1,o);cz(g,glow('#ff2a1a'),.018,.018,.02,.2,.1,o+.13,8)}
 if(a==3)cz(g,S,.1,.1,.42,.29,.02,o);if(a==4&&!me)bx(g,X,.02,.1,.55,0,-.17,.8,{tx:.2});if(a==4&&me)spike(g,X,.05,.3,0,0,-.35,-PI/2);
 if(a==5)for(let k=0;k<3;k++)tor(g,X,.21,.022,0,.02,o-.12+k*.12);if(a==6)for(let k=0;k<6;k++)bx(g,X,.42,.02,.03,0,y-.03,o-.2+k*.08,{b:.004});
 if(a==7)for(const x of[-1,1])hose(g,K,.025,[x*.14,.05,-.3],[x*.32,-.08,-.05],[x*.12,.04,.35]);if(a==8)for(const x of[-1,1])bx(g,X,.035,.05,.95,x*.15,.12,.45,{b:.008});if(a==9){cz(g,F,.14,.14,.16,0,.02,me?-.22:1.0);if(!me)for(const x of[-1,1])bx(g,K,.06,.08,.06,x*.12,.02,1.0,{b:.008})}
 g.updateMatrix();for(const k of[...g.children]){k.updateMatrix();const e=new T.Matrix4().makeScale(q[0],q[0],q[1]).multiply(k.matrix);if(k.isMesh){k.geometry.applyMatrix4(e);k.geometry.computeBoundingSphere();k.position.set(0,0,0);k.rotation.set(0,0,0);k.scale.set(1,1,1);p.add(k)}}
 if(!lite)halo(p,w.c,me?1.1:.5,0,.02,(me?1.3:.95)*q[1],.35)}

/* ---------- parts that transform: tyre rockets and back boosters ---------- */
const flameMat=()=>mc.fl||(mc.fl=new T.MeshBasicMaterial({color:'#5a9dff',transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,side:2})),flameMat2=()=>mc.fl2||(mc.fl2=new T.MeshBasicMaterial({color:'#ff5a12',transparent:true,opacity:.62,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,side:2}));
function flame(p,r,l,y,back){const o=new T.Group;for(const[k,m]of[[1,flameMat2()],[.6,flameMat()]]){const g=new T.ConeGeometry(r*k,l*(k<1?.7:1),12,1,true).translate(0,-l*(k<1?.35:.5),0).rotateX(PI).translate(0,-l*(k<1?.7:1),0),f=new T.Mesh(g,m);f.userData.keep=1;o.add(f)}o.userData.bone=1;const h=new T.Group;h.userData.bone=1;h.add(o);h.position.y=y;if(back)h.rotation.x=PI/2;p.add(h);return o}
// a rocket engine that grows out of a tyre's hub, nozzle down
function rocket(r,p,m,rad,x,y,z,wheel){const b=bone(p,x,y,z),k=rad*.52;add(b,revG([[0,rad*1.15],[k*.35,rad*.98],[k*.75,rad*.62],[k,rad*.2],[k,-rad*.55],[k*.62,-rad*.68]],18),m.M);add(b,revG([[k*1.02,-rad*.12],[k*1.09,-rad*.1],[k*1.09,rad*.1],[k*1.02,rad*.12]],18),m.S);add(b,revG([[k*.5,-rad*.62],[k*.62,-rad*.75],[k*1.12,-rad*1.2],[k*1.05,-rad*1.2],[k*.4,-rad*.7]],18),m.X);
 for(let i=0;i<4;i++){const a=i*PI/2+.78;bx(b,m.S,rad*.5,rad*.5,.03,Math.cos(a)*k*1.2,-rad*.42,Math.sin(a)*k*1.2,{ry:-a,tx:.35,b:.008})}const f=flame(b,k*.95,rad*3,-rad*1.12);b.visible=false;r.rk.push({b,f,w:wheel})}

/* ---------- robot. lite=1 builds a cheaper one for the other players ---------- */
function robot(c,lite){const gl=GLOW[c.glow]||GLOW[0],E=glow(gl),mt=n=>{const d=matDec(n);return pm(matCol(d),d[0],d[1])},m={SK:mt(c.m5),HA:mt(c.m6),M:mt(c.m1),S:mt(c.m2),F:mt(c.m3),Y:pm(COLS[matDec(c.m4)[2]],matDec(c.m4)[0],matDec(c.m4)[1],{rust:0,dust:.55}),K:pm('#15171a',9,0,{rust:0}),X:pm('#aeb4b8',3,1)},{M,S,F,K,X,SK,HA}=m;
 const root=new T.Group,r={g:root,legs:[],wheels:[],rot:[],noz:[],rk:[],lite,stow:0,fly:0,run:0},g=r.chassis=bone(root);
 const[ls,lz,lp,la]=dec(c.legs),sx=[1,1,1.25,1,1.15][lz],sy=[.86,1,1,1.22,1.08][lz];const HH=dec(c.head)[0],HBd=dec(c.body)[0],bodyP=HBd==9?'manjacket':HH==9?'womanlong':'man',headP=HH==9?'womanlong':HBd==9?'manjacket':'man',PBx=typeof PB!='undefined'?PB:()=>null,RB=HBd>7&&PBx(bodyP),legP=HBd>7?bodyP:'man',RL=ls==12&&PBx(legP),RH=HH>7&&HH<11&&PBx(headP),HS=1.5,jt=(p,b)=>humanPose(p).at[b];
 const tone=matDec(c.m5),hopt={tone:tone[0]==10?tone[2]:6,hc:COLS[matDec(c.m6)[2]],eye:1+(c.glow|0)%4},tintC=n=>'#'+new T.Color('#fff').lerp(new T.Color(matCol(matDec(n))),.62).getHexString();
 const hip=RL?jt(legP,'thighL').y*HS*sy:1.0*sy+(ls==8?.26:ls==9?.1:ls==11?.12:ls==12?.02:0),HB=dec(c.body)[0]>7;
 const wheel=(rad,w,x,z)=>{const b=tyre(root,m,rad,w,la,x*sx,rad,z);b.userData.b=[x*sx,rad,z,rad];r.wheels.push(b)};
 const fender=(x,z,rad)=>{if(lp==1||lp==3)bx(g,M,.36,.06,rad*1.7,x*sx,rad*2+.1,z,{b:.02});if(lp==2||lp==3)bx(g,M,.05,.3,rad*1.8,x*sx*1.28,rad*1.65,z,{b:.02});if(lp==4)for(const q of[-1,0,1])spike(g,X,.045,.22,x*sx*1.12,rad*2+.12,z+q*.18)};
 if(ls==0||ls==1||ls==2){const rad=[.4,.33,.58][ls],zs=ls==1?[-.68,0,.68]:ls==2?[-.68,.68]:[-.52,.52];
  bx(g,F,.5,.24,1.35,0,hip-.32,0,{b:.05});bx(g,S,.62,.16,.7,0,hip-.16,0,{b:.05});bx(g,M,.56,.2,.3,0,hip-.36,.78,{b:.06,tz:.6});bx(g,M,.56,.2,.3,0,hip-.36,-.78,{b:.06,tz:.6});cy(g,F,.24,.3,.2,0,hip-.04,0);
  for(const z of zs)for(const s of[-1,1]){wheel(rad,ls==2?.42:.3,s*(ls==2?.74:.62),z);cx(g,F,.06,.5*sx,s*.36*sx,rad,z);cy(g,X,.035,.035,.5,s*.36*sx,hip-.32,z,0,-s*.5);for(let k=0;k<5;k++)tor(g,K,.065,.016,s*(.29+k*.03)*sx,hip-.2-k*.055,z,PI/2,0,10);fender(s*(ls==2?.74:.62),z,rad)}
  for(const s of[-1,1]){sp(g,E,.045,s*.2,hip-.34,.93,null,8);cz(g,X,.04,.05,.35,s*.2,hip-.45,-.85)}}
 if(ls==3){bx(g,F,.8,.36,.95,0,hip-.3,0,{b:.05});cy(g,F,.3,.38,.16,0,hip-.06,0);for(const s of[-1,1]){const x=s*.6*sx;for(let k=0;k<30;k++){const t=k/30,L=1.05,h=.48,pe=2*L+PI*h/1;let d=t*pe,yy,zz,a;const rr=h/2;if(d<L){zz=-L/2+d;yy=h+.03;a=0}else if(d<L+PI*rr){a=(d-L)/rr;zz=L/2+Math.sin(a)*(rr+.03);yy=rr+.015+Math.cos(a)*(rr+.015)}else if(d<2*L+PI*rr){zz=L/2-(d-L-PI*rr);yy=.02;a=0}else{a=PI+(d-2*L-PI*rr)/rr;zz=-L/2+Math.sin(a)*(rr+.03);yy=rr+.015+Math.cos(a)*(rr+.015)}bx(g,F,.4,.05,.1,x,yy,zz,{rx:a,b:.01});if(la>1)bx(g,m.Y,.36,.07,.045,x,yy+(a?0:yy>.2?.03:-.0),zz,{rx:a,b:.01})}
   for(const z of[-.48,-.16,.16,.48]){const b=tyre(root,m,.19,.24,0,x,.25,z);b.userData.b=[x,.25,z,.19];r.wheels.push(b)}bx(g,S,.12,.12,1.0,x*.72,.42,0);if(lp)bx(g,M,.46,.06,1.3,x,.6,0,{b:.02});if(lp>1)bx(g,M,.05,.26,1.25,x+s*.23,.46,0,{b:.02});if(lp==4)for(let k=0;k<5;k++)spike(g,X,.04,.2,x,.7,-.5+k*.25)}}
 if(ls==4||ls==5){const rp=ls==5;bx(g,F,.5,.24,.4,0,hip,0,{b:.05});bx(g,M,.28,.3,.12,0,hip-.06,.22,{tx:1.5,b:.03});cx(g,F,.12,.95*sx,0,hip,0);
  for(const s of[-1,1]){const l=bone(root,s*.38*sx,hip,0),th=.46*sy,kn=bone(l,0,-th,0),ft=bone(kn,0,-th,0);l.userData.r=kn.userData.r=rp;cx(l,S,.17,.24,0,0,0);cy(l,F,.1,.08,th,0,-th/2,0);bx(l,M,.27,th*.85,.33,s*.02,-th*.48,.04,{tx:1.15,tz:1.15,b:.05});cy(l,X,.03,.03,th*.9,0,-th*.5,-.19,.12);
   cx(kn,F,.12,.26,0,0,0);bx(kn,F,.14,th,.16,0,-th/2,0);bx(kn,M,.27,th*.86,.3,0,-th*.54,rp?-.04:.06,{tx:.85,b:.05,tz:.8});cy(kn,X,.028,.028,th*.8,s*.1,-th*.45,-.17,-.1);bx(kn,S,.2,.18,.1,0,.02,.13,{b:.04});
   cx(ft,F,.09,.24,0,.0,0);bx(ft,S,.32,.12,.5,0,-.05,.1,{tz:.7,tx:.8,b:.03});for(const q of[-1,0,1])bx(ft,F,.085,.08,.2,q*.11,-.07,.4,{b:.02,tz:.7});if(la){const b=tyre(ft,m,.17,.18,la,0,.0,-.24);b.userData.foot=1;r.wheels.push(b)}
   if(lp==1||lp==3)bx(l,S,.08,.3,.36,s*.18,-.14,.02,{b:.03});if(lp==2||lp==3)bx(l,M,.34,.26,.06,0,-.06,.25,{b:.02,rx:-.15});if(lp==4)for(const q of[0,1])spike(kn,X,.045,.2,0,-.1-q*.17,.27,PI/2);r.legs.push({l,kn,ft,rp})}}
 if(ls==6){cy(g,F,.42,.34,.26,0,hip-.05,0);cy(g,S,.46,.46,.08,0,hip+.03,0);for(let i=0;i<6;i++){const a=i*PI/3+PI/6,l=bone(root,Math.cos(a)*.36*sx,hip-.05,Math.sin(a)*.36*sx);l.userData.a=-a;l.rotation.y=-a;const k=1*sx;sp(l,F,.11,0,0,0,null,12);bx(l,M,.62*k,.14,.18,.3*k,.14,0,{rz:.45,b:.04});cx(l,F,.09,.2,.58*k,.27,0);bx(l,S,.15,1.12*sy,.15,.72*k,-.28*sy,0,{rz:.22,tx:.75,tz:.8,b:.04});cy(l,X,.022,.022,.55,.45*k,.02,0,0,-.6);spike(l,X,.07,.3,.86*k,-.86*sy,0,PI);if(lp)bx(l,M,.3,.06,.26,.35*k,.24,0,{rz:.45,b:.02});if(lp>2)spike(l,X,.04,.24,.6*k,.4,0);if(la&&!lite){const t=tyre(l,m,.12,.12,la,.84*k,-.8*sy,0);t.userData.foot=1;r.wheels.push(t)}r.legs.push({l,sp:1})}}
 if(ls==7){cy(g,F,.17,.22,Math.max(.2,hip-.86),0,(hip+.94)/2,0);add(g,revG([[0,.42],[.2,.42],[.34,.5],[.6*sx,.62],[.66*sx,.72],[.6*sx,.8],[.3,.98],[0,1]],28),M);tor(g,S,.62*sx,.055,0,.7,0,PI/2);tor(g,E,.3,.035,0,.43,0,PI/2);for(let i=0;i<4;i++){const a=i*PI/2+PI/4,x=Math.cos(a)*.62*sx,z=Math.sin(a)*.62;cy(g,F,.15,.17,.26,x,.6,z);cy(g,E,.1,.1,.02,x,.465,z);if(lp)bx(g,M,.24,.2,.1,x*1.2,.72,z*1.2,{ry:-a+PI/2,b:.03});if(lp==4)spike(g,X,.05,.25,x*1.3,.75,z*1.3,PI/2)}r.hov=halo(root,gl,2.2,0,.35,0,.35);if(la)for(const s of[-1,1]){const t=tyre(root,m,.24,.18,la,s*.78*sx,.5,-.25);t.userData.foot=1;r.wheels.push(t)}}
 if(ls==8||ls==9){const R0=ls==8?.52:.5,w=ls==8?.34:.3;for(const s of ls==8?[0]:[-1,1])wheel(R0,w,s*.52,0);cy(g,F,.2,.26,.16,0,hip-.04,0);
  if(ls==8){for(const s of[-1,1]){bx(g,M,.09,.62,.24,s*.27*sx,hip-.36,0,{b:.03,tz:.7});cx(g,X,.09,.12,s*.27*sx,R0,0);cy(g,X,.025,.025,.55,s*.33*sx,hip-.36,.12,.12)}bx(g,S,.66*sx,.12,.4,0,hip-.1,0,{b:.04});bx(g,M,.36,.05,.95,0,R0*2+.09,0,{b:.02});for(const z of[-1,1])bx(g,M,.36,.05,.3,0,R0*2-.02,z*.56,{rx:z*.75,b:.02})}
  else{bx(g,F,.55,.34,.55,0,hip-.3,0,{b:.06});bx(g,M,.6,.2,.62,0,hip-.16,0,{b:.05});cx(g,X,.07,.95*sx,0,R0,0);for(const s of[-1,1])fender(s*.52,0,R0);for(const s of[-1,1])sp(g,E,.05,s*.18,hip-.28,.29,null,8)}
  if(ls==8&&lp==4)for(const s of[-1,1])spike(g,X,.05,.3,s*.36,hip-.1,0,0,-s*PI/2)}
 if(ls==10){wheel(.44,.32,0,.72);for(const s of[-1,1]){wheel(.4,.32,s*.58,-.42);fender(s*.58,-.42,.4);cy(g,X,.03,.03,.5,s*.34*sx,hip-.38,-.42,0,-s*.6);bx(g,F,.07,.5,.1,s*.24,.62,.62,{rx:-.35,b:.02})}bx(g,F,.42,.24,1.15,0,hip-.3,-.05,{b:.05});bx(g,M,.52,.18,.7,0,hip-.15,-.15,{b:.05});bx(g,M,.4,.22,.4,0,hip-.2,.5,{b:.06,tz:.6});cy(g,F,.22,.28,.16,0,hip-.03,0);cx(g,X,.05,1.0*sx,0,.4,-.42);sp(g,E,.07,0,hip-.2,.72,null,10)}
 if(ls==11){wheel(.42,.24,0,.82);wheel(.42,.3,0,-.78);for(const s of[-1,1]){hose(g,X,.035,[s*.17,.42,.82],[s*.17,.75,.66],[s*.15,1.12,.46]);bx(g,F,.06,.09,.8,s*.2,.48,-.42,{b:.02});cz(g,X,.06,.075,.85,s*.27,.42,-.5);cy(g,X,.03,.03,.5,s*.2,.72,-.52,-.55);for(let k=0;k<4;k++)bx(g,F,.18,.03,.32,s*.13,.56+k*.07,.12,{b:.008});hose(g,X,.022,[s*.05,1.14,.46],[s*.3,1.2,.42],[s*.46,1.14,.3]);cx(g,K,.035,.14,s*.46,1.14,.3)}
  bx(g,F,.24,.4,.5,0,.56,.05,{b:.05});bx(g,M,.36,.26,.62,0,.95,.22,{b:.09,tz:.8,tx:.75});bx(g,S,.3,.12,.72,0,.96,-.4,{b:.05,rx:.12});bx(g,M,.3,.06,.62,0,.92,-.78,{b:.025,rx:.18});cz(g,F,.12,.09,.12,0,1.0,.72);cz(g,E,.1,.1,.02,0,1.0,.79);cy(g,F,.2,.24,.14,0,hip-.05,0);if(lp==1||lp==3)bx(g,M,.3,.05,.6,0,.9,.82,{b:.02});if(lp==2||lp==3)for(const s of[-1,1])bx(g,M,.04,.4,.5,s*.24,.68,.2,{b:.02});if(lp==4)for(let k=0;k<4;k++)spike(g,X,.04,.2,0,1.0,-.6-k*.13)}
 if(RL){const L=legP,H0=jt(L,'thighL').y,th=(H0-jt(L,'shinL').y)*HS*sy,sn=(jt(L,'shinL').y-jt(L,'footL').y)*HS*sy,q=[HS*sx,HS*sy,HS*(lz==4?1.12:1)];
  if(HBd<8)humanAdd(g,L,humanCut(L,'pelvis',['hips'],V(0,H0-hip/q[1],0),q),hopt,tintC(c.m2),lite);
  for(const s of['L','R']){const j=jt(L,'thigh'+s),k=jt(L,'shin'+s),f=jt(L,'foot'+s),l=bone(root,j.x*q[0],hip,j.z*q[2]),kn=bone(l,(k.x-j.x)*q[0],-th,(k.z-j.z)*q[2]),ft=bone(kn,(f.x-k.x)*q[0],-sn,(f.z-k.z)*q[2]),e=s=='L'?1:-1;humanAdd(l,L,humanCut(L,'th'+s,['thigh'+s],j,q),hopt,tintC(c.m2),lite);humanAdd(kn,L,humanCut(L,'sh'+s,['shin'+s],k,q),hopt,tintC(c.m2),lite);humanAdd(ft,L,humanCut(L,'ft'+s,['foot'+s],f,q),hopt,tintC(c.m2),lite);
   if(la){const b=tyre(ft,m,.12,.12,la,0,-.02,-.16);b.userData.foot=1;r.wheels.push(b)}if(lp==1||lp==3)bx(kn,M,.17*sx,.2,.07,0,-.02,.12,{b:.03,tz:.6});if(lp==2||lp==3)bx(l,M,.06,.3,.26,e*.17*sx,-.2,0,{b:.025});if(lp==4)spike(kn,X,.045,.2,0,0,.2,PI/2);r.legs.push({l,kn,ft,hu:1})}}
 else if(ls==12){const th=.48*sy,w=sx;lim(g,S,[[.02,-.16],[.2,-.12],[.27,0],[.25,.12],[.2,.2]],0,hip+.03,0,0,[w,1,.72]);add(g,conv(new T.TorusGeometry(.24,.035,8,26),.3),F,0,hip+.15,0,PI/2,0,0,[w,.75,1]);bx(g,X,.1,.075,.03,0,hip+.15,.19,{b:.015});
  for(const s of[-1,1]){const l=bone(root,s*.15*w,hip-.02,0),kn=bone(l,0,-th,0),ft=bone(kn,0,-th,0);lim(l,S,[[.01,.1],[.12,.07],[.17,-.06],[.168,-.18],[.132,-.36*sy],[.108,-th+.02],[.06,-th-.06],[.01,-th-.08]],0,0,0,0,[w,1,1.08]);lim(kn,S,[[.01,.07],[.085,.04],[.11,-.06],[.122,-.16],[.096,-.3],[.075,-th+.1]],0,0,-.012,0,[w,1,1.1]);lim(kn,F,[[.098,-.24],[.105,-.27],[.1,-.36],[.09,-th+.03],[.07,-th-.02],[.01,-th-.03]],0,0,-.005,0,[w,1,1.15]);
   sp(ft,F,.1,0,-.02,-.02,[w*.95,.85,1.1],16);sp(ft,F,.1,0,-.045,.13,[w*.98,.62,1.75],18);bx(ft,K,.2*w,.045,.42,0,-.1,.08,{b:.018,tz:.96});for(let k=0;k<3;k++)bx(ft,HA,.1,.012,.02,0,.018-k*.012,.08+k*.05,{b:.004});
   if(la){const b=tyre(ft,m,.12,.12,la,0,-.0,-.2);b.userData.foot=1;r.wheels.push(b)}if(lp==1||lp==3){bx(kn,M,.17*w,.17,.07,0,.0,.1,{b:.03,tz:.6});bx(kn,M,.15*w,.26,.05,0,-.22,.1,{b:.02,tx:1.15})}if(lp==2||lp==3)bx(l,M,.06,.28,.24,s*.16*w,-.16,0,{b:.025});if(lp==4)spike(kn,X,.045,.2,0,0,.18,PI/2);r.legs.push({l,kn,ft})}}
 // torso
 const up=r.up=bone(root);r.base=hip-1;const[bs,bz,bp,ba]=dec(c.body),bw=[.84,1,1.2,1,1.22][bz],bh=[1,1,.96,1.16,1.1][bz],bd=[.88,1,1,1,1.18][bz],W=[.5,.62,.44,.62,.6,.55,.58,.54,.4,.42][bs]*bw,D=[.42,.4,.36,.62,.4,.44,.4,.4,.27,.31][bs]*bd,u=y=>1+(y-1)*bh,top=u(2.12);
 if(!HB)for(let k=0;k<4;k++)cy(up,k%2?F:K,.2-k*.01,.21,.075,0,1.02+k*.07,0,0,0,14);
 const c0=(a,w,h,d,x,y,z,o)=>bx(up,a,w*bw,h*bh,d*bd,x*bw,u(y),z*bd,o);
 if(bs==0){c0(F,.7,.85,.6,0,1.68,0,{tx:1.25,b:.06});c0(M,.42,.5,.14,-.24,1.78,.32,{rx:-.14,ry:-.22,b:.04});c0(M,.42,.5,.14,.24,1.78,.32,{rx:-.14,ry:.22,b:.04});c0(S,.4,.22,.12,0,1.42,.33,{b:.03});cz(up,X,.16,.18,.12,0,u(1.72),.42*bd);cz(up,E,.11,.11,.03,0,u(1.72),.49*bd)}
 if(bs==1){c0(M,1.25,.75,.72,0,1.78,0,{b:.09,tx:1.05,tz:.85});c0(F,.85,.36,.55,0,1.36,0,{b:.05,tx:1.3});c0(S,.75,.36,.1,0,1.82,.4,{b:.03,rx:-.08});for(const s of[-1,1])c0(F,.2,.5,.06,s*.5,1.75,.4,{b:.02});c0(E,.34,.05,.02,0,1.86,.46,{b:.005})}
 if(bs==2){c0(F,.4,.9,.4,0,1.65,0,{tx:1.5,b:.05});c0(M,.62,.75,.2,0,1.75,.2,{tx:1.5,tz:.7,sz:-.1,b:.05});c0(S,.13,.72,.1,0,1.72,.34,{b:.03});for(const s of[-1,1])c0(M,.1,.5,.5,s*.38,1.65,-.02,{rz:-s*.25,b:.03})}
 if(bs==3){sp(up,M,.6*bw,0,u(1.66),0,null,28);tor(up,S,.6*bw,.05,0,u(1.66),0,PI/2);tor(up,F,.6*bw,.04,0,u(1.66),0,0,PI/2);cz(up,F,.24,.28,.14,0,u(1.7),.56*bw);cz(up,E,.17,.17,.03,0,u(1.7),.63*bw)}
 if(bs==4){c0(F,.6,.8,.5,0,1.66,-.02,{tx:1.4,b:.05});for(const s of[-1,1])c0(M,.6,.62,.16,s*.27,1.75,.26,{ry:s*.5,rx:-.1,tx:1.15,b:.04});c0(S,.16,.7,.18,0,1.7,.42,{tx:1.4,b:.05});c0(E,.05,.3,.02,0,1.8,.53,{b:.004})}
 if(bs==5){c0(F,.4,.7,.35,0,1.65,0,{b:.05});sp(up,E,.15,0,u(1.72),.12,null,14);for(const s of[-1,1])for(const z of[-1,1])hose(up,S,.045,[s*.28*bw,u(1.28),z*.24],[s*.56*bw,u(1.55),z*.36],[s*.55*bw,u(1.92),z*.32],[s*.26*bw,u(2.1),z*.16]);for(const y of[1.45,1.72,1.98])add(up,conv(new T.TorusGeometry(.5*bw,.032,8,24),.5),M,0,u(y),0,PI/2,0,0,[1,.72,1])}
 if(bs==6){c0(F,.5,.8,.45,0,1.66,0,{b:.05,tx:1.4});for(const s of[-1,1]){cz(up,M,.27*bw,.27*bw,.55*bd,s*.29*bw,u(1.72),.08);cz(up,F,.2,.22,.08,s*.29*bw,u(1.72),.36*bd+.02);cz(up,E,.13,.13,.03,s*.29*bw,u(1.72),.41*bd+.02)}c0(S,.9,.14,.5,0,2.02,0,{b:.04})}
 if(bs==7){c0(F,.62,.85,.46,0,1.65,0,{b:.05,tx:1.2});for(let k=0;k<5;k++)c0(k%2?S:M,.78+k*.07,.2,.62+k*.02,0,1.33+k*.165,.02,{b:.03,tx:.93,tz:.92});c0(E,.3,.04,.02,0,1.86,.38,{b:.004})}
 if(bp==1||bp==3)c0(S,.6,.42,.08,0,1.82,D/bd+.1,{rx:-.12,tx:1.2,b:.03});if(bp==2||bp==3)for(const s of[-1,1])c0(M,.08,.56,.52,s*(W/bw+.05),1.6,0,{rz:-s*.12,b:.03});if(bp==4)for(const s of[-1,1])for(let k=0;k<3;k++)c0(S,.17,.15,.09,s*.24,1.5+k*.2,D/bd+.1,{b:.02});
 if(!HB)bx(up,F,(W+.24)*2,.18,.26,0,u(1.96),0,{b:.05});if(!HB)for(const s of[-1,1])hose(up,K,.03,[s*.18,u(1.3),-D*.8],[s*(W+.1),u(1.45),-.1],[s*(W*.9),u(1.85),-D*.5]);
 const bq=RB?[HS*bw,HS*bh,HS*bd]:0,H0=RB?jt(bodyP,'thighL').y:0,bp0=b=>{const j=jt(bodyP,b);return V(j.x*bq[0],1+(j.y-H0)*bq[1],j.z*bq[2])};
 if(RB)humanAdd(up,bodyP,humanCut(bodyP,'torso',['hips','spine','chest','clavL','clavR','neck'],V(0,H0-1/bq[1],0),bq),hopt,tintC(c.m1),lite);
 else if(HB){const J=bs==9,sc=[bw,bh,bd*.64],yy=y=>y; // a human torso: ribcage, chest, stomach, back and neck
  lim(up,J?S:M,[[.02,1.0],[.235,1.02],[.25,1.12],[.245,1.25],[.285,1.42],[.345,1.62],[.385,1.8],[.37,1.93],[.27,2.03],[.12,2.09],[.02,2.1]],0,0,0,0,sc,32,1);
  for(const s of[-1,1]){sp(up,J?S:M,.17,s*.16*bw,u(1.79),.155*bd,[1.05*bw,.78,.62],18);sp(up,J?M:SK,.16,s*.27*bw,u(2.0),-.02,[1.15*bw,.6,.8],16);sp(up,J?S:M,.17,s*.2*bw,u(1.72),-.13*bd,[1,1.5,.6],14);if(!J)for(let k=0;k<3;k++)sp(up,M,.075,s*.075*bw,u(1.52-k*.14),.165*bd-k*.012,[1,.85,.5],12)}
  lim(up,SK,[[.13,-.06],[.105,.04],[.1,.2],[.11,.3]],0,top-.04,-.01,.08);
  if(J){lim(up,M,[[.27,1.0],[.285,1.02],[.285,1.2],[.32,1.45],[.38,1.65],[.415,1.82],[.395,1.95],[.29,2.05],[.16,2.1]],0,0,-.035,0,[bw,bh,bd*.66],32,1);bx(up,S,.2*bw,.95*bh,.06,0,u(1.52),.245*bd,{tx:1.7,b:.02});for(const s of[-1,1]){bx(up,M,.07,.95*bh,.05,s*.15*bw,u(1.53),.27*bd,{b:.02,rz:-s*.08});bx(up,M,.1,.2,.2,s*.13,top+.02,.05,{b:.03,rz:s*.45});bx(up,F,.13,.1,.03,s*.23*bw,u(1.42),.25*bd,{b:.012,ry:s*.35})}}
  else{bx(up,S,.3*bw,.05,.03,0,u(1.62),.2*bd,{b:.012});cz(up,E,.05,.05,.03,0,u(1.72),.255*bd)}}
 const sh=W+(HB?.1:.26);
 if(ba==1)for(const s of[-1,1]){cy(up,X,.06,.06,.7,s*W*.7,top+.12,-D-.05);cy(up,F,.075,.065,.08,s*W*.7,top+.48,-D-.05)}if(ba==2)for(const s of[-1,1])for(let k=0;k<3;k++)spike(up,X,.05,.28,s*(sh-.06+k*.08),top+.13,-.12+k*.12,0,-s*.35);if(ba==3)for(const s of[-1,1])bx(up,S,.42,.3,.62,s*(sh+.02),top+.03,0,{tx:.75,tz:.75,b:.06,rz:-s*.12});if(ba==4)for(const s of[-1,1])cy(up,S,.13,.13,.55,s*W*.75,u(1.6),-D-.1);if(ba==5)for(const s of[-1,1])for(const k of[0,1])hose(up,K,.028,[s*.12,u(1.35),D+.04],[s*(.32+k*.1),u(1.5),D+.16],[s*(.3+k*.12),u(1.95),D*.8]);
 if(ba==6)for(const s of[-1,1]){cz(up,F,.11,.08,.14,s*W*.8,top+.1,.1);cz(up,glow('#fff1d0'),.085,.085,.02,s*W*.8,top+.1,.18);if(!lite)halo(up,'#ffe9c0',.8,s*W*.8,top+.1,.22,.5)}if(ba==7)for(let k=0;k<11;k++)bx(up,k%2?X:S,.05,.15,.05,-W*.75+k*W*.15,u(1.95-k*.05),D+.1,{rz:-.7,b:.012});if(ba==8)for(const s of[-1,1])for(let k=0;k<4;k++)bx(up,K,.24,.03,.05,s*W*.5,u(1.4+k*.07),D+.05,{b:.006});if(ba==9){const t=tyre(up,m,.34,.2,2,0,u(1.55),-D-.32);t.rotation.y=PI/2;t.userData.fix=1}
 // head
 const h=r.head=lite?up:bone(up,0,0,0),hy=RB?bp0('head').y+.13*bh:top+(dec(c.head)[0]>7?.36:.3),[hs,hz,hp,ha]=dec(c.head),hq=[[.82,.82,.82],[1,1,1],[1.24,.95,1.05],[.92,1.26,1],[1.24,1.16,1.18]][hz],hg=new T.Group;
 if(hs<8)cy(hg,F,.12,.15,.2,0,-.24,0);if(hs<8)for(const s of[-1,1])cy(hg,X,.02,.02,.2,s*.13,-.22,.05);
 const eye=(x,y,z,w=.1,e=.045)=>bx(hg,E,w,e,.03,x,y,z,{b:.006,rz:x?-Math.sign(x)*.12:0});
 if(hs==0){sp(hg,M,.31,0,.02,-.02,[1,.95,1.08],24);bx(hg,F,.46,.13,.12,0,.02,.26,{b:.03});eye(-.11,.03,.325,.13);eye(.11,.03,.325,.13);tor(hg,S,.31,.03,0,-.06,-.02,PI/2);bx(hg,F,.3,.14,.2,0,-.16,.18,{b:.03,tx:1.2})}
 if(hs==1){bx(hg,F,.5,.42,.5,0,0,0,{b:.06});bx(hg,M,.56,.18,.6,0,.17,-.02,{b:.05,tz:.8});eye(0,.03,.262,.44,.07);bx(hg,M,.5,.17,.2,0,-.15,.2,{b:.04,tx:1.1});for(const s of[-1,1])cx(hg,S,.1,.08,s*.29,0,0)}
 if(hs==2){bx(hg,M,.46,.4,.52,0,.02,0,{b:.07,tz:.75,tx:.85});bx(hg,F,.4,.1,.06,0,.0,.26,{b:.02});eye(-.1,.0,.3);eye(.1,.0,.3);for(const s of[-1,1]){spike(hg,X,.07,.46,s*.32,.32,-.02,-.25,-s*.6);cx(hg,S,.09,.1,s*.24,.12,0)}bx(hg,S,.24,.15,.12,0,-.14,.25,{b:.03,tx:1.3})}
 if(hs==3){sp(hg,M,.31,0,0,-.03,null,24);cz(hg,F,.2,.23,.16,0,0,.24);cz(hg,X,.17,.17,.04,0,0,.32);cz(hg,E,.1,.12,.05,0,0,.34);bx(hg,S,.09,.12,.52,0,.29,-.02,{b:.03})}
 if(hs==4){bx(hg,M,.44,.36,.5,0,0,0,{b:.08,tx:.8,tz:.8});for(const s of[-1,1])bx(hg,S,.05,.38,.2,s*.2,.32,-.06,{tz:.15,rz:-s*.22,b:.015});eye(-.11,.02,.26,.12,.035);eye(.11,.02,.26,.12,.035);bx(hg,F,.22,.13,.16,0,-.12,.25,{b:.03,tz:.6})}
 if(hs==5){bx(hg,M,.5,.26,.75,0,.05,.02,{tz:.55,sz:-.12,b:.04});bx(hg,F,.42,.18,.5,0,-.12,0,{b:.04});for(const s of[-1,1])eye(s*.14,-.04,.3,.16,.03)}
 if(hs==6){cy(hg,F,.09,.12,.35,0,0,0);bx(hg,M,.52,.2,.3,0,.2,.02,{b:.05});for(const[x,q]of[[-.15,.075],[.0,.05],[.15,.075]]){cz(hg,X,q+.02,q+.02,.08,x,.2,.18);cz(hg,E,q,q,.02,x,.2,.225)}cy(hg,S,.16,.18,.1,0,.36,0)}
 if(hs==7){add(hg,revG([[.3,-.2],[.32,-.1],[.31,.1],[.24,.24],[.1,.3],[0,.31]],22),M);bx(hg,F,.32,.3,.12,0,-.03,.25,{b:.03});eye(0,.06,.32,.3,.05);for(let k=0;k<4;k++)bx(hg,S,.03,.16,.03,-.09+k*.06,-.1,.32,{b:.006});bx(hg,S,.07,.1,.56,0,.3,-.02,{b:.02})}
 if(RH){const j=jt(headP,'head'),o=V(j.x,j.y+.085,j.z),k=RB?HS:HS*1.12;humanAdd(lite?bone(up,0,hy,0):h,headP,humanCut(headP,'head'+(HH==10?'b':'')+(RB?'n':''),RB?['head']:['head','neck'],o,hq.map(v=>v*k),HH==10?['hair']:null),hopt,'#ffffff',lite)}
 else if(hs>7){const an=hs==11,Q=an?M:SK,IR=mc['i'+gl]||(mc['i'+gl]=new T.MeshStandardMaterial({color:new T.Color(gl).multiplyScalar(.45),roughness:.2}));add(hg,faceG(),Q);lim(hg,an?F:SK,[[.115,-.36],[.1,-.28],[.1,-.1]],0,0,-.03);
  for(const s of[-1,1]){sp(hg,an?F:EW,.036,s*.078,.035,.178,null,14);cz(hg,an?E:IR,.021,.021,.012,s*.077,.034,.21,14);cz(hg,PU,.009,.009,.012,s*.077,.034,.2145,10);if(an)tor(hg,X,.045,.007,s*.078,.035,.197);
   add(hg,conv(new T.SphereGeometry(.041,14,8,0,PI*2,0,PI*.42),.1),Q,s*.078,.036,.177,.42,0,0);sp(hg,Q,.06,s*.222,.0,-.01,[.32,1,.62],14);sp(hg,Q,.028,s*.235,-.005,.01,[.4,1.1,.7],10);if(!an)bx(hg,HA,.09,.017,.024,s*.08,.098,.212,{b:.006,rz:-s*.1,ry:s*.25})}
  sp(hg,an?X:LI,.05,0,-.122,.206,[1,.2,.42],14);sp(hg,an?X:LI,.046,0,-.139,.203,[.92,.24,.42],14);
  if(an){tor(hg,F,.226,.012,0,-.0,0,0,PI/2);for(const s of[-1,1]){bx(hg,S,.03,.2,.2,s*.215,.13,-.05,{b:.012});hose(hg,E,.006,[s*.12,-.0,.2],[s*.15,-.08,.17],[s*.13,-.17,.14])}bx(hg,S,.08,.05,.34,0,.29,-.03,{b:.015})}
  if(hs==8||hs==9){add(hg,conv(new T.SphereGeometry(.262,28,16,0,PI*2,0,PI*.52),.5),HA,0,.055,-.032,-.42,0,0,[.94,1.02,1.03]);const q=rng(4);for(let k=0;k<34;k++){const a=q()*PI*2,e=.25+q()*1.05,x=Math.sin(e)*Math.cos(a),z=Math.sin(e)*Math.sin(a),y=Math.cos(e);if(z>.72&&y<.6)continue;sp(hg,HA,.055,x*.225,.075+y*.235,z*.235-.035,[.7+q()*.6,.5+q()*.5,1.3],8)}for(let k=0;k<6;k++)sp(hg,HA,.05,-.12+k*.048,.2+Math.sin(k)*.012,.165-Math.abs(k-2.5)*.012,[.8,.55,1.2],8)}
  if(hs==9)for(let k=0;k<17;k++){const a=PI*(.93+k/16*1.14),x=Math.cos(a),z=Math.sin(a),l=.44+.07*Math.sin(k*2.3);hose(hg,HA,.046,[x*.2,.17,z*.2-.03],[x*.255,-.02,z*.24-.04],[x*.25,-.22,z*.25-.05],[x*.21,-l,z*.27-.05])}}
 if(hp==1||hp==3)for(const s of[-1,1])bx(hg,S,.06,.3,.32,s*.31,-.06,.08,{b:.025,ry:s*.15});if(hp==2)bx(hg,S,.5,.07,.2,0,.14,.28,{b:.02,rx:.25});if(hp==3)bx(hg,S,.34,.2,.06,0,-.14,.34,{b:.025,tx:1.2});if(hp==4)bx(hg,S,.045,.26,.6,0,.38,-.06,{tz:.6,b:.015});
 if(ha==1||ha==2)for(const s of ha==1?[1]:[-1,1]){cy(hg,X,.008,.014,.62,s*.24,.5,-.12,-.15,-s*.12,6);sp(hg,E,.022,s*.28,.8,-.17,null,6)}if(ha==3)for(const s of[-1,1])hose(hg,X,.04,[s*.28,.05,0],[s*.5,.1,.05],[s*.52,.32,.18]);if(ha==4){add(hg,revG([[0,0],[.12,.02],[.2,.08],[.21,.09],[.12,.045],[0,.03]],18),X,.1,.42,-.05,.9);cy(hg,F,.02,.03,.18,.1,.34,-.08)}if(ha==5){cz(hg,F,.09,.07,.14,.26,.26,.05);cz(hg,glow('#fff1d0'),.07,.07,.02,.26,.26,.13)}if(ha==6)for(const s of[-1,1]){cx(hg,F,.14,.1,s*.33,.03,0);cx(hg,E,.05,.02,s*.39,.03,0)}if(ha==7)for(let k=0;k<5;k++)spike(hg,X,.035,.2,0,.36-Math.abs(k-1.5)*.03,.2-k*.11,(1.5-k)*.25);if(ha==8)for(let k=0;k<5;k++)hose(hg,K,.02,[-.12+k*.06,.2,-.24],[-.2+k*.1,.05,-.44],[-.14+k*.07,-.3,-.3]);if(ha==9){cy(hg,F,.035,.035,.4,-.22,.36,-.05);bx(hg,F,.09,.09,.14,-.22,.58,0,{b:.02});cz(hg,E,.03,.03,.02,-.22,.58,.08)}
 for(const k of[...hg.children]){k.updateMatrix();k.geometry.applyMatrix4(new T.Matrix4().makeTranslation(0,lite?hy:0,0).multiply(new T.Matrix4().makeScale(...hq)).multiply(k.matrix));k.position.set(0,0,0);k.rotation.set(0,0,0);k.scale.set(1,1,1);h.add(k)}if(!lite){h.position.y=hy;if(hs<8||hs==11)halo(h,gl,hs==11?.45:.75,0,.03,.34,hs==11?.25:.45)}
 // flight pack
 const b=r.pack=bone(up,0,u(1.75),-D-.12),[ks,kz,kp,ka]=dec(c.back),kq=[[.75,.75],[1,1],[1.3,1],[1,1.3],[1.4,1.3]][kz],noz=(x,y,s=1)=>{const n=bone(b,x,y,-.12);r.noz.push(n);cy(n,F,.09*s,.14*s,.16*s,0,.06,0);cy(n,K,.11*s,.12*s,.02,0,-.03,0)},fan=(x,y,z,q,flat)=>{const n=bone(b,x,y,z);n.userData.v=flat?.6:1;r.rot.push(n);for(let k=0;k<(flat?6:3);k++){const a=k*PI*2/(flat?6:3);bx(n,X,q*.95,.02,q*.2,Math.cos(a)*q*.5,0,Math.sin(a)*q*.5,{ry:-a,rx:.18,b:.006})}cy(n,S,q*.13,q*.13,.1,0,0,0);return n};
 if(ks<8)bx(b,F,.42,.5,.2,0,0,.02,{b:.05});else{bx(b,F,.42,.1,.12,0,-.5,.02,{b:.03});for(const s of[-1,1]){cy(b,M,.07,.09,.24,s*.2,-.52,-.12);noz(s*.2,-.72,.6)}}
 if(ks==0)for(const s of[-1,1]){const x=s*.24;add(b,revG([[.12,-.4],[.19,-.3],[.2,.2],[.15,.36],[.04,.42],[0,.42]],16),M,x,0,-.12);tor(b,S,.2,.022,x,.1,-.12,PI/2);noz(x,-.52)}
 if(ks==1||ks==4)for(const s of[-1,1]){const q=bone(b,s*.2,.18,-.06);q.rotation.set(0,s*.3,s*.3);q.userData.w=s;(r.wing=r.wing||[]).push(q);const n=ks==1?5:3;for(let k=0;k<n;k++)bx(q,k%2?S:M,1.35-k*.16,.035,ks==1?.17:.34,s*(.75-k*.06),0,-k*(ks==1?.15:.3)+.1,{b:.012,ry:s*(ks==1?.06*k:.18)});hose(q,F,.05,[0,0,.12],[s*.7,0,.17],[s*1.4,0,.08])}
 if(ks==1||ks==4)noz(0,-.36,1.1);
 if(ks==2){cy(b,F,.05,.07,1.35,0,.8,-.05);const n=fan(0,1.42,-.05,1.55);n.userData.v=1}
 if(ks==3)for(const s of[-1,1]){add(b,revG([[.17,-.38],[.25,-.25],[.27,.2],[.24,.36],[.2,.36],[.19,.2]],20),M,s*.42,.08,-.1);fan(s*.42,.32,-.1,.22,1);noz(s*.42,-.36,1.2)}
 if(ks==5)for(const s of[-1,1])for(const t of[0,1]){add(b,revG([[.1,-.55],[.13,-.5],[.13,.5],[.02,.8],[0,.8]],14),t?S:M,s*(.16+t*.27),t*-.08,-.12);noz(s*(.16+t*.27),-.66-t*.08,.85)}
 if(ks==6)for(const s of[-1,1])for(const t of[-1,1]){tor(b,M,.34,.045,s*.78,.25,t*.38-.1,PI/2);bx(b,F,.5,.05,.06,s*.42,.22,t*.2-.05,{ry:-s*t*.5});fan(s*.78,.25,t*.38-.1,.31,1)}
 if(ks==7){for(let k=0;k<3;k++)tor(b,k%2?S:X,.42-k*.09,.04,0,.1,-.12-k*.07);cz(b,E,.1,.1,.1,0,.1,-.2);halo(b,gl,1.1,0,.1,-.3,.5)}
 if(kp==1)bx(b,M,.34,.44,.16,0,.02,-.12,{b:.05});if(kp==2)for(const s of[-1,1])bx(b,S,.03,.42,.3,s*.1,.12,-.28,{tz:.3,b:.01});if(kp==3)bx(b,M,.5,.24,.34,0,.24,-.08,{b:.05,tz:.7});if(kp==4)for(let k=0;k<5;k++)bx(b,X,.46,.035,.12,0,-.2+k*.09,-.12,{b:.01});
 if(ka==1)for(const s of[-1,1])cy(b,X,.05,.05,.55,s*.13,.42,-.05,-.2);if(ka==2)for(const s of[-1,1])bx(b,glow('#ff2a1a'),.07,.03,.02,s*.14,.2,-.23,{b:.005});if(ka==3)for(let k=0;k<5;k++)bx(b,k%2?F:S,.12-k*.015,.12-k*.015,.16,0,-.3-k*.07,-.2-k*.13,{rx:-.4,b:.02});if(ka==4)for(const s of[-1,1])hose(b,K,.03,[s*.1,.2,-.1],[s*.36,0,-.25],[s*.15,-.3,0]);if(ka==5)for(const s of[-1,1])bx(b,S,.45,.03,.2,s*.42,-.15,-.05,{rz:-s*.25,b:.01,ry:s*.3});if(ka==6)for(const s of[-1,1])cy(b,S,.08,.08,.4,s*.13,-.05,-.18);if(ka==7)for(let k=0;k<4;k++)spike(b,X,.045,.24,0,.28-k*.15,-.24,-PI/2);if(ka==8)cy(b,X,.008,.014,.9,.17,.65,0,-.12,0,6);if(ka==9)for(let k=0;k<4;k++)bx(b,K,.2,.03,.04,0,-.1+k*.07,-.13,{b:.006});
 b.scale.set(kq[0],kq[1],kq[1]);
 r.noz.forEach(n=>{const f=new T.Mesh(new T.ConeGeometry(.1,.9,10,1,true).translate(0,-.45,0).rotateX(PI).translate(0,-.95,0),flameMat());f.userData.keep=1;f.visible=false;n.add(f);n.userData.f=f});
 // arms: a on the robot's right (-x), b on its left
 for(const[s,i,k]of[[-1,c.a,'A'],[1,c.b,'B']]){const a=r['arm'+k]=bone(up,s*sh,u(1.92),0);
  if(RB){const e=s>0?'L':'R',j=jt(bodyP,'uarm'+e),w=jt(bodyP,'hand'+e);a.position.copy(bp0('uarm'+e));humanAdd(a,bodyP,humanCut(bodyP,'arm'+e,['uarm'+e,'farm'+e,'hand'+e],j,bq),hopt,tintC(c.m1),lite);if(bp==2||bp==3)bx(a,S,.12,.28,.28,s*.1,-.04,0,{b:.04,rz:-s*.2});const hd=r['hand'+k]=bone(a,(w.x-j.x)*bq[0],(w.y-j.y)*bq[1],(w.z-j.z)*bq[2]),wp=new T.Group;weapon(wp,i,m,lite);for(const q of[...wp.children]){q.position.z+=.12;q.position.y+=dec(i)[0]==8?0:.03;hd.add(q)}continue}
  if(HB&&1){const J=bs==9,U=J?M:SK,f=lite?a:bone(a,0,0,0),q=bw;lim(a,U,[[.01,.12],[.09,.1],[.13,.02],[.125,-.1],[.105,-.24],[.09,-.38],[.075,-.46],[.01,-.5]],s*.04,0,0,0,[q,1,1.05]);if(!J)sp(a,U,.08,s*.04,-.2,.05,[.95,1.5,.8],12);
   lim(f,U,[[.01,-.08],[.085,-.05],[.1,.06],[.095,.16],[.07,.32],[.058,.42]],s*.04,-.42,0,PI/2,[q,1,1]);lim(f,F,[[.075,.3],[.08,.33],[.072,.44],[.02,.46]],s*.04,-.42,0,PI/2);
   if(bp==2||bp==3)bx(a,S,.1,.26,.26,s*.14,.02,0,{b:.04,rz:-s*.2});if(bp==4)for(let k=0;k<3;k++)bx(f,S,.17,.06,.08,s*.04,-.32,.08+k*.1,{b:.02});
   const hd=r['hand'+k]=bone(f,s*.04,-.42,.5);if(dec(i)[0]!=8){sp(hd,F,.075,0,-.01,-.02,[.9,1.05,1.1],14);for(let k=0;k<4;k++)hose(hd,F,.02,[s*.075,.0,-.06+k*.042],[s*.09,-.07,-.05+k*.042],[0,-.105,-.05+k*.042])}weapon(hd,i,m,lite);continue}
  sp(a,F,.17,0,0,0,null,14);bx(a,M,.36,.34,.42,s*.08,.03,0,{tx:.78,tz:.78,b:.06,rz:-s*.1});bx(a,S,.38,.06,.44,s*.08,-.12,0,{b:.02});cy(a,F,.075,.085,.36,s*.08,-.27,0);cy(a,X,.025,.025,.34,s*.08,-.28,-.12);
  const f=lite?a:bone(a,0,0,0),X0=s*.08,Y0=-.46;cx(f,S,.11,.24,X0,Y0,0);bx(f,F,.16,.16,.5,X0,Y0,.25,{b:.03});bx(f,M,.27,.26,.42,X0,Y0+.02,.25,{b:.05,tx:.85});cz(f,X,.02,.02,.4,X0+s*.12,Y0-.1,.25,8);const hd=r['hand'+k]=bone(f,X0,Y0,.56);bx(hd,F,.18,.18,.16,0,0,-.04,{b:.03});weapon(hd,i,m,lite)}
 // every tyre hides a rocket; tracks get two on each side
 for(const w of r.wheels){if(w.userData.fix)continue;w.rotation.order='ZXY';const b=w.userData.b;if(b&&b[3]==.19)continue;rocket(r,w.parent,m,b?b[3]:.17,w.position.x,w.position.y,w.position.z,w)}
 if(ls==3)for(const s of[-1,1])for(const z of[-.38,.38])rocket(r,root,m,.26,s*.6*sx,.2,z);
 // back hatch with two boosters inside
 {const deep=[.44,.2,.16,.34,.2,.42,.2,.3,.16][ks]*Math.max(1,kq[1]),y=u(1.3),sp0=ba==9,z0=-D+.05,bk=bone(up,0,y,z0-deep),w=.46,hh=.32;bx(up,F,w+.06,hh+.06,deep,0,y,z0-deep/2,{b:.03});bx(bk,K,w-.03,hh-.04,.03,0,0,-.012,{b:.006});r.doors=[];
  if(!sp0)for(const s of[-1,1]){const d=bone(bk,s*w/2,0,-.045);bx(d,M,w/2-.008,hh,.04,-s*w/4,0,0,{b:.014});bx(d,S,w/4,hh*.3,.02,-s*w/4,0,-.026,{b:.006});d.userData.s=s;r.doors.push(d)}
  const bo=r.boost=bone(bk,0,0,0);bo.scale.setScalar(1.3);bo.userData.out=sp0?.62:.3;r.bf=[];for(const s of[-1,1]){const x=s*.1;const q=bone(bo,x,0,0);add(q,revG([[0,.3],[.07,.26],[.085,.1],[.085,-.02],[.055,-.06]],14),S,0,0,0,PI/2);add(q,revG([[.045,-.05],[.06,-.08],[.1,-.2],[.092,-.2],[.035,-.07]],14),X,0,0,0,PI/2);add(q,revG([[.087,.04],[.092,.05],[.092,.08],[.087,.09]],14),M,0,0,0,PI/2);const f=flame(q,.085,.95,0,true);f.parent.position.z=-.17;r.bf.push(f)}bo.visible=false}
 bake(root);return r}
const _q=new T.Vector3;
// eases each transformation: weapons to the back, tyres to rockets, boosters out
function morph(r,t,v,air,dt){const to=(a,b,k)=>a+(b-a)*Math.min(1,dt*k),ru=!air&&v>5.5&&!r.noRun?1:0;r.fly=to(r.fly,air?1:0,7);r.run=to(r.run,ru,7);r.stow=to(r.stow,r.st?1:0,r.st?6:18);const F=smooth(0,1,r.fly),Q=smooth(.0,.6,r.run),O=smooth(.35,1,r.run),S=smooth(0,1,r.stow);
 for(const o of r.rk){o.b.visible=F>.03;o.b.scale.setScalar(Math.max(.01,smooth(.25,1,r.fly)));o.f.visible=r.fly>.6;o.f.scale.set(1,.75+R()*.55,1);if(o.w){o.w.rotation.z=F*PI/2*(o.w.position.x<0?-1:1);o.w.scale.setScalar(1-F*.14);o.b.position.copy(o.w.position)}}
 for(const d of r.doors)d.rotation.y=d.userData.s*Q*2.1;r.boost.visible=r.run>.2;r.boost.position.z=-O*r.boost.userData.out+.1;for(const f of r.bf){f.visible=r.run>.75;f.scale.set(1,.65+R()*.5+Math.min(.7,v*.02),1)}
 for(const k of['A','B']){r['hand'+k].rotation.x=-2.95*S;if(r.lite||r.demo)r['arm'+k].rotation.x=.55*S}}
function pose(r,t,v,air,dt,gh){air=!!air;morph(r,t,v,air,dt);const m=clamp(v/8,0,1),st=t*(r.legs[0]&&r.legs[0].sp?16:9.5);
 r.legs.forEach((o,i)=>{if(o.sp){o.l.rotation.y=o.l.userData.a+Math.sin(st+i*PI)*.28*m;o.l.rotation.z=air?-.4:Math.max(0,Math.cos(st+i*PI))*.2*m;return}const p=st+(i?PI:0),s=Math.sin(p),l=Math.max(0,Math.cos(p)),a=o.rp?-.55:o.hu?-.06:-.22,k=o.rp?1.05:o.hu?.12:.42;if(air){o.l.rotation.x=a+.35-i*.25;o.kn.rotation.x=k+.3;o.ft.rotation.x=.25}else{o.l.rotation.x=a-s*.6*m;o.kn.rotation.x=k+l*.95*m;o.ft.rotation.x=-(o.l.rotation.x+o.kn.rotation.x)}});
 for(const w of r.wheels){if(w.userData.fix)continue;w.rotation.x+=(1-r.fly*.7)*v*dt/(w.userData.b?w.userData.b[3]:.17)*(r.dir||1);const b=w.userData.b;if(b)w.position.y+=(b[1]+(gh?clamp(gh(b[0],b[2]),-.22,.34):0)-w.position.y)*Math.min(1,dt*18)}
 const sq=r.legs.length==2?-(1-Math.cos(.32))*.5-Math.abs(Math.sin(st))*.05*m-(r.legs[0].rp?.1:0):0;r.up.position.y=r.base+Math.sin(t*2)*.012+sq+(r.sus||0);r.chassis.position.y=(r.sus||0)*.7;if(r.legs.length==2)for(const o of r.legs){o.l.position.y=1+r.base+(o.hu?sq*.3:sq+.02);r.chassis.position.y=sq}
 if(r.hov)r.hov.material.opacity=.3+Math.sin(t*20)*.06;for(const f of r.rot)f.rotation.y+=dt*(air?38:4)*f.userData.v;if(r.wing)for(const w of r.wing)w.rotation.z=w.userData.w*(.3+(air?Math.sin(t*8)*.16:0));
 for(const n of r.noz){n.userData.f.visible=air;n.userData.f.scale.set(1,.7+R()*.7,1)}}

/* ---------- enemy machines ---------- */
const FOE={scrap:{hp:34,sp:6.4,r:.8,h:1.8,pts:50},gun:{hp:42,sp:4.2,r:.8,h:2,pts:80},drone:{hp:24,sp:6,r:.8,h:1,pts:70,air:1},roll:{hp:16,sp:10.5,r:.7,h:1.4,pts:60},boss:{hp:480,sp:3.6,r:2.5,h:6.5,pts:800},barrel:{hp:8,sp:0,r:.6,h:1.5,pts:10},bot:{hp:85,sp:8.5,r:.9,h:2.6,pts:200}};
const BODY=new T.MeshBasicMaterial,TPL={},ECOL={scrap:'#f0701e',gun:'#8a3fd0',drone:'#e0243c',roll:'#f2c21a',boss:'#c81e6e'};
function tpl(t){if(TPL[t])return TPL[t];const g=new T.Group,F=pm('#2a2c2e',3,3),X=pm('#9aa0a4',3,2),K=pm('#15171a',9,0,{rust:0}),S=pm('#7c6a3a',0,4),E=glow('#ff3420'),B=BODY,nm=(b,n)=>(b.name=n,b);
 if(t=='barrel'){const P=pm('#8f1f1a',0,3);add(g,revG([[0,0],[.5,0],[.52,.03],[.5,.05],[.5,.44],[.54,.47],[.5,.5],[.5,.9],[.54,.93],[.5,.96],[.5,1.35],[.52,1.37],[.5,1.4],[.45,1.36],[0,1.36]],22),P);add(g,revG([[.505,.55],[.507,.55],[.507,.85],[.505,.85]],22),pm('#d9b13a',0,3));cy(g,X,.06,.06,.05,.25,1.38,0)}
 else if(t=='roll'){const b=nm(bone(g,0,.7,0),'ball');sp(b,B,.6,0,0,0,null,22);for(const q of[0,PI/2])tor(b,F,.61,.05,0,0,0,q,q?0:PI/2);for(let i=0;i<10;i++){const a=i*PI/5;spike(b,X,.08,.32,0,Math.cos(a)*.72,Math.sin(a)*.72,a)}for(const s of[-1,1]){cx(b,F,.3,.1,s*.55,0,0);cx(b,E,.16,.03,s*.61,0,0)}}
 else if(t=='drone'){bx(g,B,.62,.34,1.0,0,.5,0,{b:.08,tx:.7,tz:.7});bx(g,F,.4,.2,.5,0,.3,.1,{b:.05});cz(g,F,.13,.15,.12,0,.42,.48);cz(g,E,.08,.08,.03,0,.42,.55);cz(g,X,.04,.05,.7,0,.2,.35);for(const s of[-1,1])for(const z of[-1,1]){bx(g,F,.75,.06,.08,s*.55,.55,z*.35,{ry:-s*z*.5});tor(g,B,.36,.045,s*.95,.6,z*.62,PI/2);const r=nm(bone(g,s*.95,.6,z*.62),'l');for(let k=0;k<3;k++){const a=k*2.09;bx(r,X,.33,.015,.06,Math.cos(a)*.17,0,Math.sin(a)*.17,{ry:-a,b:.004})}}halo(g,'#ff3420',.8,0,.42,.6,.7)}
 else{const big=t=='boss',hv=t=='gun'||big;for(const s of[-1,1]){const l=nm(bone(g,s*.36,.95,0),'l');cx(l,F,.15,.26,0,0,0);bx(l,B,.24,.46,.3,s*.02,-.24,.05,{b:.05,tx:1.15,rx:-.25});cy(l,X,.03,.03,.42,0,-.28,-.16,-.2);cx(l,F,.1,.24,0,-.47,.1);bx(l,F,.18,.46,.2,0,-.66,.02,{b:.04,rx:.25,tz:1.2});bx(l,S,.32,.12,.55,0,-.89,.08,{b:.03,tz:.6});for(const q of[-1,1])bx(l,X,.08,.08,.2,q*.1,-.9,.4,{b:.02,tz:.5})}
  bx(g,F,.55,.26,.42,0,1.0,0,{b:.05});bx(g,B,.95,.62,.72,0,1.38,0,{b:.09,tx:1.12,tz:.8});bx(g,S,.5,.3,.1,0,1.38,.38,{b:.03,rx:-.12});for(let k=0;k<3;k++)bx(g,K,.36,.03,.05,0,1.18+k*.06,.4,{b:.006});
  bx(g,F,.42,.26,.4,0,1.84,.05,{b:.06,tz:.8});bx(g,B,.48,.1,.46,0,1.96,.03,{b:.03});bx(g,E,.34,.05,.03,0,1.85,.27,{b:.006});halo(g,'#ff3420',.8,0,1.85,.33,.75);for(const s of[-1,1]){cy(g,X,.05,.05,.4,s*.28,1.8,-.32,-.25);hose(g,K,.03,[s*.2,1.1,-.3],[s*.55,1.2,-.25],[s*.45,1.6,-.2])}
  if(hv){for(const x of big?[-1,1]:[1]){bx(g,F,.3,.32,.6,x*.76,1.42,.1,{b:.05});for(let k=0;k<6;k++){const a=k*PI/3;cz(g,X,.035,.035,.8,x*.76+Math.cos(a)*.09,1.42+Math.sin(a)*.09,.72,7)}cz(g,F,.14,.14,.06,x*.76,1.42,.95);bx(g,B,.36,.12,.5,x*.76,1.62,.05,{b:.04})}if(!big)bx(g,B,.14,.75,.55,-.78,1.3,.3,{b:.05,ry:.15})}
  else for(const s of[-1,1]){bx(g,B,.26,.24,.4,s*.68,1.5,0,{b:.05});bx(g,F,.15,.15,.6,s*.7,1.36,.38,{b:.03});for(const q of[-1,0,1])bx(g,X,.03,.1,.42,s*.7+q*.08,1.34+Math.abs(q)*.03,.84,{b:.008,tx:.3,rx:.15})}
  if(big){for(const s of[-1,1]){spike(g,X,.09,.5,s*.34,2.12,0,0,-s*.5);bx(g,S,.42,.2,.6,s*.76,1.78,0,{b:.05,rz:-s*.2});for(let k=0;k<3;k++)spike(g,X,.05,.25,s*(.65+k*.1),1.95,-.1+k*.1,0,-s*.3)}g.scale.setScalar(2.9)}}
 bake(g,t=='boss'?1.5:.6);return TPL[t]=g}
const foeMesh=(t,m)=>{const g=tpl(t).clone(true),o={g,l:[]};g.traverse(c=>{if(c.isMesh&&c.material===BODY)c.material=m;if(c.name=='l')o.l.push(c);if(c.name=='ball')o.ball=c});return o};
