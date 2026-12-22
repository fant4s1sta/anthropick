import './styles/app.css';
import './styles/responsive.css';
import './styles/poster.css';
import { classicMode, regionalMode } from './scenarios.js';
import { createSimulator, nextMemo, examplesPage } from './simulator.js';
import { createArchive } from './archive.js';
import { pixel } from './icons.js';
import { byId as $, closeOnBackdrop, focusSection, initWindow, notify, play } from './ui.js';
import { createPreview } from './poster/preview.js';

const question = $('question'),
  sim = $('sim'),
  popup = $('popup');
const decide = createSimulator();
const archive = createArchive();
const archiveNotes = new WeakMap();
let mode = regionalMode;
let batch = 0,
  busy = false,
  current,
  jokes = 0;
const openCard = createPreview({ art: document.querySelector('.art img'), changeMemo });
initWindow(sim);
closeOnBackdrop(popup);

// 示例与模式切换
function fillExamples() {
  $('chips').replaceChildren();
  for (const { label, icon } of examplesPage(mode, batch)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip';
    btn.innerHTML = pixel(icon);
    btn.append(label);
    btn.onclick = () => {
      if (busy) return;
      question.value = label;
      updateInputState();
      question.focus();
      play(540, 720);
    };
    $('chips').append(btn);
  }
}
function updateInputState() {
  $('count').textContent = question.value.length + ' / ' + question.maxLength;
  for (const b of $('chips').children)
    b.classList.toggle('chosen', b.textContent === question.value);
}
question.oninput = updateInputState;

function setMode(next) {
  if (busy || mode === next) return;
  mode = next;
  batch = 0;
  renderMode();
  play(410, 600);
}
function renderMode() {
  const regional = mode === regionalMode;
  $('region').setAttribute('aria-pressed', regional);
  $('classic').setAttribute('aria-pressed', !regional);
  $('quickCard').hidden = !regional;
  $('simName').textContent = mode.title;
  $('regionIntro').hidden = !regional;
  $('classicIntro').hidden = regional;
  $('bubble').textContent = mode.bubble;
  $('scene').textContent = mode.scene;
  $('submit').lastElementChild.textContent = mode.submit;
  question.placeholder = mode.placeholder;
  fillExamples();
  updateInputState();
}
$('region').onclick = () => setMode(regionalMode);
$('classic').onclick = () => setMode(classicMode);
$('random').onclick = () => {
  if (busy) return;
  batch++;
  fillExamples();
  updateInputState();
  play(420, 520);
};

// 提问、批注和通知书
function changeMemo(item) {
  item.baseMemo ??= item.memo;
  item.memo = nextMemo(item);
  if (item === current) $('memo').textContent = item.memo;
  if (archiveNotes.has(item)) archiveNotes.get(item).textContent = 'Dario 批注 · ' + item.memo;
  archive.save();
  play(620, 440);
}
function showAnswer(item) {
  current = item;
  $('makeCard').hidden = $('rotateMemo').hidden = !item.regional;
  $('again').className = item.regional ? 'chip' : 'primary';
  $('decision').textContent = mode.status;
  $('punchline').textContent = mode.punchline;
  $('original').textContent = '你的请求「' + item.ask + '」';
  for (const key of ['reason', 'response', 'memo']) $(key).textContent = item[key];
  $('request').hidden = true;
  $('answer').hidden = false;
  $('appeal').textContent = '我要申诉';
  if (!sim.hidden && !sim.classList.contains('collapsed') && !popup.open) {
    $('again').focus({ preventScroll: true });
    focusSection(sim.classList.contains('big') ? $('answer') : sim);
  }
}

