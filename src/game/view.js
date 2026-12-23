import {
  actions,
  badges,
  current,
  endings,
  newGame,
  perDay,
  perks,
  restore,
  snapshot,
  perkGain,
  step,
  total,
} from './engine.js';
import { catalog, ruling } from './deck.js';
import { shifts } from './shifts.js';
import { drawOffice } from './office.js';
import { byId as $, notify, play } from '../ui.js';
import { pixel } from '../icons.js';
import '../styles/game.css';

const key = 'anthropick-desk-v1';
const pad = (n) => String(n).padStart(2, '0');
const sign = (n) => (n > 0 ? '+' + n : String(n));
const tally = (n) => String(n).padStart(4, '0');
const button = (id, label, style = '', disabled = false) =>
  `<button type="button" data-move="${id}" ${disabled ? 'disabled' : ''} class="arcade ${style}">${label}</button>`;
const drawIcon = (id) => `<svg aria-hidden="true"><use href="#${id}" /></svg>`;
const stats = (s) =>
  `放行 ${s.decisions.allow}　封号 ${s.decisions.ban}　甩锅 ${s.decisions.legal}`;
function meter(name, value, icon) {
  return `<div class="meter ${value <= 22 ? 'danger' : ''}">${pixel(icon)}<div><b>${name}</b>
    <strong>${value}</strong>
    <div class="track"><div style="width:${value}%"></div></div></div></div>`;
}
function stage(s, record) {
  const { day, slot, shift } = current(s);

  return `<div class="desk-title">
    <div><h1>封号办事处</h1><p>${s.legacy ? '正在续玩旧存档。重新开局即可使用新工单。' : '撑过 7 天，老板满意度和用户口碑都不能归零。'}</p></div>
    <button class="restart" data-move="restart">${drawIcon('shuffle')}重新开局</button>
    </div>
    <section class="machine" aria-label="审核工作台">
    <div class="hud">
      <div class="calendar"><b>第 ${day + 1} / 7 天</b><div>${shifts.map((_, i) => `<i class="${i <= day ? 'filled' : ''}"></i>`).join('')}</div></div>
      ${meter('老板满意度', s.boss, 'cup')}
      ${meter('用户口碑', s.users, 'face')}
      <div class="score"><b>★ ${tally(s.score)}</b><small>${s.combo > 1 ? s.combo + ' 连击' : '最高 ' + tally(record)}</small></div>
    </div>
    <div class="directive"><span>${drawIcon('loud')} 今日指令</span><b>${shift.order}</b></div>
    <div class="room">
    <div class="booth">
       <div class="booth-bar"><span>窗口 01</span><strong>${shift.title}</strong><span>${slot + 1} / 3</span></div>
       <canvas id="office" width="200" height="145" aria-label="接待窗口"></canvas>
       <div class="counter"><span>${['上午', '下午', '夜班'][slot]}</span> ${['09:00', '14:00', '21:00'][slot]}<span class="divider"></span>工单 #${pad(s.index + 1)} / 21</div>
    </div>
    <div id="paperwork" tabindex="-1" aria-live="polite"></div>
    </div>
    <div class="controlDeck" id="controls"></div>
    </section>`;
}
function request(s) {
  const { card: c, day } = current(s);
  return `<div class="applicant"><b>${c.name}</b><span class="${c.abuse ? 'abuse' : ''}">${c.abuse ? '违规 · ' + (c.violation ?? '已核实') : '无违规记录'}</span></div>
  <dl>${[
    ['地点', c.city],
    ['套餐', c.plan],
    ['用途', c.task],
  ]
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
    .join('')}</dl>
  <p class="quote">「${c.request.replaceAll('「', '『').replaceAll('」', '』')}」</p>
  <p class="hint">${day === 0 ? '老板看指令，用户只想封违规账号。' : '谁满意就 +5，不满意就 −22。甩锅不扣分，会断连击。'}</p>`;
}
function feedback(s) {
  const { card, shift } = current(s);
  const { action, points } = s.last;
  const legal = action === 'legal';
  return `<div class="verdict"><strong class="stamp ${action}">${actions[action]}</strong><b>+${points} 分${s.combo > 1 ? ' · ' + s.combo + ' 连击' : ''}</b></div>
 <div class="match">${ruling(shift, card)
   .map((reason, i) => {
     const delta = i ? s.last.usersDelta : s.last.bossDelta;
     return `<p><span>${reason}</span><b class="${delta === 0 ? '' : delta > 0 ? 'up' : 'down'}">${sign(delta)}</b></p>`;
   })
   .join('')}</div>
 ${legal ? '<p class="hint">法务接锅，双方数值不变，连击清零。</p>' : ''}
 <div class="aside"><b>Dario 批注（虚构）</b><p>${card.memo}</p></div>`;
}
function intermission(s) {
  const { day } = current(s);
  return `<h2>第 ${day + 1} 天 · 打卡下班！</h2><p>明天轮到「${shifts[day + 1].title}」。趁老板还没改主意，选一项福利。</p>
  <p class="quote">${['带薪喝水三分钟，杯子请自备。', '财务批准了你的加班申请。加班费还在审核。', '今日茶歇供应钨块。每人限领一立方厘米。', '周额度已用尽。明天请手写拒绝信。', '团建活动取消，改为分组阅读免责声明。', '明天老板会来体验产品。请务必一视同仁。'][day]}</p>
  <p class="hint">数值上限为 100，甩锅次数可留到明天${s.legacy ? '' : '，最多攒 2 次'}。</p>`;
}
function completed(s) {
  const [name, desc] = endings[s.ending];
  return `<div class="end-title">结局 · ${name}</div><p>${desc}</p>
   <p class="summary">${stats(s)}<br>最高连击 ${s.bestCombo} 次 · 本局成就 ${s.earned.length} / ${Object.keys(badges).length}</p>
   <p class="hint">${s.ending === 'fired' ? '老板满意度归零。下次对照上方指令，别忘了看例外条款。' : s.ending === 'riot' ? '用户口碑归零。试试放过无违规用户，冲突时交给法务。' : '转正成功！再试试不甩锅通关，或去成就册看看其他结局。'}</p>`;
}
function choices(s) {
  if (s.phase === 'desk')
    return (
      button('allow', '<kbd>A</kbd> ✓ 放行', 'mint') +
      button('legal', '<kbd>S</kbd> 甩锅 ×' + s.passes, 'yellow') +
      button('ban', '<kbd>D</kbd> ✕ 封号', 'coral')
    );
  if (s.phase === 'result')
    return button(
      'next',
      s.ending ? '查看结局' : current(s).slot === perDay - 1 ? '下班领福利' : '下一位',
      'yellow wide',
    );
  if (s.phase === 'break')
    return Object.entries(perks)
      .map(([id, name], i) => {
        const gain = perkGain(s, id);
        const label = gain ? ['满意度', '口碑', '甩锅'][i] + ' +' + gain : '已满';
        return button(
          id,
          name + '<small>' + label + '</small>',
          ['coral', 'mint', 'yellow'][i],
          !gain,
        );
      })
      .join('');
  return (
    button('collection', '成就册', 'lilac') +
    button('download', '保存战报', 'mint') +
    button('again', '再来一局', 'yellow')
  );
}

