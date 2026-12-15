// Twilight Twins — pure game rules. No DOM, no canvas: imported by the
// browser entry point and by the Node tests alike.
//
// A scene is painted twice from the same code. The right-hand panel applies
// a set of named differences (missing / added / recoloured / moved details);
// each difference has an exact centre and radius in scene coordinates
// (590 x 540), so hit-testing is deterministic and testable.

export const SCENE_W = 590;
export const SCENE_H = 540;

export const DIFFICULTIES = {
  cozy:    { key: 'cozy',    label: 'Cozy',    diffs: 5,    time: 240, hints: 5, wrongTime: 5,  wrongScore: 25, hintScore: 75,  hitScale: 1.3,  scoreMult: 1 },
  classic: { key: 'classic', label: 'Classic', diffs: null, time: 180, hints: 3, wrongTime: 10, wrongScore: 50, hintScore: 150, hitScale: 1.0,  scoreMult: 1.5 },
  expert:  { key: 'expert',  label: 'Expert',  diffs: null, time: 120, hints: 1, wrongTime: 15, wrongScore: 75, hintScore: 250, hitScale: 0.85, scoreMult: 2.5 },
};

// Differences are ordered most-obvious first: Cozy mode plays the first five.
export const SCENES = [
  {
    id: 'harbor', name: 'Harbor Dusk', place: 'Lantern Quay', seed: 1103,
    blurb: 'Sailboats, gulls and the lighthouse coming on.',
    diffs: [
      { id: 'sail-color',     x: 318, y: 332, r: 36, kind: 'recolor', label: 'The big sail changed colour' },
      { id: 'lighthouse-lamp',x: 512, y: 148, r: 30, kind: 'missing', label: 'The lighthouse lamp went dark' },
      { id: 'dock-lantern',   x: 92,  y: 428, r: 30, kind: 'missing', label: 'A dock lantern vanished' },
      { id: 'extra-gull',     x: 408, y: 78,  r: 28, kind: 'added',   label: 'An extra gull joined the sky' },
      { id: 'extra-buoy',     x: 168, y: 430, r: 28, kind: 'added',   label: 'A striped buoy bobbed in' },
      { id: 'house-window',   x: 58,  y: 280, r: 26, kind: 'recolor', label: 'A cottage window went dark' },
      { id: 'crate-star',     x: 430, y: 492, r: 30, kind: 'missing', label: 'The star faded off a crate' },
    ],
  },
  {
    id: 'market', name: 'Lantern Market', place: 'Old Town Square', seed: 2207,
    blurb: 'Striped awnings, fruit stalls and one smug cat.',
    diffs: [
      { id: 'awning-color',  x: 300, y: 208, r: 38, kind: 'recolor', label: 'The middle awning changed colour' },
      { id: 'string-lantern',x: 116, y: 108,  r: 28, kind: 'missing', label: 'A paper lantern went missing' },
      { id: 'stall-sign',    x: 106, y: 288, r: 28, kind: 'recolor', label: 'The stall sign swapped its emblem' },
      { id: 'apple-color',   x: 522, y: 348, r: 32, kind: 'recolor', label: 'The apples turned green' },
      { id: 'cat-bow',       x: 322, y: 458, r: 26, kind: 'recolor', label: "The cat's bow changed colour" },
      { id: 'extra-jar',     x: 176,  y: 496, r: 28, kind: 'added',   label: 'A preserves jar appeared' },
      { id: 'bunting-flag',  x: 458, y: 162, r: 26, kind: 'recolor', label: 'One bunting flag changed colour' },
      { id: 'window-flowers',x: 522, y: 118, r: 26, kind: 'missing', label: 'The window-box flowers vanished' },
    ],
  },
  {
    id: 'forest', name: 'Pinewood Hollow', place: 'The Old Clearing', seed: 3313,
    blurb: 'An owl, a deer in a scarf, and firefly weather.',
    diffs: [
      { id: 'owl-missing',    x: 462, y: 208, r: 30, kind: 'missing', label: 'The owl left its branch' },
      { id: 'mushroom-color', x: 128, y: 452, r: 30, kind: 'recolor', label: 'The toadstool cap turned violet' },
      { id: 'cabin-lantern',  x: 196, y: 330, r: 28, kind: 'missing', label: 'The cabin lantern went out' },
      { id: 'moon-full',      x: 105, y: 82,  r: 32, kind: 'recolor', label: 'The crescent moon filled in' },
      { id: 'deer-scarf',     x: 278, y: 390, r: 26, kind: 'recolor', label: "The deer's scarf changed colour" },
      { id: 'flower-color',   x: 452, y: 470, r: 32, kind: 'recolor', label: 'The flower patch changed colour' },
      { id: 'extra-fireflies',x: 300, y: 178, r: 30, kind: 'added',   label: 'Extra fireflies drifted in' },
    ],
  },
  {
    id: 'observatory', name: 'Observatory Hill', place: 'Starwatch Ridge', seed: 4421,
    blurb: 'A ringed planet, a brass telescope, first stars.',
    diffs: [
      { id: 'planet-ring',    x: 112, y: 108, r: 38, kind: 'missing', label: 'The planet lost its ring' },
      { id: 'telescope-color',x: 272, y: 228, r: 34, kind: 'recolor', label: 'The telescope changed colour' },
      { id: 'dome-window',    x: 330, y: 382, r: 28, kind: 'recolor', label: 'The round window went dark' },
      { id: 'flag-color',     x: 476, y: 274, r: 26, kind: 'recolor', label: 'The hill flag changed colour' },
      { id: 'path-lamp',      x: 148, y: 458, r: 28, kind: 'missing', label: 'A path lamp vanished' },
      { id: 'extra-star',     x: 482, y: 164, r: 28, kind: 'added',   label: 'A bright star joined the constellation' },
      { id: 'pine-lantern',   x: 64,  y: 332, r: 28, kind: 'added',   label: 'A lantern appeared in the pine' },
      { id: 'door-sign',      x: 396, y: 430, r: 26, kind: 'recolor', label: 'The door sign swapped its emblem' },
    ],
  },
  {
    id: 'bakery', name: 'Maple Bakery', place: 'Crumb & Crust', seed: 5531,
    blurb: 'Warm bread, jam jars and a cake worth guarding.',
    diffs: [
      { id: 'clock-time',   x: 295, y: 94,  r: 32, kind: 'moved',   label: 'The clock hands moved' },
      { id: 'cake-cherry',  x: 295, y: 330, r: 30, kind: 'missing', label: 'The cherry left the cake' },
      { id: 'hanging-lamp', x: 118, y: 132, r: 28, kind: 'missing', label: 'A hanging lamp vanished' },
      { id: 'jam-color',    x: 512, y: 248, r: 30, kind: 'recolor', label: 'The jam jar changed flavour' },
      { id: 'menu-star',    x: 240,  y: 228, r: 28, kind: 'added',   label: 'A star appeared on the menu board' },
      { id: 'cat-bow', x: 530, y: 404, r: 26, kind: 'recolor', label: "The bakery cat's bow changed colour" },
      { id: 'extra-loaf',   x: 168, y: 458, r: 30, kind: 'added',   label: 'An extra loaf joined the basket' },
    ],
  },
  {
    id: 'reef', name: 'Coral Reef', place: 'The Sunken Garden', seed: 6649,
    blurb: 'A turtle, a treasure chest and drifting jellies.',
    diffs: [
      { id: 'turtle-spot',   x: 295, y: 254, r: 38, kind: 'missing', label: 'A spot vanished from the turtle shell' },
      { id: 'jelly-missing', x: 478, y: 150, r: 32, kind: 'missing', label: 'A jellyfish drifted away' },
      { id: 'fish-color',    x: 128, y: 128, r: 32, kind: 'recolor', label: 'The lead fish changed colour' },
      { id: 'chest-gem',     x: 406, y: 450, r: 30, kind: 'added',   label: 'A gem appeared in the treasure chest' },
      { id: 'starfish-color',x: 108, y: 478, r: 28, kind: 'recolor', label: 'The starfish changed colour' },
      { id: 'coral-color',   x: 72,  y: 352, r: 32, kind: 'recolor', label: 'The coral changed colour' },
      { id: 'extra-bubbles', x: 188, y: 302, r: 28, kind: 'added',   label: 'Extra bubbles rose by the turtle' },
      { id: 'seaweed-flower',x: 524, y: 394, r: 28, kind: 'missing', label: 'The seaweed flower vanished' },
    ],
  },
];

