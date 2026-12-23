const $ = (id) => document.getElementById(id);
export { $ as byId };
export function closeOnBackdrop(dialog) {
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    const { clientX: x, clientY: y } = event;
    if (x < left || x > right || y < top || y > bottom) dialog.close();
  });
}

let audio,
  sound = false,
  timeout;
export function play(...freqs) {
  if (!sound) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume();
    freqs.forEach((hz, i) => {
      const o = audio.createOscillator(),
        v = audio.createGain(),
        t = audio.currentTime + i * 0.095;
      o.type = 'square';
      o.frequency.value = hz;
      v.gain.setValueAtTime(0.04, t);
      v.gain.exponentialRampToValueAtTime(0.0001, t + 0.135);
      o.connect(v);
      v.connect(audio.destination);
      o.start(t);
      o.stop(t + 0.14);
    });
  } catch {}
}
export function notify(msg) {
  clearTimeout(timeout);
  $('notice').textContent = msg;
  timeout = setTimeout(() => ($('notice').textContent = ''), 2800);
}
export function initSound() {
  $('sound').onclick = () => {
    sound = !sound;
    $('sound').setAttribute('aria-pressed', sound);
    $('sound').setAttribute('aria-label', ($('sound').title = sound ? '关闭音效' : '开启音效'));
    $('sound')
      .querySelector('use')
      .setAttribute('href', sound ? '#loud' : '#silent');
    play(440, 660, 880);
  };
}
