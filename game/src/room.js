// The whole room in one frame, drawn fresh every animation tick.
// Hotspot rectangles live here too so drawing and clicking never disagree.
export const HOTSPOTS = [
  { id: 'window', x: 120, y: 70, w: 330, h: 400 },
  { id: 'orrery', x: 470, y: 300, w: 150, h: 210 },
  { id: 'desk', x: 90, y: 480, w: 360, h: 150 },
  { id: 'shelves', x: 650, y: 110, w: 210, h: 240 },
  { id: 'cabinet', x: 660, y: 380, w: 190, h: 240 },
  { id: 'safe', x: 880, y: 420, w: 170, h: 200 },
  { id: 'door', x: 1085, y: 120, w: 165, h: 500 },
  { id: 'rug', x: 430, y: 590, w: 330, h: 80 },
  { id: 'lamp', x: 520, y: 60, w: 90, h: 150 },
  { id: 'telescope', x: 250, y: 380, w: 190, h: 150 },
];

const CONSTELLATIONS = [
  { name: 'GULL', pts: [[0, 0], [26, -14], [52, 0], [78, -20]] },          // 4
  { name: 'HOOK', pts: [[0, 0]] },                                        // 1
  { name: 'LANTERN', pts: [[0, 0], [18, -22], [40, -26], [58, -10], [52, 14], [26, 24], [4, 14]] }, // 7
];

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
let seed = 7;
function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

function drawWalls(c, t) {
  c.fillStyle = grad(c, 0, 0, 0, 720, [[0, '#22314a'], [0.55, '#18253c'], [1, '#0e1728']]);
  c.fillRect(0, 0, 1280, 720);
  seed = 11;
  c.strokeStyle = 'rgba(120,150,190,0.07)'; c.lineWidth = 1;
  for (let y = 60; y < 560; y += 46) { c.beginPath(); c.moveTo(0, y); c.lineTo(1280, y); c.stroke(); }
  for (let i = 0; i < 90; i++) {
    c.fillStyle = `rgba(0,0,0,${0.05 + rnd() * 0.12})`;
    c.beginPath(); c.ellipse(rnd() * 1280, rnd() * 540, 20 + rnd() * 90, 8 + rnd() * 30, 0, 0, 7); c.fill();
  }
  // wainscot + floor
  c.fillStyle = '#101c2e'; c.fillRect(0, 540, 1280, 26);
  c.fillStyle = grad(c, 0, 566, 0, 720, [[0, '#3a2c1c'], [1, '#191007']]);
  c.fillRect(0, 566, 1280, 154);
  c.strokeStyle = 'rgba(0,0,0,0.55)';
  for (let i = -6; i < 22; i++) {
    c.beginPath(); c.moveTo(640 + (i - 8) * 46, 566); c.lineTo(640 + (i - 8) * 120, 720); c.stroke();
  }
  for (const y of [592, 626, 668]) { c.beginPath(); c.moveTo(0, y); c.lineTo(1280, y); c.stroke(); }
  // rising water sheen on the floor
  const rise = Math.min(1, t / 720);
  c.fillStyle = `rgba(70,130,170,${0.10 + rise * 0.16})`;
  c.fillRect(0, 720 - 26 - rise * 60, 1280, 26 + rise * 60);
  c.fillStyle = 'rgba(190,225,255,0.20)';
  for (let i = 0; i < 26; i++) {
    const y = 700 - ((i * 37 + Math.floor(t * 8)) % 70);
    c.fillRect((i * 173) % 1280, y, 34 + (i % 5) * 12, 2);
  }
}

