const posterFont = '"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
export function makePoster(item, masked, art) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1440;
  const c = canvas.getContext('2d');
  const ink = '#201c19',
    orange = '#ff864d',
    cream = '#fff9eb',
    red = '#c73722';
  const rect = (x, y, w, h, color) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const outline = (x, y, w, h, width = 5, color = ink) => {
    c.lineWidth = width;
    c.strokeStyle = color;
    c.strokeRect(x, y, w, h);
  };
  const font = (size, bold = false, pixel = false) => {
    c.font = (bold && !pixel ? 'bold ' : '') + size + 'px ' + (pixel ? 'Pixel,' : '') + posterFont;
  };
  const text = (s, x, y, size, color = ink, bold = false, pixel = false) => {
    font(size, bold, pixel);
    c.fillStyle = color;
    c.textBaseline = 'middle';
    c.fillText(s, x, y);
    if (bold && pixel) {
      c.strokeStyle = color;
      c.lineWidth = size * 0.025;
      c.strokeText(s, x, y);
    }
  };
  function wrap(str, width, size, bold = false) {
    font(size, bold);
    const clean = str.replace(/\s+/gu, ' ').trim();
    const chars =
      typeof Intl.Segmenter === 'function'
        ? Array.from(
            new Intl.Segmenter('zh', { granularity: 'grapheme' }).segment(clean),
            (v) => v.segment,
          )
        : Array.from(clean);
    let a = [],
      row = '';
    for (const ch of chars) {
      if (row && c.measureText(row + ch).width > width) {
        if ('。，、：！？）」》；'.includes(ch) && row.length > 1) {
          const arr = [...row];
          const last = arr.pop();
          a.push(arr.join(''));
          row = last;
        } else {
          a.push(row);
          row = '';
        }
      }
      row += ch;
    }
    if (row) a.push(row);
    return a;
  }
  function fit(str, w, sz, limit, bold = false, min = 32) {
    let lines = wrap(str, w, sz, bold);
    while (lines.length > limit && sz > min) {
      sz -= 2;
      lines = wrap(str, w, sz, bold);
    }
    if (lines.length > limit) {
      lines = lines.slice(0, limit);
      lines[limit - 1] =
        Array.from(lines[limit - 1])
          .slice(0, -1)
          .join('') + '…';
    }
    return { lines, sz };
  }
  const block = (layout, x, y, step, color = ink, bold = false) =>
    layout.lines.forEach((l, i) => text(l, x, y + i * step, layout.sz, color, bold));
  function dash(y) {
    rect(84, y, 912, 3, ink);
    for (let x = 100; x < 996; x += 28) rect(x, y, 12, 3, cream);
  }
  rect(0, 0, 1080, 1440, '#ffc08b');
  for (let y = 0; y < 1440; y += 22) for (let x = 0; x < 1080; x += 22) rect(x, y, 4, 4, '#efa36c');
  rect(44, 46, 1016, 1376, ink);
  rect(32, 32, 1016, 1376, cream);
  outline(32, 32, 1016, 1376, 7);
  rect(36, 36, 1008, 98, orange);
  rect(36, 134, 1008, 6, ink);
  const crab = [
    '..##########..',
    '..##########..',
    '..#.######.#..',
    '###.######.###',
    '##############',
    '#.##########.#',
    '..#..#..#..#..',
    '..#..#..#..#..',
  ];
  crab.forEach((r, y) =>
    [...r].forEach((v, x) => {
      if (v === '#') rect(80 + x * 6, 60 + y * 6, 6, 6, ink);
    }),
  );
  text('拒绝研究所', 187, 85, 48, ink, true, true);
  text('非官方恶搞 · 纯属虚构', 653, 85, 35, ink, true);
  text('封号通知书', 78, 268, 115, ink, true, true);
  text('Claude  /  模拟地点 · 中国大陆', 85, 377, 39, ink, true);
  if (art.naturalWidth) {
    c.save();
    c.globalCompositeOperation = 'multiply';
    c.drawImage(art, 691, 184, 311, 207);
    c.restore();
  } else {
    text('403', 736, 265, 114, red, true, true);
    text('拒绝访问', 733, 369, 51, ink, true, true);
  }
  dash(438);
  const ask = fit(masked ? '原话已隐去，罪名依然成立。' : item.ask, 886, 45, 2, true, 38);
  const delta = ask.lines.length === 2 ? 55 : 0;
  text('你的原话', 86, 498, 36, '#77533d', true);
  block(ask, 86, 561, 56, ink, true);
  const reason = fit(item.reason, 660, 46, 1, true);
  rect(84, 624 + delta, 200, 66, ink);
  text('封号理由', 105, 657 + delta, 39, cream, false, true);
  block(reason, 305, 657 + delta, 52, ink, true);
  const body = fit(item.response, 910, delta ? 40 : 44, 4, false, 36);
  const lineHeight = body.sz * 1.34;
  block(body, 85, 748 + delta, lineHeight);
  const memoY = Math.max(952, Math.ceil(748 + delta + (body.lines.length - 1) * lineHeight + 54));
  const memoHeight = 1234 - memoY;
  rect(91, memoY + 8, 912, memoHeight, ink);
  rect(83, memoY, 912, memoHeight, '#ffe29d');
  outline(83, memoY, 912, memoHeight);
  text('Dario 批注（虚构）', 112, memoY + 49, 42, '#8a3217', true, true);
  const memo = fit(item.memo, 847, Math.min(46, Math.floor((memoHeight - 92) / 3.55)), 3, true, 34);
  const pitch = Math.min((memoHeight - 84) / memo.lines.length, memo.sz * 1.32);
  block(
    memo,
    112,
    memoY + 69 + (memoHeight - 69 - (memo.lines.length - 1) * pitch) / 2,
    pitch,
    ink,
    true,
  );
  text('造福全人类＊', 85, 1304, 47, ink, true, true);
  text('＊以地图为准', 86, 1359, 36, '#76523a', false, true);
  c.save();
  c.translate(820, 1312);
  c.rotate(-0.105);
  outline(-163, -52, 326, 104, 8, red);
  outline(-151, -40, 302, 80, 3, red);
  text('已 封 号', -113, 1, 59, red, true, true);
  c.restore();
  return canvas;
}
