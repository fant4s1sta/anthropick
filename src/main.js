import './styles/app.css';
import { initGame } from './game/view.js';
import { byId as $, closeOnBackdrop, initSound, play } from './ui.js';

const popup = $('popup');
initSound();
closeOnBackdrop(popup);

function line(txt, tag = 'p', parent = $('inside')) {
  const el = document.createElement(tag);
  el.textContent = txt;
  parent.append(el);
  return el;
}
function openPanel(title, ...lines) {
  $('heading').textContent = title;
  $('inside').replaceChildren();
  lines.forEach((txt) => line(txt));
  if (!popup.open) popup.showModal();
  popup.scrollTop = 0;
  play(420, 580);
}
$('dismiss').onclick = () => popup.close();

initGame({ openPanel, line });