export function sceneById(id) {
  return SCENES.find((s) => s.id === id) ?? SCENES[0];
}

// The differences in play for a difficulty (Cozy trims to the clearest five).
export function activeDiffs(scene, diffKey) {
  const d = DIFFICULTIES[diffKey] ?? DIFFICULTIES.classic;
  return d.diffs === null ? [...scene.diffs] : scene.diffs.slice(0, d.diffs);
}

// Deterministic PRNG (mulberry32) so decoration is identical on both panels
// and in every screenshot render.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createGame(sceneId, diffKey = 'classic') {
  const scene = sceneById(sceneId);
  const diff = DIFFICULTIES[diffKey] ?? DIFFICULTIES.classic;
  return {
    sceneId: scene.id,
    diffKey: diff.key,
    diffs: activeDiffs(scene, diff.key),
    found: [],          // difference ids, in the order found
    wrong: 0,
    hintsUsed: 0,
    hintsLeft: diff.hints,
    score: 0,
    streak: 0,
    bestStreak: 0,
    timeLeft: diff.time,
    elapsed: 0,
    status: 'playing',  // playing | won | lost
    bonus: 0,
  };
}

export function hitRadius(diff, diffKey) {
  const d = DIFFICULTIES[diffKey] ?? DIFFICULTIES.classic;
  return Math.max(18, diff.r * d.hitScale);
}

