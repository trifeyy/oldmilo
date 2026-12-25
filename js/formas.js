// Figuras que hacen los bloques. Cada una devuelve una lista de bloques: x, y, z, s (lado), t (color de arriba), d (color de los lados)
export const azar = (n) => { const v = Math.sin(n * 91.7 + 3.1) * 43758.5; return v - Math.floor(v); };
export const mezcla = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(', ')})`;
const rgb = (a) => `rgb(${a.join(', ')})`;
// los colores casi negros se aclaran para que se vean de noche
const claro = ([r, g, b]) => { const k = Math.max(0, 1 - Math.max(r, g, b) / 90); return `rgb(${Math.round(r + 56 * k)}, ${Math.round(g + 51 * k)}, ${Math.round(b + 66 * k)})`; };

// dibujo en pequeño: cada pixel es un bloque
export const pixeles = (w, h, dibuja, color = rgb) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  dibuja(x);
  const d = x.getImageData(0, 0, w, h).data, o = [];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const q = (j * w + i) * 4;
    if (d[q + 3] > 120) o.push([i - w / 2 + 0.5, h / 2 - j - 0.5, color([d[q], d[q + 1], d[q + 2]])]);
  }
  return o;
};
export const capas = (P, e, hondo, s = 0.94) => P.flatMap(([x, y, c]) => hondo.map((z) => ({ x: x * e, y: y * e, z: z * e, s: s * e, t: c })));

// cuerpo solido: color(x, y, z) dice que hay en cada hueco; solo se guardan los bloques de fuera
const solido = (w, h, d, color, e = 1, [ox, oy, oz] = [0, 0, 0], s = 0.96) => {
  const C = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= w || y >= h || z >= d ? null : color(x, y, z)), o = [];
  for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) for (let z = 0; z < d; z++) {
    const c = C(x, y, z);
    if (!c || (C(x + 1, y, z) && C(x - 1, y, z) && C(x, y + 1, z) && C(x, y - 1, z) && C(x, y, z + 1) && C(x, y, z - 1))) continue;
    o.push({ x: (x - w / 2 + 0.5 + ox) * e, y: (y - h / 2 + 0.5 + oy) * e, z: (z - d / 2 + 0.5 + oz) * e, s: s * e, t: c });
  }
  return o;
};

export const letraM = (color) => capas(pixeles(34, 34, (x) => {
  x.scale(34 / 40, 34 / 40); x.translate(-30, -32);
  x.lineWidth = 6.4; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = color;
  x.stroke(new Path2D('M36.5 61V42.5c0-3.4 4-4.6 5.9-1.8L50 52l7.6-11.3c1.9-2.8 5.9-1.6 5.9 1.8V61'));
}), 0.62, [-1, 0, 1]);

// personaje de Minecraft a partir de su skin (64x64). El gorro solo sale en Navidad
export function personaje(imagen, { gorro = false, dorado = false, bufanda = false, capa = null, e = 0.74 } = {}) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x2 = c.getContext('2d', { willReadFrequently: true });
  x2.drawImage(imagen, 0, 0);
  const D = x2.getImageData(0, 0, 64, 64).data, px = (u, v) => { const q = (v * 64 + u) * 4; return D[q + 3] > 100 ? claro([D[q], D[q + 1], D[q + 2]]) : null; };
  const fino = D[(20 * 64 + 54) * 4 + 3] < 100, o = [], sube = gorro ? -20.5 : -16;
  const caja = (w, h, d, u, v, X, Y, Z, fuera) => {
    for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) for (let z = 0; z < d; z++) {
      const F = [];
      if (z === d - 1) F.push([px(u + d + x, v + d + h - 1 - y), 0, 0, 1]);
      if (z === 0) F.push([px(u + 2 * d + w + w - 1 - x, v + d + h - 1 - y), 0, 0, -1]);
      if (x === 0) F.push([px(u + z, v + d + h - 1 - y), -1, 0, 0]);
      if (x === w - 1) F.push([px(u + d + w + d - 1 - z, v + d + h - 1 - y), 1, 0, 0]);
      const T = y === h - 1 ? px(u + d + x, v + z) : null;
      const pon = (dx, dy, dz, l, t) => o.push({ x: (X + x + 0.5 + dx * 0.55) * e, y: (Y + y + 0.5 + sube + dy * 0.55) * e, z: (Z + z + 0.5 + dz * 0.55) * e, s: (fuera ? 1.04 : 1) * e, t: t || l, d: l });
      if (fuera) { F.forEach(([k, dx, dy, dz]) => k && pon(dx, dy, dz, k)); if (T) pon(0, 1, 0, T); }
      else if (F.length || T || y === 0) pon(0, 0, 0, (F.find((q) => q[0]) || [T || '#38333f'])[0], T);
    }
  };
  const a = fino ? 3 : 4;
  caja(4, 12, 4, 0, 16, -4, 0, -2); caja(4, 12, 4, 16, 48, 0, 0, -2);
  caja(8, 12, 4, 16, 16, -4, 12, -2);
  caja(a, 12, 4, 40, 16, -4 - a, 12, -2); caja(a, 12, 4, 32, 48, 4, 12, -2);
  caja(8, 8, 8, 0, 0, -4, 24, -4); caja(8, 8, 8, 32, 0, -4, 24, -4, true);
  caja(8, 12, 4, 16, 32, -4, 12, -2, true);
  if (capa) {
    // la capa es un dibujo de 10x16 y cae un poco hacia atras
    pixeles(10, 16, (x) => x.drawImage(capa, 0, 0), claro).forEach(([x, y, c]) => o.push({ x: -x * e, y: (16 + y + sube) * e, z: (-3.1 - (8 - y) * 0.16) * e, s: e, t: c }));
  }
  if (bufanda) {
    for (let i = 0; i < 10; i++) for (let j = 0; j < 6; j++) if (i % 9 === 0 || j % 5 === 0) for (let k = 0; k < 2; k++) o.push({ x: (i - 4.5) * e, y: (22.6 + k + sube) * e, z: (j - 2.5) * e, s: 1.02 * e, t: '#e5322f', d: k ? '#e5322f' : '#c41f24' });
    for (let k = 0; k < 6; k++) for (let i = 0; i < 2; i++) o.push({ x: (1.5 + i) * e, y: (21.6 - k + sube) * e, z: 3.1 * e, s: 1.02 * e, t: k > 3 ? '#ffffff' : '#e5322f' });
  }
  if (gorro) {
    const R = dorado ? ['#ffc933', '#e0a112'] : ['#e5322f', '#c41f24'];
    for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) if (i % 9 === 0 || j % 9 === 0) for (let k = 0; k < 2; k++) o.push({ x: (i - 4.5) * e, y: (32.2 + k + sube) * e, z: (j - 4.5) * e, s: 1.02 * e, t: '#ffffff', d: '#e9edf5' });
    [8, 7, 6, 5, 4, 3, 2].forEach((n, k) => { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (!k || k === 6 || i % (n - 1) === 0 || j % (n - 1) === 0) o.push({ x: (i - n / 2 + 0.5 + k * k * 0.16) * e, y: (34.2 + k + sube) * e, z: (j - n / 2 + 0.5) * e, s: e, t: R[0], d: R[(i + j) % 2] }); });
    for (let i = 0; i < 27; i++) o.push({ x: (7.6 + i % 3) * e, y: (39.4 + (i / 9 | 0) + sube) * e, z: ((i / 3 | 0) % 3 - 1) * e, s: 1.02 * e, t: '#ffffff', d: '#e9edf5' });
  }
  return o;
}

export const aro = (colores) => [...Array(1150)].map((_, i) => {
  const a = azar(i) * 6.283, b = azar(i + 0.3) + azar(i + 0.6) - 1, r = 13.8 + b * 4.6, y = (azar(i + 0.8) - 0.5) * 1.6, s = 0.22 + azar(i + 0.1) ** 3 * 1.25, x = Math.cos(a) * r;
  return { x, y: y + x * 0.32, z: Math.sin(a) * r, s, t: colores[i % colores.length] };
});

export function ola(ac) {
  const o = [];
  for (let i = 0; i < 66; i++) for (let j = 0; j < 38; j++) {
    const k = azar(i * 38 + j), f = Math.max(0, 1 - Math.hypot((i - 32) / 34, (j - 16) / 26));
    o.push({ x: (i - 32.5) * 1.12, y: -4, z: (j - 24) * 1.12, s: 1.04, t: mezcla(ac, [20, 13, 24], 0.86 - f * 0.62 + (k - 0.5) * 0.22), d: mezcla(ac, [14, 10, 18], 0.8) });
  }
  return o;
}

export const objeto = (lamina, n) => capas(pixeles(32, 32, (x) => { x.imageSmoothingEnabled = false; x.drawImage(lamina, n * 40, 0, 32, 32, 0, 0, 32, 32); }, claro), 0.62, [-1, 0, 1]);

// reloj con la hora de verdad
export const reloj = (h, m, ac) => {
  const O = pixeles(37, 37, (x) => {
    const disco = (r, c) => { x.fillStyle = c; x.beginPath(); x.arc(18.5, 18.5, r, 0, 7); x.fill(); };
    disco(18.2, '#8a5a12'); disco(17, '#f0b93a'); disco(14.6, '#c98a1e'); disco(13.8, '#2c2937');
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r = 12; x.fillStyle = i % 3 ? '#8d8a9c' : '#ffffff'; x.fillRect(Math.round(18.5 + Math.sin(a) * r - 0.5 - (i % 3 ? 0 : 0.5)), Math.round(18.5 - Math.cos(a) * r - 0.5 - (i % 3 ? 0 : 0.5)), i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
  });
  const mano = (a, l, g, c) => pixeles(37, 37, (x) => { x.translate(18.5, 18.5); x.rotate(a); x.fillStyle = c; x.fillRect(-g / 2, -l, g, l + 2); });
  const borde = O.filter(([x, y]) => Math.hypot(x, y) > 13.9);
  return [...capas(O, 0.62, [-1, 0]), ...capas(borde, 0.62, [1, 2]), ...capas(mano((h % 12 + m / 60) * Math.PI / 6, 7.5, 2.6, '#ffffff'), 0.62, [1]), ...capas(mano(m * Math.PI / 30, 11, 1.9, ac), 0.62, [2])];
};

// ---- el setup, pieza a pieza
export const torre = (ac) => solido(11, 25, 19, (x, y, z) => {
  const borde = (x === 0 || x === 10) + (y === 0 || y === 24) + (z === 0 || z === 18) > 1;
  if (z === 18 && !borde) { const cy = [4, 12, 20].reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a)), r = Math.hypot(x - 5, y - cy); return r < 0.8 ? '#ffffff' : r > 2.6 && r < 3.7 ? ac : r < 2.6 ? '#5d5870' : '#34303e'; }
  if (x === 10 && !borde) {
    const q = Math.hypot(y - 17, z - 7);
    if (y >= 8 && y <= 10 && z >= 2 && z <= 16) return y === 9 ? (z % 5 === 0 ? ac : '#e6e9f0') : '#a9aebc';
    if (q < 3.7) return q > 2.6 ? ac : '#d7dbe6';
    if (y >= 13 && y <= 21 && (z === 13 || z === 15)) return y > 19 ? ac : '#f3f4f8';
    if (y < 5) return '#4a4656';
    return '#262a44';
  }
  return y === 24 && !borde && (x + z) % 2 ? '#2a2732' : '#4a4656';
}, 0.92);

export function pantallas(ac) {
  const e = 0.38, o = [];
  const panel = (w, h, X, Y, ang, vert) => {
    const P = pixeles(w, h, (x) => {
      x.fillStyle = '#3b3745'; x.fillRect(0, 0, w, h);
      const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, ac); g.addColorStop(1, '#5a1230'); x.fillStyle = g; x.fillRect(1, 1, w - 2, h - 2);
      x.save(); x.translate(w / 2, h / 2 + 0.5); const k = Math.min(w, h) / 46; x.scale(k, k); x.translate(-50, -50); x.lineWidth = 6; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#fff'; x.stroke(new Path2D('M36.5 61V42.5c0-3.4 4-4.6 5.9-1.8L50 52l7.6-11.3c1.9-2.8 5.9-1.6 5.9 1.8V61')); x.restore();
    });
    P.forEach(([x, y, c]) => [0].forEach((z) => o.push({ x: (X + x * Math.cos(ang) + z * Math.sin(ang)) * e, y: (Y + y) * e, z: (-x * Math.sin(ang) + z * Math.cos(ang) + Math.abs(X) * 0.22) * e, s: e, t: z ? '#34303c' : c })));
    for (let i = 0; i < 6; i++) o.push({ x: X * e, y: (Y - h / 2 - 0.5 - i) * e, z: (-2 + Math.abs(X) * 0.22) * e, s: e, t: '#4a4656' });
  };
  panel(27, 16, 0, 4, 0); panel(16, 27, -23, 5, 0.42, true); panel(27, 16, 28, 4, -0.42);
  for (let i = -9; i <= 9; i++) o.push({ x: i * e, y: 13.4 * e, z: e, s: e, t: '#ffffff' });
  for (let i = -36; i <= 40; i++) for (let j = -4; j < 14; j++) o.push({ x: i * e, y: -9.6 * e, z: j * e, s: e, t: ['#9a6b43', '#8c5f3a', '#a47550'][(Math.floor(j / 2) + (i / 13 | 0) + 9) % 3], d: '#6d4729' });
  return o;
}

export function teclado(ac) {
  const o = solido(46, 1, 22, (x, y, z) => (Math.abs(Math.sin(Math.hypot(x - 34, z - 6) * 0.62) + Math.sin(x * 0.3) * 0.4) < 0.24 ? '#8f8ba0' : '#2f2b38'), 0.52, [0, -3, 0], 1);
  const X = -21.5, Z = -8, wasd = ['2,2', '1,3', '2,3', '3,3'];
  o.push(...solido(31, 2, 12, () => '#514c5e', 0.52, [-7, -1.5, 0], 1));
  for (let f = 0; f < 5; f++) for (let c = 0; c < 15; c++) {
    if (f === 4 && c > 3 && c < 9 && c !== 6) continue;
    const especial = (!f && !c) || (f === 2 && c > 12), w = wasd.includes(c + ',' + f);
    o.push({ x: (X + c * 2 + 1.5) * 0.52 - 0.5, y: 0.25, z: (Z + f * 2.1 + 3.8) * 0.52, s: f === 4 && c === 6 ? 1.1 : 0.94, t: especial ? ac : w ? '#ffffff' : '#a5a1b4', d: especial ? ac : w ? '#cfd3de' : '#6a6578' });
  }
  o.push(...solido(7, 5, 11, (x, y, z) => { const q = ((x - 3) / 3.6) ** 2 + (y / 4.6) ** 2 + ((z - 5) / 5.6) ** 2; return q > 1 ? null : x === 3 && z < 4 ? ac : (x + z + y) % 2 ? '#6a6578' : '#8d889c'; }, 0.52, [16.5, 0.4, 1], 1));
  return o;
}

export function volante(ac) {
  const P = pixeles(41, 41, (x) => {
    x.translate(20.5, 20.5);
    x.strokeStyle = '#aab0bf'; x.lineWidth = 4.6;
    [0.12, Math.PI - 0.12, Math.PI / 2].forEach((a) => { x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * 16, Math.sin(a) * 16); x.stroke(); });
    x.fillStyle = '#6a7080'; [-10, 10].forEach((d) => { x.fillRect(d - 1, 0, 2, 2); });
    x.strokeStyle = '#46414f'; x.lineWidth = 4.8; x.beginPath(); x.arc(0, 0, 17.4, 0, 7); x.stroke();
    x.strokeStyle = ac; x.beginPath(); x.arc(0, 0, 17.4, -1.72, -1.42); x.stroke();
  });
  const cubo = pixeles(41, 41, (x) => { x.translate(20.5, 20.5); x.fillStyle = '#35313d'; x.beginPath(); x.arc(0, 0, 6.6, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.fillRect(-2.5, -2.5, 5, 1); x.fillRect(-2.5, -2.5, 1, 5); x.fillRect(-2.5, 1.5, 5, 1); x.fillRect(1.5, -0.5, 1, 3); x.fillRect(0.5, -0.5, 2, 1); });
  const botones = [[-9, 3, '#e5484d'], [-11, 1, '#4c8dff'], [9, 3, '#34d399'], [11, 1, '#fbbf24']].map(([x, y, c]) => ({ x: x * 0.6, y: -y * 0.6 + 0.6, z: 1.4, s: 0.7, t: c }));
  return [...capas(P, 0.6, [-1, 0, 1]), ...capas(cubo, 0.6, [2, 3]), ...botones];
}

export const micro = (ac) => [
  ...solido(13, 34, 13, (x, y, z) => { const r = Math.hypot(x - 6, z - 6), R = y > 30 ? 6.4 - (y - 30) * 0.9 : y > 17 ? 6.3 : y > 15 ? 6.6 : y < 3 ? 4 + y * 0.6 : 5.7; return r > R ? null : y > 17 ? ((x + y + z) % 2 ? '#d7dbe6' : '#8b90a0') : y > 15 ? ac : y === 9 && z > 9 ? ac : '#4a4656'; }, 0.62, [4, 3, 0]),
  ...solido(28, 3, 3, (x) => (x % 9 === 0 ? '#8b90a0' : '#4a4656'), 0.62, [-8, -15, 0]),
  ...solido(5, 5, 5, () => '#6a6578', 0.62, [4, -15, 0]), ...solido(3, 12, 3, () => '#4a4656', 0.62, [-21, -21, 0])
];

export const camara = (ac) => [
  ...solido(30, 18, 9, (x, y, z) => (y > 14 && (x < 9 || x > 20) ? (y > 15 ? null : '#6a6578') : z === 8 && x < 6 ? '#2f2b38' : z === 8 && y === 13 && x > 23 && x < 27 ? '#ffffff' : (x + y * 3 + z) % 7 ? '#4a4656' : '#565163'), 0.72),
  ...solido(4, 2, 4, () => '#a5a1b4', 0.72, [-10, 8, 0]), ...solido(3, 1, 3, () => '#e5322f', 0.72, [10, 7.5, 0]),
  ...solido(17, 17, 12, (x, y, z) => { const r = Math.hypot(x - 8, y - 8); return r > 8.2 || (z > 9 && r < 6) ? null : z === 1 ? ac : z === 9 && r < 6 ? (r < 2 ? '#0f1c3d' : r < 4.2 ? '#2b5bd0' : '#1a2f6e') : z === 9 && Math.hypot(x - 5, y - 11) < 1.5 ? '#ffffff' : z % 3 ? '#4a4656' : '#77728a'; }, 0.72, [1, -1, 9.5])
];

export const ventana = (ac) => {
  const alto = [4, 7, 11, 9, 13, 8, 12, 6, 9, 5];
  const P = pixeles(42, 28, (x) => {
    x.fillStyle = '#e6e9f0'; x.fillRect(0, 0, 42, 5); ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { x.fillStyle = c; x.fillRect(2 + i * 3, 1, 2, 2); });
    x.fillStyle = '#2c2937'; x.fillRect(0, 5, 42, 23);
    alto.forEach((h, i) => { x.fillStyle = i % 2 ? '#ffffff' : ac; x.fillRect(3 + i * 2.6, 25 - h, 2, h); });
    x.fillStyle = ac; x.fillRect(31, 9, 8, 8); x.fillStyle = '#ffffff'; [[33, 10, 6], [34, 11, 4], [35, 12, 2]].forEach(([a, b, h]) => x.fillRect(a, b, 1, h));
    x.fillStyle = '#6a6578'; x.fillRect(31, 19, 8, 1); x.fillRect(31, 21, 6, 1); x.fillRect(31, 23, 7, 1);
  });
  return capas(P, 0.55, [-1, 0]);
};

// la V de Vyrex, con las mismas caras que el logo
export const letraV = () => capas(pixeles(42, 43, (x) => {
  x.scale(42 / 600, 43 / 620);
  [['40,40 150,86 200,83 320,570 193,292 98,224 167,236 118,128', '#f3eaff', '#9a5cf5'], ['200,83 246,80 282,46 270,116 316,326 320,570', '#d3b4ff', '#6a2fe0'],
    ['316,326 356,116 330,46 366,80 418,83 320,570', '#e2ccff', '#7f45ec'], ['418,83 468,86 564,34 522,128 473,236 550,212 447,292 320,570', '#9a63f7', '#431a9e']].forEach(([p, a, b]) => {
    const g = x.createLinearGradient(0, 30, 0, 580);
    g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.beginPath();
    p.split(' ').forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...q.split(',').map(Number)));
    x.closePath(); x.fill();
  });
}), 0.56, [-1, 0, 1]);

// ---- como trabajo: la idea, la prueba y la entrega
export const idea = (ac) => capas(pixeles(38, 33, (x) => {
  x.fillStyle = '#f3f4f8'; x.beginPath(); x.roundRect(1, 1, 36, 23, 7); x.fill();
  x.beginPath(); x.moveTo(8, 22); x.lineTo(8, 32); x.lineTo(18, 22); x.fill();
  x.fillStyle = ac; [11, 19, 27].forEach((a) => { x.beginPath(); x.arc(a, 12.5, 2.6, 0, 7); x.fill(); });
}), 0.62, [-1, 0, 1]);

export const prueba = (ac) => [
  // un monitor con el servidor ya en marcha
  ...capas(pixeles(42, 27, (x) => {
    const r = (c, ...a) => { x.fillStyle = c; x.fillRect(...a); };
    r('#4a4656', 0, 0, 42, 27);
    const g = x.createLinearGradient(0, 2, 0, 20); g.addColorStop(0, '#2b5bd0'); g.addColorStop(1, '#9fd0ff'); x.fillStyle = g; x.fillRect(2, 2, 38, 23);
    r('#ffe27a', 31, 5, 4, 4); r('#ffffff', 6, 6, 7, 2); r('#ffffff', 8, 5, 3, 1);
    r('#6fbb42', 2, 18, 38, 7); r('#78c447', 2, 15, 13, 3); r('#80583a', 2, 21, 38, 4); r('#6fbb42', 2, 20, 38, 1);
    r('#6d4729', 6, 11, 2, 4); r('#4f9f3b', 4, 8, 6, 4);
    r('#34303c', 19, 9, 9, 10); r(ac, 21, 11, 5, 8); r('#ffd9a0', 32, 14, 2, 4);
  }), 0.58, [0, 1]).map((b) => ({ ...b, y: b.y + 2.6 })),
  ...solido(6, 7, 3, () => '#6a6578', 0.58, [0, -12.5, -1]), ...solido(20, 2, 11, () => '#4a4656', 0.58, [0, -17, 0])
];

export const entrega = (ac) => {
  const e = 0.78, M = ['#a8703c', '#9a6434', '#b37a45'], tabla = (x, y, z) => M[(Math.floor(y / 3) + ((x + z) % 5 ? 0 : 1)) % 3], canto = (a, n) => a === 0 || a === n - 1;
  const dentro = (x, z) => x > 0 && x < 19 && z > 0 && z < 12;
  return [
    // el cofre abierto, con luz dentro
    ...solido(20, 9, 13, (x, y, z) => (dentro(x, z) && y > 6 ? null : dentro(x, z) && y === 6 ? ac : canto(x, 20) && canto(z, 13) ? '#4b3424' : y === 8 || y === 0 ? '#6b4a30' : z === 12 && x > 7 && x < 12 && y > 4 ? '#ffd166' : tabla(x, y, z)), e, [0, -9, 0]),
    ...solido(20, 11, 3, (x, y, z) => (z === 2 && x > 0 && x < 19 && y > 0 && y < 10 ? null : canto(x, 20) || canto(y, 11) ? '#6b4a30' : z === 1 ? '#5a3d28' : tabla(x, y, z)), e, [0, 1, -8]),
    // y tu servidor saliendo de el
    ...solido(9, 5, 9, (x, y, z) => { const r = Math.hypot(x - 4, z - 4); return r > 2 + y * 0.66 ? null : y === 4 ? ((x + z) % 2 ? '#78c447' : '#6fbb42') : y > 2 ? '#80583a' : '#6b6f7a'; }, e, [0, 5, 1]),
    ...solido(1, 3, 1, () => '#6d4729', e, [-2, 9, 0]), ...solido(5, 3, 5, (x, y, z) => (Math.hypot(x - 2, z - 2) > (y > 1 ? 1.2 : 2.4) ? null : (x + y + z) % 2 ? '#4f9f3b' : '#5bad45'), e, [-2, 12, 0]),
    ...solido(4, 5, 1, (x, y) => (canto(x, 4) || canto(y, 5) ? '#34303c' : ac), e, [2, 10, 1])
  ];
};
