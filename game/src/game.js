// Controller: clicks on the room, panels for the three locks, inventory, hints.
import { drawRoom, HOTSPOTS } from './room.js';
import {
  newState, give, locksOpened, hintFor, ITEM_INFO, NOTES,
  SAFE_CODE, CABINET, DOOR_ORDER, SYMBOLS,
} from './puzzles.js';
import * as snd from './audio.js';

const canvas = document.getElementById('room');
const ctx = canvas.getContext('2d');
const noteEl = document.getElementById('note');
const panelEl = document.getElementById('panel');
const itemsEl = document.getElementById('items');
const toastEl = document.getElementById('toast');
const timerEl = document.getElementById('timer');
const locksEl = document.getElementById('locks');
const s = newState();
let toastTimer = 0;
let soundOn = true;

function toast(msg, ms = 3400) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), ms);
}
function showNote(html) {
  noteEl.innerHTML = html + '<div style="text-align:right;font-style:italic;font-size:12px;margin-top:8px">click to put it down</div>';
  noteEl.classList.remove('hidden');
}
noteEl.addEventListener('click', () => { noteEl.classList.add('hidden'); snd.click(); });

function renderInventory() {
  itemsEl.innerHTML = '';
  const slots = Math.max(4, s.items.length);
  for (let i = 0; i < slots; i++) {
    const item = s.items[i];
    const b = document.createElement('button');
    b.type = 'button';
    if (!item) {
      b.className = 'item empty';
      b.innerHTML = '·<small>empty pocket</small>';
    } else {
      b.className = 'item' + (s.selected === item ? ' sel' : '');
      b.innerHTML = `${ITEM_INFO[item].name}<small>${ITEM_INFO[item].sub}</small>`;
      b.addEventListener('click', () => {
        s.selected = s.selected === item ? null : item;
        snd.click();
        if (item === 'page') showNote(NOTES.logbook);
        if (item === 'lens') showNote('Through the lens, the winter chart resolves: three constellations circled in the keeper’s hand — <b>a gull, a hook, a lantern</b>, in that order.');
        renderInventory();
      });
    }
    itemsEl.appendChild(b);
  }
  locksEl.innerHTML = '';
  const open = locksOpened(s);
  for (let i = 0; i < 3; i++) {
    const d = document.createElement('div');
    d.className = 'lockpip' + (i < open ? ' open' : '');
    d.textContent = i < open ? '⚿' : '⚷';
    d.title = `lock ${['I', 'II', 'III'][i]} ${i < open ? 'open' : 'shut'}`;
    locksEl.appendChild(d);
  }
}

function closePanel() { panelEl.classList.add('hidden'); panelEl.innerHTML = ''; }

function openKeypad() {
  let entry = '';
  panelEl.innerHTML = `<h2>BRASS SAFE</h2><p>three digits, counted from the sky</p>
    <div class="display">_ _ _</div><div class="pad"></div>
    <button class="close" type="button">step back</button>`;
  panelEl.classList.remove('hidden');
  const disp = panelEl.querySelector('.display');
  const pad = panelEl.querySelector('.pad');
  const draw = () => { disp.textContent = (entry + '___').slice(0, 3).split('').join(' '); };
  for (const key of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '↵']) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = key;
    b.addEventListener('click', () => {
      if (key === '⌫') { entry = entry.slice(0, -1); snd.click(); }
      else if (key === '↵') return submit();
      else if (entry.length < 3) { entry += key; snd.keyBeep(Number(key)); }
      draw();
      if (entry.length === 3) setTimeout(submit, 260);
    });
    pad.appendChild(b);
  }
  panelEl.querySelector('.close').addEventListener('click', closePanel);
  function submit() {
    if (entry === SAFE_CODE) {
      s.safeOpen = true;
      give(s, 'key'); give(s, 'lens');
      closePanel(); snd.unlock(); renderInventory();
      showNote(NOTES.chart + '<br><br>Inside: an <b>iron key</b> and a <b>glass lens</b>, taken.');
      toast('Lock II opens — the safe gives up its key.');
    } else {
      snd.denied(); entry = ''; draw();
      toast('The safe clicks, unconvinced. Count again: gull, hook, lantern.');
    }
  }
  draw();
}

