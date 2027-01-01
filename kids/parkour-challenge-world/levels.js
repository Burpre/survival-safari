// The 100 parkours, 10 in each land. Every one is laid out by hand and has its own trick.
const LANDS=[
 {n:'Candy Land',sky:['#ff9fd6','#ffe9c9'],c:['#ff5fa8','#ffd23f','#5ad1ff','#a66bff'],g:'#ff8ac5'},
 {n:'Jungle',sky:['#4fc3f7','#d8f7b0'],c:['#4caf50','#8d5a34','#c0e03a','#ff8f3f'],g:'#2e8b57'},
 {n:'Ocean',sky:['#38a6ff','#c9f3ff'],c:['#ffb13d','#19c7c0','#ff6f7d','#fff1c4'],g:'#0f86d6'},
 {n:'Toy Room',sky:['#ffd76b','#fff3cf'],c:['#ef3e4a','#2f7bff','#ffcb1f','#2fbf5b'],g:'#e0a558'},
 {n:'Space',sky:['#160a3d','#5b2a9d'],c:['#b8c2ff','#8f6bff','#36e0ff','#ff77e1'],g:'#1d0f4d'},
 {n:'Ice World',sky:['#6fc2ff','#f2fbff'],c:['#9be4ff','#ffffff','#5a9bff','#c6b4ff'],g:'#cfeeff'},
 {n:'Volcano',sky:['#5b1620','#ff8a3c'],c:['#6b4a4a','#ff6a2b','#ffc02e','#8f5a5a'],g:'#ff4b12'},
 {n:'Music Hall',sky:['#5a1fa8','#ff7ac8'],c:['#ffffff','#ffd23f','#2de2c5','#ff4f8b'],g:'#3a1278'},
 {n:'Big City',sky:['#5db8ff','#ffe0bd'],c:['#ff7a59','#4b6cb7','#ffd34e','#8fa3b8'],g:'#7a8796'},
 {n:'Rainbow Sky',sky:['#8a7bff','#ffc9ec'],c:['#ff5c5c','#ffb03b','#4cd964','#4aa8ff','#b065ff'],g:'#ffffff'}];
