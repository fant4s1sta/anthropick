import { drawHQ } from './office.js';
import { byId as $, notify, play } from '../ui.js';
import { pixel } from '../icons.js';
import {
  prices,
  products,
  shifts,
  mistake,
  isRelease,
  projects,
  reason,
  forecast,
  createCompany,
  stepCompany,
  restoreCompany,
  snapshotCompany,
  yearsEnd,
  goalFor,
  netWorth,
  eventFor,
  ticketFor,
  responses,
  delta,
} from './engine.js';
import { openBooks, openGuide, download } from './reports.js';
import { openCases, openSource, openRelease } from './work.js';
import '../styles/company.css';
import { ticker, shareStat, battle, openMarket, marketResult } from './market-view.js';
import { brands, shareText } from './market.js';

const key = 'anthropick-company-v1';
const sign = (n) => (n > 0 ? '+' + n : String(n));
const icon = (id) => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const print = (n) => String(n).padStart(2, '0');
const labels = {
  cash: '现金',
  users: '月活',
  reputation: '口碑',
  morale: '士气',
  research: '研发',
};
const change = (s, effect) =>
  Object.entries(delta(s, effect))
    .map(
      ([k, value]) =>
        `<span class="${value < 0 ? 'negative' : 'positive'}">${labels[k]} ${sign(value)}${['cash', 'users'].includes(k) ? '万' : ''}</span>`,
    )
    .join('');
const tool = (id, label, disabled = false, cls = '') =>
  `<button class="${cls}" data-act="${id}" ${disabled ? 'disabled' : ''}>${label}</button>`;
function header(s) {
  const q = Math.ceil(s.month / 3);
  return `<div class="desk-title">
   <h1>今天你当 CEO</h1>
   ${ticker(s)}
   ${tool('reset', icon('shuffle') + '重新开局', false, 'restart')}
 </div>
 <div class="hq-stats${s.month >= s.marketFrom ? ' has-market' : ''}">
  <div class="hq-date"><strong>${print(s.month)} <small>/ 12 月</small></strong><div>${Array.from({ length: 12 }, (_, i) => `<i class="${i < s.month ? 'lit' : ''}"></i>`).join('')}</div></div>
  <div><b class="coin" aria-hidden="true">¥</b><div>可用现金<strong>${s.cash} 万</strong></div></div>
  <div>${pixel('face')}<div>月活用户<strong>${s.users} 万</strong></div></div>
  <div>${icon('heart')}<div>用户口碑<strong>${s.reputation} <small>/ 100</small></strong></div></div>
  <div>${pixel('cup')}<div>员工士气<strong>${s.morale} <small>/ 100</small></strong></div></div>
  ${shareStat(s)}
 </div>
 <div class="hq-goal">${icon('loud')}<b>Q${q} 目标</b><span>${goalFor(s).label}</span><em>${s.ending ? '本年已结算' : q * 3 + ' 月达标奖 18 万'}</em></div>`;
}

function teamwork(s, f) {
  const count = s.pending.length;
  const queue = tool(
    'cases',
    '待复核 ' + count + ' · 系统卡',
    false,
    'case-link' + (count ? ' warning' : ''),
  );
  if (s.phase !== 'plan') {
    const closed = s.phase === 'report' || s.phase === 'end';
    const h = s.history.at(-1);
    const label = closed
      ? '复核 ' + h.reviewed + ' 条 · 新增 ' + h.added + ' 条'
      : s.phase === 'strategy'
        ? 'Ants · 季度会'
        : shifts[s.shift];
    return `<div class="shift-label fixed"><b>${label}</b>${queue}</div>`;
  }
  const details = [
    '研究员和工程师一起做实验',
    '多开任务，月底新增 1 条复核',
    '复核 ' + f.reviewed + ' 条，口碑 +' + f.reviewed * 2,
  ];
  return `<div class="teamwork">
   <div class="shift-label"><b>Ants · 本月排班</b>${queue}</div>
   <div class="work-modes" role="group" aria-label="本月排班">${shifts.map((name, i) => `<button data-act="shift${i}" aria-pressed="${s.shift === i}">${name}</button>`).join('')}</div>
   <p aria-live="polite">预计研发 ${sign(f.change.research)} · ${details[s.shift]}</p>
 </div>`;
}