function dialPanel(title, sub, dials, onSolve) {
  // dials: [{label, glyph, max, value}] — click a wheel to turn it
  panelEl.innerHTML = `<h2>${title}</h2><p>${sub}</p><div class="dialwrap"></div>
    <button class="close" type="button">step back</button>`;
  panelEl.classList.remove('hidden');
  const wrap = panelEl.querySelector('.dialwrap');
  dials.forEach((d, i) => {
    const box = document.createElement('div');
    box.className = 'dial';
    box.innerHTML = `<div class="wheel" role="button" aria-label="${d.label}"></div>
      <div class="val"></div><small>${d.label}</small>`;
    const wheel = box.querySelector('.wheel');
    const val = box.querySelector('.val');
    const paint = () => {
      wheel.style.transform = `rotate(${d.value * (360 / d.max)}deg)`;
      val.textContent = d.glyph ? d.glyph(d.value) : d.value;
    };
    wheel.addEventListener('click', (ev) => {
      d.value = (d.value + (ev.shiftKey ? d.max - 1 : 1)) % d.max;
      snd.dialTick(); paint();
      if (onSolve(dials.map(x => x.value))) { /* solved inside */ }
    });
    paint();
    wrap.appendChild(box);
    void i;
  });
  panelEl.querySelector('.close').addEventListener('click', closePanel);
}

function openCabinet() {
  const dials = [
    { label: 'moon ☾', max: 10, value: 0 },
    { label: 'tide ≈', max: 10, value: 0 },
  ];
  dialPanel('TIDE CABINET', 'two dials — the logbook named this night', dials, ([moon, tide]) => {
    if (moon === CABINET.moon && tide === CABINET.tide) {
      s.cabinetOpen = true;
      give(s, 'crank');
      closePanel(); snd.unlock(); renderInventory();
      toast('Lock I opens — a brass crank, oiled and ready.');
      return true;
    }
    return false;
  });
}

const GLYPH = { star: '★ star', moon: '☾ moon', tide: '≈ tide', gull: '⌒ gull' };
function openDoorDials() {
  const dials = [0, 1, 2].map(i => ({
    label: ['first', 'second', 'third'][i], max: SYMBOLS.length, value: 0,
    glyph: v => GLYPH[SYMBOLS[v]],
  }));
  dialPanel('IRON DOOR', 'speak the sea’s order: tide, star, moon', dials, (vals) => {
    if (vals.map(v => SYMBOLS[v]).join() === DOOR_ORDER.join()) {
      s.escaped = true;
      closePanel(); snd.creak(); snd.winChime(); renderInventory();
      const mins = Math.max(0, Math.floor((Date.now() - s.startedAt) / 60000));
      const secs = Math.floor(((Date.now() - s.startedAt) / 1000) % 60);
      toast(`Lock III opens. You escaped in ${mins}:${String(secs).padStart(2, '0')}.`, 9000);
      return true;
    }
    return false;
  });
}

