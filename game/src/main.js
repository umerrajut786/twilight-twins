// Twilight Twins — entry point: screens, input, HUD, effects, demo scenes.
// Rules live in logic.js, painting in art.js, sound in audio.js.

import {
  SCENES, DIFFICULTIES, sceneById, createGame, clickAt, useHint, tick,
  starsFor, gradeFor, formatTime, rng,
} from './logic.js';
import { paintScene } from './art.js';
import { sfx } from './audio.js';

const W = 1280, H = 800;
const PANEL_Y = 118, PANEL_W = 590, PANEL_H = 540;
const PANEL_X = [28, 662];

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(globalThis.location?.search ?? '');
const demo = params.get('scene');

// ------------------------------------------------------------------ state
let screen = 'title';            // title | play
let overlay = null;              // help | pause | won | lost
let difficulty = 'classic';
let game = null;
let message = '';
let effects = [];                // {kind:'found'|'wrong'|'hint'|'floater', ...}
let buttons = [];                // rebuilt every frame: {id,x,y,w,h}
let mouse = { x: -99, y: -99, panel: -1 };
let reticle = { panel: 0, x: 295, y: 270, active: false };
let lensOn = false;
let shake = { panel: -1, t: 0 };
let lastTickSecond = -1;
let progress = loadProgress();

function loadProgress() {
  try {
    const raw = globalThis.localStorage?.getItem('twilight-twins-progress-v1');
    if (raw) return JSON.parse(raw);
  } catch { /* storage unavailable: play without saving */ }
  return {};
}
function saveProgress() {
  try {
    globalThis.localStorage?.setItem('twilight-twins-progress-v1', JSON.stringify(progress));
  } catch { /* ignore */ }
}
function totalStars() {
  return SCENES.reduce((sum, s) => sum + (progress[s.id]?.stars ?? 0), 0);
}

function startScene(sceneId) {
  game = createGame(sceneId, difficulty);
  screen = 'play';
  overlay = null;
  effects = [];
  lensOn = false;
  lastTickSecond = -1;
  reticle = { panel: 0, x: 295, y: 270, active: false };
  const scene = sceneById(sceneId);
  message = `${scene.name}: find ${game.diffs.length} differences. Click either twin.`;
}

function finishIfEnded() {
  if (!game || overlay) return;
  if (game.status === 'won') {
    overlay = 'won';
    const stars = starsFor(game);
    const prev = progress[game.sceneId] ?? { stars: 0, best: 0 };
    progress[game.sceneId] = {
      stars: Math.max(prev.stars, stars),
      best: Math.max(prev.best, game.score),
    };
    saveProgress();
    sfx.win();
  } else if (game.status === 'lost') {
    overlay = 'lost';
    sfx.lose();
  }
}

function markAt(panel, x, y) {
  if (!game || overlay || screen !== 'play') return;
  const res = clickAt(game, x, y);
  if (res.result === 'found') {
    effects.push({ kind: 'found', diff: res.diff, age: 0 });
    effects.push({
      kind: 'floater', panel, x, y: y - 34, age: 0,
      text: `+${res.points}`, color: '#8affc1',
    });
    message = `Found: ${res.diff.label}. ${game.diffs.length - game.found.length} to go.`;
    sfx.found(game.streak);
  } else if (res.result === 'already') {
    message = 'Already ringed — that one is found.';
    sfx.click();
  } else if (res.result === 'wrong') {
    effects.push({ kind: 'wrong', panel, x, y, age: 0 });
    effects.push({
      kind: 'floater', panel, x, y: y - 30, age: 0,
      text: `−${res.timePenalty}s`, color: '#ff9a9a',
    });
    shake = { panel, t: 0.35 };
    message = `Not a difference. −${res.timePenalty} seconds.`;
    sfx.wrong();
  }
  finishIfEnded();
}

function askHint() {
  if (!game || overlay || screen !== 'play') return;
  const diff = useHint(game);
  if (!diff) {
    message = game.hintsLeft <= 0 ? 'No hints left — trust your eyes.' : 'Nothing left to hint at.';
    sfx.click();
    return;
  }
  effects.push({ kind: 'hint', diff, age: 0 });
  message = `Hint: look ${diff.y < 180 ? 'high' : diff.y > 380 ? 'low' : 'mid-scene'}, ${diff.x < 200 ? 'on the left' : diff.x > 390 ? 'on the right' : 'in the middle'}.`;
  sfx.hint();
}

