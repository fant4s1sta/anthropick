import { brands, modelLabel, standing, shareText, tactics } from './market.js';
import { rivalIcon } from './rival-icons.js';
import { forecast, prices } from './engine.js';
import '../styles/market.css';

export const transferText = (m) =>
  m.transfer === 0
    ? '用户无转投'
    : m.transfer > 0
      ? '抢回 ' + m.transfer + ' 万用户'
      : '流失 ' + -m.transfer + ' 万用户';
export const marketResult = (m) =>
  m.kind === 'poach' ? (m.lost ? '研发 −1 · ' + transferText(m) : '成功留住研发') : transferText(m);
const closed = (s) => ['end', 'report'].includes(s.phase);
const active = (s) => s.month >= s.marketFrom;

export function ticker(s) {
  if (!active(s)) return '<p>旧档本月沿用原有规则</p>';
  const board = standing(s.users, s.rivals);
  return `<button class="market-ticker" data-act="market" aria-label="查看市场排名与竞争情报">${brands
    .map(
      (b, i) =>
        `<span>${rivalIcon(i)}<span>${b.name}<b>${shareText(board.tenths[i + 1])}</b></span></span>`,
    )
    .join('')}</button>`;
}
export function shareStat(s) {
  if (!active(s)) return '';
  const board = standing(s.users, s.rivals);
  return `<button class="share-stat" data-act="market"><span>市场份额 · 第${board.rank}</span><strong>${shareText(board.tenths[0])}</strong></button>`;
}

export function battle(s, f, hint) {
  const m = f.market;
  if (!m || s.phase !== 'plan') return hint;
  const t = tactics[m.kind];
  return `<div class="battle">
  <button class="intel" data-act="market">${rivalIcon(m.index)}
   <span><b>${brands[m.index].name} · ${m.title}</b>
   <span class="${m.transfer < 0 ? 'danger' : ''}">预计${marketResult(m)} · 份额 ${shareText(m.standing.tenths[0])}</span></span>
  </button>
  <button data-act="guard${1 - s.guard}" class="defend" aria-pressed="${!!s.guard}">${s.guard ? '撤回' : ''}${t.label}<small>${s.guard ? '已选 · ' : ''}−${t.cost} 万</small></button>
 </div>`;
}

function scoreboard(s) {
  const board = standing(s.users, s.rivals);
  const rows = [
    {
      name: '我方',
      product: 'Claude',
      model: s.model,
      fee: prices[s.price].fee,
      users: s.users,
      engineers: s.engineers,
    },
    ...s.rivals.map((r, i) => ({ ...brands[i], ...r })),
  ]
    .map((r, i) => ({ ...r, i }))
    .sort((a, b) => b.users - a.users);
  return `<div class="market-score">
  <div class="share-top"><b>${closed(s) ? '月末' : '当前'}市场 · ${board.total} 万人</b><span>上市需份额 ≥ 25%</span></div>
  <div class="share-bar" aria-hidden="true">${board.tenths.map((p, i) => `<i class="firm-${i}" style="width:${p / 10}%"></i>`).join('')}</div>
  ${rows
    .map(
      ({ name, i, users, fee, product, model, engineers }) => `<div class="ranking firm-${i}">
   ${i === 0 ? '<img src="./images/mark.svg" alt="">' : rivalIcon(i - 1)}
   <div><b>${name}</b><span>${modelLabel(product, model)} · ¥${fee} · 研发&nbsp;${engineers}</span></div>
   <div><b>${shareText(board.tenths[i])}</b><span>${users} 万人</span></div>
   </div>`,
    )
    .join('')}
 </div>`;
}