function drawWindow(c, s, t) {
  const x = 120, y = 70, w = 330, h = 400;
  c.save();
  rr(c, x, y, w, h, 90); c.clip();
  c.fillStyle = grad(c, 0, y, 0, y + h, [[0, '#0a1830'], [0.6, '#10294a'], [1, '#1a3a5c']]);
  c.fillRect(x, y, w, h);
  seed = 42;
  for (let i = 0; i < 130; i++) {
    const sx = x + rnd() * w, sy = y + rnd() * (h - 130);
    c.fillStyle = `rgba(230,240,255,${0.25 + rnd() * 0.7})`;
    c.fillRect(sx, sy, rnd() > 0.9 ? 2.4 : 1.3, rnd() > 0.9 ? 2.4 : 1.3);
  }
  // moon + sea
  const mg = c.createRadialGradient(x + 262, y + 78, 4, x + 262, y + 78, 70);
  mg.addColorStop(0, 'rgba(255,246,214,0.95)'); mg.addColorStop(0.25, 'rgba(255,240,200,0.35)'); mg.addColorStop(1, 'rgba(255,240,200,0)');
  c.fillStyle = mg; c.fillRect(x + 180, y, 170, 170);
  c.fillStyle = '#f7ecc8'; c.beginPath(); c.arc(x + 262, y + 78, 26, 0, 7); c.fill();
  c.fillStyle = '#0d2038'; c.beginPath(); c.arc(x + 250, y + 68, 22, 0, 7); c.fill();
  c.fillStyle = grad(c, 0, y + h - 120, 0, y + h, [[0, '#14324f'], [1, '#081728']]);
  c.fillRect(x, y + h - 120, w, 120);
  c.strokeStyle = 'rgba(190,225,255,0.5)'; c.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const wy = y + h - 108 + i * 9, off = Math.sin(t * 1.4 + i) * 14;
    c.beginPath(); c.moveTo(x + 30 + off + (i % 3) * 60, wy); c.lineTo(x + 110 + off + (i % 3) * 60, wy); c.stroke();
  }
  // constellations — the clue in plain sight
  const origins = [[x + 46, y + 120], [x + 190, y + 96], [x + 120, y + 205]];
  CONSTELLATIONS.forEach((con, ci) => {
    const [ox, oy] = origins[ci];
    const lit = s.orreryWound;
    if (lit) {
      c.strokeStyle = 'rgba(255,217,138,0.75)'; c.lineWidth = 1.6;
      c.beginPath();
      con.pts.forEach(([px, py], i) => i ? c.lineTo(ox + px, oy + py) : c.moveTo(ox + px, oy + py));
      if (con.pts.length > 2) c.closePath();
      c.stroke();
    }
    for (const [px, py] of con.pts) {
      const tw = 0.75 + 0.25 * Math.sin(t * 3 + px);
      c.fillStyle = lit ? `rgba(255,233,168,${tw})` : 'rgba(200,220,245,0.55)';
      const r = lit ? 4.6 : 2.4;
      c.beginPath(); c.arc(ox + px, oy + py, r, 0, 7); c.fill();
      if (lit) { c.fillStyle = 'rgba(255,217,138,0.18)'; c.beginPath(); c.arc(ox + px, oy + py, 11, 0, 7); c.fill(); }
    }
    if (lit) {
      c.fillStyle = '#ffd98a'; c.font = 'italic 15px Georgia'; c.textAlign = 'center';
      c.fillText(con.name, ox + 30, oy + 44);
    }
  });
  c.restore();
  // frame + mullions
  c.strokeStyle = '#4a3820'; c.lineWidth = 14; rr(c, x, y, w, h, 90); c.stroke();
  c.strokeStyle = '#5d482a'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(x + w / 2, y + 6); c.lineTo(x + w / 2, y + h - 6); c.stroke();
  c.beginPath(); c.moveTo(x + 6, y + h * 0.52); c.lineTo(x + w - 6, y + h * 0.52); c.stroke();
  c.fillStyle = '#33260f'; c.fillRect(x - 14, y + h - 2, w + 28, 16);
}