// ------------------------------------------------------------- demo scenes
// ?scene=title|play|hint|victory — staged states used for screenshots.
// The clock and effects freeze in demo mode so renders are deterministic.
function setupDemo(name) {
  if (name === 'title') {
    progress = { harbor: { stars: 3, best: 1425 }, market: { stars: 2, best: 1180 }, forest: { stars: 2, best: 990 } };
    screen = 'title';
  } else if (name === 'play') {
    startScene('harbor');
    for (const id of ['sail-color', 'lighthouse-lamp', 'dock-lantern']) {
      const d = game.diffs.find((x) => x.id === id);
      clickAt(game, d.x, d.y);
    }
    game.timeLeft = 132;
    message = 'Found: a dock lantern vanished. 4 to go.';
    effects = [
      { kind: 'found', diff: game.diffs[2], age: 0.35 },
      { kind: 'floater', panel: 1, x: 158, y: 384, age: 0.35, text: '+225', color: '#8affc1' },
    ];
  } else if (name === 'hint') {
    startScene('market');
    for (const id of ['awning-color', 'stall-sign', 'apple-color', 'cat-bow']) {
      const d = game.diffs.find((x) => x.id === id);
      clickAt(game, d.x, d.y);
    }
    game.timeLeft = 104;
    const hinted = useHint(game);
    message = 'Hint: look high, on the left.';
    effects = [{ kind: 'hint', diff: hinted, age: 0.9 }];
  } else if (SCENES.some((s) => s.id === name)) {
    startScene(name);
    for (const d of game.diffs.slice(0, 2)) clickAt(game, d.x, d.y);
    game.timeLeft = 141;
    message = 'Two ringed. Keep looking…';
  } else if (name === 'victory') {
    progress = { harbor: { stars: 3, best: 1425 }, market: { stars: 3, best: 1610 }, forest: { stars: 2, best: 990 }, observatory: { stars: 3, best: 2620 } };
    startScene('observatory');
    for (const d of [...game.diffs]) clickAt(game, d.x, d.y);
    game.timeLeft = 74;
    game.bonus = 370;
    game.score = 2620;
    overlay = 'won';
    message = '';
  }
}
if (demo) setupDemo(demo);

// ---------------------------------------------------------------- helpers
function text(str, x, y, { font = '16px Georgia, serif', color = '#f2e9d8', align = 'left', baseline = 'middle' } = {}) {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = baseline;
  ctx.fillText(str, x, y);
}
function rr(x, y, w, h, r, fill, stroke = null, lw = 1.5) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function circle(x, y, r, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function starShape(x, y, r, fill) {
  ctx.fillStyle = fill; ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.46;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
}
function button(id, x, y, w, h, label, { primary = false, active = false, font = '600 17px Georgia, serif' } = {}) {
  const hover = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
  const fill = primary ? (hover ? '#ffdf8a' : '#ffd76a')
    : active ? 'rgba(255,215,106,0.28)'
    : hover ? 'rgba(255,240,210,0.22)' : 'rgba(255,240,210,0.10)';
  rr(x, y, w, h, 12, fill, primary ? '#c9973f' : 'rgba(255,220,160,0.45)', 1.6);
  text(label, x + w / 2, y + h / 2 + 1, {
    font, align: 'center', color: primary ? '#4a3423' : '#f7ecd4',
  });
  buttons.push({ id, x, y, w, h });
}
function background(now, moons = true) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#241f52'); g.addColorStop(0.55, '#332a63'); g.addColorStop(1, '#1d1a3e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const rand = rng(777);
  for (let i = 0; i < 110; i++) {
    const x = rand() * W, y = rand() * 560;
    const tw = 0.45 + 0.4 * Math.sin(now / 900 + i * 1.7);
    circle(x, y, rand() * 1.5 + 0.6, `rgba(255,244,214,${Math.max(0.12, tw)})`);
  }
  // twin moons (title screen only; they would sit on the play HUD)
  if (moons) {
  const glowG = ctx.createRadialGradient(1168, 84, 0, 1168, 84, 90);
  glowG.addColorStop(0, 'rgba(247,234,208,0.5)'); glowG.addColorStop(1, 'rgba(247,234,208,0)');
  ctx.fillStyle = glowG; ctx.beginPath(); ctx.arc(1168, 84, 90, 0, Math.PI * 2); ctx.fill();
  circle(1168, 84, 30, '#f7ead0'); circle(1156, 76, 6, '#e2d2ae'); circle(1180, 94, 7, '#e2d2ae');
  circle(96, 84, 22, '#f2e3c2'); circle(106, 76, 19, '#282257');
  }
  // distant rooftops / hills silhouette
  ctx.fillStyle = 'rgba(16,13,38,0.85)';
  ctx.beginPath();
  ctx.moveTo(0, 800); ctx.lineTo(0, 736);
  ctx.quadraticCurveTo(220, 690, 430, 728);
  ctx.quadraticCurveTo(660, 766, 900, 722);
  ctx.quadraticCurveTo(1100, 688, 1280, 730);
  ctx.lineTo(1280, 800); ctx.closePath(); ctx.fill();
}

