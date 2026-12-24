import {
  forecast,
  products,
  shifts,
  prices,
  netWorth,
  yearsEnd,
  projects,
  eventFor,
  ticketFor,
} from './engine.js';
import { addReferences, sourceNote } from './work.js';
import { brands, shareText, tactics } from './market.js';
const sign = (n) => (n > 0 ? '+' + n : String(n));

export function openGuide(openPanel, line) {
  openPanel(
    'CEO 上岗手册',
    '一年 12 回合。年末 Claude 达到 3.0、月活不少于 24 万、口碑不低于 65、市场份额不低于 25%，且 12 月经营利润为正，即可敲钟上市。',
    '每月先调价和排班，再做最多两项投入。开会前可以撤销投入，也可以直接开会。处理完议题和 CEO 工单后自动结算。每季度第一场全员会议题取材自公开资料，情节、批注与数值均属虚构。',
  );
  for (const [title, body] of [
    [
      '市场份额与对手',
      '点对手头像或「市场份额」查看四家公司的排名、产品和月费。份额按各家月活占比计算，上市按精确值判定。每家公司每季出手一次。CloseAI 偏爱发版，Giggle 爱挖人，ShallowSeek 主打低价。对手也会看你的定价和士气换招。',
    ],
    [
      '如何应对竞争',
      '发版月可抢先发版或扩容，价格战可调低月费，挖角时士气达标或安排双休能留人。你也能花 12 万发迁移补贴、花 9 万送留客券，分别改善发版或价格战的转投结果 2 万人，最多反抢 1 万。10 万留任奖可阻止挖角。专项对策不占行动，开会前可以撤回，月底计入经营支出。',
    ],
    [
      '月底如何结算',
      '先按当月配置收取订阅费，再计算用户增长和转投。对手挖角成功会带走一名研发和 1 万用户，工资与研发速度从下月改变。最后一名研发不会离职。预告中的影响可能随投放、会议与工单改变。',
    ],
    [
      'Ants 的三种排班',
      'Ants 是 Anthropic 员工的昵称。每月默认由工程师与研究员结对研发。选择 @Claude 并行可多得 9 点研发，月底增加 1 条待复核任务，即使研发已满也会入队。安排回归评测会让本月研发增量减少 6 点，最多复核 2 条往月积压，每条恢复 2 点口碑。排班可在开会前改，不占行动。',
    ],
    [
      '误判、评测与系统卡',
      '误封正常用户和漏放违规账号，月底各增 1 条复核记录。发版前点「系统卡」核对。全量发版带来 4 万用户和 5 点口碑，每条积压抵扣 4 点口碑，最多扣 20 点。灰度发版带来 2 万用户和 3 点口碑，立即清理最早 2 条积压。两种方案都需要一次行动和 10 万现金。',
    ],
    [
      '季度业务',
      '第一季从 Claude 对话起步。4、7、10 月各选一次，持续三个月。继续做对话没有额外成本。Claude Code 每月投入 6 万，多吸引 1 万用户、额外增加 9 点研发。企业 API 占一个机柜，个人用户容量减少 6 万。保底合同固定收 22 万，按量合同看实际用量。两者只能选一种。',
    ],
    [
      '按量合同怎么算',
      '输入量以亿 token 为单位，等于模型代数乘 3，加入口碑除以 10 的整数部分。输出量取输入的十分之一。每亿输入收 1 万，每亿输出收 5 万，合计四舍五入到万元。仅为游戏定价。',
    ],
    [
      '现金与融资',
      '每月收入按实际服务用户数、付费率和月价计算，四舍五入到万元。每名研发月薪 4 万，客服 3 万，每个机柜月租 4 万，另付推理开销与固定租金。投融资、事件、工单和季度奖金单独记账。融资一次拿 60 万，出让 15 个百分点，最多三轮。',
    ],
    [
      '套餐与口碑',
      '普惠、标准、尊享的付费率依次为 30%、20%、12%。每月底分别带来 +3、+1、−2 万基础用户变化，以及 +2、0、−4 口碑。模型升级和好口碑会拉来新用户。',
    ],
    [
      '机房与人手',
      '每个机柜服务 6 万人，超出的用户不产生收入，还会流失并拖累口碑与士气。每位客服服务 8 万人，超负荷也会扣口碑和士气。两项容量都足够时，服务额外带来 2 点口碑和 2 点士气。客服满 3 人会加强合理处理工单的口碑奖励。',
    ],
    [
      '模型与研发',
      '每位研发每月提供 6 点研究进度，士气低于 35 时减半。攒到 100 点可手动发布下一代，最高 4.0。升级能带来用户，同时提高每位用户的推理成本。',
    ],
    [
      '生存与结局',
      '月末现金为负、口碑或月活归零、士气归零会提前出局。每季最后一个月达标奖 18 万。年底按上市、技术、口碑、利润和存活情况结算。个人股权价值由现金、正利润、用户口碑和模型版本共同决定，再乘持股比例。',
    ],
    [
      '进度与模式',
      '每步在本机自动存档。经营模式和封号办事处分开保存，工单取自同一题库。公司、定价、数字、对白和事件均为虚构讽刺，不代表真实运营数据。',
    ],
  ]) {
    const d = line('', 'details');
    line(title, 'summary', d);
    line(body, 'p', d);
  }
  addReferences(line);
}