function drawDesk(c, s, t) {
  c.fillStyle = grad(c, 0, 500, 0, 640, [[0, '#5a4126'], [1, '#2e2010']]);
  rr(c, 90, 512, 360, 26, 5); c.fill();
  c.fillRect(108, 538, 26, 96); c.fillRect(406, 538, 26, 96);
  c.fillStyle = '#241806'; rr(c, 150, 544, 240, 44, 4); c.fill();
  c.fillStyle = '#c9a45c'; c.beginPath(); c.arc(270, 566, 6, 0, 7); c.fill();
  // open logbook
  c.save(); c.translate(215, 505); c.rotate(-0.04);
  c.fillStyle = '#e9dcba'; rr(c, -78, -16, 156, 30, 3); c.fill();
  c.strokeStyle = '#b39b62'; c.beginPath(); c.moveTo(0, -16); c.lineTo(0, 14); c.stroke();
  c.strokeStyle = 'rgba(90,70,40,0.75)'; c.lineWidth = 1.4;
  for (let i = 0; i < 4; i++) {
    c.beginPath(); c.moveTo(-68, -8 + i * 6); c.lineTo(-10, -8 + i * 6); c.stroke();
    c.beginPath(); c.moveTo(10, -8 + i * 6); c.lineTo(66, -8 + i * 6); c.stroke();
  }
  c.restore();
  if (!s.readLogbook) {
    const p = 0.55 + 0.45 * Math.sin(t * 2.6);
    c.fillStyle = `rgba(255,217,138,${p})`; c.font = '20px Georgia'; c.textAlign = 'center';
    c.fillText('✦', 215, 472);
  }
  // candle + inkwell + charts
  c.fillStyle = '#e8e0cc'; c.fillRect(372, 478, 12, 34);
  const fl = Math.sin(t * 9) * 2;
  const fg = c.createRadialGradient(378 + fl, 468, 1, 378, 468, 42);
  fg.addColorStop(0, 'rgba(255,220,150,0.95)'); fg.addColorStop(1, 'rgba(255,180,80,0)');
  c.fillStyle = fg; c.fillRect(330, 420, 96, 96);
  c.fillStyle = '#ffd98a'; c.beginPath(); c.ellipse(378 + fl, 468, 4, 8, 0, 0, 7); c.fill();
  c.fillStyle = '#d9c9a0'; rr(c, 118, 492, 62, 20, 3); c.fill();
  c.strokeStyle = '#8a6f3c'; c.strokeRect(124, 497, 50, 10);
}

function drawOrrery(c, s, t) {
  const cx = 545, cy = 400;
  c.fillStyle = grad(c, 0, 470, 0, 630, [[0, '#4a3820'], [1, '#211607']]);
  c.fillRect(cx - 58, 486, 116, 18); c.fillRect(cx - 14, 504, 28, 118); c.fillRect(cx - 52, 618, 104, 14);
  c.strokeStyle = '#c9a45c'; c.lineWidth = 3;
  const spin = s.orreryWound ? t * 0.55 : 0.7;
  for (let i = 0; i < 3; i++) {
    const r = 34 + i * 26;
    c.strokeStyle = `rgba(201,164,92,${0.85 - i * 0.18})`;
    c.beginPath(); c.ellipse(cx, cy, r, r * 0.42, -0.22, 0, 7); c.stroke();
    const a = spin * (1.25 - i * 0.28) + i * 2.1;
    const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r * 0.42;
    c.fillStyle = ['#ffd98a', '#9fc4e8', '#e8a37c'][i];
    c.beginPath(); c.arc(px, py - 6, 8 - i, 0, 7); c.fill();
    c.strokeStyle = 'rgba(201,164,92,0.6)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(cx, cy - 4); c.lineTo(px, py - 6); c.stroke();
  }
  const sg = c.createRadialGradient(cx, cy - 8, 2, cx, cy - 8, 46);
  sg.addColorStop(0, s.orreryWound ? 'rgba(255,240,190,1)' : 'rgba(255,230,170,0.75)');
  sg.addColorStop(1, 'rgba(255,200,100,0)');
  c.fillStyle = sg; c.fillRect(cx - 48, cy - 56, 96, 96);
  c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(cx, cy - 8, 13, 0, 7); c.fill();
  // crank socket
  c.strokeStyle = '#8a6f3c'; c.lineWidth = 4;
  c.beginPath(); c.arc(cx + 66, cy + 92, 13, 0, 7); c.stroke();
  if (s.orreryWound) {
    c.beginPath(); c.moveTo(cx + 66, cy + 92);
    c.lineTo(cx + 66 + Math.cos(t * 2.4) * 26, cy + 92 + Math.sin(t * 2.4) * 26); c.stroke();
    c.fillStyle = '#5a4126'; c.beginPath();
    c.arc(cx + 66 + Math.cos(t * 2.4) * 30, cy + 92 + Math.sin(t * 2.4) * 30, 7, 0, 7); c.fill();
  }
  c.fillStyle = '#9fb4c8'; c.font = 'italic 13px Georgia'; c.textAlign = 'center';
  c.fillText('the orrery', cx, 652);
}

