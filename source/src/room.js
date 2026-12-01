import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { elements, families } from './data.js';

const material = (color, options = {}) =>
  new T.MeshStandardMaterial({ color, roughness: 0.78, ...options });
const palette = {
  wall: material('#c9b8e3'),
  trim: material('#ded1f1'),
  plaster: material('#e4d8ef'),
  dark: material('#433654'),
  wood: material('#dba575'),
  woodEdge: material('#9c674b'),
  cream: material('#f5d9ab'),
  metal: material('#534866', { metalness: 0.38 }),
  chalk: material('#263b3c'),
  boardMetal: material('#83709c'),
  seat: material('#9576bb'),
  seatLight: material('#ab8bd0'),
  floorEdge: material('#a490bd'),
  white: material('#fff4ef'),
  teal: material('#4b8b87'),
  lightTeal: material('#83bdb3'),
  darkTeal: material('#416764'),
  leaf: material('#6b9b6e'),
  leafLight: material('#86ad70'),
  leafDark: material('#3f795f'),
  paper: material('#fff1da'),
  purple: material('#7658a9'),
  yellow: material('#f1ba6c'),
  red: material('#de887d'),
  glass: material('#c1e9ea', {
    roughness: 0.17,
    metalness: 0.05,
    opacity: 0.42,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
  }),
};

const geometries = new Map();
const sphere = new T.SphereGeometry(1, 16, 12);
function add(parent, geometry, surface, x, y, z, shadows = true) {
  const obj = new T.Mesh(geometry, surface);
  obj.position.set(x, y, z);
  obj.castShadow = shadows;
  obj.receiveShadow = shadows;
  parent.add(obj);
  return obj;
}
function box(parent, x, y, z, w, h, d, surface, round = 0, shadows = true) {
  const key = `${w}/${h}/${d}/${round}`;
  if (!geometries.has(key))
    geometries.set(
      key,
      round ? new RoundedBoxGeometry(w, h, d, 2, round) : new T.BoxGeometry(w, h, d),
    );
  return add(parent, geometries.get(key), surface, x, y, z, shadows);
}
function ball(parent, x, y, z, sx, sy, sz, surface, shadows = true) {
  const obj = add(parent, sphere, surface, x, y, z, shadows);
  obj.scale.set(sx, sy, sz);
  return obj;
}
function cylinder(parent, x, y, z, top, bottom, height, surface, shadows = true) {
  const key = `${top}/${bottom}/${height}`;
  if (!geometries.has(key)) geometries.set(key, new T.CylinderGeometry(top, bottom, height, 20));
  return add(parent, geometries.get(key), surface, x, y, z, shadows);
}
function group(parent, x = 0, y = 0, z = 0) {
  const obj = new T.Group();
  obj.position.set(x, y, z);
  parent.add(obj);
  return obj;
}
function rod(parent, a, b, radius, surface) {
  const start = new T.Vector3(...a),
    end = new T.Vector3(...b);
  const mid = start.clone().lerp(end, 0.5);
  const obj = cylinder(parent, ...mid, radius, radius, start.distanceTo(end), surface);
  obj.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), end.sub(start).normalize());
  return obj;
}

function canvasTexture(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 8;
  function update(...args) {
    draw(ctx, w, h, ...args);
    texture.needsUpdate = true;
  }
  update();
  return { texture, update };
}
function flatTexture(texture) {
  return new T.MeshBasicMaterial({ map: texture });
}
function seeded(start) {
  return () => {
    start = (1664525 * start + 1013904223) >>> 0;
    return start / 4294967296;
  };
}
function woodTexture() {
  return canvasTexture(1024, 768, (ctx, w, h) => {
    const random = seeded(12);
    for (let row = 0; row < 20; row++) {
      const y = (row * h) / 20;
      let x = -random() * 260;
      while (x < w) {
        const width = 155 + random() * 140;
        const tone = 68 + random() * 13;
        ctx.fillStyle = `hsl(${27 + random() * 10} 46% ${tone}%)`;
        ctx.fillRect(x, y, width - 1, h / 20 - 1);
        ctx.fillStyle = '#85583f12';
        for (let i = 0; i < 15; i++)
          ctx.fillRect(x + random() * width, y + random() * 37, 8 + random() * 65, 0.7);
        x += width;
      }
      ctx.fillStyle = '#77604e55';
      ctx.fillRect(0, y + h / 20 - 1, w, 1);
    }
  });
}

