// Twilight Twins — all scene painting. Every scene is drawn from the same
// code for both panels; the right panel passes a Set of difference ids and
// the painter alters exactly those details. Local space is 590 x 540.
// Decoration uses the seeded PRNG from logic.js, so both panels (and every
// screenshot render) agree pixel for pixel apart from the differences.

import { rng, sceneById } from './logic.js';

function grad(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}
function C(ctx, x, y, r, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function E(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill();
}
function R(ctx, x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); }
function RR(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}
function P(ctx, pts, color) {
  ctx.fillStyle = color; ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fill();
}
function L(ctx, x0, y0, x1, y1, color, w = 2) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
}
function ring(ctx, x, y, r, color, w = 3) {
  ctx.strokeStyle = color; ctx.lineWidth = w;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
}
function star(ctx, x, y, r, color, rot = -Math.PI / 2) {
  ctx.fillStyle = color; ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
}
function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function cloud(ctx, x, y, s, color) {
  E(ctx, x, y, 46 * s, 15 * s, color);
  E(ctx, x - 30 * s, y + 5 * s, 30 * s, 11 * s, color);
  E(ctx, x + 32 * s, y + 5 * s, 32 * s, 12 * s, color);
  E(ctx, x + 2 * s, y - 9 * s, 28 * s, 13 * s, color);
}
function pine(ctx, x, y, s, dark, light) {
  R(ctx, x - 4 * s, y - 18 * s, 8 * s, 20 * s, '#4a3220');
  for (let i = 0; i < 3; i++) {
    const w = (44 - i * 10) * s, top = y - (58 + i * 34) * s, bot = y - (14 + i * 30) * s;
    P(ctx, [[x - w / 2, bot], [x + w / 2, bot], [x, top]], i % 2 ? light : dark);
  }
}
function lantern(ctx, x, y, s = 1, body = '#ffb347') {
  glow(ctx, x, y, 34 * s, 'rgba(255,190,90,0.55)');
  RR(ctx, x - 9 * s, y - 12 * s, 18 * s, 24 * s, 6 * s, body);
  R(ctx, x - 10 * s, y - 15 * s, 20 * s, 5 * s, '#5b3a24');
  R(ctx, x - 10 * s, y + 11 * s, 20 * s, 5 * s, '#5b3a24');
  L(ctx, x - 5 * s, y - 11 * s, x - 5 * s, y + 11 * s, 'rgba(120,60,20,0.45)', 1.6 * s);
  L(ctx, x + 5 * s, y - 11 * s, x + 5 * s, y + 11 * s, 'rgba(120,60,20,0.45)', 1.6 * s);
  C(ctx, x, y, 4.5 * s, '#fff3c4');
}
function gull(ctx, x, y, s, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 15 * s, y + 3 * s);
  ctx.quadraticCurveTo(x - 6 * s, y - 7 * s, x, y + 1 * s);
  ctx.quadraticCurveTo(x + 6 * s, y - 7 * s, x + 15 * s, y + 3 * s);
  ctx.stroke();
  E(ctx, x, y + 2 * s, 6 * s, 3.4 * s, color);
}
function vignette(ctx) {
  const g = ctx.createRadialGradient(295, 262, 240, 295, 270, 470);
  g.addColorStop(0, 'rgba(10,8,30,0)'); g.addColorStop(1, 'rgba(10,8,30,0.28)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 590, 540);
}

// ---------------------------------------------------------------- harbor
function paintHarbor(ctx, v) {
  const rand = rng(1103);
  R(ctx, 0, 0, 590, 540, grad(ctx, 0, 330, [[0, '#2b2a5e'], [0.45, '#7a4a7e'], [0.78, '#e2703a'], [1, '#f7b267']]));
  for (let i = 0; i < 46; i++) C(ctx, rand() * 590, rand() * 150, rand() * 1.6 + 0.6, 'rgba(255,240,210,0.75)');
  // sun + halo, low over the water
  glow(ctx, 212, 292, 120, 'rgba(255,170,80,0.65)');
  C(ctx, 212, 292, 40, '#ffd98a'); C(ctx, 212, 292, 33, '#ffe9b0');
  cloud(ctx, 110, 96, 1.05, 'rgba(90,60,110,0.85)');
  cloud(ctx, 330, 64, 0.8, 'rgba(110,70,120,0.8)');
  cloud(ctx, 478, 120, 0.65, 'rgba(140,80,110,0.75)');
  cloud(ctx, 238, 150, 0.7, 'rgba(200,110,110,0.55)');
  // gulls (one extra in the twin)
  gull(ctx, 150, 120, 1, '#2e2a4e'); gull(ctx, 196, 96, 0.8, '#2e2a4e');
  gull(ctx, 318, 118, 0.9, '#3a3260'); gull(ctx, 92, 168, 0.7, '#3a3260');
  if (v.has('extra-gull')) gull(ctx, 408, 78, 1.15, '#241f45');
  // distant headland + lighthouse
  P(ctx, [[400, 318], [470, 252], [540, 238], [590, 262], [590, 330], [400, 330]], '#3d3468');
  P(ctx, [[430, 318], [500, 262], [590, 286], [590, 330], [430, 330]], '#2f2854');
  const lx = 512;
  P(ctx, [[lx - 17, 252], [lx + 17, 252], [lx + 12, 162], [lx - 12, 162]], '#f2ead8');
  P(ctx, [[lx - 15, 226], [lx + 15, 226], [lx + 13.5, 200], [lx - 13.5, 200]], '#c94f4f');
  P(ctx, [[lx - 13, 188], [lx + 13, 188], [lx + 12, 168], [lx - 12, 168]], '#c94f4f');
  R(ctx, lx - 15, 156, 30, 8, '#33305e');
  if (!v.has('lighthouse-lamp')) {
    glow(ctx, lx, 148, 52, 'rgba(255,210,110,0.8)');
    P(ctx, [[lx - 6, 142], [lx - 190, 108], [lx - 196, 150], [lx - 6, 156]], 'rgba(255,220,140,0.20)');
    RR(ctx, lx - 10, 136, 20, 22, 3, '#ffd76a');
  } else {
    RR(ctx, lx - 10, 136, 20, 22, 3, '#4a466e');
  }
  P(ctx, [[lx - 14, 136], [lx + 14, 136], [lx, 118]], '#33305e');
  RR(ctx, lx - 5, 232, 10, 20, 4, '#4a3a5e');
  // shore cottages, left
  P(ctx, [[0, 330], [0, 292], [90, 272], [180, 300], [205, 330]], '#463a6e');
  const cottage = (x, y, w, h, wall, roof) => {
    R(ctx, x, y, w, h, wall);
    P(ctx, [[x - 5, y], [x + w + 5, y], [x + w / 2, y - h * 0.55]], roof);
  };
  cottage(18, 258, 58, 46, '#e8dcc4', '#8a4a52');
  cottage(86, 270, 48, 38, '#dcc7a8', '#6e4a6e');
  cottage(140, 282, 40, 30, '#e2d2b4', '#7a5258');
  const win = (x, y, lit) => RR(ctx, x, y, 13, 16, 2, lit ? '#ffd76a' : '#3a3660');
  win(30, 272, true); win(52, 272, !v.has('house-window')); win(98, 282, true);
  win(116, 282, false); win(152, 292, true);
  // sea
  R(ctx, 0, 318, 590, 150, grad(ctx, 318, 468, [[0, '#e88a52'], [0.25, '#9a5a7e'], [0.65, '#4a4a86'], [1, '#33356e']]));
  for (let i = 0; i < 70; i++) {
    const y = 326 + rand() * 128, w = 8 + rand() * 30;
    const nearSun = Math.abs((rand() * 590) - 212) < 90;
    R(ctx, rand() * 570, y, w, 2.4, nearSun ? 'rgba(255,200,120,0.55)' : 'rgba(200,190,235,0.35)');
  }
  for (let i = 0; i < 26; i++) R(ctx, 176 + rand() * 72, 322 + i * 5.4, 10 + rand() * 34, 3, 'rgba(255,214,140,0.7)');
  // boats
  const boat = (x, y, s, sail, hull) => {
    L(ctx, x, y - 92 * s, x, y, '#3a2c22', 3.4 * s);
    P(ctx, [[x + 4 * s, y - 90 * s], [x + 4 * s, y - 8 * s], [x + 46 * s, y - 8 * s]], sail);
    P(ctx, [[x - 4 * s, y - 78 * s], [x - 4 * s, y - 8 * s], [x - 34 * s, y - 8 * s]], '#f4ecd9');
    P(ctx, [[x + 2 * s, y - 92 * s], [x + 22 * s, y - 86 * s], [x + 2 * s, y - 79 * s]], '#ffd76a');
    P(ctx, [[x - 44 * s, y], [x + 50 * s, y], [x + 34 * s, y + 20 * s], [x - 28 * s, y + 20 * s]], hull);
    R(ctx, x - 44 * s, y - 4 * s, 94 * s, 6 * s, '#5b4030');
    E(ctx, x, y + 27 * s, 44 * s, 5 * s, 'rgba(20,18,50,0.35)');
  };
  boat(128, 398, 0.62, '#7fb3c8', '#6e4a3a');
  boat(452, 408, 0.55, '#e8b45a', '#54406e');
  boat(300, 382, 1.0, v.has('sail-color') ? '#2a9d8f' : '#c94f4f', '#7a3b3b');
  // buoys
  const buoy = (x, y) => {
    E(ctx, x, y + 14, 20, 5, 'rgba(20,18,50,0.35)');
    P(ctx, [[x - 13, y + 12], [x + 13, y + 12], [x + 7, y - 12], [x - 7, y - 12]], '#e8e0cc');
    P(ctx, [[x - 10, y + 2], [x + 10, y + 2], [x + 8, y - 6], [x - 8, y - 6]], '#c94f4f');
    C(ctx, x, y - 16, 5, '#ffd76a');
  };
  buoy(520, 438);
  if (v.has('extra-buoy')) buoy(168, 430);
  // dock foreground
  P(ctx, [[0, 468], [590, 452], [590, 540], [0, 540]], '#6b4a34');
  for (let i = 0; i < 9; i++) L(ctx, 0, 478 + i * 8, 590, 462 + i * 8, 'rgba(40,24,14,0.5)', 2);
  for (let i = 0; i < 12; i++) L(ctx, i * 54 + 8, 466 - i * 0.4, i * 54 - 14, 540, 'rgba(40,24,14,0.35)', 2);
  R(ctx, 0, 462, 590, 7, '#7d5a40');
  for (const px of [40, 210, 380, 548]) R(ctx, px, 440, 13, 40, '#4e3423');
  // lantern posts
  const post = (x, lit) => {
    R(ctx, x - 4, 428, 8, 52, '#3f2b1d');
    R(ctx, x - 14, 404, 28, 7, '#3f2b1d');
    if (lit) lantern(ctx, x, 428, 1.05);
    else { RR(ctx, x - 8, 416, 16, 22, 5, '#4a466e'); R(ctx, x - 10, 412, 20, 5, '#3f2b1d'); }
  };
  if (!v.has('dock-lantern')) post(92, true); else post(92, false);
  post(500, true);
  // crates + barrels right, rope coil left
  const crate = (x, y, s, marked) => {
    R(ctx, x, y, 52 * s, 44 * s, '#9a6f47');
    R(ctx, x, y, 52 * s, 7 * s, '#7d5a38'); R(ctx, x, y + 37 * s, 52 * s, 7 * s, '#7d5a38');
    L(ctx, x + 3, y + 4, x + 49 * s, y + 40 * s, 'rgba(70,45,25,0.55)', 3);
    L(ctx, x + 49 * s, y + 4, x + 3, y + 40 * s, 'rgba(70,45,25,0.55)', 3);
    if (marked) star(ctx, x + 26 * s, y + 22 * s, 11 * s, '#ffd76a');
  };
  crate(404, 470, 1, !v.has('crate-star'));
  crate(462, 482, 0.82, false);
  crate(424, 428, 0.72, false);
  const barrel = (x, y) => {
    E(ctx, x, y, 19, 26, '#7d5a38'); E(ctx, x, y - 24, 15, 6, '#9a6f47');
    L(ctx, x - 18, y - 10, x + 18, y - 10, '#4e3423', 3);
    L(ctx, x - 18, y + 12, x + 18, y + 12, '#4e3423', 3);
  };
  barrel(548, 498); barrel(196, 506);
  ring(ctx, 262, 508, 22, '#c8a878', 6); ring(ctx, 262, 508, 12, '#b3925e', 5);
  // cat silhouette sitting on the dock edge
  E(ctx, 338, 492, 15, 19, '#2c2748'); C(ctx, 338, 468, 11, '#2c2748');
  P(ctx, [[330, 462], [333, 450], [338, 460]], '#2c2748');
  P(ctx, [[346, 462], [343, 450], [338, 460]], '#2c2748');
  ctx.strokeStyle = '#2c2748'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(350, 504); ctx.quadraticCurveTo(374, 500, 370, 478); ctx.stroke();
  vignette(ctx);
}

// ---------------------------------------------------------------- market
function paintMarket(ctx, v) {
  const rand = rng(2207);
  R(ctx, 0, 0, 590, 540, grad(ctx, 0, 300, [[0, '#35306e'], [0.6, '#8a557e'], [1, '#e08a5e']]));
  for (let i = 0; i < 34; i++) C(ctx, rand() * 590, rand() * 90, rand() * 1.5 + 0.6, 'rgba(255,240,210,0.8)');
  C(ctx, 540, 52, 21, '#f7ead0'); C(ctx, 531, 46, 18, '#4a3f74');
  // town houses behind the stalls
  const house = (x, y, w, h, wall, roof) => {
    R(ctx, x, y, w, h, wall);
    P(ctx, [[x - 6, y], [x + w + 6, y], [x + w / 2, y - 34]], roof);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
      const wx = x + 14 + c * (w - 40), wy = y + 18 + r * 44;
      RR(ctx, wx, wy, 20, 27, 3, (r + c) % 2 ? '#ffd76a' : '#45406e');
      L(ctx, wx + 10, wy, wx + 10, wy + 27, 'rgba(60,40,30,0.6)', 2);
    }
  };
  house(6, 92, 118, 150, '#c98a6a', '#6e3f52');
  house(140, 70, 128, 172, '#d9b183', '#7a4a4e');
  house(322, 78, 122, 164, '#b98a9a', '#5e3f63');
  house(458, 96, 124, 146, '#cfa06e', '#6e3f52');
  // window box on the right house
  R(ctx, 506, 132, 34, 9, '#6e4a30');
  if (!v.has('window-flowers')) {
    for (let i = 0; i < 6; i++) {
      C(ctx, 511 + i * 6, 126 - (i % 2) * 5, 5, i % 2 ? '#e86a8a' : '#f2a65a');
      C(ctx, 514 + i * 6, 131, 4, '#5a8a52');
    }
  }
  // string lanterns across the square
  const stringLights = (x0, y0, x1, y1, sag, skipIdx = -1) => {
    ctx.strokeStyle = 'rgba(30,24,50,0.85)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag, x1, y1); ctx.stroke();
    const cols = ['#ffb347', '#e86a8a', '#7fd1c0', '#ffd76a', '#f28a5e'];
    for (let i = 1; i < 8; i++) {
      if (i === skipIdx) continue;
      const t = i / 8, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * ((x0 + x1) / 2) + t * t * x1;
      const y = u * u * y0 + 2 * u * t * (Math.max(y0, y1) + sag) + t * t * y1;
      L(ctx, x, y, x, y + 7, 'rgba(30,24,50,0.85)', 1.6);
      lantern(ctx, x, y + 19, 0.72, cols[i % cols.length]);
    }
  };
  // left string: lantern #3 sits at ~(118,94) — the one that can vanish
  stringLights(8, 66, 296, 52, 56, v.has('string-lantern') ? 3 : -1);
  stringLights(296, 52, 584, 70, 58);
  // bunting under the right string
  ctx.strokeStyle = 'rgba(30,24,50,0.7)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(330, 128); ctx.quadraticCurveTo(460, 176, 584, 132); ctx.stroke();
  const flagCols = ['#e86a8a', '#ffd76a', '#7fd1c0', '#f28a5e', '#9a8ae0', '#e86a8a', '#ffd76a'];
  for (let i = 0; i < 7; i++) {
    const t = (i + 0.5) / 7, u = 1 - t;
    const x = u * u * 330 + 2 * u * t * 460 + t * t * 584;
    const y = u * u * 128 + 2 * u * t * 176 + t * t * 132;
    let col = flagCols[i];
    if (i === 3 && v.has('bunting-flag')) col = '#3a7bd5';
    P(ctx, [[x - 11, y], [x + 11, y], [x, y + 24]], col);
  }
  // stalls
  const stall = (x, awnA, awnB, signKind) => {
    R(ctx, x + 8, 238, 9, 196, '#5b4030'); R(ctx, x + 163, 238, 9, 196, '#5b4030');
    R(ctx, x + 14, 252, 152, 150, '#4a3550');
    // awning stripes + scalloped edge
    for (let i = 0; i < 7; i++) {
      P(ctx, [[x + i * 27, 238], [x + i * 27 + 27, 238], [x + i * 27 + 20, 192], [x + i * 27 + 7, 192]],
        i % 2 ? awnB : awnA);
      E(ctx, x + i * 27 + 13.5, 240, 13.5, 8, i % 2 ? awnB : awnA);
    }
    R(ctx, x + 2, 186, 176, 9, '#5b4030');
    // hanging sign
    L(ctx, x + 90, 248, x + 90, 262, '#3a2c22', 2.4);
    RR(ctx, x + 66, 262, 48, 52, 6, '#f2e3c2');
    ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(x + 66, 262, 48, 52, 6); ctx.stroke();
    if (signKind === 'fish') {
      E(ctx, x + 88, 288, 15, 8, '#3a7bd5');
      P(ctx, [[x + 100, 288], [x + 112, 279], [x + 112, 297]], '#3a7bd5');
      C(ctx, x + 80, 286, 2.4, '#fff');
    } else if (signKind === 'star') star(ctx, x + 90, 288, 15, '#e8a13a');
    else if (signKind === 'apple') {
      C(ctx, x + 90, 292, 12, '#c94f4f'); E(ctx, x + 97, 278, 7, 4, '#5a8a52', -0.6);
      L(ctx, x + 90, 282, x + 92, 274, '#5b4030', 2.6);
    } else { // bread
      E(ctx, x + 90, 290, 17, 10, '#d99a52');
      L(ctx, x + 80, 284, x + 86, 290, '#a8703a', 2.4);
      L(ctx, x + 92, 283, x + 98, 289, '#a8703a', 2.4);
    }
    // interior shelves with bottles and sacks either side of the sign
    for (const sx of [x + 22, x + 128]) {
      R(ctx, sx, 348, 34, 6, '#6e4c32');
      RR(ctx, sx + 3, 322, 11, 26, 3, '#7a5aa8');
      RR(ctx, sx + 18, 328, 11, 20, 3, '#c96a4a');
      E(ctx, sx + 17, 382, 15, 13, '#a88a62');
      L(ctx, sx + 6, 372, sx + 28, 372, '#7a6242', 2.4);
    }
    // counter
    R(ctx, x + 4, 398, 172, 16, '#8a6242');
    R(ctx, x + 12, 414, 156, 52, '#6e4c32');
    for (let i = 0; i < 5; i++) L(ctx, x + 34 + i * 30, 416, x + 34 + i * 30, 464, 'rgba(40,24,14,0.45)', 2.4);
  };
  stall(16, '#7fb3c8', '#f2e3c2', v.has('stall-sign') ? 'star' : 'fish');
  stall(208, v.has('awning-color') ? '#2a9d8f' : '#c94f4f', '#f7ecd4', 'bread');
  stall(400, '#e8a13a', '#f2e3c2', 'apple');
  // goods: jars left, bread centre, fruit right
  const jar = (x, y, col) => {
    RR(ctx, x - 11, y - 16, 22, 30, 5, col);
    R(ctx, x - 12, y - 21, 24, 7, '#8a6a44');
    E(ctx, x - 4, y - 4, 3.4, 8, 'rgba(255,255,255,0.4)');
  };
  jar(58, 382, '#c94f6e'); jar(92, 382, '#e8a13a'); jar(126, 382, '#7a5aa8'); jar(158, 382, '#5a9a6e');
  for (let i = 0; i < 4; i++) E(ctx, 246 + i * 36, 386, 17, 11, i % 2 ? '#d99a52' : '#c98a44');
  for (let i = 0; i < 3; i++) E(ctx, 264 + i * 36, 368, 15, 10, '#e2aa62');
  const fruitPile = (x, y, col, leaf) => {
    P(ctx, [[x - 34, y + 16], [x + 34, y + 16], [x + 26, y + 34], [x - 26, y + 34]], '#9a6f47');
    const spots = [[-22, 8], [-8, 10], [7, 10], [21, 8], [-15, -4], [0, -6], [15, -4], [-6, -16], [8, -15]];
    for (const [dx, dy] of spots) { C(ctx, x + dx, y + dy, 9.5, col); E(ctx, x + dx + 4, y + dy - 8, 4.6, 2.6, leaf, -0.6); }
  };
  fruitPile(452, 356, '#f28a3a', '#5a8a52');
  fruitPile(522, 356, v.has('apple-color') ? '#8ac94f' : '#c9403f', '#4a7a44');
  fruitPile(486, 330, '#e8c94f', '#5a8a52');
  // cobbled ground
  R(ctx, 0, 466, 590, 74, '#4e4266');
  for (let r = 0; r < 3; r++) for (let i = 0; i < 14; i++) {
    E(ctx, 24 + i * 42 + (r % 2) * 20, 482 + r * 22, 19, 8.5, r % 2 ? '#5a4e74' : '#66587f');
  }
  glow(ctx, 295, 500, 260, 'rgba(255,180,100,0.14)');
  // foreground crates + the maybe-jar
  const crate = (x, y, s) => {
    R(ctx, x, y, 58 * s, 46 * s, '#9a6f47');
    R(ctx, x, y, 58 * s, 7 * s, '#7d5a38');
    L(ctx, x + 4, y + 5, x + 54 * s, y + 41 * s, 'rgba(70,45,25,0.5)', 3);
    L(ctx, x + 54 * s, y + 5, x + 4, y + 41 * s, 'rgba(70,45,25,0.5)', 3);
  };
  crate(24, 482, 1); crate(96, 494, 0.85);
  for (let i = 0; i < 5; i++) C(ctx, 38 + i * 11, 478, 7.5, i % 2 ? '#e86a8a' : '#f2a65a');
  if (v.has('extra-jar')) jar(176, 496, '#3a9ab5');
  crate(492, 486, 0.95);
  for (let i = 0; i < 4; i++) E(ctx, 506 + i * 13, 482, 8, 6, '#8ac94f');
  // the market cat, sitting centre foreground
  const cx = 302, cy = 492;
  E(ctx, cx, cy + 8, 26, 30, '#e8e0d2');
  E(ctx, cx, cy + 16, 17, 20, '#f7f1e2');
  C(ctx, cx, cy - 26, 19, '#e8e0d2');
  P(ctx, [[cx - 16, cy - 38], [cx - 12, cy - 54], [cx - 3, cy - 42]], '#e8e0d2');
  P(ctx, [[cx + 16, cy - 38], [cx + 12, cy - 54], [cx + 3, cy - 42]], '#e8e0d2');
  P(ctx, [[cx - 13, cy - 40], [cx - 11, cy - 49], [cx - 6, cy - 42]], '#e8a0b0');
  P(ctx, [[cx + 13, cy - 40], [cx + 11, cy - 49], [cx + 6, cy - 42]], '#e8a0b0');
  E(ctx, cx - 8, cy - 28, 4.6, 6, '#3a7a4e'); E(ctx, cx + 8, cy - 28, 4.6, 6, '#3a7a4e');
  C(ctx, cx - 8, cy - 28, 1.8, '#1c1c2c'); C(ctx, cx + 8, cy - 28, 1.8, '#1c1c2c');
  P(ctx, [[cx - 3, cy - 19], [cx + 3, cy - 19], [cx, cy - 15]], '#d97a8a');
  for (const s of [-1, 1]) {
    L(ctx, cx + s * 10, cy - 18, cx + s * 26, cy - 21, 'rgba(90,80,90,0.7)', 1.4);
    L(ctx, cx + s * 10, cy - 15, cx + s * 26, cy - 13, 'rgba(90,80,90,0.7)', 1.4);
  }
  E(ctx, cx - 18, cy + 34, 12, 6, '#e8e0d2'); E(ctx, cx + 18, cy + 34, 12, 6, '#e8e0d2');
  ctx.strokeStyle = '#ddd2be'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx + 24, cy + 26); ctx.quadraticCurveTo(cx + 58, cy + 22, cx + 52, cy - 12); ctx.stroke();
  // bow at the neck (diff centre 322,458)
  const bow = v.has('cat-bow') ? '#3a7bd5' : '#c9403f';
  P(ctx, [[322, 458], [306, 448], [306, 468]], bow);
  P(ctx, [[322, 458], [338, 448], [338, 468]], bow);
  C(ctx, 322, 458, 5.5, bow);
  vignette(ctx);
}