export function openBooks(s, openPanel, line) {
  const closed = s.phase === 'end' || s.phase === 'report';
  const f = closed ? s.history.at(-1) : forecast(s);
  const price = prices[s.price];
  const title = s.phase === 'strategy' ? '按 Claude 对话估算' : products[s.focus].title;
  openPanel(
    '经营账本 · ' + s.month + ' 月',
    title +
      ' · ' +
      (closed
        ? '本月已经结账，金额单位为万元。'
        : '根据当前配置推算，金额单位为万元。本月尚未结账。'),
  );
  const table = (parent, rows) => {
    const el = line('', 'dl', parent);
    el.className = 'finance-table';
    for (const [k, v] of rows) {
      line(k, 'dt', el);
      line(v, 'dd', el);
    }
  };
  table(undefined, [
    [
      '订阅收入',
      f.served + '万 × ' + price.rate + '% × ¥' + price.fee + ' ≈ ' + f.subscriptions + ' 万',
    ],
    ...(f.contract ? [['企业保底款', '+' + f.contract + ' 万']] : []),
    ...(f.apiRevenue
      ? [
          ['按量 API', '+' + f.apiRevenue + ' 万'],
          ['输入 / 输出', f.inputTokens + ' / ' + f.outputTokens + ' 亿 token'],
        ]
      : []),
    ...(f.productCost ? [['Code 专项', '−' + f.productCost + ' 万']] : []),
    ...(f.market?.cost ? [[tactics[f.market.kind].label, '−' + f.market.cost + ' 万']] : []),
    ['人员工资', '−' + f.payroll + ' 万'],
    ['机柜与推理', '−' + f.compute + ' 万'],
    ['房租杂费', '−' + f.rent + ' 万'],
    ['经营利润', sign(f.profit) + ' 万'],
    ['月初现金', s.openCash + ' 万'],
    ['融资入账', s.plans.includes('raise') ? '+60 万' : '0 万'],
    ['一次性投入', sign(-s.plans.reduce((a, id) => a + Math.max(projects[id].cost, 0), 0)) + ' 万'],
    [
      '事件与工单',
      sign(
        closed
          ? f.incident + f.ticket
          : s.choice === null
            ? 0
            : (eventFor(s).choices[s.choice].effect.cash ?? 0),
      ) + ' 万',
    ],
    ['季度奖金', sign(f.bonus) + ' 万'],
    [closed ? '月末现金' : '预计月末现金', f.closing + ' 万'],
  ]);
  if (f.market) marketNote(f.market, line, undefined, closed);
  line(
    '算力排队 ' +
      f.queue +
      ' 万人 · 客服积压 ' +
      f.backlog +
      ' 万人。月末结算变动包含月活 ' +
      sign(f.change.users) +
      ' 万、口碑 ' +
      sign(f.change.reputation) +
      '、士气 ' +
      sign(f.change.morale) +
      '、研发 ' +
      sign(f.change.research) +
      '。',
  );
  if (!s.history.length) return;
  line('往期月报', 'h3');
  const scale = Math.max(...s.history.flatMap((h) => [h.revenue, h.revenue - h.profit]), 1);
  const chart = line('', 'div');
  chart.className = 'mini-chart';
  for (const h of s.history) {
    const pair = line('', 'div', chart);
    for (const v of [h.revenue, h.revenue - h.profit])
      line('', 'i', pair).style.height = (v / scale) * 100 + '%';
    line(h.month + '月', 'small', pair);
    pair.title =
      h.month + ' 月收入 ' + h.revenue + ' 万，经营支出 ' + (h.revenue - h.profit) + ' 万';
  }
  line('绿色为营业收入，橙色为经营支出。');
  for (const h of [...s.history].reverse()) {
    const d = line('', 'details');
    line(
      h.month + ' 月 · 利润 ' + sign(h.profit) + ' 万 · 余额 ' + h.closing + ' 万',
      'summary',
      d,
    );
    line(
      products[h.focus].title +
        ' · ' +
        prices[h.price].label +
        '订阅，' +
        (h.plans.map((id) => projects[id].label).join('、') || '本月没有新增投资') +
        '。',
      'p',
      d,
    );
    const past = { ...s, month: h.month };
    const e = eventFor(past);
    line(e.title + ' · ' + e.choices[h.choice].label, 'p', d);
    if (h.market) marketNote(h.market, line, d, true);
    sourceNote(e.source, line, d);
    line('特批工单 · ' + ticketFor(past).name + ' · ' + (h.decision ? '封号' : '放行'), 'p', d);
    if (h.month > s.legacyMonths)
      line(
        shifts[h.shift] +
          ' · 月底复核 ' +
          h.reviewed +
          ' 条，新增 ' +
          h.added +
          ' 条，积压 ' +
          h.pending +
          ' 条。',
        'p',
        d,
      );
    if (h.apiRevenue)
      line(
        '按量收入 ' +
          h.apiRevenue +
          ' 万 · 输入 ' +
          h.inputTokens +
          ' 亿，输出 ' +
          h.outputTokens +
          ' 亿 token。',
        'p',
        d,
      );
    table(d, [
      ['营业收入', h.revenue],
      ['经营支出', h.revenue - h.profit],
      ['投融资净额', sign(h.funding - h.investments)],
      ['事件与工单', sign(h.incident + h.ticket)],
      ['季度奖金', h.bonus],
      ['月末现金', h.closing],
    ]);
  }
}