// ------------------------------------------------------------------- title
function drawTitle(now) {
  text('TWILIGHT TWINS', W / 2, 74, { font: '700 62px Georgia, serif', align: 'center', color: '#ffe9b0' });
  text('Six painted scenes, each with a twin that hides small changes.', W / 2, 118,
    { font: 'italic 20px Georgia, serif', align: 'center', color: '#cdc4ea' });
  text('Spot every difference before the light runs out.', W / 2, 144,
    { font: 'italic 20px Georgia, serif', align: 'center', color: '#cdc4ea' });

  // scene cards with live previews of the actual painting code
  const cardW = 196, cardH = 252, gap = 12, x0 = (W - (cardW * 6 + gap * 5)) / 2, y0 = 172;
  SCENES.forEach((scene, i) => {
    const x = x0 + i * (cardW + gap);
    const hover = mouse.x >= x && mouse.x <= x + cardW && mouse.y >= y0 && mouse.y <= y0 + cardH;
    rr(x, y0 - (hover ? 4 : 0), cardW, cardH, 14, 'rgba(20,17,46,0.72)',
      hover ? '#ffd76a' : 'rgba(255,220,160,0.35)', hover ? 2.4 : 1.4);
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x + 8, y0 + 8 - (hover ? 4 : 0), cardW - 16, 164, 9); ctx.clip();
    ctx.translate(x + 8, y0 + 8 - (hover ? 4 : 0));
    ctx.scale((cardW - 16) / 590, 164 / 540);
    paintScene(ctx, scene.id, new Set());
    ctx.restore();
    const ty = y0 + 188 - (hover ? 4 : 0);
    text(`${i + 1}. ${scene.name}`, x + cardW / 2, ty, { font: '700 17px Georgia, serif', align: 'center' });
    text(scene.place, x + cardW / 2, ty + 21, { font: 'italic 13.5px Georgia, serif', align: 'center', color: '#b9b0d8' });
    const stars = progress[scene.id]?.stars ?? 0;
    for (let s = 0; s < 3; s++) {
      starShape(x + cardW / 2 - 24 + s * 24, ty + 45, 9, s < stars ? '#ffd76a' : 'rgba(255,240,210,0.22)');
    }
    buttons.push({ id: `scene:${scene.id}`, x, y: y0, w: cardW, h: cardH });
  });

  // difficulty pills
  text('Difficulty', W / 2, 462, { font: '600 16px Georgia, serif', align: 'center', color: '#cdc4ea' });
  const diffs = Object.values(DIFFICULTIES);
  diffs.forEach((d, i) => {
    const x = W / 2 - 330 + i * 226;
    button(`diff:${d.key}`, x, 484, 210, 52,
      `${d.label} · ${d.diffs ?? '7–8'} diffs · ${formatTime(d.time)}`,
      { active: difficulty === d.key, font: '600 16.5px Georgia, serif' });
  });

  // how to play strip
  rr(190, 562, 900, 118, 16, 'rgba(20,17,46,0.66)', 'rgba(255,220,160,0.3)', 1.4);
  const lines = [
    ['Compare the twins', 'Click a change on either panel to ring it.'],
    ['Mind the clock', 'Wrong clicks cost seconds. Hints cost points.'],
    ['Earn the stars', 'Fast, clean spotting earns up to ★★★ per scene.'],
  ];
  lines.forEach(([head, body], i) => {
    const x = 240 + i * 300;
    starShape(x, 596, 8, '#ffd76a');
    text(head, x + 18, 596, { font: '700 17px Georgia, serif' });
    // wrap body manually at ~30 chars
    const words = body.split(' ');
    let line = '', ly = 626;
    for (const word of words) {
      if ((line + word).length > 30) { text(line.trim(), x, ly, { font: '14.5px Georgia, serif', color: '#cdc4ea' }); line = ''; ly += 20; }
      line += `${word} `;
    }
    text(line.trim(), x, ly, { font: '14.5px Georgia, serif', color: '#cdc4ea' });
  });

  const stars = totalStars();
  text(stars > 0
    ? `Progress: ${stars} of 18 stars · click a scene (or press 1–6) to play · H for help`
    : 'Click a scene (or press 1–6) to play · H for help · M to mute',
  W / 2, 716, { font: '16px Georgia, serif', align: 'center', color: '#b9b0d8' });
  void now;
}

