// Twilight Twins — headless tests for the pure rules in game/src/logic.js.
// Run: node tests/logic.test.mjs
import assert from 'node:assert/strict';
import {
  SCENES, DIFFICULTIES, SCENE_W, SCENE_H, activeDiffs, createGame, clickAt,
  useHint, tick, diffAt, hitRadius, starsFor, gradeFor, formatTime, rng,
  validateScenes, sceneById,
} from '../game/src/logic.js';

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`ok ${passed} - ${name}`);
}

test('six scenes, each with 7-8 differences', () => {
  assert.equal(SCENES.length, 6);
  for (const s of SCENES) assert.ok(s.diffs.length >= 7 && s.diffs.length <= 8, s.id);
  assert.equal(SCENES.reduce((n, s) => n + s.diffs.length, 0), 45);
});

test('difference definitions are valid, in bounds, non-overlapping', () => {
  assert.deepEqual(validateScenes(), []);
  for (const s of SCENES) {
    for (const d of s.diffs) {
      assert.ok(d.x >= 0 && d.x <= SCENE_W && d.y >= 0 && d.y <= SCENE_H);
      assert.ok(d.r >= 24 && d.r <= 40, `${s.id}/${d.id} radius`);
      assert.ok(d.label.length > 8);
    }
  }
});

test('every scene mixes missing/added/recolored changes', () => {
  for (const s of SCENES) {
    const kinds = new Set(s.diffs.map((d) => d.kind));
    assert.ok(kinds.size >= 3, `${s.id} kinds ${[...kinds]}`);
  }
});

test('difficulty subsets: cozy plays five, classic/expert play all', () => {
  for (const s of SCENES) {
    assert.equal(activeDiffs(s, 'cozy').length, 5);
    assert.equal(activeDiffs(s, 'classic').length, s.diffs.length);
    assert.equal(activeDiffs(s, 'expert').length, s.diffs.length);
    // cozy subset is a prefix, so painters apply a consistent set
    assert.deepEqual(activeDiffs(s, 'cozy'), s.diffs.slice(0, 5));
  }
});

test('hit-testing: centre hits, far point misses, nearest wins', () => {
  const g = createGame('harbor', 'classic');
  const d = g.diffs[0];
  assert.equal(diffAt(g, d.x, d.y).id, d.id);
  assert.equal(diffAt(g, d.x + hitRadius(d, 'classic') - 1, d.y).id, d.id);
  assert.equal(diffAt(g, 295, 520), null);
});

test('hit radius scales with difficulty', () => {
  const d = SCENES[0].diffs[0];
  assert.ok(hitRadius(d, 'cozy') > hitRadius(d, 'classic'));
  assert.ok(hitRadius(d, 'classic') > hitRadius(d, 'expert'));
  assert.ok(hitRadius({ r: 10 }, 'expert') >= 18);
});

test('finding a difference scores, streaks, and cannot double-count', () => {
  const g = createGame('market', 'classic');
  const [a, b] = g.diffs;
  const r1 = clickAt(g, a.x, a.y);
  assert.equal(r1.result, 'found');
  assert.equal(r1.points, 150); // 100 * 1.5 classic multiplier
  assert.equal(g.score, 150);
  assert.equal(g.streak, 1);
  const again = clickAt(g, a.x, a.y);
  assert.equal(again.result, 'already');
  assert.equal(g.score, 150);
  assert.equal(g.found.length, 1);
  const r2 = clickAt(g, b.x, b.y);
  assert.equal(r2.points, 188); // (100 + 25 streak bonus) * 1.5, rounded
  assert.equal(g.bestStreak, 2);
});

test('wrong click costs time and points and breaks the streak', () => {
  const g = createGame('forest', 'classic');
  clickAt(g, g.diffs[0].x, g.diffs[0].y);
  const before = { score: g.score, time: g.timeLeft };
  const res = clickAt(g, 295, 520);
  assert.equal(res.result, 'wrong');
  assert.equal(res.timePenalty, DIFFICULTIES.classic.wrongTime);
  assert.equal(g.timeLeft, before.time - 10);
  assert.equal(g.score, before.score - 50);
  assert.equal(g.streak, 0);
  assert.equal(g.wrong, 1);
});

test('score never goes below zero', () => {
  const g = createGame('reef', 'expert');
  clickAt(g, 295, 60);
  clickAt(g, 295, 60);
  assert.equal(g.score, 0);
});