const LV=[];const L=(n,h,f,o={})=>LV.push({n,h,f,...o});
const rep=(n,f)=>{for(let i=0;i<n;i++)f(i)};
// ---------- 1 Candy Land
L('Cookie Hop','Hop on the cookies',b=>rep(6,i=>b.d(1.7,{k:'cookie',g:1.6})));
L('Donut Zigzag','Left, right, left, right',b=>rep(7,i=>b.d(1.5,{k:'donut',g:1.3,s:i%2?1.7:-1.7})));
L('Candy Cane Walk','Walk on the thin canes',b=>{b.p(1.1,8,{g:0,k:'cane'}).p(3,3,{g:0}).turn(90).p(1,7,{g:0,k:'cane'}).p(3,3,{g:0}).turn(-90).p(.9,8,{g:0,k:'cane'})});
L('Jelly Bounce','Jelly makes you fly up',b=>{b.d(1.8,{k:'jelly',bo:15,g:1.5}).pad({y:3,g:2}).d(1.8,{k:'jelly',bo:17,g:1.5}).pad({y:4,g:2})});
L('Chocolate Stairs','Jump up each block',b=>rep(8,i=>b.p(4,2.2,{k:'choc',g:.5,y:1.15})));
L('Wafer Crumble','Quick! Wafers fall down',b=>rep(8,i=>{b.p(3,3,{k:'wafer',g:.8,cr:1.9,s:(i%3-1)*.8});if(i===3)b.pad({g:.8})}));
L('Lollipop Spin','The lollipops turn around',b=>rep(5,i=>b.d(2.1,{k:'lolly',g:1.6,spin:i%2?1.2:-1.2,s:i%2?1:-1})));
L('Gumball Road','Gumballs roll at you. Go around',b=>b.p(7,24,{g:0,k:'road'}).roll(.8,4.5,0,-2.2).roll(.8,4.5,.5,2.2).roll(.8,5.2,.25,0));
L('Ice Cream Slide','Slide all the way down',b=>b.p(5,14,{g:0,sl:-5,cv:[0,4],k:'cream'}).p(5,4,{g:0}).p(4,16,{g:1.8,sl:-6,cv:[0,5],k:'cream'}));
L('Birthday Cake Climb','Go round and round the cake',b=>{rep(11,i=>{b.p(3,2.6,{k:'choc',g:.7,y:.9});b.turn(33)});b.raw(4.8,8,6,0,6,6,{disc:1,k:'cake',h:9,deco:1})});
// ---------- 2 Jungle
L('Lily Pads','Lily pads sink. Keep going',b=>rep(8,i=>{b.d(1.85,{k:'lily',g:1.2,sink:.75,s:[0,1,1.4,.6,-.4,-1.2,-.8,0][i]});if(i===3)b.pad({g:1.2})}));
L('Rolling Logs','The logs roll you sideways',b=>rep(5,i=>b.p(7,1.7,{k:'log',g:1.2,cv:[i%2?2.4:-2.4,0]})));
L('Vine Climb','Push into the green wall to climb',b=>{b.p(5,2,{g:.2,y:5,h:5.5,cl:1,k:'vine'}).p(4,3,{g:1.8}).p(5,2,{g:.2,y:6,h:7,cl:1,k:'vine'})});
L('Monkey Zip Line','Walk to the rope and zoom',b=>{b.zip(17,-3).land().turn(45).p(3,3,{g:1.8}).pad({g:1.8}).zip(20,-4).land()});
L('Coconut Swing','Wait, then run past the coconuts',b=>b.p(3.2,22,{g:0,k:'plank'}).ball(1,3.6,3.4,0,-6).ball(1,3.6,3.1,.3,0).ball(1,3.6,2.8,.6,6));
L('Mushroom Tops','Bounce from top to top',b=>{b.d(2,{k:'mush',bo:12.5,g:1.2});rep(5,i=>b.d(1.9,{k:'mush',bo:13,g:1.5,y:.7,s:i%2?.9:-.9}))});
L('Snake Path','Follow the wiggly snake',b=>{const t=[25,25,25,-25,-25,-25,-25,-25,25,25];rep(10,i=>b.p(1.9,2.6,{k:'snake',g:.45,y:Math.sin(i)*.3}).turn(t[i]))});
L('Wind Glider','Jump into the wind',b=>{b.fan(0,9,7,8,[0,0,8]).pad({g:9}).fan(0,11,7,9,[0,0,10]).pad({g:11})});
L('Flower Tiles','Only the flowers are safe',b=>{const c=[1,2,1,0,0,1,2];c.forEach((k,i)=>{b.p(2.2,2.2,{k:'ftile',g:i?.25:.6,s:(k-1)*2.5});for(let j=0;j<3;j++)if(j!==k){const q=b.q;const [x,z]=b.at(q,(j-k)*2.5,0);b.raw(x,q.y,z,q.a,2.2,2.2,{fake:1,k:'tile'})}})});
L('Waterfall Stones','The wind pushes you to the side',b=>{b.fan(0,26,14,8,[2.6,0,0]);rep(7,i=>b.d(1.8,{k:'rock',g:1.1}))});
// ---------- 3 Ocean
L('Raft Ferry','The rafts go side to side',b=>rep(5,i=>b.p(3.2,2.8,{k:'raft',g:1.5,mv:[2.6,0,0,4.6,i*.22]})));
L('Whale Backs','The whales go up and down',b=>rep(4,i=>b.d(2.5,{k:'whale',g:1.6,mv:[0,1.3,0,4.4,i*.3]})));
L('Bubble Float','You float like a bubble',b=>rep(5,i=>{b.d(2.2,{k:'bubble',g:4,y:i%2?1:-.4,s:i%2?.6:-.6});if(i===2)b.pad({g:4})}),{grav:.5,fast:.62});
L('Crab Ledge','Crabs push out of the wall',b=>{b.p(2.4,24,{g:0,k:'plank'});rep(4,i=>b.wall(2.6,-8+i*5,2.6,1.6,1.5,{k:'crab',mv:[1.35,0,0,3,i*.27]}))});
L('Coral Maze','Find the way out',b=>{b.p(12,18,{g:0,k:'sand'});b.wall(-1.6,-5,8.8,.6,2.4,{k:'coral'}).wp(4.6,-5).wall(1.6,-1,8.8,.6,2.4,{k:'coral'}).wp(-4.6,-1).wall(-1.6,3,8.8,.6,2.4,{k:'coral'}).wp(4.6,3).wall(1.6,6.6,8.8,.6,2.4,{k:'coral'}).wp(-4.6,6.6).wp(0,8.2)});
L('Submarine Ride','Stand still and ride along',b=>{b.p(3,5,{g:.3,k:'sub',ride:[0,-1,16,5]}).pad({g:.6}).turn(-60).p(3,5,{g:.3,k:'sub',ride:[4,3,14,5]}).pad({g:.6})});
L('Pearl Hunt','Get 3 pearls to make the bridge',b=>{b.p(14,12,{g:0,k:'sand'}).key(-5,-2).key(5,-1).key(-3,4);b.p(3,9,{g:0,need:'k',k:'glow'})});
L('Wave Rider','The path moves like a wave',b=>rep(14,i=>b.p(4,1.5,{k:'wave',g:.12,mv:[0,.75,0,3.6,-i*.11]})));
L('Starfish Spin','Walk along the turning arms',b=>{b.p(2,9,{g:1,spin:.75,k:'arm'}).pad({g:1}).p(2,9,{g:1,spin:-.9,k:'arm'})});
L('Whirlpool','The stones swim in a circle',b=>{rep(4,i=>{b.d(1.7,{k:'rock',g:3.4,orb:[1.4,7,i*.3]});b.z+=1.2});b.z+=.6});
// ---------- 4 Toy Room
L('Block Tower','Up and down the toy blocks',b=>{const y=[1,1,-1.8,1.2,1.2,-2,1.3,1.3];y.forEach((v,i)=>b.p(2.6,2.6,{k:'brick',g:.9,y:v,h:1.4,s:[0,-1,0,1,0,-1,0,1][i]}))});
L('Toy Train','The wagons roll forward and back',b=>{rep(4,i=>b.p(2.6,3.4,{k:'train',g:2.2,mv:[0,0,1.3,4.2,i*.5]}))});
L('Pencil Balance','Three skinny pencils',b=>{b.p(1.1,8,{g:.2,k:'pencil'}).pad({g:1.4}).p(1.1,8,{g:.2,s:1.6,k:'pencil'}).pad({g:1.4}).p(1.1,8,{g:.2,s:-1.6,k:'pencil'})});
L('Domino Dash','Run! The dominoes fall fast',b=>rep(15,i=>b.p(3,1.3,{k:'domino',g:.5,cr:1})));
L('Spinning Tops','Jump over the turning stick',b=>{b.d(3.6,{k:'top',g:1}).bar(7,1.5).d(3.6,{k:'top',g:1.4}).bar(7,-1.8)});
L('Jack in the Box','The boxes throw you high',b=>{b.p(2.6,2.6,{k:'jack',g:1}).launch(8,2,{arc:5}).land().turn(70).p(2.6,2.6,{k:'jack',g:1}).launch(9,3,{arc:6}).land()});
L('Button Bridge','Step on the red button',b=>{b.p(8,8,{g:0,k:'plain'});const q=b.q,[x,z]=b.at(q,-2.8,2);b.raw(x,q.y+.25,z,q.a,1.8,1.8,{btn:'a',disc:1,k:'button',h:.3});b.wp(-2.8,2);b.p(2.4,10,{g:0,need:'a',k:'glow'})});
L('Yo-Yo Lifts','Ride up, then jump across',b=>rep(4,i=>{b.d(1.9,{k:'yoyo',g:1.5,y:1.2,mv:[0,1.3,0,5.4,i*.25]});if(i===1)b.pad({g:1.2,y:.8});else b.y+=.5}));
L('Marble Run','Zoom down the bends',b=>{rep(4,i=>{const t=i%2?-1:1;b.p(4.2,9,{g:0,sl:-2.4,cv:[0,2.6],k:'road'}).p(6,6,{g:0,k:'plain',cp:1}).wall(0,2.85,6,.3,1.1).wall(-t*2.85,0,.3,6,1.1).turn(t*90)})});
L('Card Castle','Cards come and go',b=>rep(8,i=>{b.p(3,3,{k:'card',g:.7,bl:[4.4,1,i%2*2.7]});if(i%3===2)b.pad({g:.8})}));
// ---------- 5 Space
L('Moon Jump','Big slow jumps on the moon',b=>rep(5,i=>b.d(2.2,{k:'moon',g:4,y:2})),{grav:.5,fast:.66});
L('Portal Hop','Walk into the purple rings',b=>{b.portal(10,6,90).land(5,5).p(3,3,{g:1.6}).pad({g:1.6}).portal(12,-9,-90).land(5,5).portal(9,7,180,8).land(5,5)});
L('Rocket Lift','Stand on the rocket. Up we go',b=>{b.d(1.8,{k:'rocket',g:.4,ride:[0,9,0,4]}).p(1.6,6,{g:.4}).d(1.8,{k:'rocket',g:.4,ride:[0,9,3,4]}).pad({g:.4})});
L('Asteroid Wheel','A big wheel turns in the sky',b=>{rep(4,i=>b.d(1.75,{k:'rock',g:2.9,y:.3,wheel:[1.5,5.5,i*.35]}))});
L('Laser Gates','Go when the light is off',b=>b.p(4,24,{g:0,k:'metal'}).zap(-8,4,1.5,1.9,0).zap(-2.5,4,1.5,1.9,1).zap(3,4,1.5,1.7,2).zap(8.5,4,1.4,1.7,.5));
L('Saturn Rings','Run around the planet',b=>{rep(12,i=>b.p(2.2,3.2,{k:'ring',g:1.1}).turn(27));b.raw(9,3,3,0,7,7,{disc:1,k:'planet',h:1,deco:1})});
L('Magic Stars','Each step makes a new star',b=>{const t=[0,35,35,-50,-50,20,40,0];rep(8,i=>{b.d(1.5,{k:'star',g:1.5,y:.5,magic:1}).turn(t[i])})});
L('Satellite Cross','Two turning bridges',b=>{b.p(1.8,8,{g:.8,spin:.7,k:'metal'});const q=b.q;b.raw(q.x,q.y,q.z,Math.PI/2,1.8,8,{spin:.7,k:'metal'});b.pad({g:.8}).p(1.6,9,{g:.8,spin:-1,k:'metal'})});
L('Comet Belts','Fast belts and slow belts',b=>{b.p(3,9,{g:0,cv:[0,6],k:'belt'}).p(3,3,{g:3}).p(3,9,{g:.4,cv:[0,-4],k:'belt'}).p(3,3,{g:.8}).p(3,8,{g:.4,cv:[0,7],k:'belt'}).p(4,4,{g:4})});
L('UFO Beams','Step in the light and float up',b=>{rep(3,i=>{b.fan(.2,3.6,4,7.5,[0,7,0]);b.p(4,4,{g:4,y:5.5,k:'saucer',cp:1})})});
// ---------- 6 Ice World
L('Slippery Ice','The ice is very slippery',b=>{rep(6,i=>b.p(4,4,{k:'ice',ice:1,g:1.4,s:i%2?1.2:-1.2}))});
L('Snowball Street','Snowballs roll across',b=>b.p(5,24,{g:0,k:'snow'}).cross(1,3.4,0,-7).cross(1,3.2,.4,-2).cross(1,3,.7,3).cross(1,2.8,.2,8));
L('Icicle Shelves','Climb, turn, climb again',b=>{rep(3,i=>{b.p(3.4,2,{g:.2,y:3.6,h:4,cl:1,k:'icewall'}).p(3,3,{g:.6}).turn(i%2?-90:90)})});
L('Penguin Slide','Slide and jump the gaps',b=>{rep(4,i=>b.p(3.6,7,{g:i?2.6:0,sl:-2.6,cv:[0,4],ice:1,k:'ice',s:[0,.8,-.8,0][i]}))});
L('Melting Ice','The ice gets smaller',b=>rep(7,i=>b.d(2,{k:'ice',g:1,shr:1.8,s:[0,1,2,1,0,-1,0][i]})));
L('Igloo Tunnel','Turn left and right inside',b=>{const h=b=>{b.wall(1.9,0,.5,8,2.4,{k:'snow'}).wall(-1.9,0,.5,8,2.4,{k:'snow'}).wall(0,0,4.3,8,.5,{up:2.4,k:'snow'})};b.p(4,8,{g:0,k:'plain'});h(b);b.p(4,4,{g:0,k:'plain'}).turn(90).p(4,8,{g:0,k:'plain'});h(b);b.p(4,4,{g:0,k:'plain'}).turn(-90).p(4,8,{g:0,k:'plain'});h(b)});
L('Snow Cannon','Boom! Fly to the next hill',b=>{b.p(2.4,2.4,{k:'cannon',g:1}).launch(16,5,{arc:7,T:2}).land(6,6).p(2.4,2.4,{k:'cannon',g:1}).launch(18,-6,{arc:5,T:2}).land(6,6).p(2.4,2.4,{k:'cannon',g:1}).launch(14,9,{arc:6,T:2}).land(6,6)});
L('Ski Jump','Run down and take a huge jump',b=>{b.p(4,16,{g:0,sl:-5,cv:[0,5],boost:1,k:'snow'}).p(8,7,{g:6,y:-1,cp:1}).p(4,14,{g:0,sl:-4,cv:[0,5],boost:1,k:'snow'}).p(8,7,{g:7,y:-1})});
L('Sparkle Steps','They hide, but they are still there',b=>rep(7,i=>b.p(2.6,2.6,{k:'ghost',g:.8,s:[0,1.2,0,-1.2,0,1.2,0][i]})));
L('Snowflake Wheels','Icy wheels that turn and slide',b=>rep(4,i=>b.d(2.7,{k:'flake',ice:1,g:1.3,spin:i%2?.8:-.8,mv:[1.4,0,0,5,i*.4]})));
// ---------- 7 Volcano
L('Lava Stones','Hot stones sink quickly',b=>rep(9,i=>b.p(2.1,2.1,{k:'rock',g:1.4,sink:2.6,r:i*.4,s:Math.sin(i*1.3)*1.4})));
L('Fire Sticks','Two sticks. Jump jump',b=>{b.d(4.2,{k:'lava',g:.8}).bar(8,1.1).bar(8,1.1,{ph:1.571}).pad({g:1}).p(4,12,{g:0,k:'rockb'}).bar(4.4,1.8,{f:-3}).bar(4.4,-1.8,{f:3})});
L('Geyser Blast','Wait for the hot steam',b=>{rep(3,i=>{b.d(1.7,{k:'geyser',g:.6,bo:18,bl:[1.6,1.2,i*.6]});b.pad({g:1.6,y:4.4})})});
L("Dragon's Back",'Run up and down the bumps',b=>{rep(3,i=>{b.p(2.2,5,{g:i?.9:0,sl:2.6,k:'scale'}).p(2.2,5,{g:0,sl:-2.6,k:'scale'})});b.p(1.4,5,{g:.9,sl:1.5,k:'scale'})});
L('Hammer Hall','Stop between the hammers',b=>{rep(4,i=>{b.p(3,3,{g:1.2,k:'metal'}).p(2.6,3,{g:.9,k:'rockb'}).ball(.95,3.4,2.8,i*.25)})});
L('Falling Steps','Climb up before they drop',b=>rep(10,i=>{b.p(2.6,2.2,{k:'rock',g:.5,y:1,cr:1.7});if(i===4)b.pad({g:.8}).turn(90)}));
L('Rolling Rocks','Run up the hill. Watch out',b=>{b.p(7,14,{g:0,sl:4.5,k:'rockb'}).roll(1,4,0,-2.3).roll(1,4,.5,2.3).p(7,4,{g:0,cp:1,k:'pad'}).p(7,14,{g:0,sl:4.5,k:'rockb'}).roll(1,3.8,.2,0).roll(1,3.8,.7,2.4)});
L('Mine Carts','Jump from cart to cart',b=>{b.p(2.4,3,{g:.4,k:'cart',ride:[0,0,12,3.6]}).p(2.4,3,{g:1.2,k:'cart',ride:[5,1,10,3.6]}).p(2.4,3,{g:1.2,k:'cart',ride:[-5,-1,10,3.6]})});
L('Push Blocks','Blocks push from both sides',b=>{b.p(4,26,{g:0,k:'rockb'});rep(5,i=>{const s=i%2?1:-1;b.wall(s*3.3,-9+i*4.6,3.4,1.8,1.6,{k:'push',mv:[1.7*s,0,0,3.2,i*.2]})})});
L('Volcano Climb','Round and up to the top',b=>{rep(4,i=>{b.p(3,3,{g:1.2,y:1,k:'rock'}).p(3,2,{g:.2,y:3,h:3.4,cl:1,k:'lavawall'}).p(3,3,{g:.6,k:'rock'}).turn(90)});b.raw(-8,16,9,0,5,5,{disc:1,k:'cone',h:18,deco:1})});
// ---------- 8 Music Hall
L('Giant Piano','Play the keys with your feet',b=>rep(16,i=>b.p(i%7===1||i%7===3||i%7===5?2:4.6,1.5,{k:i%7===1||i%7===3||i%7===5?'bkey':'wkey',y:0,g:.14,sink:.7,note:i})));
L('Drum Roll','Little drum, big drum, boom',b=>{b.d(1.3,{k:'drum',bo:12,g:1.4}).d(1.6,{k:'drum',bo:14,g:1.4,y:.6}).d(1.9,{k:'drum',bo:16.5,g:1.6,y:1.6}).d(2.2,{k:'drum',bo:19,g:1.6,y:2.8}).pad({g:1.8,y:5})});
L('Guitar Strings','Step across to the next string',b=>{b.p(1.2,7,{g:.2,s:-1.6,k:'string'}).p(1.2,7,{g:-1.8,s:0,k:'string'}).p(1.2,7,{g:-1.8,s:1.6,k:'string'}).p(1.2,7,{g:-1.8,s:0,k:'string'})});
L('Xylophone','The bars get smaller',b=>rep(12,i=>b.p(6-i*.42,1.4,{k:'xylo',g:.75,y:.25,note:i})));
L('Disco Floor','Stand on the shining tiles',b=>{for(let r=0;r<6;r++){b.p(2.3,2.3,{g:.2,k:'disco',bl:[3.6,1.2,r*1.6],s:0});const q=b.q;for(const j of[-1,1]){const [x,z]=b.at(q,j*2.5,0);b.raw(x,q.y,z,q.a,2.3,2.3,{k:'disco',bl:[3.6,1.2,r*1.6+j*1.3+1.3]})}if(r===2)b.pad({g:.2})}});
L('Record Player','Run on the spinning records',b=>{b.d(4,{k:'record',g:.8,spin:1.3}).bump(.7,0,0).d(4,{k:'record',g:1.2,spin:-1.6,y:.6}).bump(.7,0,0).d(3,{k:'record',g:1.2,spin:2,y:.6})});
L('Metronome','Tick, tock, tick, tock',b=>rep(6,i=>b.p(2.8,2.2,{k:'metal',g:1.1,swing:[2.4,3.2,i%2*.5]})));
L('Trumpet Blast','Go when the trumpets are quiet',b=>{b.fan(3,4,6,5,[7,0,0],{bl:[1.6,2,0]}).fan(11,4,6,5,[-7,0,0],{bl:[1.6,2,1.4]}).fan(19,4,6,5,[7,0,0],{bl:[1.6,1.8,.7]}).p(2.8,26,{g:0,k:'plank'})});
L('Long and Short','Small jump, BIG jump',b=>{[.6,3.4,.6,3.6,.6,.6,3.8].forEach((g,i)=>b.d(i%2?1.7:1.3,{k:'note',g,y:i%2?.4:-.2,note:i*2}))});
L('Disco Lights','Lights and moving floors',b=>{rep(3,i=>{b.p(4,5,{g:1.4,k:'disco2',mv:[1.6,0,0,5,i*.3]}).pad({g:1.4}).zap(0,5,1.2,1.9,i)})});
// ---------- 9 Big City
L('Rooftop Run','Run and leap over the streets',b=>{const y=[-1,1.2,-1.6,1.4,-2];y.forEach((v,i)=>b.p(5.5,6.5,{k:'roof',g:3.2,y:v,h:14,s:i%2?1:-1}))});
L('Crane Swing','Ride the swinging hook',b=>{rep(3,i=>b.p(3,3,{k:'crane',g:3,swing:[4.4,5.6,i*.5],s:0}).pad({g:1.5,s:i%2?-3:3}))});
L('Window Ledge','Walk round the tall building',b=>{b.p(1.3,8,{g:0,k:'ledge'});b.wall(3.6,.6,5.8,6.4,3,{k:'tower'});b.p(1.6,1.6,{g:0,k:'ledge'}).turn(90).p(1.3,6,{g:0,k:'ledge'}).p(1.6,1.6,{g:0,k:'ledge'}).turn(-90).p(1.1,8,{g:0,k:'ledge'})});
L('Elevator Hop','Four elevators, going up',b=>{rep(4,i=>{b.p(2.8,2.8,{k:'lift',g:.6,y:1.5,mv:[0,1.6,0,5.6,i*.5+.75]}).p(3,2.4,{g:.6,y:1.5})})});
L('Traffic Jam','Hop on the car roofs',b=>rep(6,i=>b.p(4.4,2.2,{k:'car',g:1.3,h:1.2,mv:[(i%2?1:-1)*3.2,0,0,5.5,i*.13]})));
L('Billboard Tops','Very thin tops. Careful',b=>rep(7,i=>b.p(5,1.2,{k:'sign',g:1.6,h:3,y:[.5,.5,-.8,.6,.6,-.9,.5][i]})));
L('Fire Escape','Zigzag up the stairs',b=>{rep(5,i=>{b.p(2.4,6,{g:0,sl:3,k:'metal'}).p(2.6,2.6,{g:0,k:'metal'}).turn(i%2?-100:100)})});
L('Washing Line','Bouncy ropes and thin ropes',b=>{b.p(1.2,6,{g:.2,k:'rope'}).p(3,1.4,{g:1.3,bo:13.5,k:'jelly'}).p(1.2,6,{g:1.4,y:1.6,k:'rope'}).p(3,1.4,{g:1.3,bo:13.5,k:'jelly'}).p(1.2,6,{g:1.4,y:1.6,k:'rope'})});
L('Green Light Go','Step when it is green',b=>rep(5,i=>{b.p(3.2,3,{k:'traffic',g:.9,bl:[3.4,1.4,i*.9]}).p(2.4,1.6,{g:.8,k:'metal'})}));
L('Steel Beams','Beams that turn sideways',b=>{rep(4,i=>{b.p(1.2,5.5,{g:.9,k:'beam',spin:i%2?.55:-.55,sph:i*.5}).p(2.8,2.8,{g:.9,y:.6,k:'metal'})})});
// ---------- 10 Rainbow Sky
L('Cloud Hop','Soft clouds puff away',b=>rep(8,i=>b.d(1.9,{k:'cloud',g:1.5,cr:1.9,y:[.8,.8,-.6,.8,.8,-.6,.8,.8][i],s:Math.cos(i*1.1)*1.6})));
L('Seven Colours','Walk on all 7 rainbow colours',b=>rep(7,i=>b.p(1.4,4.2,{k:'hue',hue:i,g:.7,s:(i-3)*.55,y:i<3?.9:i>3?-.9:0})));
L('Kite Glide','Light as a kite in the wind',b=>{b.fan(0,46,10,16,[0,0,3]);rep(4,i=>b.p(4,4,{k:'kite',g:7.4,y:i%2?-.8:1.2,r:.785}))},{grav:.6,fast:.66});
L('Balloon Trip','Balloons carry you over',b=>{b.d(1.7,{k:'balloon',g:.4,ride:[-6,5,8,4]}).d(1.7,{k:'balloon',g:1,ride:[6,4,8,4]}).d(1.7,{k:'balloon',g:1,ride:[0,-6,10,4]})});
L('Three Buttons','Each button makes a new road',b=>{['a','b','c'].forEach((n,i)=>{b.p(6,6,{g:0,k:'plain',cp:1});const q=b.q,l=[2,-2,2][i],[x,z]=b.at(q,l,1.4);b.raw(x,q.y+.25,z,q.a,1.7,1.7,{btn:n,disc:1,k:'button',h:.3});b.wp(l,1.4);b.turn([60,-60,-60][i]);b.p(2,7,{g:0,need:n,k:'glow'})})});
L('Butterfly Wings','They fly in a loop',b=>rep(5,i=>b.d(1.8,{k:'wing',g:1.3,fly:[2.1,.6,5.5,i*.2]})));
L('Thunder Cloud','Zaps and falling clouds',b=>{rep(3,i=>{b.d(1.8,{k:'cloud',g:1.3,cr:1.8}).d(1.8,{k:'cloud',g:1.3,cr:1.8,s:i%2?1:-1}).p(4,7,{g:1.2,cp:1,k:'plain'}).zap(1,4,1.3,1.8,i*.7)})});
L('Sky Trampolines','Up, up, up to the sun',b=>{rep(6,i=>{b.d(1.9,{k:'jelly',g:i?1.8:1.2,y:i?4.2:0,bo:18.5}).turn(i%2?50:-50)});b.pad({g:1.8,y:4.2})});
L('Mega Mix','A bit of everything',b=>{b.d(1.6,{k:'cookie',g:1.4}).p(3,1.8,{k:'log',g:1.2,cv:[2,0]}).pad({g:1.2}).p(3,3,{k:'raft',g:1.4,mv:[2,0,0,4.5]}).p(2.6,2.6,{k:'card',g:1,bl:[2.6,1.2,0]}).pad({g:1}).d(1.8,{k:'jelly',g:1.3,bo:16}).pad({g:1.8,y:3.6}).turn(90).p(4,8,{g:0,k:'metal'}).zap(0,4,1.3,1.8,0).d(3.4,{k:'top',g:1}).bar(6.6,1.5)});
L('The Grand Finale','The last one. You can do it!',b=>{b.p(3,2,{g:.2,y:4,h:4.5,cl:1,k:'vine'}).pad({g:.6}).zip(16,2).land().d(1.7,{k:'star',g:1.4,magic:1}).d(1.7,{k:'star',g:1.4,magic:1,s:1}).d(1.7,{k:'star',g:1.4,magic:1,s:-1}).pad({g:1.2}).p(2.4,2.4,{k:'cannon',g:1}).launch(16,6,{arc:7,T:2}).land(6,6).d(1.9,{k:'cloud',g:1.4,cr:1.8}).d(1.9,{k:'cloud',g:1.4,cr:1.8,y:.6}).pad({g:1.2}).p(4,12,{g:0,sl:-3,cv:[0,4],k:'hue',hue:5}).end({g:3})});
LV.forEach((l,i)=>{l.i=i;l.land=Math.floor(i/10)});
// ---------- Electric Challenge: 5 wide, easy roads for the vehicles
const ROADS=[
 {n:'Lightning Lane',h:'Drive over the ramps',f:b=>{b.p(10,24,{g:0,k:'neon'});rep(3,i=>b.p(10,9,{g:0,sl:2.4,k:'neonr'}).p(12,18,{g:4,y:-2.4,k:'neon',cp:1}))}},
 {n:'Battery Bends',h:'Steer round the big bends',f:b=>{[60,60,-60,-60,-60,60].forEach(t=>b.p(10,20,{g:0,k:'neon'}).d(7,{g:-2,k:'neon',cp:1}).turn(t));b.p(10,14,{g:-2,k:'neon'})}},
 {n:'Boost Street',h:'Yellow pads make you fast',f:b=>{b.p(11,16,{g:0,k:'neon'});rep(3,i=>b.p(9,6,{g:0,boost:1,k:'boost'}).p(9,10,{g:0,sl:3,boost:1,k:'neonr'}).p(14,24,{g:7,y:-3.5,k:'neon',cp:1}))}},
 {n:'Spark Gates',h:'Go when the sparks are off',f:b=>{b.p(11,34,{g:0,k:'neon'}).zap(-2,11,1.4,2.6,0).zap(12,11,1.4,2.6,2).p(11,10,{g:0,k:'neon',cp:1}).p(9,5,{g:0,bo:15,k:'jellyb'}).p(13,26,{g:5,y:2,k:'neon',cp:1}).zap(4,13,1.4,2.8,1)}},
 {n:'Power Plant Party',h:'Lifts, bounces and a giant ramp',f:b=>{b.p(11,16,{g:0,k:'neon'}).p(9,9,{g:.2,k:'liftb',ride:[0,6,8,4]}).p(12,18,{g:.4,k:'neon',cp:1}).p(10,6,{g:0,bo:16,k:'jellyb'}).p(13,20,{g:5,y:3,k:'neon',cp:1}).p(10,8,{g:0,boost:1,k:'boost'}).p(10,12,{g:0,sl:4.5,boost:1,k:'neonr'}).p(16,30,{g:9,y:-6,k:'neon',cp:1})}}];
ROADS.forEach((r,i)=>r.road=i);
if(typeof module!=='undefined')module.exports={LV,ROADS,LANDS};