function lab(s, f) {
  const level = s.model === 4 ? '最高版本' : s.research + '/100';
  const bars = [
    ['算力', s.users + '/' + f.capacity + ' 万', (s.users * 100) / f.capacity, f.queue > 0],
    ['客服', s.users + '/' + f.service + ' 万', (s.users * 100) / f.service, f.backlog > 0],
    ['研发', level, s.model === 4 ? 100 : s.research, false],
  ];
  return `<div class="lab">
   <div class="lab-top"><b>Anthropic 总部</b><span>Claude ${s.model}.0 · ${s.phase === 'strategy' ? '待定' : products[s.focus].label}</span></div>
   <canvas id="headquarters" width="252" height="152" role="img" aria-label="像素办公室，${s.engineers} 位研发、${s.support} 位客服和 ${s.servers} 个机柜"></canvas>
   <div class="staff"><span>研发 <b>${s.engineers}</b></span><span>客服 <b>${s.support}</b></span><span>机柜 <b>${s.servers}</b></span><span>持股 <b>${s.equity}%</b></span></div>
   <div class="lab-data">${bars.map(([name, value, pct, warn]) => `<div class="${warn ? 'hot' : ''}"><p>${name}<b>${value}</b></p><div class="gauge"><i style="width:${Math.min(100, pct)}%"></i></div></div>`).join('')}</div>
   ${teamwork(s, f)}
 </div>`;
}

function strategy(s) {
  return `<div class="hq-sub"><h2>Q${Math.ceil(s.month / 3)} 业务方向</h2><span>签约三个月</span></div>
 <div class="hq-options directions">${products
   .map((p, i) => {
     const f = forecast({ ...s, focus: i });
     return tool(
       'focus' + i,
       `<b>${p.title}</b><span>${p.detail}</span><small>${f.apiRevenue ? '用量收入 ' + f.apiRevenue + ' 万 · ' : ''}预计利润 ${sign(f.profit)} 万 · 排队 ${f.queue} 万</small>`,
     );
   })
   .join('')}</div>`;
}
function projectTip(s, id, p) {
  if (id === 'launch') return '选全量或灰度发布';
  const d = delta(s, p.effect);
  if (id === 'train') return '研发 +' + d.research + ' · 士气 −8';
  if (id === 'rest') return '士气 +' + d.morale;
  if (id === 'hire' && s.morale < 35) return '研发 +3/月 · 士气低';
  return p.tip;
}
function plan(s, f) {
  return `<div class="hq-sub"><h2>本月决策</h2>
   <span class="turns">行动剩余 ${2 - s.plans.length}/2</span>${tool('undo', '撤销', !s.plans.length, 'revert')}</div>
  <div class="hq-line"><b>订阅月价</b><span>付费率 ${prices[s.price].rate}% · 预计月活 ${sign(f.change.users)} 万</span></div>
  <div class="pricing">${prices.map((p, i) => `<button data-act="price${i}" aria-pressed="${s.price === i}">${p.label} ¥${p.fee}</button>`).join('')}</div>
  <div class="hq-line"><b>经营投入</b><span>金额单位 · 万元</span></div>
  <div class="projects">${Object.entries(projects)
    .filter(([id]) => id !== 'pilot')
    .map(([id, p]) => {
      const why = reason(s, id);
      const full = why && why !== '行动用完';
      return tool(
        id,
        `<span><b>${id === 'launch' ? (projects[s.plans.find(isRelease)]?.label ?? '发布新模型') : p.label}</b><em>${p.cost < 0 ? '+' : '−'}${Math.abs(p.cost)}</em></span><small>${full ? why : projectTip(s, id, p)}</small>`,
        !!why,
        why === '已执行' ? 'purchased' : id === 'launch' && !why ? 'ready' : '',
      );
    })
    .join('')}</div>`;
}
function eventPage(s) {
  const e = eventFor(s);
  return `<div class="hq-sub"><h2>${e.source ? 'Ants 全员会' : '紧急董事会'}</h2>${e.source ? tool('source', '这梗哪来的？', false, 'case-link') : '<span>本月突发事件</span>'}</div>
  <h3>${e.title}</h3><p class="hq-story">${e.story}</p>
  <div class="hq-options">${e.choices.map((item, i) => tool('event' + i, `<b>${item.label}</b><small>${change(s, item.effect)}</small>`)).join('')}</div>`;
}
function ticket(s) {
  const c = ticketFor(s);
  return `<div class="hq-sub"><h2>CEO 特批</h2><span>${c.city} · ${c.plan} · ${c.task}</span></div>
 <div class="applicant"><b>${c.name}</b><span class="${c.abuse ? 'abuse' : ''}">${c.abuse ? (c.violation ?? '已核实违规') : '无违规记录'}</span></div>
 <p class="hq-story">「${c.request}」</p>
 <div class="hq-options">${responses(s)
   .map((item, i) =>
     tool(
       'ticket' + i,
       `<b>${item.label}</b><small>${change(s, item.effect)}${mistake(s, i) ? '<span class="negative">待复核 +1</span>' : ''}</small>`,
     ),
   )
   .join('')}</div>`;
}
function review(s) {
  const h = s.history.at(-1);
  const details = [
    [h.contract || h.apiRevenue ? '订阅与企业收入' : '订阅收入', h.revenue + ' 万'],
    ['经营支出', '−' + (h.revenue - h.profit) + ' 万'],
    ['投资与融资净额', sign(h.funding - h.investments) + ' 万'],
    ['危机与工单', sign(h.incident + h.ticket) + ' 万'],
  ];
  if (h.quarter) details.push(['季度奖金', h.bonus ? '+18 万' : '未达标']);
  if (h.market)
    details.push([
      brands[h.market.index].name + ' · ' + marketResult(h.market),
      shareText(h.market.standing.tenths[0]),
    ]);
  const card = ticketFor(s);
  return `<div class="hq-sub"><h2>${s.month} 月结算</h2><span>现金 ${h.opening} 万至 ${h.closing} 万</span></div>
 <div class="balance">${details.map(([k, v]) => `<p>${k}<b>${v}</b></p>`).join('')}</div>
 <p class="flow">月末变动　月活 ${sign(h.change.users)} 万 · 口碑 ${sign(h.change.reputation)} · 士气 ${sign(h.change.morale)} · 研发 ${sign(h.change.research)}</p>
 <div class="boss-note"><b>工单批注 · Dario（虚构）</b><p>${card.memo}</p></div>`;
}
function final(s, best) {
  const [title, story] = yearsEnd[s.ending];
  const market = s.history.at(-1).market;
  const reached = s.history.filter((r) => r.bonus).length;
  return `<div class="hq-sub"><h2>${s.month} 月 · 董事会评语</h2><span>达标 ${reached} / 4 季</span></div>
 <h3>${title}</h3><p class="hq-story">${story}</p>
 <div class="balance"><p>累计营业收入<b>${s.history.reduce((a, h) => a + h.revenue, 0)} 万</b></p>
 ${market ? `<p>年内最终市场份额<b>${shareText(market.standing.tenths[0])} · 第 ${market.standing.rank} 名</b></p>` : ''}
 <p>个人股权价值<b>${netWorth(s)} 万</b></p>
 <p>历届最高<b>${best} 万</b></p></div>
 <p class="flow">上市条件　经营到 12 月，模型至少 3.0、月活至少 24 万、口碑至少 65${market ? '、份额至少 25%' : ''}，当月经营盈利。</p>`;
}

