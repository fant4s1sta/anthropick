const icons = {
  face: '....kkkkkk..../..kkyyyyyykk../.kyyyyyyyyyyk./.kyyyyyyyyyyk./kyyykyyyykyyyk/kyyykyyyykyyyk/kyyyyyyyyyyyyk/kyykkkkkkkkyyk/kyykkkkkkkkyyk/.kyykrorrkyyk./.kyyykkkkyyyk./..kkyyyyyykk../....kkkkkk....',
  cup: '...k..k......./..k....k....../...k..k......./kkkkkkkkkkk.../kbbbbbbbbbk.../kwwwwwwwwwkkk./kwwwwwwwwwkwk./kwwwwwwwwwkwk./kggwwwwwwwkkk./.kggwwwwwk..../..kkkkkkk...../kkkkkkkkkkkkk.',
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
