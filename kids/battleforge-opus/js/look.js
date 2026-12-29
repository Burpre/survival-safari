// What a player's character can look like. A look is six small numbers, one choice from each list.
const c = (name, hex) => ({ name, hex });
export const LOOK = [
  { id: 'armour', name: 'Armour', list: [c('Field', null), c('Sand', 0xc2a877), c('Forest', 0x4f6b3a), c('Snow', 0xe4e8ea), c('Night', 0x24272c), c('Navy', 0x27436f), c('Sky', 0x4aa3df), c('Red', 0xb3261e), c('Orange', 0xe8741a), c('Gold', 0xe0b02c), c('Purple', 0x6f3fa8), c('Pink', 0xe26aa5), c('Teal', 0x1f8f86), c('Lime', 0x94c11f)] },
  { id: 'pattern', name: 'Pattern', list: ['Plain', 'Camo', 'Tiger', 'Half and half', 'Digital'].map(name => ({ name })) },
  { id: 'suit', name: 'Suit', list: [c('Field', null), c('Black', 0x17181a), c('Grey', 0x6d7277), c('White', 0xd9dcdc), c('Brown', 0x5b4128), c('Green', 0x33502c), c('Blue', 0x23447c), c('Red', 0x8e1f1b), c('Purple', 0x4a2c77), c('Yellow', 0xc79a1d)] },
  { id: 'stripe', name: 'Stripes', list: [c('Red', null), c('White', 0xf0f0ec), c('Black', 0x121314), c('Blue', 0x2f7de0), c('Green', 0x35a83c), c('Yellow', 0xf4c521), c('Orange', 0xff7a1a), c('Pink', 0xf062a6)] },
  { id: 'visor', name: 'Visor', list: [c('Dark', null), c('Gold', 0xffb52e), c('Blue', 0x2d8cff), c('Red', 0xff3322), c('Green', 0x35d85a), c('Purple', 0x9b4dff), c('Silver', 0xdfe6ea), c('Orange', 0xff7a1a)] },
  { id: 'extra', name: 'Extra', list: ['Nothing', 'Backpack', 'Antenna', 'Crest', 'Crown'].map(name => ({ name })) }
];
// anything from storage or from another player is checked here
export const cleanLook = l => LOOK.map((k, i) => { const v = Array.isArray(l) ? l[i] : 0; return Number.isInteger(v) && v >= 0 && v < k.list.length ? v : 0; });