function hint(s, f) {
  if (s.phase === 'strategy')
    return '董事会允许你每季转型一次。选定后执行三个月，预测按当前人手和定价计算。';
  if (s.phase === 'event')
    return eventFor(s).source
      ? '全员都能提不同意见。选项只准勾一个，体现大家意见一致。'
      : '两项决议只选一项。下月再甩锅，本月先签字。';
  if (s.phase === 'ticket') return eventFor(s).choices[s.choice].result;
  if (s.phase === 'report') return responses(s)[s.history.at(-1).decision].result;
  if (s.phase === 'end') return '这份战报只发朋友圈。股东要看的那份还在润色。';
  if (f.closing < 0) return '预计现金透支，先融资或撤销投资，别让财务打包走人。';
  if (s.morale < 35) return '士气过低，研发速度减半。员工已经用脚投过票了。';
  if (f.queue && f.backlog)
    return '机房排队 ' + f.queue + ' 万人，客服积压 ' + f.backlog + ' 万人。服务器和客服都在冒烟。';
  if (f.queue) return '有 ' + f.queue + ' 万用户排队，排队期间收不到月费。机房在等你的预算。';
  if (s.research === 100 && s.model < 4)
    return '研发已满！发新模型前，先给多出来的用户准备好机柜。';
  if (f.backlog) return '客服超负荷 ' + f.backlog + ' 万人，口碑和士气都会受影响。';
  if (s.plans.length === 2) return '两项决策已签字。还想改主意？趁董事会没来，点撤销。';
  if (s.pending.length && s.shift !== 2)
    return (
      '还有 ' + s.pending.length + ' 条待复核。可安排回归评测，别把上个月的失误当成下个版本的功能。'
    );
  if (s.month === 1) return '调价和排班不占行动。让 Claude 加速研发，记得留人检查作业。';
  return [
    '先看月活，再买机柜。空机柜也会很敬业地消耗电费。',
    '普惠拉新，尊享涨价。月费越高，愿意掏钱的人越少。',
    '招工程师能加速研发，工资也会跟着你一整年。',
  ][s.month % 3];
}
function bottom(s, f) {
  const done = s.phase === 'end',
    report = s.phase === 'report';
  const amount = done ? netWorth(s) : report ? s.profit : f.profit;
  const primary = done
    ? tool('download', '保存战报', false, 'mint') + tool('again', '再创一次', false, 'yellow')
    : report
      ? tool(
          'continue',
          s.ending
            ? '查看结局'
            : s.month % 3 === 0
              ? '选下季方向'
              : '进入 ' + (s.month + 1) + ' 月',
          false,
          'yellow',
        )
      : s.phase === 'plan'
        ? tool('meeting', eventFor(s).source ? '召开全员会' : '召开董事会', false, 'yellow')
        : '';
  return `<div class="hq-bottom">
   ${tool('books', `<small>${done ? '股权价值' : report ? '当月经营利润' : s.phase === 'strategy' ? '对话基准利润' : '预计经营利润'}</small><strong class="${amount < 0 ? 'negative' : ''}">${done ? amount : sign(amount)} 万</strong>`, false, 'profit')}
   <div class="brief">${s.phase === 'ticket' ? '<b>Dario 批注（虚构）</b>' : ''}${battle(s, f, hint(s, f))}</div>
   ${primary}
   ${s.phase === 'plan' && f.market && (f.closing < 0 || f.queue || f.backlog || s.morale < 35 || s.research === 100) ? `<div class="market-warning">${hint(s, f)}</div>` : ''}
  </div>`;
}