// ---------------------------------------------------------------- forest
function paintForest(ctx, v) {
  const rand = rng(3313);
  R(ctx, 0, 0, 590, 540, grad(ctx, 0, 380, [[0, '#1d2b52'], [0.55, '#3a5a6e'], [1, '#7a9a7e']]));
  for (let i = 0; i < 70; i++) C(ctx, rand() * 590, rand() * 210, rand() * 1.6 + 0.6, 'rgba(255,246,220,0.85)');
  // moon: crescent, or full in the twin
  glow(ctx, 105, 82, 74, 'rgba(240,230,190,0.5)');
  C(ctx, 105, 82, 30, '#f7ead0');
  if (!v.has('moon-full')) C(ctx, 122, 72, 26, '#26355c');
  else { C(ctx, 94, 74, 6, '#e2d2ae'); C(ctx, 114, 92, 8, '#e2d2ae'); C(ctx, 100, 98, 4.5, '#e2d2ae'); }
  cloud(ctx, 300, 70, 0.75, 'rgba(40,60,90,0.75)');
  cloud(ctx, 500, 108, 0.6, 'rgba(40,60,90,0.7)');
  // layered pine ridges
  const ridge = (y, col, s, seed) => {
    const r2 = rng(seed);
    R(ctx, 0, y, 590, 540 - y, col);
    for (let x = -10; x < 600; x += 26 + r2() * 22) pine(ctx, x, y + 16 + r2() * 14, s * (0.8 + r2() * 0.5), col, col);
  };
  ridge(238, '#2c4a5e', 0.85, 41);
  ridge(292, '#24443e', 1.05, 42);
  // clearing ground
  P(ctx, [[0, 386], [150, 356], [340, 366], [590, 350], [590, 540], [0, 540]], '#3f6b4a');
  P(ctx, [[0, 440], [220, 412], [460, 428], [590, 414], [590, 540], [0, 540]], '#35603f');
  for (let i = 0; i < 90; i++) {
    const x = rand() * 590, y = 390 + rand() * 140;
    L(ctx, x, y, x + 2, y - 7 - rand() * 6, 'rgba(140,200,130,0.5)', 1.8);
  }
  // stream along the bottom
  P(ctx, [[0, 506], [140, 492], [330, 504], [590, 490], [590, 540], [0, 540]], '#3a6e8e');
  for (let i = 0; i < 30; i++) R(ctx, rand() * 560, 500 + rand() * 32, 12 + rand() * 26, 2.4, 'rgba(190,230,245,0.55)');
  for (const [x, y, s] of [[70, 512, 1], [250, 520, 0.8], [470, 508, 1.1], [548, 524, 0.7]]) {
    E(ctx, x, y, 20 * s, 10 * s, '#7a8a92'); E(ctx, x - 4 * s, y - 4 * s, 13 * s, 7 * s, '#93a5ad');
  }
  // cabin, left
  R(ctx, 44, 300, 128, 92, '#7a5238');
  for (let i = 0; i < 5; i++) L(ctx, 44, 318 + i * 18, 172, 318 + i * 18, 'rgba(50,30,16,0.5)', 2.4);
  P(ctx, [[32, 302], [184, 302], [108, 246]], '#4e3a52');
  P(ctx, [[44, 300], [172, 300], [108, 254]], '#5e4663');
  R(ctx, 140, 258, 20, 34, '#8a7a72');
  E(ctx, 152, 244, 11, 8, 'rgba(230,230,240,0.75)');
  E(ctx, 160, 226, 14, 10, 'rgba(230,230,240,0.55)');
  E(ctx, 172, 206, 17, 12, 'rgba(230,230,240,0.35)');
  RR(ctx, 62, 330, 34, 34, 3, '#ffd76a');
  L(ctx, 79, 330, 79, 364, '#6e4a30', 3); L(ctx, 62, 347, 96, 347, '#6e4a30', 3);
  RR(ctx, 122, 332, 34, 60, 4, '#54382a');
  C(ctx, 148, 364, 3.4, '#ffd76a');
  // lantern on a post by the cabin path (diff centre 196,330)
  R(ctx, 192, 330, 8, 66, '#4a3423');
  L(ctx, 182, 318, 210, 318, '#4a3423', 6);
  if (!v.has('cabin-lantern')) lantern(ctx, 196, 330, 1.0);
  else { RR(ctx, 188, 318, 16, 22, 5, '#3d4a5e'); R(ctx, 186, 314, 20, 5, '#4a3423'); }
  // path stones
  for (let i = 0; i < 5; i++) E(ctx, 150 + i * 34, 404 + i * 13, 17 - i, 7, '#8a9a8e');
  // big oak, right, with the owl
  ctx.strokeStyle = '#4e3423'; ctx.lineCap = 'round';
  ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(512, 470); ctx.quadraticCurveTo(500, 380, 508, 300); ctx.stroke();
  ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(506, 330); ctx.quadraticCurveTo(462, 300, 424, 292); ctx.stroke();
  ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(510, 312); ctx.quadraticCurveTo(548, 282, 576, 276); ctx.stroke();
  const canopy = (x, y, r, col) => { C(ctx, x, y, r, col); C(ctx, x - r * 0.7, y + r * 0.3, r * 0.7, col); C(ctx, x + r * 0.7, y + r * 0.3, r * 0.72, col); };
  canopy(512, 216, 66, '#2c5a3e');
  canopy(446, 252, 44, '#35684a');
  canopy(566, 252, 42, '#2c5a3e');
  canopy(508, 182, 48, '#3f7a52');
  for (let i = 0; i < 26; i++) C(ctx, 430 + rand() * 150, 150 + rand() * 130, 3 + rand() * 4, 'rgba(150,220,150,0.35)');
  if (!v.has('owl-missing')) {
    const ox = 462, oy = 208;
    E(ctx, ox, oy + 14, 19, 24, '#8a6a4e');
    E(ctx, ox, oy + 20, 12, 16, '#d9c2a0');
    C(ctx, ox, oy - 8, 17, '#9a7a58');
    P(ctx, [[ox - 15, oy - 18], [ox - 12, oy - 30], [ox - 4, oy - 20]], '#8a6a4e');
    P(ctx, [[ox + 15, oy - 18], [ox + 12, oy - 30], [ox + 4, oy - 20]], '#8a6a4e');
    C(ctx, ox - 7, oy - 9, 6.4, '#fff6e0'); C(ctx, ox + 7, oy - 9, 6.4, '#fff6e0');
    C(ctx, ox - 7, oy - 9, 3.2, '#26222e'); C(ctx, ox + 7, oy - 9, 3.2, '#26222e');
    P(ctx, [[ox - 3.4, oy - 1], [ox + 3.4, oy - 1], [ox, oy + 5]], '#e8a13a');
    E(ctx, ox - 19, oy + 14, 7, 17, '#7a5a40', 0.25); E(ctx, ox + 19, oy + 14, 7, 17, '#7a5a40', -0.25);
    L(ctx, ox - 8, oy + 38, ox - 8, oy + 44, '#e8a13a', 3); L(ctx, ox + 8, oy + 38, ox + 8, oy + 44, '#e8a13a', 3);
  }
  // deer in the clearing, wearing a scarf
  const dx = 300, dy = 404;
  E(ctx, dx, dy + 42, 52, 9, 'rgba(16,36,22,0.4)');
  for (const [lx2, bend] of [[-34, 4], [-22, -3], [26, -4], [38, 5]]) {
    L(ctx, dx + lx2, dy + 16, dx + lx2 + bend, dy + 44, '#8a5f42', 7);
    R(ctx, dx + lx2 + bend - 4, dy + 42, 9, 5, '#4e3423');
  }
  E(ctx, dx, dy, 48, 27, '#a8704a');
  E(ctx, dx - 6, dy + 6, 36, 19, '#b97f52');
  for (const [sx, sy] of [[-26, -8], [-8, -14], [12, -10], [26, -2], [-16, 4], [6, 2]]) E(ctx, dx + sx, dy + sy, 5, 3.6, '#e8d2ae');
  P(ctx, [[dx + 34, dy - 12], [dx + 52, dy - 44], [dx + 66, dy - 38], [dx + 48, dy - 2]], '#a8704a');
  // head turned toward viewer-left; scarf wraps the neck (diff ~292,366 -> neck at dx-8? place head left)
  E(ctx, dx - 52, dy - 34, 21, 15, '#b97f52', -0.35);
  E(ctx, dx - 68, dy - 26, 10, 7.5, '#e8d2ae', -0.35);
  C(ctx, dx - 75, dy - 29, 4, '#33241c');
  C(ctx, dx - 50, dy - 40, 3.6, '#26222e');
  E(ctx, dx - 38, dy - 50, 11, 5.5, '#a8704a', -0.7);
  E(ctx, dx - 60, dy - 52, 11, 5.5, '#a8704a', 0.5);
  ctx.strokeStyle = '#e8d2ae'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(dx - 48 + s * 7, dy - 48);
    ctx.quadraticCurveTo(dx - 46 + s * 16, dy - 72, dx - 38 + s * 22, dy - 84); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(dx - 44 + s * 13, dy - 66);
    ctx.lineTo(dx - 34 + s * 24, dy - 70); ctx.stroke();
  }
  // scarf: band around neck base + trailing tail
  const scarf = v.has('deer-scarf') ? '#3a9ab5' : '#c9403f';
  ctx.strokeStyle = scarf; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(dx - 40, dy - 22); ctx.quadraticCurveTo(dx - 26, dy - 6, dx - 8, dy - 8); ctx.stroke();
  P(ctx, [[dx - 30, dy - 8], [dx - 16, dy - 4], [dx - 20, dy + 26], [dx - 34, dy + 22]], scarf);
  L(ctx, dx - 33, dy + 16, dx - 21, dy + 20, '#f2e3c2', 4);
  P(ctx, [[dx + 46, dy - 8], [dx + 60, dy - 20], [dx + 56, dy + 4]], '#e8d2ae');
  // mushrooms foreground left
  const mushroom = (x, y, s, cap) => {
    P(ctx, [[x - 7 * s, y], [x + 7 * s, y], [x + 5 * s, y - 20 * s], [x - 5 * s, y - 20 * s]], '#f0e2c8');
    ctx.fillStyle = cap; ctx.beginPath();
    ctx.ellipse(x, y - 20 * s, 24 * s, 15 * s, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
    C(ctx, x - 10 * s, y - 27 * s, 3.6 * s, '#fff6e0');
    C(ctx, x + 6 * s, y - 31 * s, 2.8 * s, '#fff6e0');
    C(ctx, x + 14 * s, y - 23 * s, 2.4 * s, '#fff6e0');
  };
  mushroom(128, 478, 1.25, v.has('mushroom-color') ? '#8a5ac9' : '#c9403f');
  mushroom(178, 488, 0.8, '#e8a13a');
  mushroom(84, 492, 0.65, '#c9403f');
  // flower patch foreground right
  const petal = v.has('flower-color') ? '#ffd76a' : '#f28ab0';
  for (let i = 0; i < 16; i++) {
    const x = 398 + rand() * 118, y = 448 + rand() * 44;
    L(ctx, x, y + 12, x, y, '#4a7a44', 2.2);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      C(ctx, x + Math.cos(a) * 5, y + Math.sin(a) * 5, 4.2, petal);
    }
    C(ctx, x, y, 3.2, '#fff3c4');
  }
  // fireflies (extra cluster in the twin)
  const firefly = (x, y) => { glow(ctx, x, y, 13, 'rgba(220,255,150,0.65)'); C(ctx, x, y, 2.6, '#eaffb0'); };
  for (let i = 0; i < 14; i++) firefly(30 + rand() * 530, 250 + rand() * 190);
  if (v.has('extra-fireflies')) {
    for (const [x, y] of [[276, 160], [300, 178], [326, 158], [290, 196], [318, 192], [304, 146]]) firefly(x, y);
  }
  // foreground pines framing the corners
  pine(ctx, 18, 470, 1.7, '#1e4034', '#28503f');
  pine(ctx, 576, 452, 1.5, '#1e4034', '#28503f');
  vignette(ctx);
}