function drawShelves(c) {
  c.fillStyle = '#33260f';
  for (const y of [196, 268, 340]) c.fillRect(650, y, 210, 10);
  seed = 99;
  const cols = ['#7fae8e', '#a8c4de', '#d9b26a', '#b07a6a', '#8e9fc4', '#c4d9a8'];
  for (const y of [196, 268, 340]) {
    let x = 662;
    while (x < 826) {
      const w = 16 + rnd() * 18, h = 30 + rnd() * 34;
      c.fillStyle = cols[Math.floor(rnd() * cols.length)];
      c.globalAlpha = 0.82; rr(c, x, y - h, w, h, 4); c.fill(); c.globalAlpha = 1;
      c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x + 3, y - h + 5, 3, h - 12);
      x += w + 8 + rnd() * 14;
    }
  }
  // framed star chart — plain sight, too small to read without the lens
  c.fillStyle = '#e3d0a2'; rr(c, 676, 96, 158, 86, 3); c.fill();
  c.strokeStyle = '#8a6f3c'; c.lineWidth = 4; rr(c, 676, 96, 158, 86, 3); c.stroke();
  seed = 5; c.fillStyle = '#3a4a63';
  for (let i = 0; i < 34; i++) { c.beginPath(); c.arc(686 + rnd() * 138, 106 + rnd() * 58, 1.7, 0, 7); c.fill(); }
  c.fillStyle = '#5a4126'; c.font = 'italic 12px Georgia'; c.textAlign = 'center';
  c.fillText('chart of the winter sky', 755, 176);
}

function drawCabinet(c, s) {
  const x = 660, y = 380, w = 190, h = 240;
  c.fillStyle = grad(c, x, y, x + w, y, [[0, '#4f3a20'], [0.5, '#654a2a'], [1, '#3c2b15']]);
  rr(c, x, y, w, h, 6); c.fill();
  c.strokeStyle = '#241806'; c.lineWidth = 3; rr(c, x + 12, y + 12, w - 24, h - 24, 4); c.stroke();
  if (s.cabinetOpen) {
    c.fillStyle = '#160f04'; rr(c, x + 16, y + 16, w - 32, h - 32, 4); c.fill();
    c.fillStyle = '#d9c9a0'; c.font = 'italic 14px Georgia'; c.textAlign = 'center';
    c.fillText('empty, but for salt', x + w / 2, y + h / 2 + 40);
    c.save(); c.translate(x + w - 8, y + 10); c.transform(0.18, 0.03, 0, 1, 0, 0);
    c.fillStyle = '#5a4126'; rr(c, 0, 0, w - 24, h - 20, 5); c.fill(); c.restore();
  } else {
    // two tide dials on the face
    for (const [dx, label] of [[x + 52, 'MOON'], [x + 138, 'TIDE']]) {
      c.fillStyle = '#1a2639'; c.beginPath(); c.arc(dx, y + 92, 34, 0, 7); c.fill();
      c.strokeStyle = '#c9a45c'; c.lineWidth = 3; c.beginPath(); c.arc(dx, y + 92, 34, 0, 7); c.stroke();
      c.fillStyle = '#ffd98a'; c.font = '20px Georgia'; c.textAlign = 'center';
      c.fillText(label === 'MOON' ? '☾' : '≈', dx, y + 100);
      c.fillStyle = '#9fb4c8'; c.font = '11px Georgia'; c.fillText(label, dx, y + 148);
    }
    c.fillStyle = '#c9a45c'; rr(c, x + w / 2 - 26, y + 176, 52, 30, 5); c.fill();
    c.fillStyle = '#241806'; c.beginPath(); c.arc(x + w / 2, y + 188, 6, 0, 7); c.fill();
    c.fillRect(x + w / 2 - 2.5, y + 188, 5, 12);
  }
  c.fillStyle = '#9fb4c8'; c.font = 'italic 13px Georgia'; c.textAlign = 'center';
  c.fillText('tide cabinet · lock I', x + w / 2, y - 8);
}

