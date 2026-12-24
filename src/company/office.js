// 252 × 152 像素的总部剖面。房间和人物共用整数坐标，缩放留给页面。
const ink = '#271e40';
const plum = '#4a385e';
const steel = '#73739c';
const ice = '#bbd6fb';
const milk = '#fff5da';
const gold = '#ffce61';
const flame = '#ff754a';
const mint = '#69efbe';
const pool = '#68dfff';
const seasons = [
  ['#4baff5', '#90e3ff', '#ffecbd', '#899fda', '#576db4'],
  ['#41aae3', '#88e8f5', '#fff2a2', '#70a1cc', '#4e63a0'],
  ['#957bea', '#ffaf99', '#ffe793', '#bb73a3', '#77487e'],
  ['#3a4299', '#856bc3', '#fa94a6', '#694c99', '#403b87'],
];

export function drawHQ(
  canvas,
  { month, engineers, support, servers, model, reputation, cash },
  tick = 0,
) {
  if (canvas.width !== 252) canvas.width = 252;
  if (canvas.height !== 152) canvas.height = 152;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const rect = (x, y, w, h, color = ink) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  function box(x, y, w, h, fill, edge = ink) {
    rect(x, y, w, h, edge);
    rect(x + 1, y + 1, w - 2, h - 2, fill);
  }
  function round(x, y, w, h, color, cut = 2) {
    rect(x + cut, y, w - 2 * cut, h, color);
    rect(x, y + cut, w, h - 2 * cut, color);
  }
  function disk(x, y, r, color) {
    for (let i = -r; i <= r; i++) {
      const k = Math.round(Math.sqrt(r * r - i * i));
      rect(x - k, y + i, 2 * k + 1, 1, color);
    }
  }

  // 跨海大桥与城市天际线。夕阳和晚霞随季度变化。
  const quarter = Math.floor((month - 1) / 3) % 4;
  const [top, sky, horizon, far, near] = seasons[quarter];
  rect(0, 0, 252, 152, plum);
  for (let i = 0; i < 24; i++) {
    rect(53, i * 3, 145, 3, i < 9 ? top : sky);
    ctx.globalAlpha = i < 9 ? i / 9 : (i - 9) / 15;
    rect(53, i * 3, 145, 3, i < 9 ? sky : horizon);
    ctx.globalAlpha = 1;
  }
  const sunY = [21, 16, 29, 23][quarter];
  disk(144, sunY, 13, '#fff7bf55');
  disk(144, sunY, 10, milk);
  if (quarter === 3) disk(148, sunY - 3, 9, sky);
  for (const [x, y] of [
    [55, 23],
    [97, 16],
    [127, 29],
    [163, 22],
  ]) {
    const white = quarter === 3 ? '#b5a0ed' : milk;
    rect(x, y, 29, 2, white);
    rect(x + 5, y - 2, 17, 2, white);
    rect(x + 8, y - 4, 8, 2, white);
    rect(x + 16, y + 3, 9, 1, white);
  }
  for (const [x, y] of [
    [91, 25],
    [97, 28],
    [122, 19],
  ]) {
    rect(x, y, 2, 1, near);
    rect(x + 2, y + 1, 2, 1, near);
    rect(x + 4, y, 2, 1, near);
  }
  for (let i = 0; i < 24; i++) {
    const x = 54 + 6 * i,
      y = 39 + ((i * 11) % 10);
    rect(x, y, 6, 17, far);
    rect(x + 1, y - 2, 3, 2, far);
    if (i % 4 === 1) rect(x + 3, y - 6, 1, 5, far);
  }
  rect(54, 52, 143, 18, sky);
  for (let i = 0; i < 30; i++)
    rect(55 + ((i * 19) % 132), 54 + ((i * 7) % 11), 4 + (i % 6), 1, i % 2 ? far : horizon);
  for (const x of [99, 153]) {
    rect(x - 2, 29, 5, 31, '#a45266');
    rect(x - 1, 28, 2, 31, flame);
    rect(x - 3, 31, 7, 2, '#e65946');
    rect(x - 3, 39, 7, 2, '#e65946');
    rect(x - 3, 56, 7, 4, near);
  }
  for (let x = 65; x < 193; x++) {
    const d = Math.min(Math.abs(x - 99), Math.abs(x - 153));
    const y = 45 - Math.round(13 * (1 - d / 27) ** 2);
    rect(x, y, 1, 1, '#a45266');
    if (x % 4 === 1) rect(x, y + 1, 1, 48 - y, '#ce6b63');
  }
  rect(54, 48, 143, 3, near);
  rect(54, 48, 143, 1, '#e26b53');
  for (const [x, y, w] of [
    [58, 32, 11],
    [69, 41, 9],
    [77, 52, 11],
    [88, 58, 15],
    [161, 56, 9],
    [170, 40, 9],
    [179, 33, 11],
    [190, 43, 7],
  ]) {
    rect(x, y, w, 69 - y, near);
    rect(x, y, 2, 69 - y, far);
    rect(x + 3, y - 2, w - 5, 2, near);
    for (let j = y + 2; j < 67; j += 4)
      for (let k = x + 3; k < x + w - 1; k += 3) rect(k, j, 2, 2, (j + k) % 3 ? far : gold);
  }
  for (let i = 0; i < 43; i++) {
    rect(120 - i, 7 + i, 7, 1, '#ffffff24');
    rect(131 - i, 7 + i, 2, 1, '#ffffff24');
  }
  for (const x of [54, 82, 110, 167, 193]) {
    rect(x, 0, 4, 70, ink);
    rect(x + 2, 0, 2, 70, steel);
  }
  box(52, 66, 147, 7, steel);
  rect(53, 67, 145, 2, ice);
  rect(0, 0, 252, 6, ink);
  rect(0, 1, 252, 2, '#79688a');
  for (const x of [59, 160]) {
    rect(x + 5, 0, 1, 8);
    rect(x + 26, 0, 1, 8);
    box(x, 7, 32, 5, steel);
    rect(x + 2, 10, 28, 2, milk);
  }

  // 地板和走线
  rect(0, 73, 252, 79, '#b598aa');
  for (let j = 0; j < 6; j++) {
    const y = 73 + j * 14;
    for (let i = -1; i < 10; i++) {
      const x = i * 29 + (j % 2 ? 11 : 0);
      rect(x, y, 28, 13, (i + j) % 2 ? '#d6bab0' : '#edc8ae');
      rect(x + 1, y, 26, 1, '#ffe5bf');
      rect(x + 3, y + 5, 7, 1, '#c9a49e');
    }
  }
  rect(0, 73, 252, 5, '#56345659');
  for (const [x, y, w] of [
    [211, 94, 29],
    [183, 97, 30],
    [133, 100, 52],
    [90, 103, 45],
  ]) {
    rect(x, y, w, 2);
    rect(x, y, 2, 4);
  }
  // 模型展示屏：模型升级时增加天线、耳翼、星冠。
  const worried = reputation < 30 || cash <= 0;
  const mood = worried ? '#ff8d8d' : mint;
  box(3, 8, 49, 44, '#8575a9');
  rect(4, 9, 47, 1, ice);
  box(6, 11, 43, 32, '#302752');
  for (let i = 0; i < 7; i++) rect(7, 13 + i * 4, 41, 1, '#3a305c');
  for (let i = 0; i < 4; i++) rect(9 + i * 10, 46, 8, 2, i < model ? mood : plum);
  const bob = tick % 6 >= 4 ? 1 : 0;
  const sy = 22 + bob;
  if (model >= 2) {
    rect(27, sy - 5, 2, 6, milk);
    rect(26, sy - 7, 4, 4, mint);
  }
  if (model >= 3)
    for (const x of [10, 38]) {
      box(x, sy + 1, 8, 9, gold);
      rect(x + 1, sy + 3, 6, 2, milk);
    }
  if (model >= 4) {
    rect(21, sy - 6, 14, 5, gold);
    for (const x of [21, 27, 33]) rect(x, sy - 9, 2, 4, gold);
    rect(27, sy - 4, 2, 2, flame);
  }
  round(15, sy - 2, 26, 16, ink);
  round(16, sy - 1, 24, 14, flame);
  rect(18, sy, 20, 2, '#ffbb73');
  for (const x of [12, 39]) box(x, sy + 5, 5, 6, flame);
  for (const x of [17, 23, 29, 35]) rect(x, sy + 12, 3, 4, flame);
  for (const x of [20, 33]) rect(x, sy + 4, 3, tick % 10 === 7 ? 1 : 5);
  rect(26, sy + 8, 4, 1);
  rect(25, sy + (worried ? 9 : 7), 1, 2);
  rect(30, sy + (worried ? 9 : 7), 1, 2);
  for (const [x, y] of [
    [11, 16],
    [44, 38],
    [42, 17],
    [11, 36],
  ]) {
    rect(x - 1, y, 3, 1, mood);
    if ((tick + x) % 3) rect(x, y - 1, 1, 3, mood);
  }
  box(0, 69, 55, 10, '#9672a1');
  box(0, 66, 55, 4, '#ab6c5d');
  for (let i = 0; i < 7; i++) {
    const h = 8 + ((i * 3) % 6);
    box(4 + i * 4, 67 - h, 5, h, [gold, flame, mint, ice][i % 4]);
    rect(5 + i * 4, 63, 3, 1, milk);
  }
  function plant(x, y) {
    rect(x - 1, y - 12, 2, 12, '#306253');
    for (const [dx, dy, w, h] of [
      [-9, -13, 8, 6],
      [1, -16, 7, 8],
      [-4, -21, 6, 9],
      [0, -10, 10, 7],
      [-7, -7, 7, 5],
    ]) {
      round(x + dx, y + dy, w, h, ink, 1);
      round(x + dx + 1, y + dy + 1, w - 2, h - 2, dx < 0 ? '#26a582' : '#56cc85', 1);
      rect(x + dx + 1, y + dy + 1, 3, 1, '#bbef9a');
    }
    box(x - 5, y, 11, 9, '#ef8557');
    box(x - 6, y - 2, 13, 4, '#ffbf6a');
    rect(x - 3, y + 2, 2, 5, '#ffb772');
  }
  plant(44, 59);
  plant(181, 73);

  // 两列机架，空槽、带电单元和灯号分别绘制。
  for (let col = 0; col < 2; col++) {
    const x = 198 + col * 26;
    rect(x + 3, 91, 24, 4, plum);
    box(x, 16, 26, 77, steel);
    rect(x + 1, 17, 23, 2, ice);
    box(x + 2, 20, 22, 7, plum);
    for (let j = 0; j < 5; j++) rect(x + 4 + j * 3, 22, 2, 3);
    rect(x + 20, 22, 2, 2, servers > col ? mint : flame);
    for (let i = 0; i < 4; i++) {
      const y = 73 - i * 15;
      const live = servers > i * 2 + col;
      box(x + 2, y, 22, 14, live ? '#413d68' : '#625b80');
      rect(x + 4, y + 2, 18, 1, live ? pool : steel);
      for (let k = 0; k < 3; k++) rect(x + 4, y + 5 + 2 * k, live ? 9 : 17, 1, ink);
      if (!live) continue;
      for (let k = 0; k < 3; k++)
        rect(x + 4 + 3 * k, y + 11, 2, 1, (i + k + tick + col) % 3 ? mint : gold);
      disk(x + 18, y + 8, 4, ink);
      const spin = (i + tick) % 2;
      rect(x + 17, y + 7, 3, 3, steel);
      for (const d of [-1, 1]) {
        rect(x + 18 + spin * d, y + 8 + d * 3, 1, 1, pool);
        rect(x + 18 + d * 3, y + 8 - spin * d, 1, 1, pool);
      }
    }
    rect(x + 2, 89, 22, 2, plum);
  }
  rect(204, 10, 37, 6);
  rect(206, 12, 33, 2, '#9378af');
  rect(212, 5, 2, 8);
  rect(231, 5, 2, 8);

  function mug(x, y) {
    box(x + 5, y + 1, 4, 5, milk);
    box(x, y, 7, 8, milk);
    rect(x + 1, y + 1, 5, 1, '#8b4750');
    rect(x + 2, y + 4, 3, 2, flame);
    rect(x + 3, y - 3, 1, 2, milk);
    rect(x + 2 + (tick % 2), y - 6, 1, 3, milk);
  }
  function bench(x, y, w) {
    rect(x + 3, y + 2, w - 6, 12, plum);
    box(x + 1, y + 5, w - 2, 9, '#bb725d');
    rect(x + 4, y + 7, w - 8, 2, '#7b4860');
    for (let i = 0; i < 3; i++) rect(x + w - 7 - i * 3, y + 10, 2, 2, plum);
    box(x, y, w, 6, '#e98357');
    rect(x + 1, y + 1, w - 2, 2, '#ffcf7e');
  }
  const coats = [
    '#469ed8',
    '#ff765f',
    '#53cab3',
    '#d390e6',
    '#e8a53a',
    '#6d79d1',
    '#d67599',
    '#59b7e5',
  ];
  const hairs = [
    '#413356',
    '#61354e',
    '#a44c46',
    '#474469',
    '#a15a33',
    '#33284d',
    '#63396a',
    '#3b2952',
  ];
  const extra = (staff) => Math.min(4, Math.max(0, staff - 4));
  const backs = extra(engineers) + extra(support);
  // 扩编后靠窗增加第二排工位。
  for (let i = 0; i < backs; i++) {
    const x = 5 + 23 * i;
    box(x, 74, 22, 16, '#635782');
    const headset = i >= extra(engineers);
    round(x + 3, 60, 15, 15, ink);
    round(x + 4, 61, 13, 13, '#ffbf80');
    rect(x + 4, 61, 13, 5, hairs[i]);
    rect(x + 6, 62, 5, 1, steel);
    rect(x + 6, 68, 2, 3);
    rect(x + 13, 68, 2, 3);
    if (i % 3 === 1) {
      rect(x + 4, 67, 13, 1);
      rect(x + 5, 71, 4, 1);
      rect(x + 12, 71, 4, 1);
    }
    if (i % 3 === 2) {
      box(x + 4, 59, 12, 5, coats[i]);
      rect(x + 2, 63, 16, 1);
    }
    if (headset) {
      box(x + 1, 66, 4, 6, gold);
      box(x + 16, 66, 4, 6, gold);
    }
    box(x + 2, 74, 17, 8, coats[i]);
    box(x + 4, 74, 14, 9, steel);
    rect(x + 9, 77, 4, 2, milk);
    bench(x, 82, 23);
  }

  function person(id, headset) {
    const hair = hairs[id],
      tee = coats[id];
    const skin = ['#ffcc91', '#f7b37c', '#df885e', '#ffce93'][id % 4];
    const step = (tick + id * 3) % 8;
    const blink = (tick + id * 2) % 11 === 6;
    // 转椅、工鞋和衣袖
    rect(8, 137, 3, 10);
    rect(2, 145, 16, 2);
    rect(2, 147, 3, 2);
    rect(15, 147, 3, 2);
    round(1, 114, 11, 22, ink);
    round(2, 115, 9, 20, '#78749b');
    rect(3, 117, 2, 12, ice);
    box(3, 134, 16, 5, steel);
    box(11, 133, 9, 11, plum);
    box(14, 140, 9, 5, tee);
    rect(16, 141, 5, 1, milk);
    round(5, 119, 15, 15, ink);
    round(6, 120, 13, 13, tee);
    rect(7, 123, 2, 8, '#ffffff66');
    const arm = step % 2;
    box(12, 124, 12, 6, tee);
    box(20, 123 - arm, 6, 5, skin);
    rect(14, 123, 5, 4, tee);
    // 发型、眼镜、耳麦和面部
    if (id === 2 || id === 5) round(0, 99, 10, 22, hair);
    if (id === 4 || id === 7) {
      disk(5, 100, 5, ink);
      disk(5, 100, 4, hair);
    }
    round(3, 101, 20, 20, ink, 3);
    round(4, 102, 18, 18, skin, 3);
    if (blink) rect(16, 114, 4, 1);
    else rect(17, 112, 2, 4);
    rect(15, 116, 3, 1, '#eb7b61');
    rect(19, 117, 3, 1);
    round(1, 97, 21, 15, ink, 3);
    round(2, 98, 19, 13, hair, 3);
    rect(10, 108, 12, 4, skin);
    rect(11, 107, 11, 1);
    rect(3, 108, 7, 8, hair);
    rect(4, 100, 10, 2, '#ffffff39');
    rect(4, 102, 4, 2, '#ffffff39');
    for (let i = 0; i < 3; i++) rect(10 + 4 * i, 106, 3, 3 + ((i + id) % 3), hair);
    if (id % 3 === 0) {
      box(3, 97, 18, 8, tee);
      box(6, 103, 19, 4, tee);
      rect(14, 99, 4, 3, milk);
    }
    if (id === 1 || id === 3 || id === 6) {
      rect(10, 111, 13, 1);
      rect(14, 112, 1, 5);
      rect(22, 112, 1, 5);
      rect(15, 116, 7, 1);
      rect(15, 112, 2, 1, milk);
    }
    if (headset) {
      rect(6, 100, 2, 12);
      rect(7, 98, 2, 3);
      rect(9, 96, 8, 2);
      box(3, 107, 8, 10, gold);
      rect(5, 109, 4, 6, '#b65b49');
      rect(7, 116, 2, 3);
      rect(8, 118, 9, 1);
      rect(15, 117, 3, 2);
    } else box(5, 111, 5, 5, skin, hair);
  }

  for (let n = 0; n < 4; n++) {
    const x = n * 63;
    const staff = n < 2 ? engineers : support;
    // 同一部门的前两名各有一张桌子，第三、四位面对面结对。
    const count = Number(staff >= 1 + (n % 2)) + Number(staff >= 3 + (n % 2));
    rect(x + 3, 140, 59, 7, '#72547c66');
    if (count === 0) {
      box(x + 9, 123, 28, 17, '#c18a63');
      box(x + 7, 121, 31, 5, '#f8b86f');
      rect(x + 15, 127, 12, 8, milk);
      for (let i = 0; i < 4; i++) rect(x + 16 + i * 3, 129, 2, 4, plum);
      box(x + 18, 109, 22, 13, '#f8bb7c');
      rect(x + 25, 110, 6, 11, '#df885e');
      plant(x + 50, 136);
      continue;
    }
    bench(x + 18, 128, 41);
    if (count === 1) {
      mug(x + 49, 120);
      box(x + 41, 124, 9, 5, milk);
      rect(x + 43, 126, 6, 1, steel);
    }
    box(x + 21, 125, 16, 4, steel);
    for (let i = 0; i < 4; i++) rect(x + 23 + 3 * i, 126, 2, 1, ice);
    const mx = x + (count === 1 ? 30 : 22);
    box(mx + 6, 117, 5, 11, steel);
    box(mx + 2, 126, 14, 3, ice);
    box(mx, 104, 18, 19, steel);
    box(mx + 1, 106, 15, 14, '#304364');
    for (let i = 0; i < 4; i++)
      rect(
        mx + 3 + (i % 2) * 2,
        108 + i * 3,
        3 + ((i * 5 + tick + n) % 7),
        1,
        [mint, gold, pool, mint][i],
      );
    rect(mx + 13, 121, 2, 1, mint);
    for (let j = 0; j < count; j++) {
      ctx.save();
      ctx.translate(x + (j ? 63 : 0), 0);
      ctx.scale(j ? -1 : 1, 1);
      person(n + 4 * j, n >= 2);
      ctx.restore();
    }
  }
}
