// Parkour World: the rules of moving, jumping and obstacles (no drawing here)
const G=26, STEP=.55, WALK=7.6, JUMP=11.2;
class Builder{
  constructor(){this.x=0;this.y=0;this.z=0;this.a=0;this.solids=[];this.path=[];this.haz=[];this.fans=[];this.ports=[];this.zips=[];this.keys=[];this.low=1;}
  at(q,l,f){const c=Math.cos(q.a),s=Math.sin(q.a);return[q.x+l*c+f*s,q.z-l*s+f*c]}
  raw(x,y,z,a,w,d,o={}){const s=Object.assign({h:.7},o,{x,y,z,a,w,d,bx:x,by:y,bz:z,ba:a,w0:w,d0:d,on:true,dx:0,dy:0,dz:0,da:0,ct:0,off:0,k01:0,sk:0,sh:1});this.solids.push(s);return s}
  // add the next platform: g gap, s sideways, y up/down
  p(w,d,o={}){
    const g=o.g??2.2;this.y+=o.y||0;const rise=o.sl||0;
    const [x,z]=this.at(this,o.s||0,g+d/2);
    const q=this.raw(x,this.y+rise/2,z,this.a+(o.r||0),w,d,{...o,y:undefined});q.y=q.by=this.y+rise/2;
    if(!q.cp&&d<=4.5&&Math.min(w,d)>=1.3&&!['mv','swing','fly','orb','wheel','spin','ride','sink','shr','cr','bl','need','magic','bo','cv','ice','sl','boost','lau'].some(k=>o[k]))q.cp=q.soft=1; // solid steps are safe places to start again from
    q.i=this.path.length;this.path.push(q);this.q=q;
    const [cx,cz]=this.at(this,0,g+d);this.x=cx;this.z=cz;this.y+=rise;
    if(o.ride){const [l,u,f]=o.ride;const [rx,rz]=this.at(this,l,f);this.x=rx;this.z=rz;this.y+=u}
    return this}
  d(r,o={}){return this.p(r*2,r*2,{disc:1,...o})}
  turn(deg){ // walk off the side of the last pad
    const q=this.q,[x,z]=[q.x,q.z];this.a+=deg*Math.PI/180;const f=q.disc?q.w/2:Math.min(q.w,q.d)/2;
    this.x=x+Math.sin(this.a)*f;this.z=z+Math.cos(this.a)*f;return this}
  pad(o={}){return this.p(5,4,{cp:1,k:'pad',...o})}
  wall(l,f,w,d,h,o={}){const q=this.q,[x,z]=this.at(q,l,f);this.raw(x,q.y+h+(o.up||0),z,q.a+(o.r||0),w,d,{k:'wall',...o,h});return this}
  wp(l,f,u=0){const q=this.q,[x,z]=this.at(q,l,f);this.path.push({pt:1,x,y:q.y+u,z,i:this.path.length});return this}
  bar(len,rate,o={}){if(this.q.soft)this.q.cp=0;const q=this.q,[x,z]=this.at(q,o.s||0,o.f||0);this.haz.push({t:'bar',x,y:q.y+(o.h||.45),z,len,rate,ph:o.ph||0,a:0,on:true});return this}
  ball(r,amp,per,ph=0,f=0){if(this.q.soft)this.q.cp=0;const q=this.q,[x,z]=this.at(q,0,f);this.haz.push({t:'ball',bx:x,by:q.y+r+.25,bz:z,a:q.a,r,amp,per,ph,on:true,x,y:0,z});return this}
  bump(r,l,f){if(this.q.soft)this.q.cp=0;const q=this.q,[x,z]=this.at(q,l,f);this.haz.push({t:'bump',x,y:q.y+.6,z,r,on:true});return this}
  roll(r,per,ph,l,rev){const q=this.q,e=q.d/2,A=this.at(q,l,e),B=this.at(q,l,-e),s=(q.sl||0)/2;
    this.haz.push({t:'roll',a0:[A[0],q.y+s+r,A[1]],b0:[B[0],q.y-s+r,B[1]],r,per,ph,on:true,x:0,y:0,z:0});return this}
  cross(r,per,ph,f){const q=this.q,e=q.w/2+2,A=this.at(q,-e,f),B=this.at(q,e,f);
    this.haz.push({t:'roll',a0:[A[0],q.y+r,A[1]],b0:[B[0],q.y+r,B[1]],r,per,ph,on:true,x:0,y:0,z:0});return this}
  zap(f,w,on,off,ph=0){if(this.q.soft)this.q.cp=0;const q=this.q,[x,z]=this.at(q,0,f);this.haz.push({t:'zap',x,y:q.y,z,a:q.a,w,h:3,bl:[on,off,ph],on:true});return this}
  fan(f,len,w,h,v,o={}){ // zone starting f past the cursor; v=[left,up,forward]
    const [x,z]=this.at(this,o.s||0,f+len/2),c=Math.cos(this.a),s=Math.sin(this.a);
    this.fans.push({x,y:this.y+(o.y||0),z,a:this.a,w,d:len,h,vx:v[0]*c+v[2]*s,vz:-v[0]*s+v[2]*c,vy:v[1],bl:o.bl,on:true});return this}
  key(l,f,u=1){const q=this.q,[x,z]=this.at(q,l,f);this.keys.push({x,y:q.y+u,z,got:false});this.wp(l,f);return this}
  // jump over to the next thing by magic: zip line, launcher or portal
  zip(gap,y=0,T){const q=this.q,A=[...this.at(q,0,q.d/2-.8)];this.zips.push({a:[A[0],q.y,A[1]],T:T||gap/9,z:1,from:q});this._z=this.zips[this.zips.length-1];this._zg=[gap,y];return this}
  launch(gap,y,o={}){const q=this.q;this.zips.push({a:[q.x,q.y,q.z],T:o.T||1.5,arc:o.arc||5,from:q});q.lau=1;this._z=this.zips[this.zips.length-1];this._zg=[gap,y];return this}
  portal(gap,y,turn=0,s=0){const q=this.q,A=this.at(q,0,q.d/2-1);this.ports.push({x:A[0],y:q.y,z:A[1],a:q.a});this._z=this.ports[this.ports.length-1];if(turn)this.turn(turn);this._zg=[gap,y,s];return this}
  land(w=5,d=4,o={}){const [g,y,s]=this._zg;this.p(w,d,{k:'pad',cp:1,s,...o,g,y});if(s)[this.x,this.z]=this.at(this,s,0);this.q.jumpin=1;this._z.b=[this.q.x,this.q.y,this.q.z];return this}
  end(o={}){this.p(6,6,{g:2,k:'goal',cp:1,goal:1,...o});return this}
}
function buildLevel(def){const b=new Builder();b.p(6,5,{g:-2.5,cp:1,k:'pad'});def.f(b);if(!b.q.goal)b.end();b.grav=def.grav||1;b.fast=def.fast;return b}
class Sim{
  constructor(L,o={}){this.L=L;this.t=0;this.veh=o.veh||null;this.flags={};this.ev=[];this.cp=L.path[0];this.falls=0;this.done=false;this.spawn()}
  spawn(){const c=this.cp;Object.assign(this,{x:c.x,y:c.y+.05,z:c.z,vx:0,vy:0,vz:0,g:null,pi:c.i,kt:0,ride:null,co:0,jb:0,wx:0,wz:0,last:c,gy:0,air:0,ptc:.0});
    const n=this.next(c.i);this.face=n?Math.atan2(n.x-c.x,n.z-c.z):c.a;this.spd=0;
    for(const s of this.L.solids){s.ct=0;s.off=0;s.sk=0;s.sh=1;if(s.ride)s.k01=0}}
  next(i){return this.L.path[i+1]}
  top(s,lz){return s.y+(s.sl?s.sl*Math.max(-.5,Math.min(.5,lz/s.d)):0)}
  upd(dt){const t=this.t;
    for(const s of this.L.solids){const ox=s.x,oy=s.y,oz=s.z,oa=s.a;let x=s.bx,y=s.by,z=s.bz,a=s.ba;const c=Math.cos(s.ba),n=Math.sin(s.ba);
      const mv=(l,u,f)=>{x+=l*c+f*n;z+=-l*n+f*c;y+=u};
      if(s.mv){const [l,u,f,per,ph=0]=s.mv,k=Math.sin((t/per+ph)*6.2832);mv(l*k,u*k,f*k)}
      if(s.swing){const [amp,per,ph=0]=s.swing,k=Math.sin((t/per+ph)*6.2832);mv(amp*k,.18*amp*k*k,0)}
      if(s.fly){const [l,u,per,ph=0]=s.fly,k=(t/per+ph)*6.2832;mv(l*Math.sin(k),u*Math.sin(2*k),0)}
      if(s.orb){const [r,per,ph=0]=s.orb,k=(t/per+ph)*6.2832;mv(r*Math.cos(k),0,r*Math.sin(k))}
      if(s.wheel){const [r,per,ph=0]=s.wheel,k=(t/per+ph)*6.2832;mv(0,r*Math.sin(k),r*Math.cos(k))}
      if(s.spin)a+=s.spin*t+(s.sph||0);
      const on=this.g===s;
      if(s.ride){s.k01=Math.max(0,Math.min(1,s.k01+(on?dt:-dt*.9)/s.ride[3]));const k=s.k01,e=k*k*(3-2*k);mv(s.ride[0]*e,s.ride[1]*e,s.ride[2]*e)}
      if(s.sink){s.sk=Math.max(0,s.sk+(on?s.sink:-1.5)*dt);y-=s.sk}
      if(s.shr){s.sh=on?Math.max(.12,s.sh-dt/s.shr):Math.min(1,s.sh+dt*.5);s.w=s.w0*s.sh;s.d=s.d0*s.sh}
      let ok=true;
      if(s.cr){if(s.ct>0||on)s.ct+=dt;if(s.ct>s.cr){ok=false;if(s.ct>s.cr+2.2)s.ct=0}}
      if(s.bl){const p=s.bl[0]+s.bl[1],k=(t+(s.bl[2]||0))%p;ok=k<s.bl[0];s.warn=ok&&k>s.bl[0]-.7}
      if(s.need&&!this.flags[s.need])ok=false;
      if(s.magic&&this.pi<s.i-1)ok=false;
      s.on=ok;s.x=x;s.y=y;s.z=z;s.a=a;if(this.t<=dt*1.5){s.dx=s.dy=s.dz=s.da=0}else{s.dx=x-ox;s.dy=y-oy;s.dz=z-oz;s.da=a-oa}}
    for(const h of this.L.haz){
      if(h.t==='bar')h.a=h.rate*t+h.ph;
      if(h.t==='ball'){const k=Math.sin((t/h.per+h.ph)*6.2832)*h.amp;h.x=h.bx+k*Math.cos(h.a);h.z=h.bz-k*Math.sin(h.a);h.y=h.by+.06*k*k}
      if(h.t==='roll'){const k=(t/h.per+h.ph)%1;h.x=h.a0[0]+(h.b0[0]-h.a0[0])*k;h.y=h.a0[1]+(h.b0[1]-h.a0[1])*k;h.z=h.a0[2]+(h.b0[2]-h.a0[2])*k;h.k=k}
      if(h.bl){const p=h.bl[0]+h.bl[1],k=(t+h.bl[2])%p;h.on=k<h.bl[0];h.soon=!h.on&&k>p-.5}}
    for(const f of this.L.fans)if(f.bl){const p=f.bl[0]+f.bl[1];f.on=((t+(f.bl[2]||0))%p)<f.bl[0]}}
  loc(o,x=this.x,z=this.z){const c=Math.cos(o.a),s=Math.sin(o.a),dx=x-o.x,dz=z-o.z;return[dx*c-dz*s,dx*s+dz*c]}
  ground(x,z,y,up,dn){ // the top of whatever is under (x,z)
    let best=null,by=-1e9;for(const s of this.L.solids){if(!s.on||s.fake)continue;const [lx,lz]=this.loc(s,x,z),m=.28;
      if(s.disc?Math.hypot(lx,lz)>s.w/2+m:(Math.abs(lx)>s.w/2+m||Math.abs(lz)>s.d/2+m))continue;
      const t=this.top(s,lz);if(t<=y+up&&t>=y-dn&&t>by){by=t;best=s}}return best&&{s:best,y:by}}
  knock(dx,dz,v=7){if(this.kt>0)return;const l=Math.hypot(dx,dz)||1;this.vx=dx/l*v;this.vz=dz/l*v;this.vy=4.5;this.g=null;this.kt=.4;this.spd=0;this.ev.push('bonk')}
  die(w){this.falls++;this.ev.push(w||'fall');this.spawn()}
  help(){const L=this.L;for(let i=this.pi+1;i<L.path.length;i++)if(L.path[i].cp){for(const s of L.solids)if(s.need)this.flags[s.need]=1;for(const k of L.keys)k.got=true;this.cp=L.path[i];this.spawn();this.ev.push('help');return}}
  step(inp,dt){
    this.t+=dt;this.upd(dt);if(this.done)return;
    const L=this.L,V=this.veh;
    if(this.ride){const r=this.ride;r.k+=dt/r.T;const k=Math.min(1,r.k),b=r.b;this.x=r.a[0]+(b[0]-r.a[0])*k;this.z=r.a[2]+(b[2]-r.a[2])*k;
      this.y=r.a[1]+(b[1]-r.a[1])*k+(r.arc?r.arc*4*k*(1-k):1.2*Math.min(1,k*5,(1-k)*8))+.05;if(r.ox!==undefined){const e=Math.max(0,1-k*7);this.x+=r.ox*e;this.z+=r.oz*e}this.face=Math.atan2(b[0]-r.a[0],b[2]-r.a[2]);
      if(k>=1){this.ride=null;this.vx=this.vz=0;this.vy=-1;this.ev.push('land')}return}
    let mx=inp.x||0,mz=inp.z||0;const ml=Math.hypot(mx,mz);if(ml>1){mx/=ml;mz/=ml}
    const g=this.g;
    if(g&&g.on){this.x+=g.dx;this.z+=g.dz;this.y+=g.dy;if(g.da){const dx=this.x-g.x,dz=this.z-g.z,c=Math.cos(g.da),s=Math.sin(g.da);this.x=g.x+dx*c+dz*s;this.z=g.z-dx*s+dz*c;if(!V)this.face+=g.da}
      if(g.cv){const c=Math.cos(g.a),s=Math.sin(g.a);this.x+=(g.cv[0]*c+g.cv[1]*s)*dt;this.z+=(-g.cv[0]*s+g.cv[1]*c)*dt}}
    this.kt=Math.max(0,this.kt-dt);
    if(V){const m=Math.min(1,ml),boost=this.bst>this.t?1.35:1;
      if(m>.15&&this.kt<=0){let d=Math.atan2(mx,mz)-this.face;d=Math.atan2(Math.sin(d),Math.cos(d));const back=Math.abs(d)>2.5&&this.spd<3;this.face+=Math.max(-V.turn*dt,Math.min(V.turn*dt,d));
        const tg=V.speed*m*boost*Math.max(.25,Math.cos(Math.min(1.4,Math.abs(d))));this.spd+=(tg-this.spd)*Math.min(1,dt*(back?6:2.6))}
      else this.spd+=(0-this.spd)*Math.min(1,dt*2.8);
      if(this.kt<=0){this.vx=Math.sin(this.face)*this.spd;this.vz=Math.cos(this.face)*this.spd}
    }else if(this.kt<=0){const sp=WALK*(L.fast||1)*(g&&g.boost?1.6:1),k=Math.min(1,dt*(g?(g.ice?2.4:16):(8)));this.vx+=(mx*sp-this.vx)*k;this.vz+=(mz*sp-this.vz)*k;if(ml>.15)this.face=Math.atan2(mx,mz)}
    // wind
    let tx=0,tz=0,up=0;for(const f of L.fans){if(!f.on)continue;const [lx,lz]=this.loc(f);if(Math.abs(lx)<f.w/2&&Math.abs(lz)<f.d/2&&this.y>f.y-3&&this.y<f.y+f.h){tx+=f.vx;tz+=f.vz;if(f.vy)up=f.vy}}
    this.wx+=(tx-this.wx)*Math.min(1,dt*6);this.wz+=(tz-this.wz)*Math.min(1,dt*6);
    // jump
    this.jb=inp.jump?.16:Math.max(0,this.jb-dt);this.co=g?.14:Math.max(0,this.co-dt);
    if(this.jb>0&&this.co>0&&this.kt<=0){this.vy=V?V.jump:JUMP;this.g=null;this.co=0;this.jb=0;this.ev.push('jump')}
    const py=this.y,wasG=!!this.g;
    if(up){this.vy+=(up-this.vy)*Math.min(1,dt*5);if(up>0)this.g=null}else if(!this.g)this.vy-=G*L.grav*dt;
    if(this.vy<-22)this.vy=-22;
    const px=this.x,pz=this.z;this.x+=(this.vx+this.wx)*dt;this.z+=(this.vz+this.wz)*dt;if(!this.g)this.y+=this.vy*dt;
    // walls
    let climb=false;const H=1.55,R=.36,lift=this.g?STEP:.75;
    for(const s of L.solids){if(!s.on||s.fake)continue;const [lx,lz]=this.loc(s);const tp=this.top(s,lz),bt=tp-s.h;
      if(this.y>=tp-lift||this.y+H<=bt)continue;let nx=0,nz=0,pen=0;
      if(s.disc){const d=Math.hypot(lx,lz);if(d>=s.w/2+R)continue;pen=s.w/2+R-d;nx=lx/(d||1);nz=lz/(d||1)}
      else{const ax=s.w/2+R-Math.abs(lx),az=s.d/2+R-Math.abs(lz);if(ax<=0||az<=0)continue;if(ax<az){pen=ax;nx=Math.sign(lx)||1}else{pen=az;nz=Math.sign(lz)||1}}
      if(this.vy>0&&this.y+H-bt<.45&&this.y<bt){this.y=bt-H;this.vy=0;continue}
      const c=Math.cos(s.a),n=Math.sin(s.a),wx=nx*c+nz*n,wz=-nx*n+nz*c;this.x+=wx*pen;this.z+=wz*pen;
      if(s.cl&&(mx*wx+mz*wz)<-.3)climb=true;if(V)this.spd*=.9}
    if(climb){this.vy=5;this.g=null}this.climbing=climb;
    // floor
    if(this.vy<=0||this.g){const h=this.ground(this.x,this.z,this.y,wasG?STEP:.75,wasG?.4:0);
      if(h){const s=h.s,fresh=!wasG;
        if(V){const [,l0]=this.loc(s,px,pz),[,l1]=this.loc(s);this.gy=s.sl?(this.top(s,l1)-this.top(s,l0))/dt:0}
        this.y=h.y;this.g=s;this.vy=0;if(fresh)this.ev.push('land');this.land(s)}
      else if(this.g){this.g=null;this.vy=V?Math.max(0,Math.min(11,this.gy*1.15)):0}}
    // obstacles that push or zap
    for(const h of L.haz){if(!h.on)continue;
      if(h.t==='bar'){const dx=this.x-h.x,dz=this.z-h.z,c=Math.cos(h.a),s=Math.sin(h.a),lx=dx*c-dz*s,lz=dx*s+dz*c;if(Math.abs(lx)<h.len/2+.25&&Math.abs(lz)<.5&&this.y<h.y+.18&&this.y+H>h.y-.2){const q=Math.sign(lx*h.rate)||1;this.knock(-s*q,-c*q)}}
      else if(h.t==='zap'){const [lx,lz]=this.loc(h);if(Math.abs(lx)<h.w/2&&Math.abs(lz)<.35&&this.y<h.y+h.h&&this.y+H>h.y){this.die('zap');return}}
      else{const cy=Math.max(this.y+.3,Math.min(this.y+H-.3,h.y)),dx=this.x-h.x,dz=this.z-h.z;if(Math.hypot(dx,dz,cy-h.y)<h.r+.33)this.knock(dx,dz,h.t==='bump'?8:6.5)}}
    for(const p of L.ports)if(Math.hypot(this.x-p.x,this.z-p.z)<1&&Math.abs(this.y-p.y)<2){[this.x,this.y,this.z]=p.b;this.y+=.4;this.g=null;this.vx=this.vz=0;this.ev.push('portal')}
    for(const z of L.zips)if(z.z){ // zip line: grab it anywhere along the front of the pad, walking or jumping
      const f=z.from,[lx,lz]=this.loc(f);if(Math.abs(lx)<f.w/2+.3&&lz>f.d/2-1.9&&lz<f.d/2+1&&this.y>f.y-1.2&&this.y<f.y+3){this.ride={a:[z.a[0],this.y,z.a[2]],b:z.b,T:z.T,k:0,z:1,zip:z,ox:this.x-z.a[0],oz:this.z-z.a[2]};this.g=null;this.vy=0;this.ev.push('zip');break}}
    else if(Math.hypot(this.x-z.a[0],this.z-z.a[2])<1.1&&Math.abs(this.y-z.a[1])<1.2&&this.g===z.from){this.ride={a:[this.x,this.y,this.z],b:z.b,T:z.T,arc:z.arc,k:0,z:z.z};this.g=null;this.ev.push(z.arc?'boom':'zip')}
    for(const k of L.keys)if(!k.got&&Math.hypot(this.x-k.x,this.z-k.z)<1.3&&Math.abs(this.y+.8-k.y)<1.8){k.got=true;this.ev.push('key');if(L.keys.every(q=>q.got))this.flags.k=1}
    const n=this.next(this.pi);if(n&&n.pt&&Math.hypot(n.x-this.x,n.z-this.z)<1.3&&Math.abs(n.y-this.y)<3)this.pi=n.i;
    const ly=Math.min(this.last.y-Math.abs(this.last.sl||0),n?n.y-Math.abs(n.sl||0)-((n.mv&&Math.abs(n.mv[1]))||(n.wheel&&n.wheel[0])||0):1e9);if(this.y<ly-7||this.y<-900)this.die()}
  land(s){this.last=s;
    if(s.i!==undefined&&s.i>this.pi){this.pi=s.i}
    if(s.cp&&s.i>this.cp.i){this.cp=s;if(!s.soft)this.ev.push('cp')}
    if(s.btn&&!this.flags[s.btn]){this.flags[s.btn]=1;this.ev.push('btn')}
    if(s.boost)this.bst=this.t+1.2;
    if(s.bo){this.vy=s.bo;this.g=null;this.co=0;this.ev.push('boing')}
    if(s.goal&&!this.done){this.done=true;this.ev.push('win')}}
}
if(typeof module!=='undefined')module.exports={Builder,buildLevel,Sim};
