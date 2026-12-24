import './styles/app.css';
import { initGame } from './game/view.js';
import { initCompany } from './company/view.js';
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
initCompany({ openPanel, line });

function switchMode() {
  const desk = location.hash === '#desk';
  $('hq').hidden = desk;
  $('game').hidden = !desk;
  for (const id of ['ledger', 'collection', 'manual']) $(id).hidden = !desk;
  for (const id of ['accounts', 'guide']) $(id).hidden = desk;
  $('changeMode').querySelector('span').textContent = desk ? '经营公司' : '封号办事处';
  document.body.classList.toggle('managing', !desk);
  if (popup.open) popup.close();
  window.scrollTo(0, 0);
}
$('changeMode').onclick = () => {
  location.hash = $('game').hidden ? 'desk' : 'company';
};
window.addEventListener('hashchange', switchMode);
switchMode();
