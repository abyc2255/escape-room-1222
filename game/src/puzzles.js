// Puzzle state and the clue chain. Three locks, each answer hidden in the room:
//  1. Tide cabinet  — two dials; the keeper's logbook names the moon and the tide.
//  2. Brass safe    — keypad; the window constellations hold the digits, lit by the crank.
//  3. Iron door     — key from the safe, then three symbol dials in the chart's order.
export const SAFE_CODE = '417';            // stars in the Gull, the Hook, the Lantern
export const CABINET = { moon: 3, tide: 9 };
export const DOOR_ORDER = ['tide', 'star', 'moon'];
export const SYMBOLS = ['star', 'moon', 'tide', 'gull'];

export function newState() {
  return {
    startedAt: Date.now(),
    lastProgressAt: Date.now(),
    hintLevel: 0,
    items: [],            // 'page' | 'crank' | 'key' | 'lens'
    selected: null,
    readLogbook: false,
    cabinetOpen: false,
    orreryWound: false,
    safeOpen: false,
    doorUnlocked: false,  // key turned
    escaped: false,
    lampLit: true,
    examined: new Set(),
  };
}

export function locksOpened(s) {
  return (s.cabinetOpen ? 1 : 0) + (s.safeOpen ? 1 : 0) + (s.escaped ? 1 : 0);
}

export function give(s, item) {
  if (!s.items.includes(item)) s.items.push(item);
  s.lastProgressAt = Date.now();
  s.hintLevel = 0;
}

export const ITEM_INFO = {
  page: { name: 'Logbook page', sub: '“third moon… tide at nine”' },
  crank: { name: 'Brass crank', sub: 'fits the orrery' },
  key: { name: 'Iron key', sub: 'heavy, salt-crusted' },
  lens: { name: 'Glass lens', sub: 'the chart, magnified' },
};

export const NOTES = {
  logbook: '<b>KEEPER’S LOGBOOK — last entry</b><br>“Storm took the stair. I lock my tools where the tide can’t reach: the cabinet keeps them, and the cabinet answers only to the night I write here — <b>the third moon, and the tide at nine</b>. What the crank wakes, the window remembers. Count what the gull, the hook and the lantern carry, in that order, and the safe will listen.”',
  chart: '<b>TIDE CHART — inside the safe lid</b><br>“When the iron door asks its order, answer as the sea taught us: <b>first the tide, then the star, last the moon</b>. Turn the key before you speak, or it will not hear you.”',
  windowDark: 'Through the salt-streaked glass: three constellations over a black sea. Too dim to count their stars — something in this room once made them shine.',
  windowLit: 'The orrery’s lamp throws the constellations onto the glass, bright as chalk: the <b>Gull carries 4 stars</b>, the <b>Hook carries 1</b>, the <b>Lantern carries 7</b>.',
  telescope: 'The telescope is trained on the horizon, where dawn is a rumour. Its brass plate reads: “We count stars so the sea cannot surprise us.”',
  shelves: 'Bottles of lamp oil, dried kelp, a jar of buttons sorted by size. The keeper was a person who believed order could hold back water.',
  rug: 'Under the rug: floorboards, and a chalk arrow pointing at the safe. Someone practised leaving.',
  lamp: 'The oil lamp burns low and steady. Its light makes the brass in the room look like held breath.',
};

export function hintFor(s) {
  if (s.escaped) return 'You are out. The tide can have the room.';
  if (!s.readLogbook) return 'Start with what the keeper wrote. The logbook lies open on the desk.';
  if (!s.cabinetOpen) return 'The cabinet’s two dials want the night from the logbook: a moon, and a tide.';
  if (!s.orreryWound) return 'The brass crank fits the orrery beside the window. Wind it, then look at the glass.';
  if (!s.safeOpen) return 'Count the lit constellations — gull, hook, lantern — and give the safe its three digits.';
  if (!s.doorUnlocked) return 'The iron key belongs to the iron door. Select it, then click the door.';
  return 'The chart inside the safe named the door’s order: tide, star, moon.';
}
