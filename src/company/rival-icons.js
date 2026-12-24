// 每行一个像素条，句点透明。按颜色合并相邻像素，小头像与大头像共用一张图。
const palette = {
  k: '#282039',
  w: '#fff9e0',
  p: '#c48bff',
  v: '#8551d7',
  l: '#eccfff',
  b: '#438af4',
  d: '#2954b5',
  c: '#76deff',
  y: '#ffdc36',
  o: '#ff9e2e',
  r: '#ff7180',
};

const sprites = [
  [
    '.......kkkkkk.......',
    '.....kkllllllkk.....',
    '....klwwlllllpvk....',
    '....kwlpkkkkppvk....',
    '....klpk....klvk....',
    '....klpk....klvk....',
    '...kkkkkkkkkkkkkk...',
    '..kllpppppppppppvk..',
    '..klppppppppppppvk..',
    '.kkppkkkkkkkkkkpvkk.',
    'klkppkcckkkkcckpvkvk',
    'kpkppkcckkkkcckpvkvk',
    'kvkppkkkkkkkkkkpvkvk',
    '.kkpprrpppppprrpvkk.',
    '..kppppkppppkpppvk..',
    '..kvppppkkkkpppvvk..',
    '...kkvvvvvvvvvvkk...',
    '.....kkkkkkkkkk.....',
    '.....kppk..kppk.....',
    '.....kkkk..kkkk.....',
  ],
  [
    '....................',
    '...kk..........kk...',
    '...kck..kkkk..kck...',
    '...kcbkkcccckkbck...',
    '...kcbbbbccbbbbck...',
    '..kcbkkkkbbkkkkbck..',
    '..kbkwwwwkkwwwwkbk..',
    '.kckwwkkwkkwwkkwkbk.',
    '.kbkwwkkwkkwwkkwkdk.',
    '.kbkwwwwwkkwwwwwkdk.',
    '.kbbkwwwkyykwwwkbdk.',
    'kckbbkkkkookkkkbbkdk',
    'kbkbbccwwkkwwccbbkdk',
    'kdkbbccwwwwwwccbbkdk',
    '.kkdbccwcwwcwccbdkk.',
    '...kdbccwwwwccbdk...',
    '....kkdbbbbbbdkk....',
    '.....kkkkkkkkkk.....',
    '.....kook..kook.....',
    '.....kkkk..kkkk.....',
  ],
  [
    '........kkkk........',
    '.......kwyyok.......',
    '.......kyoyok.......',
    '.......kyyyok.......',
    '..kkk...kkkk...kkk..',
    '..koykkkkkkkkkkyok..',
    '..kyyyykkkkkkyyyyk..',
    '..kywwyyyyyyyyyyok..',
    '.kywyyyyyyyyyyyyyok.',
    '.kyyyykkyyyykkyyyok.',
    '.kyyyykkyyyykkyyyok.',
    '.kyrryykkkkkkyyrryk.',
    '.kyyyykrwwwrrkyyyok.',
    '.kyyyykrkrrkrkyyyok.',
    '..kyyykrrrrrrkyyok..',
    '..koyyykkkkkkyyook..',
    '...kkoyyyyyyyyokk...',
    '.....kkkkkkkkkk.....',
    '.....kook..kook.....',
    '.....kkkk..kkkk.....',
  ],
];

function toSvg(rows) {
  const paths = new Map();
  rows.forEach((row, y) => {
    for (const { 0: run, index: x } of row.matchAll(/([a-z])\1*/g)) {
      const color = palette[run[0]];
      paths.set(color, (paths.get(color) ?? '') + `M${x} ${y}h${run.length}v1H${x}z`);
    }
  });
  const art = Array.from(paths, ([fill, d]) => `<path fill="${fill}" d="${d}"/>`).join('');
  return `<svg class="rival-icon" aria-hidden="true" viewBox="0 0 20 20" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">${art}</svg>`;
}

const icons = sprites.map(toSvg);
export const rivalIcon = (index) => icons[index];
