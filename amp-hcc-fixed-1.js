function toggleExpand(i) {
  const deck = document.getElementById('deck');
  const card = document.querySelector(`.card[data-i="${i}"]`);
  const was = card.classList.contains('expanded');
  document.querySelectorAll('.card').forEach((c) => c.classList.remove('expanded'));
  deck.classList.remove('expanded');

  if (!was) {
    card.classList.add('expanded');
    deck.classList.add('expanded');
  }

  setTimeout(resizeGlobe, 20);
}

const CITIES = [
  { name: 'Dubai', lat: 25.2, lng: 55.3, hub: true }, { name: 'Abu Dhabi', lat: 24.5, lng: 54.4, hub: true },
  { name: 'Riyadh', lat: 24.7, lng: 46.7, hub: true }, { name: 'Doha', lat: 25.3, lng: 51.5, hub: false },
  { name: 'Manama', lat: 26.2, lng: 50.6, hub: false }, { name: 'Kuwait City', lat: 29.4, lng: 47.9, hub: false },
  { name: 'Muscat', lat: 23.6, lng: 58.6, hub: false }, { name: 'London', lat: 51.5, lng: -0.1, hub: true },
  { name: 'New York', lat: 40.7, lng: -74.0, hub: true }, { name: 'Singapore', lat: 1.3, lng: 103.8, hub: false },
  { name: 'Paris', lat: 48.9, lng: 2.3, hub: false }, { name: 'Mumbai', lat: 19.1, lng: 72.9, hub: false },
  { name: 'Sydney', lat: -33.9, lng: 151.2, hub: false }, { name: 'Cairo', lat: 30.0, lng: 31.2, hub: false },
];

const CONNS = [[0, 7], [0, 8], [0, 9], [0, 2], [0, 11], [2, 3], [0, 4], [0, 5], [7, 6], [2, 13]];

const S = {
  rotY: 0.4,
  rotX: -0.15,
  targetRotY: 0.4,
  targetRotX: -0.15,
  drag: false,
  lastX: 0,
  lastY: 0,
  autoRotate: true,
  autoTimer: null,
  arc: CONNS.map(() => Math.random()),
};

const canvas = document.getElementById('globeCanvas');
const tooltip = document.getElementById('globeTooltip');
let ctx;
let W;
let H;
let cx;
let cy;
let R;
let DPR;

function resizeGlobe() {
  const wrap = document.getElementById('globeWrap');
  const w = wrap.offsetWidth;
  const h = wrap.offsetHeight;
  if (!w || !h) return;

  DPR = window.devicePixelRatio || 1;
  canvas.width = w * DPR;
  canvas.height = h * DPR;
  ctx = canvas.getContext('2d');
  ctx.scale(DPR, DPR);
  W = w;
  H = h;
  cx = W / 2;
  cy = H / 2;
  R = Math.min(W, H * 0.9) * 0.44;
}

function proj(lat, lng) {
  const phi = (90 - lat) * Math.PI / 180;
  const theta = (lng + 180) * Math.PI / 180;
  const x = -R * Math.sin(phi) * Math.cos(theta);
  const y = R * Math.cos(phi);
  const z = R * Math.sin(phi) * Math.sin(theta);
  const rx = x * Math.cos(S.rotY) + z * Math.sin(S.rotY);
  const rz = -x * Math.sin(S.rotY) + z * Math.cos(S.rotY);
  const ry = y * Math.cos(S.rotX) - rz * Math.sin(S.rotX);
  const rz2 = y * Math.sin(S.rotX) + rz * Math.cos(S.rotX);
  return { x: cx + rx, y: cy + ry, z: rz2, v: rz2 > -R * 0.15 };
}