function buildWalls(room) {
  const back = group(room, 0, 0, -3.65);
  box(back, 0, 2.04, 0, 11.35, 4.08, 0.22, palette.wall, 0.025);
  box(back, 0, 0.58, 0.122, 11.35, 1.16, 0.06, palette.plaster);
  box(back, 0, 1.18, 0.16, 11.35, 0.06, 0.08, palette.trim);
  box(back, 0, 0.09, 0.16, 11.35, 0.15, 0.08, palette.boardMetal);
  box(back, 0, 4.07, 0.03, 11.45, 0.14, 0.31, palette.trim, 0.025);
  for (const x of [-5.47, 5.45]) box(back, x, 2.04, 0.12, 0.13, 4.02, 0.12, palette.plaster);

  const left = group(room, -5.62, 0, -0.08);
  box(left, 0, 0.61, 0, 0.23, 1.22, 7.2, palette.wall);
  box(left, 0.13, 0.62, 0, 0.06, 1.15, 7.2, palette.plaster);
  box(left, 0, 3.62, 0, 0.23, 0.91, 7.2, palette.wall);
  box(left, 0, 4.07, -0.02, 0.31, 0.14, 7.36, palette.trim, 0.025);
  box(left, 0.09, 0.08, 0, 0.13, 0.14, 7.2, palette.boardMetal);
  for (const [z, width] of [
    [-3.32, 0.56],
    [-0.53, 0.34],
    [2.98, 1.27],
  ])
    box(left, 0, 2.08, z, 0.23, 1.79, width, palette.wall);

  const view = canvasTexture(480, 360, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#a9caeb');
    sky.addColorStop(1, '#e7e9fa');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fffaf0';
    ctx.beginPath();
    ctx.ellipse(98, 67, 31, 31, 0, 0, Math.PI * 2);
    ctx.fill();
    for (const [x, y, s] of [
      [190, 110, 1],
      [368, 75, 0.9],
      [63, 167, 0.7],
    ]) {
      ctx.fillStyle = '#f4f4fa';
      ctx.beginPath();
      ctx.ellipse(x, y, 55 * s, 8 * s, 0, 0, 7);
      ctx.ellipse(x - 10 * s, y - 6 * s, 23 * s, 11 * s, 0, 0, 7);
      ctx.fill();
    }
    for (const [color, y, phase] of [
      ['#afbdd9', 267, 0],
      ['#9fbfb0', 291, 1.2],
      ['#83aa9a', 315, 2],
    ]) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 8)
        ctx.lineTo(x, y + 23 * Math.sin(x / 64 + phase) + 8 * Math.sin(x / 22 + phase));
      ctx.lineTo(w, h);
      ctx.fill();
    }
  });
  const windowSurface = flatTexture(view.texture);
  for (const [z, width] of [
    [-1.78, 2.55],
    [0.98, 2.7],
  ]) {
    const pane = add(left, new T.PlaneGeometry(width, 1.99), windowSurface, 0.05, 2.2, z, false);
    pane.rotation.y = Math.PI / 2;
    for (const edge of [-1, 1]) {
      box(left, 0.13, 2.21, z + (edge * width) / 2, 0.16, 2.06, 0.115, palette.white, 0.015);
      box(left, 0.13, 2.21 + edge, z, 0.16, 0.115, width, palette.white, 0.015);
    }
    box(left, 0.145, 2.21, z, 0.12, 2.02, 0.065, palette.white, 0.01);
    box(left, 0.145, 2.37, z, 0.12, 0.065, width, palette.white, 0.01);
    box(left, 0.21, 1.19, z, 0.35, 0.09, width + 0.16, palette.trim, 0.015);
  }
  return { back, left };
}

const boardLayout = { x: 36, y: 78, pitch: 51, row: 36, width: 46, height: 32, seriesGap: 14 };
function boardSpot(element) {
  return [
    boardLayout.x + (element.column - 1) * boardLayout.pitch,
    boardLayout.y +
      (element.row <= 7 ? element.row - 1 : element.row - 2) * boardLayout.row +
      (element.row > 7 ? boardLayout.seriesGap : 0),
  ];
}
export function elementOnBoard(uv) {
  const x = uv.x * 1000,
    y = (1 - uv.y) * 440;
  return elements.find((element) => {
    const [left, top] = boardSpot(element);
    return x >= left && x <= left + boardLayout.width && y >= top && y <= top + boardLayout.height;
  });
}