// ---------------------------------------------------------------- observatory
function paintObservatory(ctx, v) {
  const rand = rng(4421);
  R(ctx, 0, 0, 590, 540, grad(ctx, 0, 400, [[0, '#141b3d'], [0.6, '#2c3468'], [1, '#5e4a7e']]));
  for (let i = 0; i < 130; i++) {
    const x = rand() * 590, y = rand() * 330, r = rand() * 1.7 + 0.5;
    C(ctx, x, y, r, `rgba(255,246,220,${0.45 + rand() * 0.55})`);
    if (r > 1.9) { L(ctx, x - 6, y, x + 6, y, 'rgba(255,246,220,0.5)', 1.2); L(ctx, x, y - 6, x, y + 6, 'rgba(255,246,220,0.5)', 1.2); }
  }
  // milky way band
  for (let i = 0; i < 90; i++) {
    const t = rand();
    C(ctx, 60 + t * 470 + (rand() - 0.5) * 60, 300 - t * 260 + (rand() - 0.5) * 44, rand() * 2.2 + 0.6, 'rgba(210,220,255,0.35)');
  }
  // ringed planet
  glow(ctx, 112, 108, 66, 'rgba(190,170,255,0.4)');
  C(ctx, 112, 108, 30, '#c9a86a');
  ctx.save(); ctx.beginPath(); ctx.arc(112, 108, 30, 0, Math.PI * 2); ctx.clip();
  E(ctx, 112, 96, 32, 8, '#b3925a'); E(ctx, 112, 114, 32, 7, '#dcbc82'); E(ctx, 112, 128, 32, 8, '#a8844e');
  ctx.restore();
  if (!v.has('planet-ring')) {
    ctx.strokeStyle = '#e8d8ae'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.ellipse(112, 108, 52, 15, -0.32, 0.15, Math.PI - 0.15); ctx.stroke();
    ctx.strokeStyle = '#f4e8c4'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(112, 108, 52, 15, -0.32, Math.PI + 0.1, Math.PI * 2 - 0.1); ctx.stroke();
    ctx.strokeStyle = 'rgba(200,170,110,0.8)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(112, 108, 62, 18, -0.32, Math.PI, Math.PI * 2); ctx.stroke();
  }
  // moon + small companion planet
  glow(ctx, 512, 74, 56, 'rgba(240,230,190,0.45)');
  C(ctx, 512, 74, 24, '#f7ead0'); C(ctx, 503, 66, 5, '#e2d2ae'); C(ctx, 520, 84, 6.5, '#e2d2ae');
  C(ctx, 196, 66, 9, '#7fd1c0'); E(ctx, 192, 62, 5, 3, '#a8e6da');
  // constellation, right (extra star in the twin)
  const cons = [[430, 196], [458, 168], [486, 184], [508, 146], [536, 162]];
  ctx.strokeStyle = 'rgba(200,215,255,0.55)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); cons.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y))); ctx.stroke();
  for (const [x, y] of cons) star(ctx, x, y, 7, '#fff3c4');
  if (v.has('extra-star')) {
    glow(ctx, 482, 164, 26, 'rgba(255,240,190,0.75)');
    star(ctx, 482, 164, 13, '#ffe98a');
  }
  // shooting star
  L(ctx, 330, 60, 392, 92, 'rgba(255,250,230,0.85)', 2.6);
  L(ctx, 330, 60, 366, 78, 'rgba(255,250,230,0.4)', 5);
  C(ctx, 330, 60, 3.4, '#fffbe8');
  // hills
  P(ctx, [[0, 392], [120, 348], [280, 378], [430, 344], [590, 382], [590, 540], [0, 540]], '#2c3a5e');
  P(ctx, [[0, 452], [180, 416], [390, 442], [590, 420], [590, 540], [0, 540]], '#22304e');
  for (let i = 0; i < 60; i++) C(ctx, rand() * 590, 420 + rand() * 110, 1.6, 'rgba(160,200,170,0.4)');
  // pines on the ridge (one carries a lantern in the twin)
  pine(ctx, 64, 404, 1.55, '#1c3a34', '#26503f');
  pine(ctx, 120, 420, 1.15, '#1c3a34', '#26503f');
  pine(ctx, 540, 408, 1.4, '#1c3a34', '#26503f');
  pine(ctx, 492, 428, 1.0, '#1c3a34', '#26503f');
  if (v.has('pine-lantern')) lantern(ctx, 64, 332, 0.95);
  // observatory building
  R(ctx, 238, 356, 196, 118, '#8a7a92');
  R(ctx, 238, 356, 196, 14, '#6e5f78');
  for (let i = 0; i < 6; i++) L(ctx, 238, 386 + i * 16, 434, 386 + i * 16, 'rgba(50,40,66,0.35)', 2);
  for (let i = 0; i < 5; i++) L(ctx, 270 + i * 34, 370, 270 + i * 34, 474, 'rgba(50,40,66,0.25)', 2);
  // dome with slit
  ctx.fillStyle = '#cfd6e8'; ctx.beginPath();
  ctx.ellipse(336, 358, 104, 92, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#aeb8d4'; ctx.beginPath();
  ctx.ellipse(336, 358, 104, 92, 0, Math.PI, Math.PI * 1.5); ctx.closePath(); ctx.fill();
  for (let i = -2; i <= 2; i++) {
    ctx.strokeStyle = 'rgba(90,100,140,0.55)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(336, 358, Math.abs(i) * 38 + 6, 92, 0, Math.PI, 0); ctx.stroke();
  }
  P(ctx, [[312, 358], [344, 358], [336, 268], [320, 268]], '#232a4a');
  // telescope poking from the slit, aimed up-left (diff centre 256,208)
  const tube = v.has('telescope-color') ? '#c9403f' : '#c9973f';
  ctx.save(); ctx.translate(322, 292); ctx.rotate(-2.25);
  RR(ctx, 0, -13, 128, 26, 8, tube);
  RR(ctx, 104, -16, 26, 32, 6, '#8a6428');
  RR(ctx, -16, -9, 18, 18, 5, '#5e4a7e');
  R(ctx, 30, -13, 8, 26, 'rgba(255,255,255,0.35)');
  ctx.restore();
  C(ctx, 322, 292, 13, '#5e4a7e'); C(ctx, 322, 292, 6, '#cfd6e8');
  // round window (diff 330,382)
  C(ctx, 330, 382, 21, '#5e4a7e');
  C(ctx, 330, 382, 16, v.has('dome-window') ? '#2c3468' : '#ffd76a');
  if (!v.has('dome-window')) glow(ctx, 330, 382, 34, 'rgba(255,205,100,0.55)');
  L(ctx, 330, 366, 330, 398, '#5e4a7e', 3); L(ctx, 314, 382, 346, 382, '#5e4a7e', 3);
  // side windows + door with sign (diff 396,430)
  RR(ctx, 262, 396, 26, 36, 10, '#ffd76a');
  RR(ctx, 376, 404, 40, 70, 8, '#4e3a5e');
  RR(ctx, 382, 412, 28, 30, 6, '#ffd76a');
  C(ctx, 408, 452, 3.4, '#ffd76a');
  RR(ctx, 382, 416, 28, 28, 4, '#f2e3c2');
  if (v.has('door-sign')) star(ctx, 396, 430, 10, '#e8a13a');
  else { C(ctx, 396, 430, 9, '#e8a13a'); C(ctx, 401, 426, 7.5, '#f2e3c2'); }
  // flag on a pole right of the dome (diff 458,270)
  R(ctx, 452, 262, 5, 150, '#c9cede');
  C(ctx, 454.5, 258, 5, '#ffd76a');
  const flagCol = v.has('flag-color') ? '#2a9d8f' : '#c9403f';
  ctx.fillStyle = flagCol; ctx.beginPath();
  ctx.moveTo(457, 264); ctx.quadraticCurveTo(482, 258, 500, 268);
  ctx.quadraticCurveTo(482, 278, 457, 284); ctx.closePath(); ctx.fill();
  star(ctx, 474, 272, 7, '#fff3c4');
  // path + lamps (diff 148,458)
  P(ctx, [[330, 474], [372, 474], [430, 540], [250, 540]], '#4a4668');
  for (let i = 0; i < 4; i++) E(ctx, 338 + i * 4, 488 + i * 15, 26 + i * 9, 5.5, 'rgba(210,205,235,0.28)');
  const pathLamp = (x, y, lit) => {
    R(ctx, x - 3.5, y, 7, 44, '#2c2c44');
    if (lit) lantern(ctx, x, y - 12, 0.92);
    else { RR(ctx, x - 8, y - 24, 16, 22, 5, '#3d4468'); R(ctx, x - 10, y - 28, 20, 5, '#2c2c44'); }
  };
  pathLamp(148, 470, !v.has('path-lamp'));
  pathLamp(452, 478, true);
  // astronomer with a chart, foreground left
  const ax = 212, ay = 492;
  E(ctx, ax, ay + 40, 30, 7, 'rgba(10,14,34,0.5)');
  P(ctx, [[ax - 13, ay + 38], [ax - 9, ay - 6], [ax + 9, ay - 6], [ax + 14, ay + 38]], '#3a7bd5');
  C(ctx, ax, ay - 20, 13, '#f0c8a0');
  P(ctx, [[ax - 15, ay - 26], [ax + 15, ay - 26], [ax, ay - 52]], '#5e4a7e');
  star(ctx, ax, ay - 36, 5, '#ffd76a');
  RR(ctx, ax + 10, ay - 2, 34, 26, 3, '#f7ecd4');
  star(ctx, ax + 20, ay + 8, 5, '#e8a13a'); star(ctx, ax + 34, ay + 16, 4, '#7a5aa8');
  L(ctx, ax + 15, ay + 19, ax + 39, ay + 5, 'rgba(90,70,120,0.6)', 1.6);
  // small tripod telescope foreground right
  L(ctx, 520, 486, 502, 528, '#8a8fa8', 4); L(ctx, 520, 486, 540, 528, '#8a8fa8', 4); L(ctx, 520, 486, 520, 530, '#8a8fa8', 4);
  ctx.save(); ctx.translate(520, 482); ctx.rotate(-0.7);
  RR(ctx, -8, -9, 62, 18, 6, '#7a5aa8'); RR(ctx, 44, -11, 14, 22, 4, '#5e4a7e');
  ctx.restore();
  vignette(ctx);
}

// ---------------------------------------------------------------- bakery
function paintBakery(ctx, v) {
  const rand = rng(5531);
  R(ctx, 0, 0, 590, 540, grad(ctx, 0, 540, [[0, '#f2ddba'], [0.6, '#eac9a0'], [1, '#d9ae7e']]));
  // wallpaper dots + wainscot
  for (let y = 26; y < 360; y += 34) for (let x = 18; x < 590; x += 34) {
    C(ctx, x + ((y / 34) % 2) * 17, y, 2.6, 'rgba(190,140,90,0.35)');
  }
  R(ctx, 0, 372, 590, 168, '#b98a5e');
  for (let i = 0; i < 16; i++) L(ctx, i * 38, 372, i * 38, 540, 'rgba(120,80,45,0.4)', 2.4);
  R(ctx, 0, 364, 590, 10, '#8a6242');
  // arched window, left, with street view
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(36, 330); ctx.lineTo(36, 150); ctx.quadraticCurveTo(36, 78, 104, 78);
  ctx.quadraticCurveTo(172, 78, 172, 150); ctx.lineTo(172, 330); ctx.closePath(); ctx.clip();
  R(ctx, 30, 70, 150, 266, grad(ctx, 70, 336, [[0, '#7fb3d9'], [0.7, '#cfe4ee'], [1, '#f7e3ba']]));
  C(ctx, 140, 116, 19, '#ffd76a'); glow(ctx, 140, 116, 44, 'rgba(255,215,106,0.55)');
  cloud(ctx, 78, 128, 0.55, 'rgba(255,255,255,0.9)');
  P(ctx, [[30, 336], [30, 262], [84, 238], [130, 262], [180, 246], [180, 336]], '#9ab87e');
  pine(ctx, 62, 300, 0.85, '#4a7a52', '#5a8a5e');
  pine(ctx, 146, 308, 0.7, '#4a7a52', '#5a8a5e');
  R(ctx, 92, 272, 40, 34, '#e8dcc4'); P(ctx, [[86, 272], [138, 272], [112, 250]], '#c94f4f');
  RR(ctx, 104, 284, 14, 22, 3, '#7a5238');
  ctx.restore();
  ctx.strokeStyle = '#8a6242'; ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(36, 330); ctx.lineTo(36, 150); ctx.quadraticCurveTo(36, 78, 104, 78);
  ctx.quadraticCurveTo(172, 78, 172, 150); ctx.lineTo(172, 330); ctx.stroke();
  L(ctx, 104, 82, 104, 330, '#8a6242', 6); L(ctx, 38, 212, 170, 212, '#8a6242', 6);
  R(ctx, 26, 330, 156, 12, '#8a6242');
  // plant on the sill
  P(ctx, [[128, 330], [152, 330], [148, 310], [132, 310]], '#c96a4a');
  for (let i = 0; i < 6; i++) E(ctx, 140 + (i - 2.5) * 7, 302 - Math.abs(i - 2.5) * -3, 6, 10, '#5a9a5e', (i - 2.5) * 0.4);
  // menu board on the wall between window and shelves (diff 92,254 is on it:
  // board hangs over the wainscot left of the counter)
  RR(ctx, 198, 182, 84, 92, 6, '#3d4a42');
  ctx.strokeStyle = '#8a6242'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(198, 182, 84, 92, 6); ctx.stroke();
  ctx.fillStyle = '#f7ecd4'; ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('MENU', 240, 202);
  for (let i = 0; i < 3; i++) R(ctx, 214, 222 + i * 16, 52 - i * 8, 4.4, 'rgba(247,236,212,0.75)');
  if (v.has('menu-star')) star(ctx, 240, 228, 12, '#ffd76a');
  // clock, top centre (diff 295,94)
  glow(ctx, 295, 94, 52, 'rgba(255,225,170,0.5)');
  C(ctx, 295, 94, 36, '#8a6242'); C(ctx, 295, 94, 30, '#fff8ea');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    C(ctx, 295 + Math.sin(a) * 24, 94 - Math.cos(a) * 24, i % 3 === 0 ? 2.8 : 1.6, '#8a6242');
  }
  const hourA = v.has('clock-time') ? (7.42 / 12) * Math.PI * 2 : (4 / 12) * Math.PI * 2;
  const minA = v.has('clock-time') ? (25 / 60) * Math.PI * 2 : 0;
  L(ctx, 295, 94, 295 + Math.sin(hourA) * 15, 94 - Math.cos(hourA) * 15, '#4a3423', 4.6);
  L(ctx, 295, 94, 295 + Math.sin(minA) * 22, 94 - Math.cos(minA) * 22, '#4a3423', 3.2);
  C(ctx, 295, 94, 3.6, '#c9403f');
  // bunting across the top
  ctx.strokeStyle = 'rgba(120,80,45,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(150, 26); ctx.quadraticCurveTo(295, 66, 440, 26); ctx.stroke();
  const bcols = ['#c94f4f', '#e8a13a', '#7fb069', '#3a9ab5', '#e86a8a', '#c94f4f', '#e8a13a'];
  for (let i = 0; i < 7; i++) {
    const t = (i + 0.5) / 7, u = 1 - t;
    const x = u * u * 150 + 2 * u * t * 295 + t * t * 440;
    const y = u * u * 26 + 2 * u * t * 66 + t * t * 26;
    P(ctx, [[x - 12, y], [x + 12, y], [x, y + 26]], bcols[i]);
  }
  // hanging lamps (left one can vanish, diff 118,132)
  const hangLamp = (x, lit) => {
    L(ctx, x, 0, x, 104, '#6e4c32', 3);
    P(ctx, [[x - 26, 132], [x + 26, 132], [x + 11, 104], [x - 11, 104]], lit ? '#c96a4a' : '#9a8a7a');
    if (lit) { glow(ctx, x, 142, 46, 'rgba(255,205,110,0.65)'); C(ctx, x, 140, 9, '#ffe9a8'); }
    else C(ctx, x, 140, 9, '#8a7a6a');
  };
  hangLamp(118, !v.has('hanging-lamp'));
  hangLamp(472, true);
  // shelves right: bread, jars, croissants
  const shelf = (y) => { R(ctx, 404, y, 168, 10, '#8a6242'); R(ctx, 412, y + 10, 10, 16, '#6e4c32'); R(ctx, 552, y + 10, 10, 16, '#6e4c32'); };
  shelf(196); shelf(272); shelf(348);
  for (let i = 0; i < 3; i++) {
    E(ctx, 436 + i * 52, 184, 23, 14, i % 2 ? '#d99a52' : '#c98a44');
    L(ctx, 424 + i * 52, 176, 432 + i * 52, 184, '#a8703a', 2.6);
    L(ctx, 440 + i * 52, 175, 448 + i * 52, 183, '#a8703a', 2.6);
  }
  const jamJar = (x, y, col) => {
    RR(ctx, x - 14, y - 22, 28, 40, 6, col);
    R(ctx, x - 15, y - 29, 30, 9, '#c94f4f');
    RR(ctx, x - 9, y - 8, 18, 15, 3, '#fff8ea');
    C(ctx, x, y - 0.5, 4, col);
    E(ctx, x - 7, y - 12, 3, 9, 'rgba(255,255,255,0.45)');
  };
  jamJar(432, 254, '#e8a13a');
  jamJar(472, 254, '#7a5aa8');
  jamJar(512, 254, v.has('jam-color') ? '#3a7bd5' : '#c9403f');
  jamJar(548, 254, '#5a9a6e');
  // note: jam diff centre is (492,240) — between the purple and red jars;
  // the red/blue jar at 512 is the one that changes.
  for (let i = 0; i < 4; i++) {
    const x = 430 + i * 40, y = 336;
    E(ctx, x, y, 17, 10, '#e2aa62');
    E(ctx, x - 13, y + 3, 8, 6.5, '#d99a52'); E(ctx, x + 13, y + 3, 8, 6.5, '#d99a52');
    L(ctx, x - 6, y - 8, x - 4, y + 6, '#b97f42', 2.2);
    L(ctx, x + 5, y - 8, x + 4, y + 6, '#b97f42', 2.2);
  }
  // counter across the bottom centre
  R(ctx, 196, 420, 300, 18, '#a8763e');
  R(ctx, 206, 438, 280, 102, '#8a6242');
  for (let i = 0; i < 4; i++) RR(ctx, 222 + i * 68, 452, 54, 74, 5, '#7a5636');
  // glass dome with cake on a stand (diff 295,348)
  L(ctx, 295, 420, 295, 396, '#c9a86a', 7);
  E(ctx, 295, 420, 34, 7, '#c9a86a');
  E(ctx, 295, 396, 62, 9, '#e8d8ae');
  RR(ctx, 252, 356, 86, 38, 7, '#f7e3ee');
  RR(ctx, 252, 356, 86, 13, 6, '#e86a8a');
  for (let i = 0; i < 7; i++) C(ctx, 262 + i * 11, 371, 5.5, '#e86a8a');
  RR(ctx, 264, 330, 62, 28, 7, '#fff3f7');
  RR(ctx, 264, 330, 62, 11, 5, '#f28ab0');
  for (let i = 0; i < 5; i++) C(ctx, 272 + i * 12, 343, 4.6, '#f28ab0');
  if (!v.has('cake-cherry')) {
    C(ctx, 295, 322, 9, '#c9203f'); E(ctx, 292, 318, 3, 2, 'rgba(255,255,255,0.7)', -0.6);
    ctx.strokeStyle = '#4a7a44'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(295, 314); ctx.quadraticCurveTo(302, 304, 310, 304); ctx.stroke();
    E(ctx, 313, 305, 7, 3.6, '#5a9a5e', 0.4);
  }
  for (const bx of [272, 318]) { C(ctx, bx, 326, 6, '#7a5aa8'); E(ctx, bx - 2, 323, 2, 1.4, 'rgba(255,255,255,0.7)'); }
  ctx.strokeStyle = 'rgba(190,225,240,0.85)'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.ellipse(295, 396, 70, 92, 0, Math.PI, Math.PI * 2); ctx.stroke();
  E(ctx, 258, 340, 9, 26, 'rgba(255,255,255,0.35)', 0.35);
  C(ctx, 295, 302, 6, '#c9a86a');
  // cupcakes + teapot on the counter
  const cupcake = (x, y, frost) => {
    P(ctx, [[x - 14, y], [x + 14, y], [x + 10, y + 20], [x - 10, y + 20]], '#c98a44');
    C(ctx, x - 8, y - 2, 8, frost); C(ctx, x + 8, y - 2, 8, frost); C(ctx, x, y - 10, 8.5, frost);
    C(ctx, x, y - 19, 4, '#c9203f');
  };
  cupcake(392, 398, '#7fd1c0'); cupcake(432, 398, '#f2a65a'); cupcake(464, 398, '#e86a8a');
  E(ctx, 222, 404, 24, 17, '#3a9ab5');
  P(ctx, [[200, 400], [184, 388], [202, 390]], '#3a9ab5');
  ctx.strokeStyle = '#3a9ab5'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(248, 402, 11, -1.1, 1.1); ctx.stroke();
  C(ctx, 222, 386, 6, '#2c7a92');
  // bread basket foreground left (extra loaf in the twin, diff 168,476)
  P(ctx, [[104, 486], [232, 486], [218, 534], [118, 534]], '#a8763e');
  for (let i = 0; i < 5; i++) L(ctx, 116 + i * 26, 488, 124 + i * 22, 532, 'rgba(110,76,50,0.65)', 3);
  R(ctx, 100, 478, 136, 12, '#8a6242');
  const loaf = (x, y, rot) => {
    E(ctx, x, y, 30, 16, '#d99a52', rot);
    for (let i = -1; i <= 1; i++) L(ctx, x + i * 14 - 5, y - 9, x + i * 14 + 3, y - 2, '#a8703a', 2.6);
  };
  loaf(140, 470, -0.12); loaf(196, 470, 0.1);
  if (v.has('extra-loaf')) loaf(168, 452, 0);
  // cat on a stool, right foreground (bow diff 478,446)
  R(ctx, 522, 486, 10, 54, '#6e4c32'); R(ctx, 556, 486, 10, 54, '#6e4c32');
  E(ctx, 544, 484, 34, 9, '#8a6242');
  const cx = 544, cy = 448;
  E(ctx, cx, cy + 14, 24, 27, '#e8a65a');
  E(ctx, cx, cy + 22, 15, 18, '#f7e3c2');
  for (let i = 0; i < 3; i++) L(ctx, cx - 18, cy + 4 + i * 11, cx - 8, cy + 6 + i * 11, '#c97f3a', 3.4);
  C(ctx, cx, cy - 20, 18, '#e8a65a');
  P(ctx, [[cx - 15, cy - 32], [cx - 11, cy - 48], [cx - 3, cy - 36]], '#e8a65a');
  P(ctx, [[cx + 15, cy - 32], [cx + 11, cy - 48], [cx + 3, cy - 36]], '#e8a65a');
  E(ctx, cx - 7, cy - 22, 4.2, 5.6, '#3a5a3e'); E(ctx, cx + 7, cy - 22, 4.2, 5.6, '#3a5a3e');
  P(ctx, [[cx - 3, cy - 13], [cx + 3, cy - 13], [cx, cy - 9]], '#d97a8a');
  ctx.strokeStyle = '#d98f42'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx + 22, cy + 30); ctx.quadraticCurveTo(cx + 46, cy + 26, cx + 40, cy - 4); ctx.stroke();
  // bow worn at the ear — drawn at the diff centre for exact spotting
  const bow = v.has('cat-bow') ? '#3a7bd5' : '#c9403f';
  P(ctx, [[530, 404], [514, 394], [514, 414]], bow);
  P(ctx, [[530, 404], [546, 394], [546, 414]], bow);
  C(ctx, 530, 404, 5.5, '#8a2c2c');
  vignette(ctx);
}