function saveReport(s) {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 1130;
  const g = canvas.getContext('2d');
  const paint = (x, y, w, h, color) => {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };
  const line = (text, y, size, color = '#262139') => {
    g.fillStyle = color;
    g.font = size + 'px Pixel, sans-serif';
    g.textAlign = 'center';
    g.fillText(text, 450, y, 780);
  };
  paint(0, 0, 900, 1130, '#28223e');
  paint(20, 20, 860, 1090, '#fff6dd');
  line('A畜模拟器  /  封号办事处', 92, 42);
  g.imageSmoothingEnabled = false;
  g.drawImage($('office'), 50, 133, 800, 580);
  line('第 ' + (current(s).day + 1) + ' 天  ·  ' + endings[s.ending][0], 800, 62);
  line('★ ' + s.score + ' 分   /   最高 ' + s.bestCombo + ' 连击', 885, 46, '#b2422b');
  line(stats(s), 960, 36);
  line('老板满意度 ' + s.boss + '   用户口碑 ' + s.users, 1013, 34);
  line('非官方讽刺游戏  ·  情节虚构', 1082, 24);
  const link = document.createElement('a');
  link.download = '封号办事处-' + endings[s.ending][0] + '.png';
  link.href = canvas.toDataURL();
  link.click();
}

export function initGame({ openPanel, line }) {
  const root = $('game');
  let game,
    record = 0,
    read = new Set(),
    unlocked = new Set(),
    found = new Set(),
    storageOK = true;
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (data) {
      game = restore(data);
      if (Array.isArray(data.read))
        read = new Set(data.read.filter((id) => Number.isInteger(id) && catalog[id]));
      if (game) {
        const processed = game.decisions.allow + game.decisions.ban + game.decisions.legal;
        for (const id of game.deck.flat().slice(0, processed)) read.add(id);
      }
      record = Number.isSafeInteger(data.record) ? Math.max(0, data.record) : 0;
      unlocked = new Set(Object.keys(badges).filter((k) => data.badges?.includes(k)));
      found = new Set(Object.keys(endings).filter((k) => data.endings?.includes(k)));
    }
  } catch {
    storageOK = false;
  }
  game ??= newGame(Math.random, read);
  function persist() {
    try {
      localStorage.setItem(
        key,
        JSON.stringify({
          ...snapshot(game),
          read: [...read],
          record,
          badges: [...unlocked],
          endings: [...found],
        }),
      );
    } catch {
      if (storageOK) notify('浏览器未允许存档，本局进度仅在当前页面有效。');
      storageOK = false;
    }
  }
  $('ledger').onclick = () => {
    openPanel(
      '工单簿 · ' + read.size + ' / ' + catalog.length,
      '已办的工单可以翻看。重新开局优先抽没见过的工单，老板坚持亲自压轴。',
    );
    const groups = new Map();
    catalog.forEach((card, id) => {
      const key = card.title ?? '特邀来宾';
      if (!groups.has(key)) groups.set(key, { total: 0, items: [] });
      const group = groups.get(key);
      group.total++;
      if (read.has(id)) group.items.push(card);
    });
    for (const [title, { total, items }] of groups) {
      const d = line('', 'details');
      line(title + ' · ' + items.length + ' / ' + total, 'summary', d);
      d.ontoggle = () => {
        if (!d.open || d.childElementCount > 1) return;
        if (!items.length) line('这里暂时没有工单。先别告诉老板，免得他裁员。', 'p', d);
        for (const c of items) {
          line(c.name + '「' + c.request + '」', 'p', d);
          line('Dario 批注（虚构） · ' + c.memo, 'p', d).className = 'recordMemo';
        }
      };
    }
  };
  function collection() {
    openPanel(
      '成就册',
      '最高分 ' +
        record +
        '　成就 ' +
        unlocked.size +
        ' / ' +
        Object.keys(badges).length +
        '　结局 ' +
        found.size +
        ' / ' +
        Object.keys(endings).length,
    );
    for (const [id, [title, desc]] of Object.entries(badges))
      line((unlocked.has(id) ? '★ ' : '☆ ') + title + ' · ' + desc);
    line('结局图鉴', 'h3');
    line('转正时，若两项都达到 75，优先判定为端水大师。否则按两项差值判定。');
    for (const [id, [title, desc]] of Object.entries(endings)) {
      line(
        found.has(id)
          ? '★ ' + title + ' · ' + desc
          : '☆ 未解锁 · ' +
              {
                fired: '老板满意度归零',
                riot: '用户口碑归零',
                balance: '双项至少 75 转正',
                loyal: '满意度领先至少 15 转正',
                rebel: '口碑领先至少 15 转正',
                survivor: '两项差值小于 15 转正',
              }[id],
      );
    }
  }
  $('collection').onclick = collection;
  $('manual').onclick = () =>
    openPanel(
      '试用期员工手册',
      '你是虚构的 Anthropic 审核员。一天三单，撑过七天就转正。老板满意度或用户口碑归零，立即下岗。',
      '老板只认当天指令。用户希望封掉「已核实违规」的账号，放过其余人。每一方满意加 5，不满意扣 22，最高 100。',
      '双方都满意得 100 分，连续命中每次多 20 分，最高每单 200 分。仅一方满意得 40 分，两边都错不得分。',
      '初始有两次机会甩锅法务，双方数值不变，得 20 分并中断连击。每天下班选一次补给。双方同时归零，优先按老板辞退结算。',
      game.legacy
        ? '你正在继续旧版存档，本局仍按原规则结算。重新开局后使用新工单和新规则。'
        : '每天都有意见不合的工单，第 4、6、7 天各有两张。甩锅最多攒两次，本局最多处理 21 单。',
      '快捷键 A 放行、S 甩锅、D 封号，回车继续。进度、成就和最高分仅保存在本地浏览器。工单簿可以回看已办的工单。',
      '非官方讽刺游戏。规则、人物对白与批注均为虚构，不代表实际政策或本人发言。',
    );
  function paint(blink = false) {
    const { day, slot } = current(game);
    const id = game.deck[day][slot];
    drawOffice($('office'), id, slot, blink && game.index !== total - 1);
  }
  function render() {
    root.innerHTML = stage(game, record);
    root.dataset.phase = game.phase;
    $('paperwork').innerHTML = {
      desk: request,
      result: feedback,
      break: intermission,
      end: completed,
    }[game.phase](game);
    $('controls').innerHTML = choices(game);
    if (game.phase === 'desk' && !game.passes)
      root.querySelector('[data-move=legal]').disabled = true;
    paint();
  }
  function fresh() {
    game = newGame(Math.random, read);
    persist();
    render();
    play(330, 440, 660);
  }
  function change(action) {
    if (action === 'restart') {
      openPanel('重新开局？', '当前这一局会被替换，成就、结局和最高分都会保留。');
      const ok = line('确认重新开局', 'button');
      ok.className = 'chip';
      ok.onclick = () => {
        $('popup').close();
        fresh();
      };
      return;
    }
    if (action === 'again') return fresh();
    if (action === 'collection') return collection();
    if (action === 'download') return saveReport(game);
    const next = step(game, action);
    if (next === game) return;
    if (game.phase === 'desk') {
      const { day, slot } = current(game);
      read.add(game.deck[day][slot]);
    }
    game = next;
    record = Math.max(record, game.score);
    const earned = game.earned.filter((id) => !unlocked.has(id));
    for (const id of earned) unlocked.add(id);
    if (game.ending) found.add(game.ending);
    if (earned.length) notify('★ 解锁 ' + earned.map((id) => badges[id][0]).join(' · '));
    persist();
    render();
    if (game.phase === 'end')
      play(...(game.boss && game.users ? [440, 554, 660, 880] : [330, 220, 110]));
    else if (game.phase === 'result') play(...(game.combo ? [500, 700, 880] : [270, 140]));
    else play(440, 550);
    const target = game.phase === 'result' ? $('controls').querySelector('button') : $('paperwork');
    target.focus({ preventScroll: true });
    if ($('controls').getBoundingClientRect().bottom > innerHeight)
      $('controls').scrollIntoView({ block: 'end' });
  }
  root.onclick = (e) => {
    const b = e.target.closest('[data-move]');
    if (b && !b.disabled) change(b.dataset.move);
  };
  document.addEventListener('keydown', (e) => {
    if (root.hidden || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]'))
      return;
    if (e.repeat) {
      if (e.key === 'Enter') e.preventDefault();
      return;
    }
    if (
      game.phase === 'result' &&
      e.key === 'Enter' &&
      (e.target === document.body || (root.contains(e.target) && !e.target.closest('button')))
    ) {
      e.preventDefault();
      change('next');
      return;
    }
    const action =
      game.phase === 'desk' ? { a: 'allow', s: 'legal', d: 'ban' }[e.key.toLowerCase()] : null;
    if (action) {
      e.preventDefault();
      change(action);
    }
  });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  setInterval(() => {
    if (
      root.hidden ||
      document.hidden ||
      reduced.matches ||
      game.phase !== 'desk' ||
      document.querySelector('dialog[open]')
    )
      return;
    paint(true);
    setTimeout(() => paint(), 125);
  }, 3700);
  persist();
  render();
}