test('wrong clicks can run the clock out', () => {
  const g = createGame('bakery', 'expert');
  g.timeLeft = 10;
  const res = clickAt(g, 295, 520);
  assert.equal(res.result, 'wrong');
  assert.equal(g.status, 'lost');
  assert.equal(clickAt(g, g.diffs[0].x, g.diffs[0].y).result, 'over');
});

test('hints are limited, cost points, and reveal an unfound diff', () => {
  const g = createGame('observatory', 'classic');
  clickAt(g, g.diffs[0].x, g.diffs[0].y);
  const scoreBefore = g.score;
  const hinted = useHint(g);
  assert.equal(hinted.id, g.diffs[1].id);
  assert.equal(g.hintsLeft, DIFFICULTIES.classic.hints - 1);
  assert.equal(g.score, Math.max(0, scoreBefore - DIFFICULTIES.classic.hintScore));
  assert.equal(g.streak, 0);
  useHint(g);
  useHint(g);
  assert.equal(useHint(g), null);
});

test('timer ticks down and times out exactly once', () => {
  const g = createGame('harbor', 'cozy');
  assert.equal(tick(g, 30), false);
  assert.equal(g.timeLeft, DIFFICULTIES.cozy.time - 30);
  assert.equal(g.elapsed, 30);
  assert.equal(tick(g, 1000), true);
  assert.equal(g.status, 'lost');
  assert.equal(tick(g, 10), false);
});

test('completing a scene wins with a time bonus', () => {
  const g = createGame('harbor', 'classic');
  g.timeLeft = 80;
  for (const d of [...g.diffs]) clickAt(g, d.x, d.y);
  assert.equal(g.status, 'won');
  assert.equal(g.bonus, 400);
  assert.equal(g.found.length, g.diffs.length);
  assert.equal(clickAt(g, 10, 10).result, 'over');
  assert.equal(useHint(g), null);
});

test('every scene is completable on every difficulty', () => {
  for (const s of SCENES) {
    for (const key of Object.keys(DIFFICULTIES)) {
      const g = createGame(s.id, key);
      for (const d of [...g.diffs]) {
        assert.equal(clickAt(g, d.x, d.y).result, 'found', `${s.id}/${key}/${d.id}`);
      }
      assert.equal(g.status, 'won', `${s.id}/${key}`);
      assert.ok(g.score > 0);
    }
  }
});

test('stars reward clean, fast play', () => {
  const perfect = createGame('market', 'classic');
  perfect.timeLeft = 120;
  for (const d of [...perfect.diffs]) clickAt(perfect, d.x, d.y);
  assert.equal(starsFor(perfect), 3);

  const messy = createGame('market', 'classic');
  clickAt(messy, 295, 520);
  clickAt(messy, 295, 520);
  clickAt(messy, 295, 520);
  clickAt(messy, 295, 520);
  useHint(messy);
  messy.timeLeft = 30;
  for (const d of [...messy.diffs]) clickAt(messy, d.x, d.y);
  assert.equal(starsFor(messy), 1);

  const lost = createGame('market', 'classic');
  tick(lost, 9999);
  assert.equal(starsFor(lost), 0);
  assert.match(gradeFor(perfect), /Eagle-eyed/);
});

test('seeded rng is deterministic and in range', () => {
  const a = rng(1234);
  const b = rng(1234);
  const seqA = Array.from({ length: 50 }, () => a());
  const seqB = Array.from({ length: 50 }, () => b());
  assert.deepEqual(seqA, seqB);
  assert.ok(seqA.every((v) => v >= 0 && v < 1));
  const c = rng(4321);
  assert.notDeepEqual(seqA, Array.from({ length: 50 }, () => c()));
});

test('scene generation is stable: same seed, same layout inputs', () => {
  for (const s of SCENES) {
    assert.equal(sceneById(s.id), s);
    const r1 = rng(s.seed);
    const r2 = rng(s.seed);
    assert.equal(r1(), r2());
  }
  assert.equal(sceneById('nope'), SCENES[0]);
});

test('formatTime renders m:ss and clamps at zero', () => {
  assert.equal(formatTime(0), '0:00');
  assert.equal(formatTime(65), '1:05');
  assert.equal(formatTime(180), '3:00');
  assert.equal(formatTime(-4), '0:00');
  assert.equal(formatTime(59.2), '1:00');
});

console.log(`\n${passed} tests passed`);