function examine(id) {
  s.examined.add(id);
  switch (id) {
    case 'desk': {
      if (!s.readLogbook) {
        s.readLogbook = true;
        give(s, 'page');
        snd.pickup(); renderInventory();
        toast('Logbook page taken — it rides in your inventory.');
      }
      showNote(NOTES.logbook);
      break;
    }
    case 'window':
      showNote(s.orreryWound ? NOTES.windowLit : NOTES.windowDark);
      break;
    case 'telescope': showNote(NOTES.telescope); break;
    case 'shelves': showNote(NOTES.shelves); break;
    case 'rug': showNote(NOTES.rug); break;
    case 'lamp': showNote(NOTES.lamp); break;
    case 'orrery': {
      if (s.orreryWound) { toast('The orrery turns, and the window answers with light.'); break; }
      if (s.selected === 'crank' || s.items.includes('crank')) {
        s.orreryWound = true;
        s.lastProgressAt = Date.now(); s.hintLevel = 0;
        snd.creak(); setTimeout(() => snd.unlock(), 450);
        toast('The crank winds the orrery — constellations flare on the glass!');
        showNote(NOTES.windowLit);
      } else {
        toast('A crank socket, empty. The orrery sleeps.');
        snd.denied();
      }
      break;
    }
    case 'cabinet': {
      if (s.cabinetOpen) { toast('The tide cabinet stands open and empty.'); break; }
      openCabinet();
      break;
    }
    case 'safe': {
      if (s.safeOpen) { showNote(NOTES.chart); break; }
      openKeypad();
      break;
    }
    case 'door': {
      if (s.escaped) break;
      if (!s.doorUnlocked) {
        if (s.items.includes('key') && (s.selected === 'key' || true)) {
          s.doorUnlocked = true;
          s.lastProgressAt = Date.now();
          snd.unlock(); renderInventory();
          toast('The iron key turns. Now the door wants its order spoken.');
          openDoorDials();
        } else {
          snd.denied();
          toast('Iron, salt, and a keyhole. It wants a key first, then an order.');
        }
      } else openDoorDials();
      break;
    }
    default: break;
  }
}

canvas.addEventListener('click', (ev) => {
  snd.startAmbience();
  if (!panelEl.classList.contains('hidden')) return;
  const r = canvas.getBoundingClientRect();
  const x = (ev.clientX - r.left) * (1280 / r.width);
  const y = (ev.clientY - r.top) * (720 / r.height);
  // smallest hotspot wins, so the telescope beats the desk behind it
  const hit = HOTSPOTS
    .filter(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h)
    .sort((a, b) => a.w * a.h - b.w * b.h)[0];
  if (hit) { snd.click(); examine(hit.id); }
});
canvas.addEventListener('mousemove', (ev) => {
  const r = canvas.getBoundingClientRect();
  const x = (ev.clientX - r.left) * (1280 / r.width);
  const y = (ev.clientY - r.top) * (720 / r.height);
  canvas.style.cursor = HOTSPOTS.some(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h)
    ? 'pointer' : 'default';
});

document.getElementById('hintBtn').addEventListener('click', () => {
  const stalled = Date.now() - s.lastProgressAt > 45000;
  s.hintLevel += 1;
  toast((stalled || s.hintLevel > 1 ? 'Hint: ' : 'The room is quiet… ') + hintFor(s), 6500);
  snd.click();
});
document.getElementById('soundBtn').addEventListener('click', (ev) => {
  soundOn = !soundOn;
  snd.setSound(soundOn);
  ev.target.textContent = soundOn ? 'sound on' : 'sound off';
});
window.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') { closePanel(); noteEl.classList.add('hidden'); }
  if (ev.key.toLowerCase() === 'h') document.getElementById('hintBtn').click();
});

// Screenshot poses: ?shot=cover|keypad|dial|escape — real states of the game.
function applyShot(name) {
  if (!name) return;
  s.readLogbook = true;
  give(s, 'page');
  if (name === 'cover' || name === 'keypad' || name === 'escape') {
    s.cabinetOpen = true; give(s, 'crank'); s.orreryWound = true;
  }
  if (name === 'keypad') openKeypad();
  if (name === 'dial') openCabinet();
  if (name === 'escape') {
    s.safeOpen = true; give(s, 'key'); give(s, 'lens');
    s.doorUnlocked = true; s.escaped = true;
  }
  if (name === 'cover') toast('The orrery wakes — count the gull, the hook, the lantern.', 60000);
  renderInventory();
}
applyShot(new URLSearchParams(location.search).get('shot'));
renderInventory();
if (!new URLSearchParams(location.search).get('shot')) {
  toast('Storm took the stair. Three locks between you and dawn — click the room.', 7000);
}

const TIDE_SECONDS = 12 * 60;
function frame(now) {
  const t = now / 1000;
  drawRoom(ctx, s, t);
  const left = Math.max(0, TIDE_SECONDS - (Date.now() - s.startedAt) / 1000);
  timerEl.textContent = `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`;
  timerEl.style.color = left < 120 ? '#ff9d8a' : '';
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