function submitRequest(ask) {
  const result = decide(mode, ask);
  archive.add(result);
  showAnswer(result);
  return result;
}
$('request').onsubmit = (e) => {
  e.preventDefault();
  if (busy) return;
  const ask = question.value.trim();
  if (!ask) {
    notify('连空气也要审查？请先写点什么。');
    question.focus();
    play(160, 100);
    return;
  }
  busy = true;
  question.readOnly = true;
  $('submit').disabled = true;
  $('submit').lastElementChild.textContent = mode.pending;
  play(660, 520);
  setTimeout(() => {
    busy = false;
    question.readOnly = false;
    $('submit').disabled = false;
    $('submit').lastElementChild.textContent = mode.submit;
    submitRequest(ask);
    play(320, 240, 120);
  }, 550);
};
question.onkeydown = (e) => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    $('request').requestSubmit();
  }
};
$('again').onclick = () => {
  $('answer').hidden = true;
  $('request').hidden = false;
  question.value = '';
  updateInputState();
  question.focus({ preventScroll: true });
  focusSection($('request'));
  play(440, 620);
};
$('quickCard').onclick = () => {
  if (busy) return;
  const ask =
    question.value.trim() || mode.examples[Math.floor(Math.random() * mode.examples.length)].label;
  openCard(submitRequest(ask));
};
$('makeCard').onclick = () => openCard(current);
$('rotateMemo').onclick = () => changeMemo(current);

// 关于、档案与申诉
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
$('about').onclick = () => {
  openPanel(
    '关于拒绝研究所',
    '本所致力于在通用人工智能到来之前，率先实现通用人工拒绝。Claude 负责语言，Dario 负责地理。',
    '本站是非官方讽刺作品。「造福全人类」是本剧的虚构广告语。对白、封号情节和批注均为创作，并非 Dario Amodei 或 Anthropic 的原话。',
  );
  line('笑话背后的规则', 'h3');
  line(
    '中国大陆不在 Anthropic 的支持地区名单内。个人使用受实际所在地限制。Claude 帮助中心也将从不支持的地区注册列为可能封号的原因。说中文或持有中国护照本身不等于触发这条规则。',
  );
  for (const [text, url] of [
    ['支持地区政策', 'https://www.anthropic.com/legal/supported-regions'],
    [
      '官方封号及申诉说明',
      'https://support.claude.com/en/articles/8241253-safeguards-warnings-and-appeals',
    ],
  ]) {
    const link = line(text, 'a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
  line('关于这台模拟器', 'h3');
  line('通知书由浏览器本地生成，默认包含你输入的原话。分享前可以选择隐藏原话。');
  line(
    '场景固定在中国大陆，不读取你的位置。提问只在本地匹配预写的段子。最近 30 条记录保存在当前浏览器，可在「拒绝档案」中清空。这里的申诉不会发送给 Anthropic。',
  );
};
$('archive').onclick = () => {
  const records = archive.records;
  openPanel(
    '拒绝档案',
    records.length
      ? '最近的 ' + records.length + ' 份拒绝书 · 仅在本机保存'
      : '档案柜空空如也。你还没给我们机会说不。',
  );
  for (const r of records) {
    const d = line('', 'details');
    line(r.ask, 'summary', d);
    line('驳回理由 · ' + r.reason, 'p', d);
    line(r.response, 'p', d);
    archiveNotes.set(r, line('Dario 批注 · ' + r.memo, 'p', d));
    if (r.appeal) line('申诉结果 · ' + r.appeal, 'p', d);
    if (r.regional) {
      const button = line('生成封号通知书', 'button', d);
      button.className = 'chip archiveCard';
      button.onclick = () => openCard(r);
    }
  }
  if (records.length) {
    const btn = line('清空档案', 'button');
    btn.id = 'erase';
    btn.onclick = () => {
      if (!btn.dataset.confirm) {
        btn.textContent = '确认清空全部档案？';
        btn.dataset.confirm = '1';
        return;
      }
      archive.clear();
      openPanel('拒绝档案', '清空成功。这是本所第一次同意你的请求。');
    };
  }
};
$('appeal').onclick = () => {
  if (!current.appeal) {
    current.appeal = mode.reviews[jokes++ % mode.reviews.length];
    archive.save();
    $('appeal').textContent = '查看申诉结果';
  }
  openPanel(current.regional ? '模拟申诉 · 维持封号' : '申诉驳回', current.appeal);
};

let presses = 0;
$('panic').onclick = () => {
  notify(mode.panic[presses++ % mode.panic.length]);
  play(260, 120);
};
renderMode();