// Which difference (if any) a scene-space point lands on. Nearest wins if
// two radii ever overlap.
export function diffAt(game, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const diff of game.diffs) {
    const dist = Math.hypot(x - diff.x, y - diff.y);
    if (dist <= hitRadius(diff, game.diffKey) && dist < bestDist) {
      best = diff;
      bestDist = dist;
    }
  }
  return best;
}

// One click in scene coordinates (either panel maps to the same space).
// Returns { result: 'found'|'already'|'wrong'|'over', diff?, points? }.
export function clickAt(game, x, y) {
  if (game.status !== 'playing') return { result: 'over' };
  const d = DIFFICULTIES[game.diffKey];
  const diff = diffAt(game, x, y);
  if (diff && game.found.includes(diff.id)) return { result: 'already', diff };
  if (diff) {
    game.found.push(diff.id);
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    const points = Math.round((100 + (game.streak - 1) * 25) * d.scoreMult);
    game.score += points;
    if (game.found.length === game.diffs.length) {
      game.status = 'won';
      game.bonus = Math.round(game.timeLeft) * 5;
      game.score += game.bonus;
    }
    return { result: 'found', diff, points };
  }
  game.wrong += 1;
  game.streak = 0;
  game.score = Math.max(0, game.score - d.wrongScore);
  game.timeLeft = Math.max(0, game.timeLeft - d.wrongTime);
  if (game.timeLeft <= 0) game.status = 'lost';
  return { result: 'wrong', timePenalty: d.wrongTime };
}

// Spend a hint: reveals one unfound difference (the first remaining, so the
// behaviour is deterministic). Returns the diff, or null if none available.
export function useHint(game) {
  if (game.status !== 'playing' || game.hintsLeft <= 0) return null;
  const diff = game.diffs.find((d) => !game.found.includes(d.id));
  if (!diff) return null;
  const d = DIFFICULTIES[game.diffKey];
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.streak = 0;
  game.score = Math.max(0, game.score - d.hintScore);
  return diff;
}

// Advance the clock. Returns true if the game just timed out.
export function tick(game, dtSeconds) {
  if (game.status !== 'playing' || dtSeconds <= 0) return false;
  game.elapsed += dtSeconds;
  game.timeLeft = Math.max(0, game.timeLeft - dtSeconds);
  if (game.timeLeft <= 0) {
    game.status = 'lost';
    return true;
  }
  return false;
}

// 0-3 stars for a finished game.
export function starsFor(game) {
  if (game.status !== 'won') return 0;
  const d = DIFFICULTIES[game.diffKey];
  const timeFrac = game.timeLeft / d.time;
  let stars = 1;
  if (game.wrong <= 3 && game.hintsUsed <= 1) stars += 1;
  if (timeFrac >= 0.35 && game.wrong <= 1 && game.hintsUsed === 0) stars += 1;
  return stars;
}

export function gradeFor(game) {
  if (game.status !== 'won') return 'The twins keep their secrets…';
  const s = starsFor(game);
  if (s === 3) return 'Eagle-eyed! A flawless spotter.';
  if (s === 2) return 'Sharp eyes — nearly perfect.';
  return 'Found them all. The twins are impressed.';
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// Structural validation used by tests (and safe to run in the browser).
export function validateScenes() {
  const problems = [];
  const sceneIds = new Set();
  for (const scene of SCENES) {
    if (sceneIds.has(scene.id)) problems.push(`duplicate scene ${scene.id}`);
    sceneIds.add(scene.id);
    if (scene.diffs.length < 5) problems.push(`${scene.id}: fewer than 5 diffs`);
    const ids = new Set();
    for (const d of scene.diffs) {
      if (ids.has(d.id)) problems.push(`${scene.id}: duplicate diff ${d.id}`);
      ids.add(d.id);
      if (d.x - d.r < 0 || d.x + d.r > SCENE_W || d.y - d.r < 0 || d.y + d.r > SCENE_H) {
        problems.push(`${scene.id}/${d.id}: out of bounds`);
      }
      if (!['missing', 'added', 'recolor', 'moved'].includes(d.kind)) {
        problems.push(`${scene.id}/${d.id}: bad kind ${d.kind}`);
      }
    }
    for (let i = 0; i < scene.diffs.length; i++) {
      for (let j = i + 1; j < scene.diffs.length; j++) {
        const a = scene.diffs[i];
        const b = scene.diffs[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < (a.r + b.r) * 0.85) {
          problems.push(`${scene.id}: ${a.id} overlaps ${b.id} (${dist.toFixed(0)}px)`);
        }
      }
    }
  }
  return problems;
}