// -------------------------------------------------------------------- play
function drawPanel(panel, now) {
  const scene = sceneById(game.sceneId);
  let x = PANEL_X[panel];
  if (shake.panel === panel && shake.t > 0) x += Math.sin(now / 28) * 5 * (shake.t / 0.35);
  const y = PANEL_Y;
  rr(x - 5, y - 5, PANEL_W + 10, PANEL_H + 10, 16, 'rgba(10,8,30,0.55)', 'rgba(255,220,160,0.5)', 1.8);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, PANEL_W, PANEL_H, 12); ctx.clip();
  ctx.translate(x, y);
  const variant = panel === 1 ? new Set(game.diffs.map((d) => d.id)) : new Set();
  paintScene(ctx, scene.id, variant);

  // found rings + check badges on both panels
  for (const id of game.found) {
    const d = game.diffs.find((z) => z.id === id);
    const r = Math.min(d.r + 4, 40);
    ctx.strokeStyle = 'rgba(20,40,30,0.55)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#51e08a'; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
    circle(d.x + r * 0.72, d.y - r * 0.72, 11, '#2e9e5b');
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(d.x + r * 0.72 - 5, d.y - r * 0.72);
    ctx.lineTo(d.x + r * 0.72 - 1.5, d.y - r * 0.72 + 4);
    ctx.lineTo(d.x + r * 0.72 + 5.5, d.y - r * 0.72 - 4.5);
    ctx.stroke();
  }
  // reveal remaining on a loss
  if (game.status === 'lost') {
    for (const d of game.diffs) {
      if (game.found.includes(d.id)) continue;
      const pulse = 1 + 0.12 * Math.sin(now / 240);
      ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 3.4; ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.arc(d.x, d.y, Math.min(d.r + 4, 40) * pulse, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  // effects
  for (const e of effects) {
    if (e.kind === 'found') {
      const r = Math.min(e.diff.r + 4, 40) + e.age * 46;
      ctx.strokeStyle = `rgba(138,255,193,${Math.max(0, 0.9 - e.age * 1.4)})`;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(e.diff.x, e.diff.y, r, 0, Math.PI * 2); ctx.stroke();
    } else if (e.kind === 'hint') {
      const pulse = 1 + 0.16 * Math.sin(now / 200);
      for (const [rad, col, lw] of [[44, '#ffd76a', 4], [58, 'rgba(255,215,106,0.55)', 3]]) {
        ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.setLineDash([10, 7]);
        ctx.lineDashOffset = -now / 40;
        ctx.beginPath(); ctx.arc(e.diff.x, e.diff.y, rad * pulse, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      }
      starShape(e.diff.x, e.diff.y - 66 * pulse, 11, '#ffd76a');
    } else if (e.kind === 'wrong' && e.panel === panel) {
      const a = Math.max(0, 1 - e.age / 0.9);
      ctx.strokeStyle = `rgba(255,92,92,${a})`; ctx.lineWidth = 5; ctx.lineCap = 'round';
      const s = 15;
      ctx.beginPath();
      ctx.moveTo(e.x - s, e.y - s); ctx.lineTo(e.x + s, e.y + s);
      ctx.moveTo(e.x + s, e.y - s); ctx.lineTo(e.x - s, e.y + s);
      ctx.stroke();
      ctx.strokeStyle = `rgba(255,92,92,${a * 0.6})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(e.x, e.y, 24 + e.age * 18, 0, Math.PI * 2); ctx.stroke();
    } else if (e.kind === 'floater' && e.panel === panel) {
      const a = Math.max(0, 1 - e.age / 1.3);
      ctx.globalAlpha = a;
      text(e.text, e.x, e.y - e.age * 34, {
        font: '700 26px Georgia, serif', align: 'center', color: e.color,
      });
      ctx.globalAlpha = 1;
    }
  }
  // keyboard reticle
  if (reticle.active && reticle.panel === panel && !overlay) {
    ctx.strokeStyle = '#ffe9b0'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(reticle.x, reticle.y, 17, 0, Math.PI * 2); ctx.stroke();
    for (const [dx, dy] of [[-26, 0], [26, 0], [0, -26], [0, 26]]) {
      ctx.beginPath();
      ctx.moveTo(reticle.x + dx * 0.72, reticle.y + dy * 0.72);
      ctx.lineTo(reticle.x + dx, reticle.y + dy);
      ctx.stroke();
    }
    circle(reticle.x, reticle.y, 2.6, '#ffe9b0');
  }
  ctx.restore();

  // panel label tab
  const label = panel === 0 ? 'ORIGINAL' : 'THE TWIN';
  rr(x + 14, y + 12, 118, 30, 9, 'rgba(18,15,42,0.78)', 'rgba(255,220,160,0.5)', 1.2);
  text(label, x + 73, y + 28, { font: '700 14.5px Georgia, serif', align: 'center', color: '#ffe9b0' });
}

function drawLens() {
  if (!lensOn || mouse.panel < 0 || overlay) return;
  const panel = mouse.panel;
  const lx = PANEL_X[panel] + mouse.sx, ly = PANEL_Y + mouse.sy;
  const R = 96, zoom = 1.9;
  ctx.save();
  ctx.beginPath(); ctx.arc(lx, ly, R, 0, Math.PI * 2); ctx.clip();
  ctx.translate(lx, ly);
  ctx.scale(zoom, zoom);
  ctx.translate(-mouse.sx, -mouse.sy);
  const variant = panel === 1 ? new Set(game.diffs.map((d) => d.id)) : new Set();
  paintScene(ctx, game.sceneId, variant);
  ctx.restore();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(lx, ly, R, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#ffe9b0'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(lx, ly, R - 5, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#8a6242'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(lx + R * 0.7, ly + R * 0.7);
  ctx.lineTo(lx + R * 0.7 + 44, ly + R * 0.7 + 44);
  ctx.stroke();
}

function drawPlay(now) {
  const scene = sceneById(game.sceneId);
  const diff = DIFFICULTIES[game.diffKey];
  // header
  text(scene.name, 28, 40, { font: '700 31px Georgia, serif', color: '#ffe9b0' });
  text(`${scene.place} · ${diff.label}`, 28, 72, { font: 'italic 16px Georgia, serif', color: '#b9b0d8' });
  // found pips, centre
  const total = game.diffs.length;
  const pipW = 34, x0 = W / 2 - (total * pipW) / 2;
  game.diffs.forEach((d, i) => {
    const x = x0 + i * pipW + pipW / 2;
    const found = game.found.includes(d.id);
    circle(x, 44, 13, found ? '#2e9e5b' : 'rgba(255,240,210,0.14)');
    if (found) {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 5.5, 44); ctx.lineTo(x - 1.5, 48.5); ctx.lineTo(x + 6, 38.5);
      ctx.stroke();
    } else {
      text('?', x, 45, { font: '700 15px Georgia, serif', align: 'center', color: '#cdc4ea' });
    }
  });
  text(`${game.found.length} of ${total} found`, W / 2, 76,
    { font: '600 16px Georgia, serif', align: 'center', color: '#cdc4ea' });
  // score / streak / timer, right
  text(`Score ${game.score}`, 1252, 34, { font: '700 24px Georgia, serif', align: 'right', color: '#ffe9b0' });
  if (game.streak >= 2) {
    text(`Streak ×${game.streak}`, 1252, 62, { font: '700 16px Georgia, serif', align: 'right', color: '#ffb347' });
  }
  const timeFrac = Math.max(0, game.timeLeft / diff.time);
  const urgent = game.timeLeft <= 20 && game.status === 'playing';
  rr(28, 92, W - 56, 13, 6, 'rgba(255,240,210,0.14)');
  rr(28, 92, Math.max(13, (W - 56) * timeFrac), 13, 6,
    urgent ? (Math.sin(now / 160) > 0 ? '#ff6b6b' : '#c9403f') : '#ffd76a');
  text(formatTime(game.timeLeft), W / 2, 99, {
    font: '700 15px Georgia, serif', align: 'center', color: urgent ? '#fff' : '#4a3423',
  });

  drawPanel(0, now);
  drawPanel(1, now);
  drawLens();

  // bottom bar: message + actions
  text(message, 28, 700, { font: '17.5px Georgia, serif', color: '#f2e9d8' });
  text(sfx.muted ? 'Sound off (M)' : 'Arrows + Enter also work · Tab switches twin',
    28, 730, { font: '14.5px Georgia, serif', color: '#9a92c4' });
  const by = 716, bh = 52;
  button('hint', 612, by, 150, bh, `Hint (${game.hintsLeft})`);
  button('lens', 774, by, 128, bh, lensOn ? 'Lens on' : 'Lens', { active: lensOn });
  button('pause', 914, by, 108, bh, 'Pause');
  button('restart', 1034, by, 108, bh, 'Restart');
  button('menu', 1154, by, 98, bh, 'Scenes');
}

// ---------------------------------------------------------------- overlays
function dimPanel(w, h) {
  ctx.fillStyle = 'rgba(12,10,32,0.62)';
  ctx.fillRect(0, 0, W, H);
  const x = (W - w) / 2, y = (H - h) / 2;
  rr(x, y, w, h, 20, 'rgba(30,26,64,0.97)', 'rgba(255,220,160,0.55)', 1.8);
  return { x, y };
}

function drawHelp() {
  const { x, y } = dimPanel(760, 560);
  text('How to play', W / 2, y + 52, { font: '700 36px Georgia, serif', align: 'center', color: '#ffe9b0' });
  const rows = [
    ['The twins', 'Each scene is painted twice. The right-hand twin hides small'],
    ['', 'changes: things missing, added, recoloured or moved.'],
    ['Spot one', 'Click it on either panel. A green ring marks it on both.'],
    ['Wrong clicks', 'Cost seconds from the clock and break your streak.'],
    ['Hints', 'Pulse a ring around one remaining difference, for points.'],
    ['Lens', 'Press L for a magnifying lens that follows your cursor.'],
    ['Keyboard', 'Arrows move the reticle, Tab switches twin, Enter marks.'],
    ['Stars', 'Finish fast with few mistakes and no hints for ★★★.'],
  ];
  rows.forEach(([head, body], i) => {
    text(head, x + 56, y + 112 + i * 40, { font: '700 18px Georgia, serif', color: '#ffd76a' });
    text(body, x + 196, y + 112 + i * 40, { font: '17.5px Georgia, serif' });
  });
  text('Difficulties: Cozy (5 differences, gentle clock) · Classic (all, 3:00) · Expert (all, 2:00, richer score).',
    W / 2, y + 452, { font: 'italic 15.5px Georgia, serif', align: 'center', color: '#b9b0d8' });
  button('close-help', W / 2 - 90, y + 482, 180, 52, 'Back', { primary: true });
}

function drawPause() {
  const { y } = dimPanel(520, 380);
  text('Paused', W / 2, y + 64, { font: '700 40px Georgia, serif', align: 'center', color: '#ffe9b0' });
  text('The twins wait, perfectly still. Probably.', W / 2, y + 108,
    { font: 'italic 17px Georgia, serif', align: 'center', color: '#b9b0d8' });
  button('resume', W / 2 - 130, y + 146, 260, 54, 'Keep spotting', { primary: true });
  button('restart', W / 2 - 130, y + 216, 260, 54, 'Restart scene');
  button('menu', W / 2 - 130, y + 286, 260, 54, 'Scene select');
}

function nextSceneId() {
  const idx = SCENES.findIndex((s) => s.id === game.sceneId);
  return SCENES[(idx + 1) % SCENES.length].id;
}

function drawWon() {
  const scene = sceneById(game.sceneId);
  const stars = starsFor(game);
  const allDone = SCENES.every((s) => (progress[s.id]?.stars ?? 0) > 0);
  const { y } = dimPanel(640, 520);
  text(allDone ? 'Every twin, unmasked!' : `${scene.name} — solved!`, W / 2, y + 56,
    { font: '700 37px Georgia, serif', align: 'center', color: '#ffe9b0' });
  text(gradeFor(game), W / 2, y + 94, { font: 'italic 18px Georgia, serif', align: 'center', color: '#cdc4ea' });
  for (let s = 0; s < 3; s++) {
    starShape(W / 2 - 56 + s * 56, y + 146, 25, s < stars ? '#ffd76a' : 'rgba(255,240,210,0.2)');
  }
  const stats = [
    ['Score', `${game.score}`],
    ['Time bonus', `+${game.bonus}`],
    ['Time left', formatTime(game.timeLeft)],
    ['Best streak', `×${Math.max(1, game.bestStreak)}`],
    ['Wrong clicks', `${game.wrong}`],
    ['Hints used', `${game.hintsUsed}`],
  ];
  stats.forEach(([k, val], i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = W / 2 - 240 + col * 170;
    text(k, x + 70, y + 206 + row * 62, { font: '14.5px Georgia, serif', align: 'center', color: '#b9b0d8' });
    text(val, x + 70, y + 232 + row * 62, { font: '700 24px Georgia, serif', align: 'center' });
  });
  text(`Campaign: ${totalStars()} of 18 stars`, W / 2, y + 352,
    { font: '600 16.5px Georgia, serif', align: 'center', color: '#ffd76a' });
  button('next', W / 2 - 270, y + 382, 240, 56, `Next: ${sceneById(nextSceneId()).name}`, { primary: true, font: '600 16px Georgia, serif' });
  button('restart', W / 2 - 14, y + 382, 130, 56, 'Replay');
  button('menu', W / 2 + 132, y + 382, 138, 56, 'Scenes');
  // the answers, listed over two lines
  const labels = game.diffs.map((d) => d.label);
  const half = Math.ceil(labels.length / 2);
  text(labels.slice(0, half).join(' · '), W / 2, y + 466,
    { font: 'italic 13.5px Georgia, serif', align: 'center', color: '#9a92c4' });
  text(labels.slice(half).join(' · '), W / 2, y + 490,
    { font: 'italic 13.5px Georgia, serif', align: 'center', color: '#9a92c4' });
}

function drawLost() {
  const { y } = dimPanel(600, 420);
  text('The light ran out…', W / 2, y + 60, { font: '700 37px Georgia, serif', align: 'center', color: '#ffe9b0' });
  text(`You found ${game.found.length} of ${game.diffs.length}. The rest are ringed in amber behind this panel.`,
    W / 2, y + 104, { font: '17px Georgia, serif', align: 'center', color: '#cdc4ea' });
  const remaining = game.diffs.filter((d) => !game.found.includes(d.id));
  remaining.forEach((d, i) => {
    text(`•  ${d.label}`, W / 2, y + 148 + i * 30,
      { font: '16.5px Georgia, serif', align: 'center', color: '#ffb347' });
  });
  const by = y + 160 + remaining.length * 30;
  button('restart', W / 2 - 250, by, 230, 56, 'Try again', { primary: true });
  button('menu', W / 2 + 20, by, 230, 56, 'Scene select');
}

// ------------------------------------------------------------------- input
function toCanvas(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * W,
    y: ((e.clientY - rect.top) / rect.height) * H,
  };
}
function panelAt(x, y) {
  for (let p = 0; p < 2; p++) {
    if (x >= PANEL_X[p] && x <= PANEL_X[p] + PANEL_W && y >= PANEL_Y && y <= PANEL_Y + PANEL_H) {
      return { panel: p, sx: x - PANEL_X[p], sy: y - PANEL_Y };
    }
  }
  return { panel: -1, sx: 0, sy: 0 };
}

function pressButton(id) {
  sfx.unlock();
  if (id.startsWith('scene:')) { sfx.click(); startScene(id.slice(6)); return; }
  if (id.startsWith('diff:')) { difficulty = id.slice(5); sfx.click(); return; }
  switch (id) {
    case 'hint': askHint(); break;
    case 'lens': lensOn = !lensOn; sfx.click(); break;
    case 'pause': if (screen === 'play' && !overlay) overlay = 'pause'; sfx.click(); break;
    case 'resume': overlay = null; sfx.click(); break;
    case 'restart': if (game) { sfx.click(); startScene(game.sceneId); } break;
    case 'menu': screen = 'title'; overlay = null; sfx.click(); break;
    case 'next': sfx.click(); startScene(nextSceneId()); break;
    case 'close-help': overlay = null; sfx.click(); break;
    default: break;
  }
}

canvas.addEventListener('pointermove', (e) => {
  const { x, y } = toCanvas(e);
  const hit = panelAt(x, y);
  mouse = { x, y, ...hit };
  const overButton = buttons.some((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  canvas.style.cursor = overButton || (screen === 'play' && hit.panel >= 0 && !overlay) ? 'pointer' : 'default';
});
canvas.addEventListener('pointerdown', (e) => {
  canvas.focus?.();
  sfx.unlock();
  const { x, y } = toCanvas(e);
  const btn = [...buttons].reverse().find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  if (btn) { pressButton(btn.id); return; }
  if (screen === 'play' && !overlay) {
    const hit = panelAt(x, y);
    if (hit.panel >= 0) markAt(hit.panel, hit.sx, hit.sy);
  }
});

document.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (key === 'm') { sfx.toggleMute(); return; }
  if (overlay === 'help') {
    if (key === 'escape' || key === 'h' || key === 'enter') overlay = null;
    return;
  }
  if (screen === 'title') {
    const n = Number.parseInt(key, 10);
    if (n >= 1 && n <= SCENES.length) { sfx.unlock(); startScene(SCENES[n - 1].id); }
    else if (key === 'h') overlay = 'help';
    else if (key === 'd') {
      const keys = Object.keys(DIFFICULTIES);
      difficulty = keys[(keys.indexOf(difficulty) + 1) % keys.length];
    }
    return;
  }
  // play screen
  if (overlay === 'pause') {
    if (key === 'escape' || key === 'p' || key === 'enter') overlay = null;
    else if (key === 'r') startScene(game.sceneId);
    else if (key === 'q') { screen = 'title'; overlay = null; }
    return;
  }
  if (overlay === 'won' || overlay === 'lost') {
    if (key === 'enter' && overlay === 'won') startScene(nextSceneId());
    else if (key === 'r' || key === 'enter') startScene(game.sceneId);
    else if (key === 'escape' || key === 'q') { screen = 'title'; overlay = null; }
    return;
  }
  const step = e.shiftKey ? 26 : 11;
  switch (key) {
    case 'arrowleft': reticle.active = true; reticle.x = Math.max(8, reticle.x - step); e.preventDefault(); break;
    case 'arrowright': reticle.active = true; reticle.x = Math.min(PANEL_W - 8, reticle.x + step); e.preventDefault(); break;
    case 'arrowup': reticle.active = true; reticle.y = Math.max(8, reticle.y - step); e.preventDefault(); break;
    case 'arrowdown': reticle.active = true; reticle.y = Math.min(PANEL_H - 8, reticle.y + step); e.preventDefault(); break;
    case 'tab': reticle.active = true; reticle.panel = 1 - reticle.panel; e.preventDefault(); break;
    case 'enter': case ' ':
      sfx.unlock();
      if (reticle.active) markAt(reticle.panel, reticle.x, reticle.y);
      e.preventDefault();
      break;
    case 'h': askHint(); break;
    case 'l': lensOn = !lensOn; break;
    case 'p': case 'escape': overlay = 'pause'; break;
    case 'r': startScene(game.sceneId); break;
    case 'q': screen = 'title'; break;
    default: break;
  }
});

// -------------------------------------------------------------------- loop
let lastNow = null;
function frame(now) {
  const dt = lastNow === null ? 0 : Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;
  buttons = [];

  if (!demo) {
    for (const e of effects) e.age += dt;
    effects = effects.filter((e) =>
      (e.kind === 'found' && e.age < 0.7) ||
      (e.kind === 'wrong' && e.age < 0.95) ||
      (e.kind === 'floater' && e.age < 1.35) ||
      (e.kind === 'hint' && e.age < 2.6));
    if (shake.t > 0) shake.t = Math.max(0, shake.t - dt);
    if (screen === 'play' && game && !overlay && game.status === 'playing') {
      const timedOut = tick(game, dt);
      const sec = Math.ceil(game.timeLeft);
      if (sec <= 10 && sec !== lastTickSecond && sec > 0) { lastTickSecond = sec; sfx.tick(); }
      if (timedOut) finishIfEnded();
    }
  }

  background(now, screen === 'title');
  if (screen === 'title') drawTitle(now);
  else drawPlay(now);
  if (overlay === 'help') drawHelp();
  else if (overlay === 'pause') drawPause();
  else if (overlay === 'won') drawWon();
  else if (overlay === 'lost') drawLost();

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
