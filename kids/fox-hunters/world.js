// World: one circular map. Heart biome in the middle, eight coloured continents around it, the Ashen Ring outside.
'use strict';
const MILES_PER_UNIT=2; // million miles per world unit: the citadel is 5,000 units out = 10,000 million miles
const SEA=0, CELL=4, CHUNK=64, N=CHUNK/CELL;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, smooth=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const hyp=Math.hypot, TAU=Math.PI*2;
function hash(a,b,c=0){let h=(a*374761393+b*668265263+c*1274126177)|0;h=Math.imul(h^(h>>>13),1274126177);h=Math.imul(h^(h>>>15),0x85ebca6b);return((h^(h>>>16))>>>0)/4294967296}
function rng(seed){let s=(seed*4294967296)>>>0||1;return()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
const PERM=new Uint8Array(512);{const r=rng(.7313),p=[...Array(256).keys()];for(let i=255;i>0;i--){const j=r()*(i+1)|0;[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<512;i++)PERM[i]=p[i&255]}
const GX=[1,-1,1,-1,1.4,-1.4,0,0],GY=[1,1,-1,-1,0,0,1.4,-1.4];
function noise(x,y){const X=Math.floor(x),Y=Math.floor(y),fx=x-X,fy=y-Y,xi=X&255,yi=Y&255;
 const u=fx*fx*fx*(fx*(fx*6-15)+10),v=fy*fy*fy*(fy*(fy*6-15)+10);
 const g=(h,a,b)=>GX[h&7]*a+GY[h&7]*b,A=PERM[xi]+yi,B=PERM[xi+1]+yi;
 return lerp(lerp(g(PERM[A],fx,fy),g(PERM[B],fx-1,fy),u),lerp(g(PERM[A+1],fx,fy-1),g(PERM[B+1],fx-1,fy-1),u),v)}
function fbm(x,y,o){let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*noise(x*f,y*f);f*=2.03;a*=.5}return s}

// ground/alt/rock/shore colours, map colour, hill and mountain height, level, props and beasts
const BIOMES=[
 {name:'The Heart',map:'#4f9a3c',g:'#4c7a2c',g2:'#6b8f38',rock:'#77756c',shore:'#c9b98a',hill:16,mtn:30,snow:70,lvl:1,roof:'#8a4b2a',
  props:{oak:5,birch:2,rock:2,bush:1.5,herb:1.2,flower:2,copper:.35},beasts:{deer:3,wolf:2,fox:2,boar:2,horse:1.2},grass:1},
 {name:'Amberwood',map:'#e0812a',g:'#8a6a28',g2:'#a8702a',rock:'#7b6b5c',shore:'#b99f70',hill:26,mtn:70,snow:95,lvl:4,roof:'#5b3a24',
  props:{amber:9,birch:2,rock:2,bush:1,herb:1,copper:1,iron:.25},beasts:{wolf:5,fox:3,deer:2,boar:2,bear:1},grass:.8},
 {name:'Goldmane Savanna',map:'#edc53f',g:'#b0913f',g2:'#c8a84e',rock:'#a5814f',shore:'#dcc48c',hill:14,mtn:36,snow:999,lvl:9,roof:'#b58a45',
  props:{acacia:2.6,rock:1.6,bush:1,herb:.6,copper:.8,iron:.6},beasts:{lion:4,hyena:3,deer:3,horse:1},grass:1},
 {name:'Emerald Jungle',map:'#0d7a5b',g:'#2c5f2a',g2:'#1f5232',rock:'#56604e',shore:'#d0bd84',hill:30,mtn:60,snow:999,lvl:14,roof:'#6d6b34',
  props:{jungle:9,palm:4,bush:3,herb:1.5,rock:1.4,iron:1},beasts:{tiger:4,panther:3,boar:2},grass:1},
 {name:'Frostmarch',map:'#e4f0f7',g:'#dfe7ee',g2:'#c8d6e2',rock:'#6e7a88',shore:'#a9b4bd',hill:34,mtn:135,snow:-99,lvl:19,roof:'#4b5a6b',
  props:{snowpine:7,rock:3,iron:1,moon:.8,herb:.5},beasts:{icewolf:5,bear:3,stag:1},grass:0},
 {name:'Scarlet Canyons',map:'#c8402c',g:'#a9522f',g2:'#bd6a3c',rock:'#8f3a24',shore:'#cf9560',hill:22,mtn:115,snow:999,lvl:24,roof:'#9c5a3a',terr:1,
  props:{cactus:2.4,rock:4,deadtree:1,moon:1.1,iron:.8,herb:.4},beasts:{lion:3,hyena:4,raider:1},grass:.15},
 {name:'Violet Heath',map:'#9a5fc9',g:'#6c5a72',g2:'#7f5a8e',rock:'#6c6676',shore:'#a79a9c',hill:28,mtn:70,snow:110,lvl:29,roof:'#4f4468',
  props:{heather:8,snowless:3,rock:2.4,moon:1,star:.5,herb:1},beasts:{stag:3,panther:4,icewolf:2},grass:.9},
 {name:'Mirewold',map:'#6d7434',g:'#4c4f2a',g2:'#3c4527',rock:'#5a5a4a',shore:'#6e6444',hill:7,mtn:18,snow:999,lvl:33,roof:'#4a4a30',
  props:{deadtree:5,willow:3,bush:2,herb:2.5,rock:1,star:.9},beasts:{croc:5,boar:2,panther:2},grass:1},
 {name:'Rosevale',map:'#f29ac0',g:'#6f8f4a',g2:'#8aa058',rock:'#8b7f86',shore:'#e0cdb8',hill:26,mtn:95,snow:105,lvl:37,roof:'#7a3b4e',
  props:{cherry:8,rock:2,flower:3,star:1.2,herb:1.5},beasts:{whitetiger:4,stag:3,bear:2},grass:1},
 {name:'The Ashen Ring',map:'#3a2226',g:'#3a3230',g2:'#4a3530',rock:'#2b2726',shore:'#4a4240',hill:24,mtn:120,snow:999,lvl:42,roof:'#2c1d1a',
  props:{deadtree:4,rock:4,ember:1.4,star:.7},beasts:{raider:4,archer:2,warwolf:4,brute:1},grass:.05}
];
function biomeAt(x,z){const r=hyp(x,z);if(r<820)return 0;if(r>3830)return 9;return 1+Math.floor((Math.atan2(x,-z)/(Math.PI/4)+8.5)%8)}
function coast(x,z){const r=hyp(x,z),w=noise(x*.004+9,z*.004)*58+noise(x*.016,z*.016+5)*12;let d;
 if(r<820)d=700-r;else if(r<3830){const f=(Math.atan2(x,-z)/(Math.PI/4)+8.5)%1;d=Math.min(r-940,3700-r,Math.min(f,1-f)*(Math.PI/4)*r-112)}
 else d=Math.min(r-3960,5600-r);return d+w}
// Named places
const PLACES=[];
function place(o){PLACES.push(o);return o}
const VNAMES=['Hearthvale','Emberleigh','Sunreach','Vinehollow','Winterhold','Redgate','Thistlemoor','Fenwick Stilts','Petalbrook'];
const GUARD=[,['Hollowfang','the Great Wolf','wolf',3],['Sunmane','King of Lions','lion',2.5],['Emberstripe','the Night Tiger','tiger',2.7],['Old Rimeclaw','the Frost Bear','bear',2.3],['Gorrak','the Breaker','brute',1.7],['Duskantler','the Violet Stag','stag',2.5],['Mudmaw','Terror of the Mire','croc',2.7],['Palefire','the White Tiger','whitetiger',3]];
place({id:'v0',kind:'village',b:0,x:0,z:0,rad:44,name:VNAMES[0]});
for(let i=1;i<9;i++){const a=(i-1)*Math.PI/4,s=Math.sin(a),c=-Math.cos(a);
 place({id:'v'+i,kind:'village',b:i,x:Math.round(s*1180),z:Math.round(c*1180),rad:42,name:VNAMES[i]});
 place({id:'g'+i,kind:'guardian',b:i,x:Math.round(s*3150),z:Math.round(c*3150),rad:46,name:GUARD[i][0]+"'s lair"})}
place({id:'gate',kind:'gate',b:9,x:0,z:-4090,rad:30,name:'Ashgate'});
place({id:'citadel',kind:'citadel',b:9,x:0,z:-5000,rad:78,name:'Barbarian Citadel'});
function baseH(x,z){const d=coast(x,z),m=smooth(-50,110,d);if(m<=0)return -16+noise(x*.02,z*.02)*3;
 const b=BIOMES[biomeAt(x,z)];
 const e=fbm(x*.0042+30,z*.0042,4)+.5;let R=1-Math.abs(noise(x*.0016+70,z*.0016+11)*1.5+noise(x*.006,z*.006+40)*.28);R=clamp(R,0,1);
 let mt=R*R*R*b.mtn*smooth(40,420,d);if(b.terr){const q=13,k=mt/q,f=Math.floor(k);mt=(f+smooth(.55,1,k-f))*q}
 return -16+m*18.5+m*(clamp(e,0,1.2)*b.hill+mt)+noise(x*.05,z*.05)*.7*m}
for(const p of PLACES)p.h=Math.max(4,Math.min(baseH(p.x,p.z),32));
function rawH(x,z){let h=baseH(x,z);for(const p of PLACES){const dx=x-p.x,dz=z-p.z;if(dx>130||dx<-130||dz>130||dz<-130)continue;h=lerp(h,p.h,smooth(p.rad+48,p.rad,Math.sqrt(dx*dx+dz*dz)))}return h}
// vertex heights on the 4-unit grid, with the player's digging applied
const VH=new Map();let DIGS={};
const vkey=(i,j)=>(i+4096)*8192+(j+4096);
function vh(i,j){const k=vkey(i,j);let h=VH.get(k);if(h===undefined){if(VH.size>90000)VH.clear();h=rawH(i*CELL,j*CELL);const d=DIGS[k];if(d)h=Math.max(.5,h-d);VH.set(k,h)}return h}
function groundH(x,z){const gx=x/CELL,gz=z/CELL,i=Math.floor(gx),j=Math.floor(gz),u=gx-i,v=gz-j,b=vh(i+1,j),c=vh(i,j+1);
 if(u+v<1){const a=vh(i,j);return a+u*(b-a)+v*(c-a)}const d=vh(i+1,j+1);return d+(1-u)*(c-d)+(1-v)*(b-d)}
function slopeAt(x,z){return Math.max(Math.abs(groundH(x+3,z)-groundH(x-3,z)),Math.abs(groundH(x,z+3)-groundH(x,z-3)))/6}
function levelAt(x,z){const b=biomeAt(x,z),r=hyp(x,z),L=BIOMES[b].lvl;if(b===0)return 1+Math.floor(r/300);if(b===9)return L+Math.floor(clamp((r-3960)/260,0,5));return L+Math.floor(clamp((r-940)/560,0,4))}
// small places on a loose grid
const PC=430,PCACHE=new Map();
function cellPlace(cx,cz){const k=cx+','+cz;if(PCACHE.has(k))return PCACHE.get(k);let o=null;const t=hash(cx,cz,5);
 if(t<.78){const x=(cx+.2+.6*hash(cx,cz,6))*PC,z=(cz+.2+.6*hash(cx,cz,7))*PC;
  if(coast(x,z)>120&&PLACES.every(p=>hyp(p.x-x,p.z-z)>240)){const h=rawH(x,z);let fl=0;for(const[a,b]of[[12,0],[-12,0],[0,12],[0,-12]])fl=Math.max(fl,Math.abs(rawH(x+a,z+b)-h));
   if(h>3&&fl<7){const kind=t<.4?'camp':t<.6?'ruin':'shrine';o={id:kind[0]+'_'+k,kind,x,z,h,b:biomeAt(x,z),rad:14,name:kind==='camp'?'Barbarian camp':kind==='ruin'?'Old ruin':'Waystone'}}}}
 PCACHE.set(k,o);return o}
function placesNear(x,z,r){const a=[];for(const p of PLACES)if(hyp(p.x-x,p.z-z)<r+p.rad)a.push(p);
 const c0=Math.floor((x-r)/PC),c1=Math.floor((x+r)/PC),d0=Math.floor((z-r)/PC),d1=Math.floor((z+r)/PC);
 for(let i=c0;i<=c1;i++)for(let j=d0;j<=d1;j++){const p=cellPlace(i,j);if(p&&hyp(p.x-x,p.z-z)<r)a.push(p)}return a}
// props per chunk, always the same for the same chunk
function chunkProps(cx,cz){const out=[],ox=cx*CHUNK,oz=cz*CHUNK;const r=rng(hash(cx,cz,1)),b=BIOMES[biomeAt(ox+32,oz+32)];
 const near=placesNear(ox+32,oz+32,90);let id=0;
 for(const t in b.props){let n=b.props[t]*.95;const clump=noise(ox*.007+t.length*9,oz*.007)*1.5+1;if(PROPDEF[t].tree)n*=clump;n=Math.floor(n+r());
  for(let i=0;i<n;i++){const x=ox+r()*CHUNK,z=oz+r()*CHUNK,s=.75+r()*.6,ro=r()*TAU,k=cx+'_'+cz+'_'+(id++);
   const h=groundH(x,z);if(h<1.2)continue;if(near.some(p=>hyp(p.x-x,p.z-z)<p.rad+4))continue;if(PROPDEF[t].tree&&slopeAt(x,z)>1)continue;
   out.push({t,x,z,y:h-.08,s,r:ro,id:k})}}
 return out}
const PROPDEF={
 oak:{tree:1,hp:30,rad:.5,give:{wood:3}},birch:{tree:1,hp:24,rad:.35,give:{wood:3}},amber:{tree:1,hp:34,rad:.5,give:{wood:4}},acacia:{tree:1,hp:34,rad:.45,give:{wood:4}},
 jungle:{tree:1,hp:44,rad:.7,give:{wood:5}},palm:{tree:1,hp:30,rad:.35,give:{wood:3,fibre:1}},snowpine:{tree:1,hp:40,rad:.5,give:{wood:5}},snowless:{tree:1,hp:40,rad:.5,give:{wood:5}},
 deadtree:{tree:1,hp:26,rad:.4,give:{wood:3}},willow:{tree:1,hp:40,rad:.5,give:{wood:4,fibre:1}},cherry:{tree:1,hp:40,rad:.5,give:{wood:5}},cactus:{tree:1,hp:24,rad:.4,give:{fibre:3}},
 rock:{ore:1,hp:30,rad:.9,give:{stone:4}},copper:{ore:1,tier:1,hp:45,rad:.9,give:{copper:3,stone:1}},iron:{ore:1,tier:2,hp:80,rad:.9,give:{iron:3,stone:1}},
 moon:{ore:1,tier:3,hp:150,rad:.9,give:{moon:3,stone:1}},star:{ore:1,tier:4,hp:260,rad:.9,give:{star:3,stone:1}},ember:{ore:1,tier:5,hp:420,rad:.9,give:{ember:3,stone:1}},
 bush:{pick:1,give:{berry:3,fibre:1},label:'Pick berries'},herb:{pick:1,give:{herb:2},label:'Gather herbs'},flower:{pick:1,give:{fibre:2},label:'Gather fibre'},heather:{pick:1,give:{fibre:2},label:'Cut heather'}
};
function roundMapPixel(x,z){const r=hyp(x,z);if(r>5990)return null;const h=rawH(x,z);if(h<0){const k=clamp(-h/16,0,1);return[lerp(70,24,k),lerp(148,74,k),lerp(170,104,k)]}
 const b=BIOMES[biomeAt(x,z)],c=hexRGB(b.map),s=clamp((rawH(x+14,z+14)-h)*.05,-.35,.35);const k=1+s+(h>45?.06:0);return[c[0]*k,c[1]*k,c[2]*k]}
function hexRGB(h){const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]}