function marketNote(m, line, parent, closed) {
  const strategy = m.cost ? tactics[m.kind].label + ' −' + m.cost + ' 万' : '未付费应对';
  line(
    brands[m.index].name +
      ' · ' +
      m.title +
      '。' +
      strategy +
      '。' +
      (closed ? '月末' : '预计') +
      '我方份额 ' +
      shareText(m.standing.tenths[0]) +
      '，转投净增 ' +
      sign(m.transfer) +
      ' 万人' +
      (m.lost ? '，研发 −1' : '') +
      '。',
    'p',
    parent,
  );
}

export function download(s, office) {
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
    g.fillText(text, 450, y, 790);
  };
  paint(0, 0, 900, 1130, '#28223e');
  paint(20, 20, 860, 1090, '#fff6dd');
  line('A畜模拟器  /  我的 CEO 生涯', 99, 46);
  g.imageSmoothingEnabled = false;
  g.drawImage(office, 50, 140, 800, 482);
  line(s.month + ' 月  ·  ' + yearsEnd[s.ending][0], 730, 68);
  line('股权价值 ' + netWorth(s) + ' 万   持股 ' + s.equity + '%', 830, 44, '#aa412b');
  line('Claude ' + s.model + '.0   月活 ' + s.users + ' 万   口碑 ' + s.reputation, 914, 35);
  line('现金 ' + s.cash + ' 万   经营利润 ' + sign(s.profit) + ' 万', 984, 35);
  const standing = s.history.at(-1).market?.standing;
  if (standing)
    line(
      '市场份额 ' + shareText(standing.tenths[0]) + '   行业第 ' + standing.rank + ' 名',
      1040,
      35,
      '#553987',
    );
  line('非官方讽刺游戏  ·  所有数据均为虚构', 1084, 25);
  const a = document.createElement('a');
  a.download = 'CEO战报-' + yearsEnd[s.ending][0] + '.png';
  a.href = canvas.toDataURL();
  a.click();
}