function buildBoard(room) {
  const board = group(room, -0.56, 2.35, -3.47);
  board.userData.action = 'board';
  box(board, 0, 0, 0, 6.45, 2.9, 0.16, palette.dark, 0.06);
  box(board, 0, 0, 0.091, 6.33, 2.78, 0.04, palette.chalk, 0.025);
  const display = canvasTexture(1000, 440, (ctx, w, h, selected) => {
    ctx.fillStyle = '#223937';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#ffffff19';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 25) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 25) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.fillStyle = '#f0e8dc';
    ctx.font = 'bold 31px sans-serif';
    ctx.fillText('PERIODIC TABLE', 36, 47);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#a2cabd';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('118  ELEMENTS', 948, 45);
    ctx.textAlign = 'left';
    for (const element of elements) {
      const [x, y] = boardSpot(element);
      const family = families[element.family];
      const active = selected?.z === element.z;
      ctx.fillStyle = active ? '#fff7d5' : family.color;
      ctx.beginPath();
      ctx.roundRect(x, y, boardLayout.width, boardLayout.height, 3);
      ctx.fill();
      if (active) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.strokeRect(x - 2, y - 2, 50, 36);
      }
      ctx.fillStyle = '#222637';
      ctx.font = 'bold 17px sans-serif';
      ctx.fillText(element.symbol, x + 9, y + 22);
      ctx.font = '8px sans-serif';
      ctx.fillText(element.z, x + 33, y + 9);
    }
    ctx.fillStyle = '#9bc1b9';
    ctx.font = '13px monospace';
    ctx.fillText('ELEMENT LAB  /  CHEMISTRY CLASSROOM', 36, 421);
  });
  const screen = add(
    board,
    new T.PlaneGeometry(6.16, 2.68),
    flatTexture(display.texture),
    0,
    0,
    0.114,
    false,
  );
  screen.userData.boardScreen = true;
  box(board, 0, -1.44, 0.15, 6.52, 0.1, 0.24, palette.boardMetal, 0.022);
  box(board, 2.67, -1.36, 0.19, 0.3, 0.11, 0.14, palette.cream, 0.018);
  for (const [x, color] of [
    [-1.98, palette.white],
    [-1.8, palette.red],
    [-1.63, palette.yellow],
  ])
    box(board, x, -1.36, 0.19, 0.12, 0.034, 0.045, color, 0.012);
  return { screen, update: display.update };
}

function clock(room) {
  const g = group(room, 3.15, 3.33, -3.455);
  const face = canvasTexture(180, 180, (ctx, w, h) => {
    ctx.fillStyle = '#fbefdf';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#554462';
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.lineWidth = i % 3 === 0 ? 4 : 2;
      ctx.beginPath();
      ctx.moveTo(90 + Math.sin(a) * 68, 90 + Math.cos(a) * 68);
      ctx.lineTo(90 + Math.sin(a) * 76, 90 + Math.cos(a) * 76);
      ctx.stroke();
    }
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(57, 66);
    ctx.lineTo(90, 90);
    ctx.lineTo(128, 62);
    ctx.stroke();
    ctx.fillStyle = '#835ca9';
    ctx.beginPath();
    ctx.arc(90, 90, 6, 0, 7);
    ctx.fill();
  });
  const body = cylinder(g, 0, 0, 0, 0.31, 0.31, 0.095, palette.dark);
  body.rotation.x = Math.PI / 2;
  add(g, new T.CircleGeometry(0.276, 40), flatTexture(face.texture), 0, 0, 0.051, false);
  const poster = canvasTexture(210, 280, (ctx, w, h) => {
    ctx.fillStyle = '#ece2f4';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#59417a';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('THE ATOM', 42, 41);
    ctx.strokeStyle = '#916bc3';
    ctx.lineWidth = 2;
    for (const a of [0, Math.PI / 3, (Math.PI * 2) / 3]) {
      ctx.beginPath();
      ctx.ellipse(105, 133, 67, 23, a, 0, 7);
      ctx.stroke();
    }
    ctx.fillStyle = '#bf86bb';
    ctx.beginPath();
    ctx.arc(105, 133, 11, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#aa97c2';
    for (let i = 0; i < 4; i++) ctx.fillRect(31, 202 + i * 10, 130 - i * 12, 3);
  });
  box(room, 4.48, 2.66, -3.48, 0.9, 1.2, 0.1, palette.boardMetal, 0.025);
  add(room, new T.PlaneGeometry(0.79, 1.07), flatTexture(poster.texture), 4.48, 2.66, -3.42, false);
}

