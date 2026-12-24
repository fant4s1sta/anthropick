import { headlines } from './rival-news.js';

// 竞争者与其产品全为游戏化名。四家按月活计算份额，人数以万为单位。
export const brands = [
  { name: 'CloseAI', product: 'ChatPPT', specialty: 'launch', motto: '先开发布会，散会再排期。' },
  {
    name: 'Giggle',
    product: 'Gememe',
    specialty: 'poach',
    motto: '全家桶里什么都有，就差你家工程师。',
  },
  {
    name: 'ShallowSeek',
    product: 'CheapSeek-R1',
    specialty: 'price',
    motto: '别人追赶榜首，我们追赶小数点。',
  },
];
// 型号末尾已有数字时，用 v 区分型号与游戏里的发版次数。
export const modelLabel = (product, version) =>
  `${product} ${/\d$/.test(product) ? 'v' : ''}${version}.0`;

export const tactics = {
  launch: { name: '发布新模型', label: '迁移补贴', cost: 12 },
  price: { name: '价格战', label: '留客券', cost: 9 },
  poach: { name: '挖角', label: '留任奖', cost: 10 },
};
export function initialRivals() {
  return [
    { users: 11, model: 1, fee: 29, engineers: 3 },
    { users: 10, model: 1, fee: 24, engineers: 3 },
    { users: 7, model: 1, fee: 15, engineers: 2 },
  ];
}
export function standing(users, rivals) {
  const counts = [users, ...rivals.map((r) => r.users)];
  const total = counts.reduce((a, b) => a + b, 0);
  // 以千分之一为单位，用最大余数法分配舍入误差，四家公司合计恰好 100.0%。
  const tenths = counts.map((n) => Math.floor((n * 1000) / total));
  const remaining = 1000 - tenths.reduce((a, b) => a + b, 0);
  const order = counts
    .map((n, i) => ({ i, remainder: (n * 1000) % total }))
    .sort((a, b) => b.remainder - a.remainder);
  for (let i = 0; i < remaining; i++) tenths[order[i].i]++;
  const rank = 1 + counts.filter((n) => n > users).length;
  return { total, tenths, rank };
}
export const shareText = (n) => (n / 10).toFixed(1) + '%';

// 每季各出手一次。由开局牌组决定先后，季末行动的公司不会在下月连动。
function activeRival(s) {
  const quarter = Math.floor((s.month - 1) / 3);
  const order = s.tickets[0] % 2 ? [0, 2, 1] : [2, 0, 1];
  for (let i = 1; i <= quarter; i++) {
    if (s.news[i * 3] % 2) [order[0], order[1]] = [order[1], order[0]];
    if (s.tickets[i * 3] % 2) [order[1], order[2]] = [order[2], order[1]];
  }
  return order[(s.month - 1) % 3];
}
function pickMove(s, index) {
  const primary = brands[index].specialty;
  if (s.month <= 3 || s.month >= 10) return primary;
  // 中间两季先针对上月暴露的短板，再试另一招。调价、撤销都不会让对手临时换招。
  const prev = s.history.at(-1);
  const priority =
    prev?.morale < 65
      ? ['poach', 'price', 'launch']
      : prev?.price === 2
        ? ['price', 'launch', 'poach']
        : ['launch', 'price', 'poach'];
  const last = s.history.find((h) => h.month >= 4 && h.market?.index === index)?.market.kind;
  return priority.find((key) => key !== primary && key !== last);
}

export function marketRound(s, fee, organicUsers, queue) {
  if (s.month < s.marketFrom) return null;
  const index = activeRival(s),
    kind = pickMove(s, index);
  const previous = s.rivals[index];
  const rivals = s.rivals.map((r) => ({ ...r }));
  const actor = rivals[index];
  const tactic = tactics[kind];
  const cost = s.guard ? tactic.cost : 0;
  const loyal = s.reputation >= 80;
  let transfer = 0,
    lost = 0;
  let title, advice, reason;
  if (kind === 'launch') {
    actor.model++;
    title = '发布 ' + modelLabel(brands[index].product, actor.model);
    const releasing = s.plans.includes('launch') || s.plans.includes('pilot');
    transfer = releasing
      ? 1
      : s.model > actor.model
        ? 1
        : s.model === actor.model
          ? 0
          : -1 - Number(index === 0 && !loyal);
    if (queue && !releasing) transfer--;
    reason = releasing
      ? '同步发版，抢回关注'
      : queue
        ? '用户还在排队，对手先上线了'
        : s.model >= actor.model
          ? '版本跟得上'
          : '版本落后，对手抢走关注';
    advice = '同月发版可反抢 1 万用户。未发版时，版本领先有利，算力排队会多流失 1 万。';
  } else if (kind === 'price') {
    actor.fee = Math.max(5, actor.fee - (index === 2 ? 6 : 7));
    title = '月费 ¥' + previous.fee + ' 降至 ¥' + actor.fee;
    const gap = fee - actor.fee;
    transfer = gap <= 0 ? Number(loyal && gap < 0) : -(1 + Number(gap >= 10) + Number(gap >= 20));
    if (loyal && transfer < 0) transfer++;
    reason =
      gap <= 0
        ? '你的订阅价更有竞争力'
        : loyal
          ? '口碑留住一部分用户'
          : '订阅更贵，用户转投低价套餐';
    advice = '月费不高于对手就不流失。口碑达到 80 可多留 1 万，价格更低还能反抢。';
  } else {
    const need = index === 1 ? 75 : 65;
    const safe = s.morale >= need || s.plans.includes('rest') || s.engineers <= 1;
    lost = Number(!safe && !s.guard);
    actor.engineers += lost;
    transfer = -lost;
    title = '挖角研发 · 士气线 ' + need;
    reason =
      s.engineers <= 1
        ? '最后一名工程师是联合创始人'
        : s.plans.includes('rest')
          ? '双休留住了团队'
          : s.morale >= need
            ? '士气达标，团队拒绝跳槽'
            : s.guard
              ? '留任奖已截胡'
              : '团队骨干收到了更高的报价';
    advice = '判定时士气达到 ' + need + ' 或本月安排双休就能留人，最后一名研发不会离职。';
  }
  if (kind !== 'poach' && s.guard) transfer = Math.min(1, transfer + 2);
  // 同一批转投用户只记一次，流出和流入严格相抵。其余为各家自然增长。
  transfer = Math.max(-organicUsers, Math.min(transfer, actor.users)) || 0;
  const growth = rivals.map((r, i) => {
    const edge = s.month % 2 === 0 ? r.fee <= 15 : r.model >= 2;
    return (
      1 +
      Number(s.month >= 4) +
      Number(edge) +
      Number(r.engineers >= 4 && s.month % 2 === 0) +
      Number(i === index && kind !== 'poach')
    );
  });
  rivals.forEach((r, i) => {
    r.users += growth[i] - (i === index ? transfer : 0);
  });
  const press = headlines[index][kind];
  const edition =
    (s.tickets[index] +
      s.history.filter((h) => h.market?.index === index && h.market.kind === kind).length) %
    press.length;
  return {
    index,
    kind,
    title,
    advice,
    reason,
    headline: press[edition],
    lost,
    cost,
    transfer,
    organicUsers,
    growth,
    rivals,
    standing: standing(organicUsers + transfer, rivals),
  };
}