function draw() {
  if (!ctx) return;
  ctx.clearRect(0, 0, W, H);

  const og = ctx.createRadialGradient(cx, cy, R * 0.72, cx, cy, R * 1.18);
  og.addColorStop(0, 'rgba(61,12,17,0)');
  og.addColorStop(0.6, 'rgba(61,12,17,0.04)');
  og.addColorStop(1, 'rgba(61,12,17,0.1)');
  ctx.fillStyle = og;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 1.18, 0, Math.PI * 2);
  ctx.fill();

  const sp = ctx.createRadialGradient(cx - R * 0.22, cy - R * 0.22, R * 0.04, cx, cy, R);
  sp.addColorStop(0, 'rgba(255,252,247,0.98)');
  sp.addColorStop(0.5, 'rgba(245,240,232,0.95)');
  sp.addColorStop(1, 'rgba(228,220,208,0.92)');
  ctx.fillStyle = sp;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.clip();

  for (let i = 1; i < 12; i += 1) {
    const lat = -90 + (180 / 12) * i;
    ctx.beginPath();
    let first = true;

    for (let j = 0; j <= 360; j += 2) {
      const p = proj(lat, j - 180);
      if (p.v) {
        first ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
        first = false;
      } else {
        first = true;
      }
    }

    ctx.strokeStyle = 'rgba(61,12,17,0.09)';
    ctx.lineWidth = 0.6;
    ctx.stroke();
  }

  for (let j = 0; j < 24; j += 1) {
    const lng = -180 + (360 / 24) * j;
    ctx.beginPath();
    let first = true;

    for (let i = 0; i <= 180; i += 2) {
      const p = proj(-90 + i, lng);
      if (p.v) {
        first ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
        first = false;
      } else {
        first = true;
      }
    }

    ctx.strokeStyle = 'rgba(61,12,17,0.09)';
    ctx.lineWidth = 0.6;
    ctx.stroke();
  }

  ctx.restore();

  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(61,12,17,0.14)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  const sh = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, 0, cx - R * 0.1, cy - R * 0.1, R * 0.65);
  sh.addColorStop(0, 'rgba(255,255,255,0.55)');
  sh.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();

  CONNS.forEach(([a, b], idx) => {
    const pA = proj(CITIES[a].lat, CITIES[a].lng);
    const pB = proj(CITIES[b].lat, CITIES[b].lng);
    if (!pA.v || !pB.v) return;

    const pg = S.arc[idx];
    const mid = { x: (pA.x + pB.x) / 2, y: (pA.y + pB.y) / 2 - R * 0.28 };
    ctx.beginPath();
    ctx.moveTo(pA.x, pA.y);
    ctx.quadraticCurveTo(mid.x, mid.y, pB.x, pB.y);
    ctx.strokeStyle = 'rgba(232,74,26,0.2)';
    ctx.lineWidth = 0.9;
    ctx.stroke();

    const t = pg;
    const ex = (1 - t) * (1 - t) * pA.x + 2 * (1 - t) * t * mid.x + t * t * pB.x;
    const ey = (1 - t) * (1 - t) * pA.y + 2 * (1 - t) * t * mid.y + t * t * pB.y;
    ctx.beginPath();
    ctx.arc(ex, ey, 2.4, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(232,74,26,${0.45 + pg * 0.55})`;
    ctx.fill();
  });

  const sorted = CITIES.map((c) => ({ ...c, p: proj(c.lat, c.lng) }));
  sorted.sort((a, b) => a.p.z - b.p.z);
  sorted.forEach((c) => {
    const p = c.p;
    if (!p.v) return;

    const sz = c.hub ? 5 : 3.5;
    const col = c.hub ? '#E84A1A' : '#F5A623';
    ctx.beginPath();
    ctx.arc(p.x, p.y, sz + 4.5, 0, Math.PI * 2);
    ctx.strokeStyle = c.hub ? 'rgba(232,74,26,0.22)' : 'rgba(245,166,35,0.2)';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(p.x, p.y, sz, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(p.x, p.y, sz, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  });
}

function loop() {
  S.rotY += (S.targetRotY - S.rotY) * 0.06;
  S.rotX += (S.targetRotX - S.rotX) * 0.06;
  if (S.autoRotate) S.targetRotY += 0.003;
  S.arc = S.arc.map((p) => (p + 0.002) % 1);
  draw();
  requestAnimationFrame(loop);
}

canvas.addEventListener('mousedown', (e) => {
  S.drag = true;
  S.lastX = e.clientX;
  S.lastY = e.clientY;
  S.autoRotate = false;
  clearTimeout(S.autoTimer);
  e.stopPropagation();
});

window.addEventListener('mouseup', () => {
  if (S.drag) {
    S.drag = false;
    S.autoTimer = setTimeout(() => {
      S.autoRotate = true;
    }, 2000);
  }
});

window.addEventListener('mousemove', (e) => {
  if (S.drag) {
    S.targetRotY += (e.clientX - S.lastX) * 0.008;
    S.targetRotX += (e.clientY - S.lastY) * 0.008;
    S.lastX = e.clientX;
    S.lastY = e.clientY;
  }

  const rect = canvas.getBoundingClientRect();
  if (!rect.width) return;

  const mx = (e.clientX - rect.left) * (W / rect.width);
  const my = (e.clientY - rect.top) * (H / rect.height);
  let hit = null;

  CITIES.forEach((c) => {
    const p = proj(c.lat, c.lng);
    if (!p.v) return;
    const dx = p.x - mx;
    const dy = p.y - my;
    if (Math.sqrt(dx * dx + dy * dy) < 14) hit = c;
  });

  if (hit) {
    tooltip.textContent = hit.name;
    tooltip.style.left = `${e.clientX + 14}px`;
    tooltip.style.top = `${e.clientY - 10}px`;
    tooltip.style.opacity = '1';
  } else {
    tooltip.style.opacity = '0';
  }
});

canvas.addEventListener('mouseleave', () => {
  tooltip.style.opacity = '0';
});

new ResizeObserver(resizeGlobe).observe(document.getElementById('globeWrap'));
resizeGlobe();
loop();