// ---------------------------------------------------------------- reef
function paintReef(ctx, v) {
  const rand = rng(6649);
  R(ctx, 0, 0, 590, 540, grad(ctx, 0, 540, [[0, '#2a7ab5'], [0.5, '#1d5a8e'], [1, '#143c66']]));
  // sun rays through the water
  for (let i = 0; i < 6; i++) {
    P(ctx, [[40 + i * 96, 0], [84 + i * 96, 0], [30 + i * 96, 430], [-14 + i * 96, 430]], 'rgba(190,235,255,0.10)');
  }
  E(ctx, 295, 6, 330, 26, 'rgba(220,245,255,0.5)');
  for (let i = 0; i < 46; i++) C(ctx, rand() * 590, rand() * 470, rand() * 2.6 + 0.8, 'rgba(210,240,255,0.4)');
  // distant reef silhouettes
  P(ctx, [[0, 470], [0, 380], [70, 340], [130, 392], [180, 470]], 'rgba(16,52,86,0.75)');
  P(ctx, [[590, 470], [590, 356], [520, 330], [452, 396], [420, 470]], 'rgba(16,52,86,0.75)');
  // sandy floor
  P(ctx, [[0, 478], [160, 458], [360, 472], [590, 456], [590, 540], [0, 540]], '#e2cf9e');
  P(ctx, [[0, 504], [220, 488], [460, 500], [590, 490], [590, 540], [0, 540]], '#d4bd84');
  for (let i = 0; i < 60; i++) C(ctx, rand() * 590, 478 + rand() * 56, rand() * 2.4 + 0.8, 'rgba(160,130,80,0.5)');
  // shells + pebbles
  for (const [x, y, col] of [[196, 512, '#f2c4ce'], [330, 524, '#f7e3c2'], [508, 516, '#e8a0b0'], [64, 526, '#f7e3c2']]) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, 13, 9, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
    for (let i = -2; i <= 2; i++) L(ctx, x, y, x + i * 6, y - 8, 'rgba(170,120,110,0.6)', 1.6);
  }
  // seaweed (right one carries a flower, diff 524,394)
  const seaweed = (x, h, col, flower) => {
    for (let s = -1; s <= 1; s++) {
      ctx.strokeStyle = col; ctx.lineWidth = 9 - Math.abs(s) * 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + s * 13, 500);
      ctx.bezierCurveTo(x + s * 26, 500 - h * 0.4, x + s * 2, 500 - h * 0.7, x + s * 16, 500 - h);
      ctx.stroke();
    }
    if (flower) {
      for (let p = 0; p < 6; p++) {
        const a = (p / 6) * Math.PI * 2;
        E(ctx, 524 + Math.cos(a) * 10, 394 + Math.sin(a) * 10, 8, 5.4, '#f28ab0', a);
      }
      C(ctx, 524, 394, 6, '#ffd76a');
    }
  };
  seaweed(524, 118, '#2e8a5e', !v.has('seaweed-flower'));
  seaweed(38, 92, '#277a52', false);
  seaweed(262, 64, '#2e8a5e', false);
  // coral fans + branches (left coral changes colour, diff 72,332)
  const coral = (x, y, s, col, tip) => {
    ctx.strokeStyle = col; ctx.lineCap = 'round';
    const branch = (bx, by, ang, len, w, depth) => {
      const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
      ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(ex, ey); ctx.stroke();
      C(ctx, ex, ey, w * 0.62, tip);
      if (depth > 0) {
        branch(ex, ey, ang - 0.5, len * 0.72, w * 0.72, depth - 1);
        branch(ex, ey, ang + 0.45, len * 0.72, w * 0.72, depth - 1);
      }
    };
    branch(x, y, -Math.PI / 2, 44 * s, 13 * s, 3);
    branch(x - 22 * s, y, -Math.PI / 2 - 0.4, 34 * s, 10 * s, 2);
    branch(x + 22 * s, y, -Math.PI / 2 + 0.4, 34 * s, 10 * s, 2);
  };
  coral(72, 430, 1.15, v.has('coral-color') ? '#3a9ab5' : '#f2708a', v.has('coral-color') ? '#a8e6da' : '#ffc4d2');
  coral(486, 452, 0.8, '#f28a5e', '#ffd2ae');
  // anemone + clownfish, bottom left-centre
  for (let i = 0; i < 14; i++) {
    const a = Math.PI + (i / 13) * Math.PI;
    ctx.strokeStyle = '#b57edc'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(212, 492);
    ctx.quadraticCurveTo(212 + Math.cos(a) * 26, 492 + Math.sin(a) * 26, 212 + Math.cos(a) * 34, 492 + Math.sin(a) * 34 - 8);
    ctx.stroke();
    C(ctx, 212 + Math.cos(a) * 34, 484 + Math.sin(a) * 34, 3.6, '#e2c4f7');
  }
  // fish
  const fish = (x, y, s, col, stripe, flip = 1) => {
    E(ctx, x, y, 26 * s, 14 * s, col);
    P(ctx, [[x - flip * 22 * s, y], [x - flip * 40 * s, y - 14 * s], [x - flip * 40 * s, y + 14 * s]], col);
    P(ctx, [[x - flip * 2 * s, y - 12 * s], [x + flip * 10 * s, y - 22 * s], [x + flip * 14 * s, y - 10 * s]], col);
    ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, 26 * s, 14 * s, 0, 0, Math.PI * 2); ctx.clip();
    R(ctx, x + flip * 6 * s - 4 * s, y - 15 * s, 8 * s, 30 * s, stripe);
    R(ctx, x - flip * 12 * s - 3 * s, y - 15 * s, 6 * s, 30 * s, stripe);
    ctx.restore();
    C(ctx, x + flip * 15 * s, y - 3 * s, 3.4 * s, '#fff');
    C(ctx, x + flip * 16 * s, y - 3 * s, 1.9 * s, '#1c2c3c');
  };
  // school, top left — the lead fish can change colour (diff 128,128)
  fish(128, 128, 1.05, v.has('fish-color') ? '#8a5ac9' : '#f28a3a', '#fff3e0');
  fish(72, 92, 0.8, '#f2b13a', '#fff3e0');
  fish(196, 96, 0.85, '#f28a3a', '#fff3e0');
  fish(88, 168, 0.72, '#e86a8a', '#ffe3ee');
  fish(188, 166, 0.66, '#f2b13a', '#fff3e0');
  fish(452, 268, 0.8, '#3a9ab5', '#d8f2f7', -1);
  fish(508, 306, 0.62, '#7fd1c0', '#eafff7', -1);
  fish(212, 466, 0.62, '#f28a3a', '#fff3e0');
  // jellyfish (right one can vanish, diff 478,150)
  const jelly = (x, y, s, col) => {
    glow(ctx, x, y, 44 * s, 'rgba(240,180,230,0.35)');
    ctx.fillStyle = col; ctx.beginPath();
    ctx.ellipse(x, y, 30 * s, 24 * s, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
    E(ctx, x - 10 * s, y - 12 * s, 10 * s, 6 * s, 'rgba(255,255,255,0.55)', -0.5);
    for (let i = -2; i <= 2; i++) {
      ctx.strokeStyle = col; ctx.lineWidth = 4.4 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + i * 11 * s, y + 2);
      ctx.bezierCurveTo(x + i * 11 * s - 8 * s, y + 26 * s, x + i * 11 * s + 8 * s, y + 44 * s, x + i * 11 * s, y + 66 * s);
      ctx.stroke();
    }
    C(ctx, x - 8 * s, y - 4 * s, 2.6 * s, '#5e3a63'); C(ctx, x + 8 * s, y - 4 * s, 2.6 * s, '#5e3a63');
  };
  if (!v.has('jelly-missing')) jelly(478, 150, 1.05, 'rgba(242,160,205,0.92)');
  jelly(352, 96, 0.72, 'rgba(160,200,250,0.9)');
  // turtle, centre (a shell spot can vanish, diff 295,254)
  const tx = 295, ty = 262;
  E(ctx, tx - 66, ty + 26, 30, 13, '#5a9a6e', 0.65);
  E(ctx, tx + 62, ty + 30, 30, 13, '#5a9a6e', -0.65);
  E(ctx, tx - 58, ty - 30, 26, 11, '#6eaa7e', -0.6);
  E(ctx, tx + 58, ty - 32, 26, 11, '#6eaa7e', 0.6);
  C(ctx, tx - 96, ty - 6, 19, '#7ab88a');
  E(ctx, tx - 104, ty + 2, 10, 7, '#93c9a2');
  C(ctx, tx - 100, ty - 12, 3.6, '#1c2c22');
  E(ctx, tx - 88, ty + 4, 5, 3.4, 'rgba(242,160,160,0.7)');
  E(ctx, tx, ty, 78, 56, '#4a8a5e');
  E(ctx, tx, ty - 4, 68, 47, '#5a9a6e');
  const scutes = [[0, -8, 30, 24], [-42, -20, 22, 17], [42, -20, 22, 17], [-44, 16, 21, 16], [44, 16, 21, 16], [0, 26, 24, 15]];
  for (const [sx, sy, rx, ry] of scutes) {
    E(ctx, tx + sx, ty + sy, rx, ry, '#6eaa7e');
    ctx.strokeStyle = 'rgba(38,84,52,0.65)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(tx + sx, ty + sy, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // the big golden spot at the shell centre
  if (!v.has('turtle-spot')) {
    star(ctx, tx, ty - 8, 17, '#ffd76a');
    C(ctx, tx, ty - 8, 5, '#f2b13a');
  }
  E(ctx, tx - 30, ty - 34, 26, 10, 'rgba(255,255,255,0.28)', -0.3);
  // bubbles (extra cluster by the turtle in the twin, diff 188,302)
  const bubble = (x, y, r) => {
    ctx.strokeStyle = 'rgba(220,245,255,0.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    E(ctx, x - r * 0.35, y - r * 0.35, r * 0.28, r * 0.18, 'rgba(255,255,255,0.85)', -0.6);
  };
  bubble(168, 238, 8); bubble(182, 212, 6); bubble(160, 188, 5);
  bubble(430, 180, 7); bubble(444, 154, 5);
  if (v.has('extra-bubbles')) {
    bubble(176, 318, 11); bubble(198, 296, 8); bubble(184, 272, 6.5); bubble(206, 322, 6);
  }
  // treasure chest (a gem can appear, diff 406,450)
  const chx = 406, chy = 462;
  E(ctx, chx, chy + 34, 62, 10, 'rgba(90,70,40,0.35)');
  RR(ctx, chx - 52, chy - 6, 104, 42, 6, '#7a5238');
  for (let i = 0; i < 4; i++) L(ctx, chx - 48 + i * 32, chy - 4, chx - 48 + i * 32, chy + 34, 'rgba(50,30,16,0.5)', 3);
  ctx.fillStyle = '#8a6242'; ctx.beginPath();
  ctx.ellipse(chx, chy - 6, 52, 30, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
  R(ctx, chx - 52, chy - 12, 104, 9, '#5e4028');
  R(ctx, chx - 8, chy - 34, 16, 70, '#c9a86a');
  RR(ctx, chx - 11, chy - 4, 22, 24, 4, '#e8c97a');
  C(ctx, chx, chy + 6, 5, '#7a5a20'); R(ctx, chx - 2, chy + 8, 4, 8, '#7a5a20');
  for (let i = 0; i < 8; i++) C(ctx, chx - 58 + i * 15 + (i % 3) * 4, chy + 40 + (i % 2) * 6, 7, '#ffd76a');
  if (v.has('chest-gem')) {
    glow(ctx, chx, chy - 12, 40, 'rgba(140,240,220,0.7)');
    P(ctx, [[chx, chy - 34], [chx + 17, chy - 14], [chx, chy + 8], [chx - 17, chy - 14]], '#2ad4b8');
    P(ctx, [[chx, chy - 34], [chx + 17, chy - 14], [chx - 17, chy - 14]], '#8af2dd');
    L(ctx, chx, chy - 34, chx, chy + 8, 'rgba(20,120,105,0.6)', 2);
    star(ctx, chx + 22, chy - 30, 7, '#d8fff4');
  }
  // starfish (can change colour, diff 108,478)
  const starfish = (x, y, r, col) => {
    star(ctx, x, y, r, col, -Math.PI / 2 + 0.3);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + 0.3 + (i / 5) * Math.PI * 2;
      C(ctx, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, 3, 'rgba(255,255,255,0.65)');
    }
    C(ctx, x, y, 4.4, 'rgba(255,255,255,0.65)');
    C(ctx, x - 4, y - 2, 2, '#5e3a2c'); C(ctx, x + 4, y - 2, 2, '#5e3a2c');
  };
  starfish(108, 478, 27, v.has('starfish-color') ? '#f270b8' : '#f28a3a');
  starfish(298, 502, 18, '#b57edc');
  // crab, bottom right
  const cbx = 540, cby = 500;
  E(ctx, cbx, cby, 24, 15, '#e86a5e');
  C(ctx, cbx - 30, cby - 16, 11, '#e86a5e'); C(ctx, cbx + 30, cby - 16, 11, '#e86a5e');
  P(ctx, [[cbx - 38, cby - 22], [cbx - 26, cby - 30], [cbx - 24, cby - 18]], '#f7e3c2');
  P(ctx, [[cbx + 38, cby - 22], [cbx + 26, cby - 30], [cbx + 24, cby - 18]], '#f7e3c2');
  L(ctx, cbx - 7, cby - 12, cbx - 9, cby - 24, '#c94f42', 3.4);
  L(ctx, cbx + 7, cby - 12, cbx + 9, cby - 24, '#c94f42', 3.4);
  C(ctx, cbx - 9, cby - 26, 4.6, '#fff'); C(ctx, cbx + 9, cby - 26, 4.6, '#fff');
  C(ctx, cbx - 9, cby - 26, 2.2, '#33241c'); C(ctx, cbx + 9, cby - 26, 2.2, '#33241c');
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    L(ctx, cbx + s * 20, cby + 6 + i * 4, cbx + s * (36 + i * 4), cby + 14 + i * 5, '#c94f42', 3.6);
  }
  vignette(ctx);
}

const PAINTERS = {
  harbor: paintHarbor,
  market: paintMarket,
  forest: paintForest,
  observatory: paintObservatory,
  bakery: paintBakery,
  reef: paintReef,
};

// Paint one panel. `variant` is a Set of difference ids to apply (empty for
// the original). Caller sets up translate/scale/clip; local space 590x540.
export function paintScene(ctx, sceneId, variant = new Set()) {
  const scene = sceneById(sceneId);
  PAINTERS[scene.id](ctx, variant);
}
