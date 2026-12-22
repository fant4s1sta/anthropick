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
export function initWindow(sim) {
  $('sound').onclick = () => {
    sound = !sound;
    $('sound').setAttribute('aria-pressed', sound);
    $('sound').setAttribute('aria-label', ($('sound').title = sound ? '关闭音效' : '开启音效'));
    $('sound')
      .querySelector('use')
      .setAttribute('href', sound ? '#loud' : '#silent');
    play(440, 660, 880);
  };

  function windowMode(type) {
    sim.classList.toggle('big', type === 'big');
    sim.classList.toggle('collapsed', type === 'collapsed');
    for (const [id, mode, word] of [
      ['min', 'collapsed', '最小化'],
      ['max', 'big', '最大化'],
    ]) {
      $(id).setAttribute('aria-label', ($(id).title = type === mode ? '还原' : word));
    }
    $('min').setAttribute('aria-expanded', type !== 'collapsed');
    if (type === 'normal') focusSection(sim);
  }
  $('min').onclick = () => windowMode(sim.classList.contains('collapsed') ? 'normal' : 'collapsed');
  $('max').onclick = () => windowMode(sim.classList.contains('big') ? 'normal' : 'big');
  $('close').onclick = () => {
    sim.hidden = true;
    windowMode('normal');
    $('reopen').hidden = false;
    $('reopen').focus();
    play(220, 110);
  };
  $('reopen').onclick = () => {
    sim.hidden = false;
    $('reopen').hidden = true;
    focusSection(sim);
    play(330, 660);
  };
  document.addEventListener('keydown', (e) => {
    if (
      e.key === 'Escape' &&
      !document.querySelector('dialog[open]') &&
      sim.classList.contains('big')
    )
      windowMode('normal');
  });
}
export function focusSection(el) {
  el.scrollIntoView({ block: 'nearest', behavior: 'instant' });
}