function drawSafe(c, s, t) {
  const x = 880, y = 420, w = 170, h = 200;
  c.fillStyle = grad(c, x, y, x + w, y + h, [[0, '#3d4c61'], [0.5, '#26344a'], [1, '#141e2e']]);
  rr(c, x, y, w, h, 12); c.fill();
  c.strokeStyle = '#8a6f3c'; c.lineWidth = 3; rr(c, x + 10, y + 10, w - 20, h - 20, 9); c.stroke();
  if (s.safeOpen) {
    c.fillStyle = '#0a0f18'; rr(c, x + 18, y + 18, w - 36, h - 36, 8); c.fill();
    c.fillStyle = '#ffd98a'; c.font = 'italic 15px Georgia'; c.textAlign = 'center';
    c.fillText('the key was here', x + w / 2, y + h / 2);
    c.save(); c.translate(x + 6, y + 8); c.transform(0.3, -0.04, 0, 1, 0, 0);
    c.fillStyle = '#2c3c55'; rr(c, -w + 30, 0, w - 24, h - 16, 10); c.fill(); c.restore();
  } else {
    // keypad drawn on the safe face
    c.fillStyle = '#05080d'; rr(c, x + 38, y + 26, w - 76, 34, 5); c.fill();
    c.fillStyle = '#7ee2a8'; c.font = '22px Georgia'; c.textAlign = 'center';
    c.fillText('· · ·', x + w / 2, y + 51);
    for (let r = 0; r < 3; r++) for (let col = 0; col < 3; col++) {
      const bx = x + 42 + col * 34, by = y + 76 + r * 34;
      c.fillStyle = '#1a2639'; rr(c, bx, by, 26, 26, 5); c.fill();
      c.strokeStyle = '#54687e'; c.lineWidth = 1; rr(c, bx, by, 26, 26, 5); c.stroke();
      c.fillStyle = '#e8dcc0'; c.font = '14px Georgia';
      c.fillText(String(r * 3 + col + 1), bx + 13, by + 18);
    }
    const p = 0.5 + 0.5 * Math.sin(t * 2.2);
    c.fillStyle = s.orreryWound ? `rgba(126,226,168,${0.4 + p * 0.6})` : 'rgba(226,120,110,0.8)';
    c.beginPath(); c.arc(x + w - 28, y + 34, 5, 0, 7); c.fill();
  }
  c.fillStyle = '#9fb4c8'; c.font = 'italic 13px Georgia'; c.textAlign = 'center';
  c.fillText('brass safe · lock II', x + w / 2, y - 8);
}

function drawDoor(c, s, t) {
  const x = 1085, y = 120, w = 165, h = 500;
  c.fillStyle = '#241806'; rr(c, x - 10, y - 12, w + 20, h + 12, 8); c.fill();
  if (s.escaped) {
    const g = grad(c, x, y, x + w, y + h, [[0, '#ffe9b0'], [0.55, '#ffb37c'], [1, '#7fb4d9']]);
    c.fillStyle = g; rr(c, x, y, w, h, 6); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.85)';
    c.beginPath(); c.arc(x + w / 2, y + 150, 34, 0, 7); c.fill();
    c.fillStyle = 'rgba(20,50,80,0.55)';
    for (let i = 0; i < 8; i++) c.fillRect(x + 12, y + 330 + i * 20, w - 24 - (i % 3) * 26, 5);
    c.save(); c.translate(x + w - 4, y); c.transform(0.2, 0.02, 0, 1, 0, 0);
    c.fillStyle = '#2c3c55'; rr(c, -w, 0, w, h, 6); c.fill(); c.restore();
    return;
  }
  c.fillStyle = grad(c, x, y, x + w, y, [[0, '#33445e'], [0.5, '#46586f'], [1, '#22314a']]);
  rr(c, x, y, w, h, 6); c.fill();
  c.strokeStyle = 'rgba(10,16,26,0.8)'; c.lineWidth = 3;
  for (const py of [y + 60, y + 210, y + 360]) { rr(c, x + 18, py, w - 36, 120, 6); c.stroke(); }
  seed = 31;
  for (let i = 0; i < 26; i++) {
    c.fillStyle = `rgba(160,190,215,${0.08 + rnd() * 0.16})`;
    c.beginPath(); c.arc(x + rnd() * w, y + rnd() * h, 2 + rnd() * 7, 0, 7); c.fill();
  }
  // wheel + symbol dials + keyhole
  const cx = x + w / 2, cy = y + 268;
  c.strokeStyle = '#c9a45c'; c.lineWidth = 7;
  c.beginPath(); c.arc(cx, cy, 44, 0, 7); c.stroke();
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + (s.doorUnlocked ? 0.7 : 0.15);
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * 52, cy + Math.sin(a) * 52); c.stroke();
  }
  c.fillStyle = '#8a6f3c'; c.beginPath(); c.arc(cx, cy, 13, 0, 7); c.fill();
  const glyphs = ['★', '☾', '≈'];
  glyphs.forEach((g, i) => {
    const dx = x + 36 + i * 47;
    c.fillStyle = '#141e2e'; c.beginPath(); c.arc(dx, y + 356, 19, 0, 7); c.fill();
    c.strokeStyle = s.doorUnlocked ? '#ffd98a' : '#54687e'; c.lineWidth = 2.4;
    c.beginPath(); c.arc(dx, y + 356, 19, 0, 7); c.stroke();
    c.fillStyle = '#ffe9a8'; c.font = '17px Georgia'; c.textAlign = 'center';
    c.fillText(g, dx, y + 362);
  });
  c.fillStyle = '#0a0f18'; c.beginPath(); c.arc(cx, y + 420, 9, 0, 7); c.fill();
  c.fillRect(cx - 3.5, y + 420, 7, 18);
  if (s.doorUnlocked) {
    c.fillStyle = '#ffd98a'; c.font = 'italic 14px Georgia'; c.textAlign = 'center';
    c.fillText('the key has turned…', cx, y + 468);
  }
  c.fillStyle = '#9fb4c8'; c.font = 'italic 13px Georgia'; c.textAlign = 'center';
  c.fillText('iron door · lock III', cx, y - 20);
}

