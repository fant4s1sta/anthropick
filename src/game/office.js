// 低分辨率画布上的接待窗口。人物和窗外景色按工单重新绘制。
const skies = [
  ['#75c9ff', '#ffe3ad', '#939cea', '#667bc9', '#fff8da'],
  ['#ff997f', '#ffdd96', '#cd83ac', '#9267a5', '#fff2b9'],
  ['#454c9c', '#f295b8', '#785991', '#454077', '#ffdc85'],
];

export function drawOffice(canvas, avatar, time, blink = false) {
  const ctx = canvas.getContext('2d');
  const ink = '#241d38',
    edge = '#423351',
    white = '#fff5d6';
  const rect = (x, y, w, h, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };
  const box = (x, y, w, h, c, b = 1) => {
    rect(x, y, w, h, ink);
    rect(x + b, y + b, w - b * 2, h - b * 2, c);
  };
  const [sky, light, far, near, sun] = skies[time];
  for (let i = 0; i < 10; i++) {
    rect(0, i * 11, 200, 11, sky);
    ctx.globalAlpha = i / 10;
    rect(0, i * 11, 200, 11, light);
    ctx.globalAlpha = 1;
  }
  // 天际线、窗框和百叶窗
  for (let i = -11; i <= 11; i++) {
    const w = Math.round(Math.sqrt(121 - i * i));
    rect(143 - w, 24 + time * 13 + i, w * 2, 1, sun);
  }
  for (const [x, y] of [
    [17, 29],
    [66, 21],
    [112, 42],
    [156, 35],
    [49, 49],
  ]) {
    rect(x, y, 33, 3, white);
    rect(x + 5, y - 3, 18, 4, white);
    rect(x + 11, y - 6, 8, 4, white);
  }
  for (let i = 0; i < 20; i++) {
    const x = i * 11,
      y = 52 + ((i * 31) % 27);
    rect(x, y, 10, 56, far);
    rect(x + 2, y - 4, 6, 5, far);
    if (i % 3 === 0) rect(x + 4, y - 13, 1, 10, far);
    const h = 69 + ((i * 13) % 24);
    rect(x - 4, h, 14, 45, near);
    rect(x - 4, h, 2, 45, far);
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 6; k++) rect(x + j * 3, h + 3 + k * 5, 2, 2, (i + j + k) % 4 ? far : sun);
  }
  for (const x of [0, 42, 165, 197]) {
    rect(x, 0, 4, 111, edge);
    rect(x, 0, 1, 111, ink);
  }
  rect(0, 101, 200, 13, edge);
  rect(0, 102, 200, 3, '#c9afd1');
  for (let i = 0; i < 3; i++) {
    rect(0, i * 6, 200, 5, ink);
    rect(0, i * 6, 200, 3, '#9388ae');
    rect(0, i * 6, 200, 1, '#efe0d2');
  }
  rect(184, 0, 1, 47, ink);
  box(183, 45, 3, 5, sun);
  // 值班小盆栽
  for (const [x, y, d] of [
    [16, 74, 1],
    [26, 66, -1],
    [30, 79, -1],
    [11, 85, 1],
    [20, 61, 1],
  ]) {
    for (let i = 0; i < 8; i++) {
      const w = Math.min(i + 1, 9 - i);
      rect(x + d * i - w, y + i * 2, w * 2, 4, ink);
      rect(x + d * i - w + 1, y + i * 2 + 1, w * 2 - 2, 3, d === 1 ? '#248575' : '#50c897');
    }
  }
  box(14, 92, 18, 14, '#e86e4f', 2);
  box(12, 89, 22, 6, '#ffac6e');
  rect(17, 95, 3, 9, '#ffbe78');

  // 方块头像。申请人有不同的发型、眼镜和工装。
  const n = avatar % 8;
  const hair = [
    '#392c46',
    '#d8d1e0',
    '#73415a',
    '#c76137',
    '#573454',
    '#2d2844',
    '#a95330',
    '#39345e',
  ][n];
  const skin = ['#ffcd92', '#ffd4a0', '#e99b6e', '#ffdaa2'][n % 4];
  const coat = [
    '#3898dc',
    '#ef7958',
    '#39b89a',
    '#f5b544',
    '#9874df',
    '#ed6f8a',
    '#599fca',
    '#51c2bb',
  ][n];
  const shade = '#d9805d';
  function block(x, y, w, h, c, b = 2) {
    box(100 + x, y, w, h, c, b);
  }
  block(-33, 95, 66, 28, coat);
  block(-25, 89, 50, 19, coat);
  rect(70, 100, 61, 17, coat);
  rect(79, 94, 42, 8, coat);
  block(-12, 84, 24, 18, white);
  block(-7, 81, 14, 16, skin);
  rect(97, 102, 6, 10, ink);
  rect(98, 102, 4, 9, '#ff864b');
  if (n % 3 === 1) {
    block(-32, 46, 64, 41, hair);
    block(-18, 27, 36, 28, hair);
  }
  block(-32, 62, 64, 15, skin);
  block(-25, 43, 50, 41, skin);
  block(-21, 77, 42, 12, skin);
  rect(81, 73, 38, 12, skin);
  rect(78, 56, 3, 20, shade);
  rect(81, 84, 4, 2, shade);
  rect(85, 86, 30, 1, shade);
  block(-29, 42, 58, 17, hair);
  block(-23, 35, 45, 17, hair);
  block(-14, 31, 30, 11, hair);
  rect(79, 40, 42, 12, hair);
  rect(88, 35, 25, 8, hair);
  for (let i = 0; i < 5; i++) {
    const x = 74 + i * 11,
      h = 4 + ((i * 7 + n * 3) % 9);
    rect(x, 51, 9, h, ink);
    rect(x, 50, 7, h - 1, hair);
  }
  rect(77, 45, 4, 9, '#ffffff48');
  rect(81, 41, 10, 4, '#ffffff48');
  if (n === 3 || n === 6) {
    block(-25, 35, 46, 15, coat);
    block(-33, 47, 56, 6, coat);
    rect(83, 37, 13, 3, white);
  }
  for (const x of [89, 110]) {
    rect(x - 4, 61, 7, 2, ink);
    rect(x - 2, blink ? 70 : 65, 5, blink ? 2 : 8, ink);
    if (!blink) rect(x - 1, 65, 2, 2, white);
    rect(x - 4, 75, 8, 3, '#f88e71');
    if (n % 2 === 0 || n === 1) {
      rect(x - 9, 62, 18, 2, ink);
      rect(x - 8, 74, 16, 2, ink);
      rect(x - 9, 63, 2, 11, ink);
      rect(x + 7, 63, 2, 11, ink);
      rect(x - 7, 64, 3, 2, white);
      rect(97, 66, 5, 2, ink);
    }
  }
  rect(96, 80, 8, 2, ink);
  rect(95, 78, 2, 3, ink);
  rect(103, 78, 2, 3, ink);
  if (n === 0 || n === 5) {
    block(-33, 55, 8, 20, '#6968a5');
    block(25, 55, 8, 20, '#6968a5');
    rect(70, 54, 3, 13, ink);
    rect(127, 54, 3, 13, ink);
    rect(124, 72, 3, 9, ink);
    rect(115, 80, 12, 2, ink);
    block(10, 78, 8, 5, '#9186bc', 1);
  }
  // 柜台、键盘和咖啡杯
  rect(0, 111, 200, 34, ink);
  rect(0, 113, 200, 32, '#c97658');
  rect(0, 114, 200, 3, '#ffba70');
  for (let i = 0; i < 16; i++) rect((i * 47) % 193, 120 + ((i * 11) % 22), 12, 1, '#9f5648');
  for (const x of [73, 112]) {
    box(x, 107, 15, 10, skin, 2);
    rect(x + 5, 112, 1, 3, shade);
    rect(x + 9, 112, 1, 3, shade);
  }
  box(148, 109, 21, 13, white, 2);
  box(140, 102, 22, 24, white, 2);
  rect(143, 104, 16, 3, '#793f37');
  rect(147, 112, 8, 7, '#ed6434');
  rect(145, 114, 12, 3, '#ed6434');
  for (const x of [149, 155]) {
    rect(x, 95, 2, 5, white);
    rect(x - 2, 91, 2, 4, white);
  }
  box(58, 123, 77, 20, '#dab9a5', 2);
  rect(61, 125, 71, 13, '#fff2cf');
  for (let i = 0; i < 11; i++)
    for (let j = 0; j < 3; j++) rect(64 + 6 * i, 126 + j * 4, 5, 3, edge);
  rect(79, 134, 34, 3, edge);
  box(16, 116, 32, 18, '#dfab8c', 2);
  box(18, 112, 32, 18, white, 2);
  for (let j = 0; j < 3; j++) rect(22, 117 + 3 * j, 15 + j * 3, 1, '#947e92');
  rect(39, 109, 5, 8, '#f04c3f');
}