export function initCompany({ openPanel, line }) {
  const root = $('hq');
  let s,
    best = 0,
    storage = true,
    tick = 0;
  try {
    const data = JSON.parse(localStorage.getItem(key));
    s = restoreCompany(data);
    if (Number.isSafeInteger(data?.best)) best = Math.max(best, data.best);
  } catch {
    /* 新游戏可以在没有本地存储的环境运行。 */
  }
  s ??= createCompany();
  function save() {
    if (s.ending) best = Math.max(best, netWorth(s));
    try {
      localStorage.setItem(key, JSON.stringify({ ...snapshotCompany(s), best }));
    } catch {
      if (storage) notify('本次经营进度仅在当前页面保留。');
      storage = false;
    }
  }
  const draw = () => drawHQ($('headquarters'), s, tick);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  setInterval(() => {
    if (root.hidden || reduce.matches || document.hidden || $('popup').open || s.phase === 'end')
      return;
    tick++;
    draw();
  }, 425);
  function render() {
    const f = forecast(s);
    const page = {
      strategy,
      plan,
      event: eventPage,
      ticket,
      report: review,
      end: () => final(s, best),
    }[s.phase];
    root.dataset.phase = s.phase;
    root.innerHTML = `<section class="hq-shell">${header(s)}
   <div class="hq-floor">${lab(s, f)}<div class="planning" tabindex="-1" aria-live="polite">${page(s, f)}</div></div>
   ${bottom(s, f)}</section>`;
    draw();
    save();
  }
  const books = () => openBooks(s, openPanel, line);
  $('accounts').onclick = books;
  $('guide').onclick = () => openGuide(openPanel, line);
  function fresh() {
    s = createCompany();
    render();
    window.scrollTo(0, 0);
  }
  root.onclick = (e) => {
    const b = e.target.closest('button[data-act]');
    if (!b || b.disabled) return;
    const id = b.dataset.act;
    if (id === 'reset') {
      openPanel('换一届董事会？', '当前经营进度会被替换。保留个人最高纪录和封号办事处的独立存档。');
      const ok = line('确认重新开局', 'button');
      ok.className = 'chip';
      ok.onclick = () => {
        $('popup').close();
        fresh();
      };
      return;
    }
    if (id === 'again') return fresh();
    if (id === 'books') return books();
    if (id === 'market')
      return openMarket(s, openPanel, line, (choice) => {
        $('popup').close();
        commitAction(choice);
      });
    if (id === 'cases') return openCases(s, openPanel, line);
    if (id === 'source') return openSource(eventFor(s).source, openPanel, line);
    if (id === 'launch')
      return openRelease(s, openPanel, line, (choice) => {
        $('popup').close();
        commitAction(choice);
      });
    if (id === 'download') return download(s, $('headquarters'));
    commitAction(id);
  };
  function commitAction(id) {
    const next = stepCompany(s, id);
    if (next === s) return;
    const shift = s.phase !== next.phase;
    s = next;
    render();
    play(...(s.phase === 'report' ? [440, 660] : [530]));
    const focus =
      root.querySelector(`button[data-act="${id}"]:not(:disabled)`) ??
      root.querySelector('.planning');
    focus.focus({ preventScroll: true });
    if (shift) {
      const box = root.querySelector(
        s.phase === 'plan' && innerWidth < 761 ? '.lab-data' : '.planning',
      );
      if (innerWidth < 761 || box.getBoundingClientRect().top < 0)
        box.scrollIntoView({ block: 'start' });
    }
  }
  render();
}
