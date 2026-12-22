const icons = {
  egg: '.....kkkk...../....kwwwwk..../...kwwwwwwk.../..kwwwwwwwk.../..kwwwwwwwwk../.kwwyyyywwwk../.kwyyyyyywwwk./kwwyyyooywwwk./kwwyyooyywwwwk/kwwwyyyywwwwwk/.kwwwwwwwwwggk/..kggwwwwggkk./...kkkkkkkk...',
  mail: '............../............../kkkkkkkkkkkkkk/kwwwwwwwwwwwwk/kkwwwwwwwwwwkk/kwkkwrrrrwkkwk/kwwwkrrrrkwwwk/kwwwwkrrkwwwwk/kwwwkwwwwkwwwk/kwkkwwwwwwkkwk/kkggggggggggkk/kkkkkkkkkkkkkk',
  cat: '..k........k../.kok......kok./.kookkkkkkook./.kooyoyyoyyok./kyyyyoyyoyyyyk/kyyyyyyyyyyyyk/kyykyyyyyykyyk/kyykyyrryykyyk/kwyyywkkwyyywk/kwwwwkwwkwwwwk/.kwwwwwwwwwwk./..kkkkkkkkkk..',
  face: '....kkkkkk..../..kkyyyyyykk../.kyyyyyyyyyyk./.kyyyyyyyyyyk./kyyykyyyykyyyk/kyyykyyyykyyyk/kyyyyyyyyyyyyk/kyykkkkkkkkyyk/kyykkkkkkkkyyk/.kyykrorrkyyk./.kyyykkkkyyyk./..kkyyyyyykk../....kkkkkk....',
  cup: '...k..k......./..k....k....../...k..k......./kkkkkkkkkkk.../kbbbbbbbbbk.../kwwwwwwwwwkkk./kwwwwwwwwwkwk./kwwwwwwwwwkwk./kggwwwwwwwkkk./.kggwwwwwk..../..kkkkkkk...../kkkkkkkkkkkkk.',
  clock:
    '....kkkkkk..../..kkwwwwwwkk../.kwwwwwwwwwwk./.kwwwwkwwwwwk./kwwwwwkwwwwwwk/kwwwwwkwwwwwwk/kwwwwwkkkwwwwk/kwwwwwwwwwwwwk/kwwwwwwwwwwwgk/.kwwwwwwwwwgk./.kgwwwwwwwggk./..kkggggggkk../....kkkkkk....',
  calc: '.kkkkkkkkkkkk./.kggggggggggk./.kgbbbbbbbbgk./.kgbbbbbbbbgk./.kggggggggggk./.kgwwgwwgrrgk./.kgwwgwwgrrgk./.kggggggggggk./.kgwwgwwgwwgk./.kgwwgwwgwwgk./.kggggggggggk./.kkkkkkkkkkkk.',
  code: 'kkkkkkkkkkkkkk/kbbbbbbbbbbbbk/kbbbwbbbbbbbbk/kbbbbwbbbbbbbk/kbbbbwbbbbbbbk/kbbbwbbwwwbbbk/kbbbbbbbbbbbbk/kkkkkkkkkkkkkk/.....kggk...../...kkkkkkkk...',
  note: '..........kkk./.......kkkbbk./....kkkbbbbbk./....kbbbbbkkk./....kbbkkk..k./....kkk.....k./....k.......k./....k....kkkk./.kkkk...kbbbk./kbbbk...kbbbk./kbbbk....kkk../.kkk..........',
};
export function pixel(name) {
  const colors = {
    k: '#261c19',
    w: '#fffdf6',
    y: '#ffce39',
    o: '#f79024',
    g: '#c8c4b8',
    r: '#f76248',
    b: '#679bd8',
  };
  let paths = '';
  icons[name].split('/').forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (colors[c]) paths += '<path fill="' + colors[c] + '" d="M' + x + ' ' + y + 'h1v1h-1z"/>';
    }),
  );
  return '<svg aria-hidden="true" viewBox="0 0 14 14">' + paths + '</svg>';
}