function books(parent, x, y, z, colors) {
  colors.forEach((surface, i) => {
    const book = group(parent, x, y + i * 0.053, z);
    book.rotation.y = (i % 2 ? -1 : 1) * (0.09 + i * 0.04);
    box(book, 0, 0, 0, 0.31, 0.051, 0.23, surface, 0.012);
    box(book, 0.016, 0, 0.004, 0.28, 0.033, 0.205, palette.paper, 0.003);
  });
}

function studentDesk(parent, x, z, index) {
  const desk = group(parent, x, 0, z);
  box(desk, 0, 0.97, 0, 1.43, 0.12, 0.78, palette.wood, 0.045);
  box(desk, 0, 0.8, 0.14, 1.28, 0.25, 0.085, palette.woodEdge, 0.023);
  for (const xx of [-0.59, 0.59]) {
    for (const zz of [-0.29, 0.29]) {
      rod(desk, [xx, 0.12, zz], [xx * 0.91, 0.9, zz * 0.83], 0.036, palette.metal);
      cylinder(desk, xx, 0.059, zz, 0.058, 0.061, 0.043, palette.dark);
    }
    box(desk, xx, 0.38, 0, 0.052, 0.053, 0.62, palette.metal, 0.01);
  }
  const chair = group(desk, index % 2 ? 0.13 : -0.1, 0, 0.68);
  chair.rotation.y = index % 2 ? -0.1 : 0.09;
  box(chair, 0, 0.54, 0, 0.73, 0.115, 0.61, palette.seat, 0.065);
  box(chair, 0, 0.88, 0.29, 0.7, 0.36, 0.102, palette.seatLight, 0.05);
  for (const xx of [-0.27, 0.27]) {
    rod(chair, [xx, 0.1, 0.28], [xx, 0.95, 0.28], 0.027, palette.metal);
    rod(chair, [xx, 0.1, -0.25], [xx, 0.5, -0.22], 0.024, palette.metal);
  }
  if (index % 2 === 0) {
    books(desk, -0.32, 1.05, -0.1, [palette.teal, palette.purple]);
    const pencil = box(desk, 0.22, 1.041, 0.1, 0.33, 0.026, 0.027, palette.yellow, 0.009);
    pencil.rotation.y = 0.23;
  } else {
    const notebook = group(desk, 0.14, 1.045, -0.03);
    notebook.rotation.y = -0.21;
    box(notebook, 0, 0, 0, 0.46, 0.035, 0.31, palette.paper, 0.013);
    box(notebook, -0.22, 0.018, 0, 0.042, 0.013, 0.31, palette.teal);
    for (let i = 0; i < 4; i++)
      box(notebook, 0.03, 0.018, -0.1 + i * 0.06, 0.29, 0.002, 0.006, palette.boardMetal, 0, false);
  }
  return chair;
}

function plant(parent, x, z, size = 1) {
  const g = group(parent, x, 0, z);
  g.scale.setScalar(size);
  const pot = material('#c192d0');
  cylinder(g, 0, 0.27, 0, 0.31, 0.24, 0.5, pot);
  cylinder(g, 0, 0.52, 0, 0.34, 0.34, 0.105, pot);
  cylinder(g, 0, 0.578, 0, 0.29, 0.28, 0.02, material('#5f493f'));
  for (let i = 0; i < 9; i++) {
    const a = i * 2.39,
      t = 0.67 + (i % 4) * 0.11;
    const tx = Math.cos(a) * t * 0.48,
      tz = Math.sin(a) * t * 0.48;
    rod(g, [0, 0.58, 0], [tx, 0.61 + t, tz], 0.02, palette.leafDark);
    const leaf = ball(
      g,
      tx,
      0.61 + t,
      tz,
      0.17,
      0.36,
      0.057,
      [palette.leaf, palette.leafLight, palette.leafDark][i % 3],
    );
    leaf.rotation.set(0.2 * Math.sin(a), a, -0.5 * Math.cos(a));
  }
}