function drawExtras(c, s, t) {
  // hanging lamp
  c.strokeStyle = '#241806'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(565, 0); c.lineTo(565, 92); c.stroke();
  const sway = Math.sin(t * 0.9) * 5;
  const lg = c.createRadialGradient(565 + sway, 128, 4, 565 + sway, 128, 190);
  lg.addColorStop(0, 'rgba(255,220,150,0.34)'); lg.addColorStop(1, 'rgba(255,200,110,0)');
  c.fillStyle = lg; c.fillRect(360, -60, 420, 380);
  c.fillStyle = '#8a6f3c';
  c.beginPath(); c.moveTo(565 + sway - 34, 128); c.lineTo(565 + sway + 34, 128); c.lineTo(565 + sway + 14, 92); c.lineTo(565 + sway - 14, 92); c.closePath(); c.fill();
  c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(565 + sway, 136, 11, 0, 7); c.fill();
  // telescope by the window
  c.save(); c.translate(320, 452); c.rotate(-0.5);
  c.fillStyle = grad(c, 0, -14, 0, 14, [[0, '#c9a45c'], [1, '#6d5830']]);
  rr(c, -95, -13, 190, 26, 12); c.fill();
  c.fillStyle = '#33445e'; rr(c, 78, -16, 26, 32, 5); c.fill();
  c.restore();
  c.strokeStyle = '#4a3820'; c.lineWidth = 6;
  for (const dx of [-44, 0, 44]) { c.beginPath(); c.moveTo(320, 478); c.lineTo(320 + dx, 566); c.stroke(); }
  // rug with chalk arrow
  c.fillStyle = '#4a2436'; rr(c, 430, 592, 330, 76, 10); c.fill();
  c.strokeStyle = '#c9a45c'; c.lineWidth = 2; rr(c, 444, 602, 302, 56, 8); c.stroke();
  c.strokeStyle = 'rgba(240,240,230,0.4)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(596, 634); c.lineTo(664, 626); c.stroke();
  c.beginPath(); c.moveTo(664, 626); c.lineTo(648, 619); c.moveTo(664, 626); c.lineTo(650, 634); c.stroke();
  c.fillStyle = 'rgba(201,164,92,0.5)';
  for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(478 + i * 40, 630, 5, 0, 7); c.fill(); }
  // vignette
  const v = c.createRadialGradient(640, 350, 320, 640, 360, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)');
  c.fillStyle = v; c.fillRect(0, 0, 1280, 720);
  if (s.escaped) {
    c.fillStyle = 'rgba(255,233,176,0.16)'; c.fillRect(0, 0, 1280, 720);
    c.fillStyle = '#fff6da'; c.font = '44px Georgia'; c.textAlign = 'center';
    c.shadowColor = '#000'; c.shadowBlur = 18;
    c.fillText('DAWN, AND THE STAIR HOLDS', 640, 300);
    c.font = 'italic 20px Georgia';
    c.fillText('you escaped the keeper’s room before the tide took it', 640, 340);
    c.shadowBlur = 0;
  }
}

export function drawRoom(c, s, t) {
  drawWalls(c, t);
  drawWindow(c, s, t);
  drawShelves(c);
  drawDesk(c, s, t);
  drawOrrery(c, s, t);
  drawCabinet(c, s);
  drawSafe(c, s, t);
  drawDoor(c, s, t);
  drawExtras(c, s, t);
}