function trend(s, zone, line) {
  const months = s.history.filter((h) => h.market);
  if (months.length < 2) return;
  const chart = line('', 'section', zone);
  chart.className = 'share-trend';
  line('月末份额走势', 'b', chart);
  const bars = line('', 'div', chart);
  bars.className = 'trend-bars';
  const legend = line('', 'div', chart);
  legend.className = 'trend-legend';
  legend.setAttribute('aria-live', 'polite');
  const names = ['我方', ...brands.map((b) => b.name)];
  for (const h of months) {
    const bar = line('', 'button', bars);
    const parts = h.market.standing.tenths;
    bar.setAttribute(
      'aria-label',
      h.month + ' 月，' + parts.map((n, i) => names[i] + ' ' + shareText(n)).join('，'),
    );
    bar.innerHTML = `<span>${parts.map((n, i) => `<i class="firm-${i}" style="height:${n / 10}%"></i>`).join('')}</span><small>${h.month}</small>`;
    bar.onclick = () => {
      for (const other of bars.children) other.setAttribute('aria-pressed', String(other === bar));
      legend.innerHTML = parts
        .map(
          (n, i) =>
            `<span class="firm-${i}">${i === 0 ? h.month + ' 月 · ' : ''}${names[i]} <b>${shareText(n)}</b></span>`,
        )
        .join('');
    };
  }
  bars.lastElementChild.click();
}

export function openMarket(s, openPanel, line, select) {
  const locked = closed(s),
    m = locked ? s.history.at(-1).market : forecast(s).market;
  if (!m) return;
  const actor = brands[m.index],
    t = tactics[m.kind];
  openPanel(s.month + ' 月 · 市场情报');
  const zone = line('', 'section');
  zone.className = 'market-panel';
  zone.innerHTML = `<div class="market-news">${rivalIcon(m.index)}<div><b>${actor.name} · ${m.title}</b><p>${m.headline}</p></div></div>
 <div class="outlook"><b>${locked ? '结算' : '预计'} · ${marketResult(m)} · 我方份额 ${shareText(m.standing.tenths[0])}</b><p>${m.reason}。${m.advice}</p></div>`;
  if (s.phase === 'plan') {
    const alternative = forecast({ ...s, guard: 1 - s.guard }).market;
    const btn = line('', 'button', zone);
    btn.className = 'defend-panel';
    btn.dataset.guard = String(1 - s.guard);
    btn.textContent = s.guard
      ? '撤回' + t.label + ' · 节省 ' + t.cost + ' 万'
      : '启用' + t.label + ' · 花费 ' + t.cost + ' 万';
    btn.onclick = () => select('guard' + (1 - s.guard));
    const impact =
      alternative.transfer === m.transfer && alternative.lost === m.lost
        ? '按当前配置，付费不会改善预计结果。'
        : (s.guard ? '撤回后' : '启用后') +
          '预计' +
          marketResult(alternative) +
          '，我方份额 ' +
          shareText(alternative.standing.tenths[0]) +
          '。';
    line(impact + '不占行动，月底计入经营支出。', 'p', zone);
  } else if (s.phase !== 'strategy') {
    line(m.cost ? t.label + ' · 支出 ' + m.cost + ' 万' : '本月未启用付费对策。', 'p', zone);
  }
  zone.insertAdjacentHTML('beforeend', scoreboard(s));
  if (!locked) line('上表为当前数据，对手行动于月底结算。会议、工单仍可能改变结果。', 'p', zone);
  trend(s, zone, line);
  const roster = line('', 'details', zone);
  line('三家同行的如意算盘', 'summary', roster);
  for (const b of brands)
    line(b.name + ' · ' + tactics[b.specialty].name + '。' + b.motto, 'p', roster);
  for (const h of [...s.history].reverse()) {
    const old = h.market;
    if (!old) continue;
    const row = line('', 'details', zone);
    line(
      h.month + ' 月 · ' + brands[old.index].name + ' · 份额 ' + shareText(old.standing.tenths[0]),
      'summary',
      row,
    );
    line(old.title + '。' + old.headline, 'p', row);
    line(
      (old.cost ? tactics[old.kind].label + '支出 ' + old.cost + ' 万' : '未付费应对') +
        '，' +
        marketResult(old) +
        '。月末我方月活 ' +
        h.users +
        ' 万，市场共 ' +
        old.standing.total +
        ' 万。',
      'p',
      row,
    );
  }
}
