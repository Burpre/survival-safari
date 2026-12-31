// Things in the world: guns, gear, spells, the hero, monsters and animals
'use strict';
// name | p = pistol, r = revolver | tier 1-12 | shots a second | magazine | bullets a shot | element | trick
const GUNS = `Rusty Popper|p|1|3.5|10|1||
Farmhand Six|r|1|2|6|1||
Copper Wasp|p|1|6|16|1||
Trailblazer|r|1|2.4|6|1|fire|
Bramble Bark|p|2|4|12|1|poison|
Old Thunderer|r|2|1.3|6|1||boom
Twin Sparrow|p|2|4|14|2||
Hollow Point Hattie|r|2|2.2|6|1||pierce
Amber Fang|p|3|5|14|1|fire|
Woodsman's Vow|r|3|2|7|1||bounce
Leafcutter|p|3|9|28|1||
Judge Maple|r|3|1.2|5|5||
Sand Viper|p|4|6|18|1|poison|
Dune Marshal|r|4|2.4|6|1||pierce
Mirage|p|4|4|12|1||home
Scarab Six|r|4|2|6|1|fire|bounce
Sunstroke|p|5|8|24|1|fire|
High Noon|r|5|1|6|1||boom
Bogwalker|p|5|4|13|3|poison|
Toadstool Tim|r|5|2|6|1|poison|boom
Swamp Lantern|p|6|5|15|1|shock|home
Moss Baron|r|6|2.5|8|1||pierce
Croaker|p|6|10|34|1|poison|
Gator Tooth|r|6|1.4|5|6||
Icicle|p|7|5|15|1|ice|pierce
Snowblind Six|r|7|2.2|6|1|ice|
Avalanche|p|7|1.6|6|1|ice|boom
Frostfang Revolver|r|7|2|7|3|ice|
Aurora|p|8|7|22|1|ice|home
Peak Warden|r|8|2.6|8|1|shock|
Blizzard Buzz|p|8|12|40|1|ice|
Yeti's Handshake|r|8|1|5|8||
Prism Pistol|p|9|5|15|3||
Shardspitter|r|9|2.4|7|1||bounce
Starlight Needle|p|9|8|24|1||pierce
Gem Judge|r|9|1.3|6|7|shock|
Rainbow Rattler|p|10|11|38|1|shock|bounce
Violet Verdict|r|10|2|6|1||boom
Lightcatcher|p|10|5|16|2||home
Crystal Widow|r|10|2.6|8|1|poison|pierce
Ashmaker|p|11|7|22|1|fire|pierce
Volcano Six|r|11|1.5|6|1|fire|boom
Emberstorm|p|11|13|48|1|fire|
Tyrant's Temper|r|11|1.2|6|8|fire|
Midnight Choir|p|12|6|21|3|shock|home
Dragonheart|r|12|2|8|3|fire|boom
Moonlit Oath|p|12|10|36|1|ice|pierce
The Last Word|r|12|2.4|7|1|shock|boom`.split('\n').map((l, id) => { const [n, k, t, rate, mag, pel, el, sp] = l.split('|'); const g = { id, n, k, t: +t, rate: +rate, mag: +mag, pel: +pel, el, sp }; const dps = 30 * Math.pow(1.13, (g.t - 1) * 3.6) * (k === 'r' ? 1.12 : 1) * (sp === 'boom' ? .8 : sp === 'home' ? .85 : 1); g.dmg = dps / g.rate / g.pel; return g; });
const TC = ['#a7a29a', '#cf8a54', '#dfe6ea', '#ffd04a', '#67e08e', '#58d8d0', '#8fd4ff', '#a9a4ff', '#ff96ee', '#ff6fae', '#ff7a3a', '#ff3b52'];
const EL = { '': ['#ffe9a8', 'Plain'], fire: ['#ff7a2a', 'Fire'], ice: ['#8fe2ff', 'Ice'], shock: ['#fff04a', 'Lightning'], poison: ['#8cf04a', 'Poison'] };
const TRICK = { boom: 'Exploding', pierce: 'Goes through', home: 'Homing', bounce: 'Bouncing' };
const SW = ['Wooden Blade', 'Copper Edge', 'Iron Oath', 'Sungold Sabre', 'Mossjade Fang', 'Moonsilver Sword', 'Frostbite', 'Prism Blade', 'Starcutter', 'Emberheart', 'Dragonsong', 'Blade of Seven Runes'];
const AR = ['Traveller cloth', 'Leather coat', 'Copper mail', 'Iron plate', 'Sungold plate', 'Mossjade scale', 'Moonsilver plate', 'Prism plate', 'Emberheart plate', 'Hero of the Hollow'];
const SH = ['Pot lid', 'Plank shield', 'Copper guard', 'Iron wall', 'Sun disc', 'Jade guard', 'Moon ward', 'Prism ward', 'Ember ward', 'Star aegis'];
const GEAR = { sword: SW, armor: AR, shield: SH };
const SPELLS = [
  { n: 'Fireball', c: '#ff7a2a', mp: 14, cd: .6, d: 'Throws a ball of fire that explodes.', i: 'M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9z' },
  { n: 'Healing Light', c: '#7dff9a', mp: 40, cd: 8, d: 'Heals a big part of your health.', i: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z' },
  { n: 'Chain Lightning', c: '#fff04a', mp: 24, cd: 1.2, d: 'Jumps between up to six monsters.', i: 'M13 1 4 14h6l-1 9 10-14h-7z' },
  { n: 'Blink', c: '#b48cff', mp: 12, cd: 1.5, d: 'Teleports you forward in a flash.', i: 'M3 5l8 7-8 7zM13 5l8 7-8 7z' },
  { n: 'Spirit Vortex', c: '#4fe0b0', mp: 45, cd: 9, d: 'Pulls monsters in and hurts them.', i: 'M12 3a9 9 0 1 0 9 9h-3a6 6 0 1 1-6-6zM12 9a3 3 0 1 0 3 3h6A9 9 0 0 0 12 3z' },
  { n: 'Frost Nova', c: '#8fe2ff', mp: 32, cd: 5, d: 'Freezes everything around you.', i: 'M11 1h2v7l5-5 1 2-5 5h8v3h-8l5 5-1 2-5-5v7h-2v-7l-5 5-1-2 5-5H2v-3h8L5 5l1-2 5 5z' },
  { n: 'Star Storm', c: '#ff96ee', mp: 50, cd: 6, d: 'Ten stars chase down your enemies.', i: 'M12 1l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z' },
  { n: 'Meteor', c: '#ff3b52', mp: 80, cd: 14, d: 'Drops a giant rock from the sky.', i: 'M22 2 12 7a7.500 7.500 0 1 0 5 5zM9 12a3 3 0 1 1-3 3 3 3 0 0 1 3-3z' }];
function gunSVG(g) { const c = TC[g.t - 1], L = 30 + (g.id * 37 % 10) * 2, e = EL[g.el][0], f = g.pel > 1 ? 4 : 0; return `<svg viewBox="0 0 64 40" aria-hidden="true"><path d="M8 16h13l-4 20H6z" fill="${g.t > 5 ? '#7a3548' : '#8a5a36'}"/>` + (g.k === 'r' ? `<path d="M6 10h14v10H8zM20 ${10 - f / 2}h${L}v${6 + f}H20z" fill="#7d7680"/><rect x="17" y="7" width="15" height="14" rx="3" fill="${c}"/><path d="M17 11.500h15M17 16h15" stroke="#0005" stroke-width="1.500"/>` : `<rect x="5" y="${7 - f / 2}" width="${L + 12}" height="${11 + f}" rx="2" fill="${c}"/><path d="M8 18h${L + 4}v3H8zM9 8v8M12 8v8" stroke="#0004" fill="#5f5862"/>`) + `<path d="M20 20c0 8 9 8 9 0" fill="none" stroke="#7d7680" stroke-width="2"/><rect x="${L + 17}" y="9" width="4" height="7" rx="1" fill="${e}"/></svg>`; }

// shape, colours, health, damage, speed, size; r = shoots from far away
const F = (n, sh, c, hp, d, sp, s, o) => Object.assign({ n, sh, c, hp, d, sp, s }, o);
const FOES = [
  [F('Green slime', 'slime', ['#66d84a', '#c8ffb0'], .8, .8, 3.6, 1), F('Goblin', 'biped', ['#6f9a3e', '#7a5030'], 1, 1, 4.4, .85), F('Bramble wolf', 'quad', ['#5d6b4a', '#3c4632'], .9, 1.1, 6.4, 1)],
  [F('Leaf spider', 'spider', ['#a04a20', '#ffb040'], .8, 1, 6, 1), F('Goblin slinger', 'biped', ['#8a9a3e', '#a0522a'], .8, .9, 4, .85, { r: '#ffb040' }), F('Rust wolf', 'quad', ['#a0582c', '#5c2e18'], 1, 1.1, 6.8, 1.1)],
  [F('Sand scorpion', 'spider', ['#c08a3a', '#e84a2a'], 1.2, 1.1, 5.2, 1.2, { tail: 1 }), F('Dust mummy', 'biped', ['#e0cfa0', '#b0965e'], 1.4, 1.2, 3.6, 1.1), F('Heat wraith', 'wraith', ['#ffb45a', '#fff0b0'], .7, 1, 4.6, 1, { r: '#ffa030' })],
  [F('Toxic slime', 'slime', ['#a0d838', '#f0ff90'], 1.3, 1.1, 4, 1.4), F('Bog goblin', 'biped', ['#4a6a4a', '#3a3a28'], 1, 1.2, 5, .95), F('Marsh ghost', 'wraith', ['#6ae0b0', '#e0fff0'], .8, 1, 4.6, 1.1, { r: '#6affb0' })],
  [F('Frost wolf', 'quad', ['#dce8f4', '#7ab0e0'], 1, 1.2, 7.4, 1.25), F('Ice golem', 'golem', ['#9fd0ea', '#e8f8ff'], 2.4, 1.6, 3, 1.1), F('Frozen knight', 'biped', ['#8aa8c8', '#40587a'], 1.2, 1.2, 4.4, 1.05, { r: '#a0e8ff' })],
  [F('Crystal spider', 'spider', ['#8a5ad0', '#ff9cf4'], 1.1, 1.2, 6.6, 1.3), F('Shard golem', 'golem', ['#9a6ae0', '#ffb0f4'], 2.4, 1.6, 3.4, 1.15), F('Light wisp', 'wraith', ['#ffc0f8', '#ffffff'], .7, 1.2, 5.6, .8, { r: '#ff90f0' })],
  [F('Ember hound', 'quad', ['#3a2424', '#ff6a2a'], 1.1, 1.3, 7.8, 1.3), F('Fire imp', 'biped', ['#d8402a', '#4a1414'], .9, 1.2, 5, .9, { r: '#ff6a2a', horn: 1 }), F('Ash golem', 'golem', ['#3c3438', '#ff7a30'], 2.6, 1.7, 3.2, 1.25)]];
const PREY = [F('Rabbit', 'quad', ['#b89a7a', '#f4ead8'], .2, 0, 8, .45, { prey: 1, ears: 1 }), F('Deer', 'quad', ['#a8713e', '#f0dcb8'], .5, 0, 9, 1.15, { prey: 1, horn: 1 }), F('Wild boar', 'quad', ['#5c4638', '#2e2420'], 1, 1, 6, 1, { boar: 1 })];
const BOSS = [F('Bramble King', 'golem', ['#4f7a34', '#c8f060'], 14, 1.5, 4, 2.3, { mv: ['slam', 'summon', 'ring'] }), F('Old Webmother', 'spider', ['#7a3018', '#ffb040'], 14, 1.4, 6, 3, { mv: ['charge', 'summon', 'spray'] }), F('Sand Pharaoh', 'biped', ['#f0d890', '#2a7ac0'], 15, 1.5, 4.4, 2.4, { mv: ['ring', 'spray', 'slam'], horn: 1 }), F('Mire Maw', 'slime', ['#6a9a30', '#e8ff80'], 17, 1.6, 4, 3.6, { mv: ['slam', 'summon', 'ring'] }), F('Frostfang Alpha', 'quad', ['#f0f8ff', '#5aa0e8'], 16, 1.6, 8, 2.6, { mv: ['charge', 'charge', 'ring'] }), F('Prism Titan', 'golem', ['#b07af0', '#ffc0f8'], 19, 1.7, 4, 2.8, { mv: ['spray', 'slam', 'ring'] }), F('Cinder Tyrant', 'biped', ['#c02a1c', '#2a1010'], 20, 1.8, 5.6, 2.9, { mv: ['charge', 'ring', 'spray', 'slam'], horn: 1 })];
const GUARD = F('The Hollow King', 'wraith', ['#8a1028', '#ffd0d8'], 24, 1.45, 6, 3, { mv: ['ring', 'spray', 'slam', 'summon', 'charge'], horn: 1 }), MIMIC = F('Diamond Mimic', 'spider', ['#d01838', '#ffc0c8'], 16, 1.5, 7, 2, { mv: ['charge', 'ring', 'summon'] });