function cabinets(room) {
  const g = group(room, -4.9, 0, 0.36);
  g.rotation.y = Math.PI / 2;
  box(g, 0, 0.55, 0, 2.13, 1.02, 0.56, palette.teal, 0.042);
  box(g, 0, 1.095, 0, 2.22, 0.1, 0.64, palette.cream, 0.023);
  for (const x of [-0.7, 0, 0.7]) {
    box(g, x, 0.56, 0.3, 0.62, 0.86, 0.05, palette.lightTeal, 0.025);
    box(g, x + 0.19, 0.66, 0.34, 0.13, 0.042, 0.035, palette.metal, 0.012);
  }
  for (const [x, color] of [
    [-0.72, palette.purple],
    [-0.43, palette.red],
    [0.32, palette.teal],
  ]) {
    const bottle = group(g, x, 1.14, -0.08);
    cylinder(bottle, 0, 0.15, 0, 0.093, 0.1, 0.29, color);
    cylinder(bottle, 0, 0.32, 0, 0.068, 0.057, 0.075, palette.dark);
    cylinder(bottle, 0, 0.17, 0, 0.096, 0.096, 0.084, palette.paper);
  }
  books(g, 0.68, 1.18, 0.04, [palette.purple, palette.yellow, palette.red]);
  const door = group(room, 4.97, 0, -3.48);
  box(door, 0, 0.85, 0, 0.86, 1.7, 0.1, palette.trim, 0.02);
  box(door, 0, 0.79, 0.068, 0.75, 1.57, 0.07, palette.seatLight, 0.024);
  box(door, 0.27, 0.79, 0.124, 0.1, 0.055, 0.07, palette.metal, 0.018);
}

function teacher(room) {
  const person = group(room, -2.93, 0.03, -1.77);
  person.rotation.y = 0.37;
  person.userData.action = 'teacher';
  const skin = material('#d69c75'),
    hair = material('#392936'),
    cloth = material('#f4ece5'),
    pants = material('#4d526b'),
    shirt = material('#775daf');
  for (const x of [-0.14, 0.14]) {
    box(person, x, 0.105, 0.065, 0.25, 0.17, 0.41, palette.dark, 0.065);
    rod(person, [x, 0.18, 0], [x, 0.87, 0], 0.105, pants);
  }
  box(person, 0, 1.07, 0, 0.59, 0.87, 0.39, cloth, 0.145);
  box(person, 0, 1.17, 0.199, 0.19, 0.64, 0.035, shirt, 0.033);
  for (const x of [-0.173, 0.173])
    box(person, x, 0.98, 0.199, 0.13, 0.15, 0.025, palette.white, 0.014);
  cylinder(person, 0, 1.51, 0, 0.09, 0.11, 0.18, skin);
  ball(person, 0, 1.78, 0, 0.251, 0.307, 0.229, skin);
  ball(person, 0, 1.94, -0.064, 0.265, 0.176, 0.225, hair);
  ball(person, 0, 1.77, -0.115, 0.254, 0.28, 0.143, hair);
  const fringe = ball(person, -0.097, 1.965, 0.112, 0.16, 0.075, 0.12, hair);
  fringe.rotation.z = 0.27;
  for (const x of [-0.23, 0.23]) ball(person, x, 1.75, 0, 0.057, 0.084, 0.052, skin);
  for (const x of [-0.095, 0.095]) {
    box(person, x, 1.813, 0.215, 0.135, 0.092, 0.023, palette.dark, 0.025);
    box(person, x, 1.813, 0.23, 0.109, 0.067, 0.016, skin, 0.02);
    ball(person, x, 1.814, 0.249, 0.019, 0.024, 0.01, palette.dark, false);
  }
  box(person, 0, 1.819, 0.232, 0.061, 0.02, 0.019, palette.dark, 0.007);
  ball(person, 0, 1.74, 0.231, 0.04, 0.043, 0.03, skin);
  box(person, 0, 1.674, 0.215, 0.08, 0.018, 0.015, material('#8b4d4d'), 0.006);
  const arm = group(person, 0.315, 1.41, 0);
  rod(arm, [0, 0, 0], [0.17, -0.34, 0.06], 0.085, cloth);
  const forearm = group(arm, 0.17, -0.34, 0.06);
  rod(forearm, [0, 0, 0], [0.05, -0.27, 0.15], 0.067, cloth);
  ball(forearm, 0.053, -0.293, 0.16, 0.076, 0.089, 0.065, skin);
  rod(person, [-0.31, 1.43, 0], [-0.44, 1.1, 0.06], 0.086, cloth);
  rod(person, [-0.44, 1.1, 0.06], [-0.35, 0.93, 0.2], 0.066, cloth);
  ball(person, -0.35, 0.912, 0.22, 0.07, 0.08, 0.06, skin);
  const clipboard = box(person, -0.37, 0.995, 0.27, 0.27, 0.37, 0.052, palette.purple, 0.022);
  clipboard.rotation.z = -0.25;
  return { person, arm, forearm };
}

function flask(parent, x, y, z) {
  const f = group(parent, x, y, z);
  cylinder(f, 0, 0.155, 0, 0.075, 0.2, 0.3, palette.glass, false);
  cylinder(f, 0, 0.37, 0, 0.07, 0.075, 0.17, palette.glass, false);
  cylinder(f, 0, 0.465, 0, 0.09, 0.09, 0.04, palette.glass, false);
  cylinder(
    f,
    0,
    0.074,
    0,
    0.151,
    0.179,
    0.115,
    material('#62caad', { roughness: 0.28, transparent: true, opacity: 0.85 }),
    false,
  );
  return f;
}

function buildBench(room) {
  const bench = group(room, 3.38, 0.01, -1.73);
  bench.rotation.y = -0.11;
  bench.userData.action = 'bench';
  box(bench, 0, 0.545, 0, 2.42, 0.94, 1.21, palette.teal, 0.08);
  box(bench, 0, 1.04, 0, 2.52, 0.15, 1.34, palette.darkTeal, 0.044);
  box(bench, 0, 0.105, 0, 2.44, 0.12, 1.26, palette.dark, 0.038);
  for (const x of [-0.76, 0, 0.76]) {
    box(bench, x, 0.55, 0.62, 0.68, 0.71, 0.085, palette.lightTeal, 0.035);
    box(bench, x, 0.78, 0.671, 0.21, 0.038, 0.044, palette.metal, 0.01);
  }
  const scanner = group(bench, -0.66, 1.12, -0.03);
  cylinder(scanner, 0, 0.075, 0, 0.46, 0.5, 0.15, palette.dark);
  cylinder(scanner, 0, 0.163, 0, 0.39, 0.42, 0.055, palette.boardMetal);
  const scannerGlow = material('#8dddc6', { emissive: '#5ebda3', emissiveIntensity: 0.5 });
  cylinder(scanner, 0, 0.199, 0, 0.31, 0.31, 0.016, scannerGlow, false);
  const atom = group(scanner, 0, 0.73, 0);
  const nucleus = material('#65c3a5', {
    emissive: '#4dad91',
    emissiveIntensity: 0.28,
    roughness: 0.3,
  });
  const electron = material('#bcf3e3', { emissive: '#65b9ad', emissiveIntensity: 0.8 });
  const orbitMaterials = [];
  const orbitGroups = [];
  for (const [index, angle] of [0, Math.PI / 3, (2 * Math.PI) / 3].entries()) {
    const loop = group(atom);
    loop.rotation.set(0.65 + index * 0.4, 0.28, angle);
    const wire = material('#99dec8', {
      emissive: '#73bdab',
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.79,
    });
    orbitMaterials.push(wire);
    const ring = add(loop, new T.TorusGeometry(0.41, 0.014, 8, 48), wire, 0, 0, 0, false);
    ring.scale.y = 0.58;
    orbitGroups.push({ dot: ball(loop, 0, 0, 0, 0.044, 0.044, 0.044, electron, false), angle });
  }
  for (const [x, y, z] of [
    [0, 0, 0],
    [0.06, 0.05, 0.055],
    [-0.055, 0.04, -0.02],
    [0.026, -0.055, 0.05],
    [-0.045, -0.057, -0.03],
  ])
    ball(atom, x, y, z, 0.079, 0.079, 0.079, nucleus, false);

  const displayGroup = group(bench, 0.56, 1.43, -0.31);
  displayGroup.rotation.x = -0.2;
  box(displayGroup, 0, 0, 0, 0.96, 0.63, 0.13, palette.dark, 0.044);
  rod(bench, [0.56, 1.12, -0.33], [0.56, 1.41, -0.33], 0.066, palette.metal);
  const monitor = canvasTexture(360, 220, (ctx, w, h, item, running, power) => {
    ctx.fillStyle = '#193b41';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#a2e5d6';
    ctx.font = 'bold 21px sans-serif';
    ctx.fillText('ATOM SCANNER', 21, 38);
    ctx.fillStyle = running ? '#8af6ba' : '#e2ac70';
    ctx.beginPath();
    ctx.arc(327, 30, 6, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#edf9ed';
    ctx.font = 'bold 68px sans-serif';
    ctx.fillText(item?.symbol ?? 'O', 19, 116);
    ctx.font = 'bold 23px monospace';
    ctx.fillText(`Z ${String(item?.z ?? 8).padStart(3, '0')}`, 175, 87);
    ctx.font = '16px monospace';
    ctx.fillText(running ? 'SCANNING' : 'STANDBY', 175, 115);
    ctx.fillStyle = '#356674';
    ctx.fillRect(20, 148, 317, 13);
    ctx.fillStyle = '#8ce3c5';
    ctx.fillRect(20, 148, 317 * (power ?? 0.24), 13);
    ctx.strokeStyle = '#70b7aa';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, 190);
    for (let x = 21; x < 338; x++)
      ctx.lineTo(x, 190 + (running ? 12 : 3) * Math.sin(x * 0.12) * Math.sin(x * 0.023));
    ctx.stroke();
  });
  add(
    displayGroup,
    new T.PlaneGeometry(0.84, 0.51),
    flatTexture(monitor.texture),
    0,
    0,
    0.07,
    false,
  );
  const buttons = group(bench, 0.58, 1.14, 0.3);
  box(buttons, 0, 0.029, 0, 0.76, 0.06, 0.35, palette.dark, 0.039);
  for (const [i, [surface, command]] of [
    [palette.red, 'stop'],
    [palette.yellow, 'dock'],
    [palette.lightTeal, 'start'],
  ].entries()) {
    const button = cylinder(buttons, -0.22 + i * 0.21, 0.07, 0, 0.062, 0.064, 0.035, surface);
    button.userData.instrumentCommand = command;
  }
  const sample = flask(bench, 0.05, 1.13, 0.35);
  sample.userData.instrumentCommand = 'dock';
  const rack = group(bench, -0.98, 1.14, -0.46);
  box(rack, 0, 0.036, 0, 0.52, 0.07, 0.24, palette.wood, 0.016);
  for (const [i, p] of [palette.purple, palette.red, palette.lightTeal].entries()) {
    cylinder(rack, -0.159 + i * 0.16, 0.175, 0, 0.047, 0.045, 0.3, palette.glass, false);
    cylinder(rack, -0.159 + i * 0.16, 0.101, 0, 0.032, 0.03, 0.125, p, false);
  }
  return {
    bench,
    atom,
    scannerGlow,
    nucleus,
    orbitMaterials,
    orbitGroups,
    sample,
    update: monitor.update,
  };
}

export function buildRoom(scene) {
  const room = group(scene);
  const floor = woodTexture();
  box(room, 0, -0.235, 0, 11.61, 0.44, 7.76, palette.floorEdge, 0.09);
  box(room, 0, -0.029, 0, 11.42, 0.095, 7.58, material('#fff0de', { map: floor.texture }), 0.022);
  box(room, 0, -0.111, 3.85, 11.44, 0.065, 0.035, palette.trim, 0.01);
  const walls = buildWalls(room);
  const board = buildBoard(room);
  clock(room);
  cabinets(room);
  plant(room, -4.87, 2.55, 0.91);
  plant(room, 5.02, -2.68, 0.65);
  const chairs = [];
  for (const [i, [x, z]] of [
    [-3.55, 0.62],
    [-1.25, 0.62],
    [1.05, 0.62],
    [3.36, 0.62],
    [-3.55, 2.47],
    [-1.25, 2.47],
    [1.05, 2.47],
    [3.36, 2.47],
  ].entries()) {
    chairs.push(studentDesk(room, x, z, i));
  }
  const lab = buildBench(room);
  const guide = teacher(room);
  return { room, walls, board, chairs, lab, guide };
}
