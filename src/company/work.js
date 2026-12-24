import { ticketFor, delta, releaseEffect, projects } from './engine.js';

// 公开资料只说明设计取材。费用、排班、评测分数、发行标准都是本作规则。
const systemCards = 'https://www.anthropic.com/system-cards';
const references = [
  [
    '价值观里的「用户」',
    'Anthropic 把受技术和决策影响的人也算在用户之内，还主张先试简单、有效的办法。',
    'https://www.anthropic.com/company',
  ],
  [
    '研究和工程怎么分工',
    '招聘页提到工程师参与研究，研究员也做工程开发。游戏将这种交叉分工改编成结对研发。',
    'https://www.anthropic.com/careers',
  ],
  [
    '把工作交给 Claude 后',
    '2025 年的内部研究调查了 132 名工程师和研究员。受访者提到了提速、核验输出和带教机会减少等体验。',
    'https://www.anthropic.com/research/how-ai-is-transforming-work-at-anthropic',
  ],
  [
    '频道里的 @Claude',
    'Claude Tag 允许同一 Slack 频道的同事共同跟进任务。',
    'https://www.anthropic.com/news/introducing-claude-tag',
  ],
  [
    '把错误变成回归用例',
    'Anthropic 的评测文章区分能力和回归评测，后者用来检查之前能做好的任务是否退步。',
    'https://www.anthropic.com/research/demystifying-evals-for-ai-agents',
  ],
  [
    '为什么分批上线',
    'Claude Code 的一次质量复盘提出延长观察期、扩大评测范围和分批推送。',
    'https://www.anthropic.com/research/april-23-postmortem',
  ],
  [
    '模型系统卡',
    '官方系统卡记录模型能力、安全评测与部署决策。这里的系统卡只记录本局发布情况。',
    systemCards,
  ],
  [
    'API 计费',
    '开发平台对模型输入和输出的 token 分别定价。游戏用虚构的单价和需求公式模拟这一点。',
    'https://platform.claude.com/docs/en/about-claude/pricing',
  ],
];

function link(line, parent, title, url) {
  const a = line(title, 'a', parent);
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.className = 'official-link';
}

export function sourceNote(source, line, parent) {
  if (!source) return;
  const box = line('', 'div', parent);
  box.className = 'source-note';
  line('公开资料 · 取材背景', 'b', box);
  line(source.fact, 'p', box);
  link(line, box, source.title, source.url);
}

export function openSource(source, openPanel, line) {
  openPanel('这梗哪来的？', '这场会议、两个选项和 Dario 的批注均为虚构。');
  sourceNote(source, line);
}

export function addReferences(line) {
  const d = line('', 'details');
  line('取材手册 · ' + references.length + ' 份公开资料', 'summary', d);
  line('以下内容依据 Anthropic 的公开介绍和研究，游戏中的决策与数值由作者设计。', 'p', d);
  for (const [title, fact, url] of references) {
    const row = line('', 'div', d);
    row.className = 'source-note';
    link(line, row, title, url);
    line(fact, 'p', row);
  }
}

const tasks = [
  '给申诉邮件自动分类',
  '核对榜单小数点',
  '精简周会纪要',
  '排查旧版误封',
  '修正用量账单',
  '生成广告备选稿',
  '复现排队故障',
  '整理跨组反馈',
  '核对法务分机号',
  '重跑发布前评测',
  '查找过期条款',
  '复算年终奖金',
];
function showQueue(s, items, line, parent) {
  if (!items.length) return;
  const list = line('', 'ul', parent);
  list.className = 'review-list';
  for (const { kind, month } of items) {
    const text =
      kind === 'code'
        ? '@Claude · ' + tasks[month - 1]
        : (kind === 'blocked' ? '误封' : '漏放违规用户') + ' · ' + ticketFor({ ...s, month }).name;
    line(month + ' 月　' + text, 'li', list);
  }
}

const signed = (n) => (n > 0 ? '+' + n : String(n));
export function openCases(s, openPanel, line) {
  openPanel(
    '评测队列与系统卡',
    '待复核 ' +
      s.pending.length +
      ' 条。工单误判和 @Claude 并行任务在月底入队，等待人工核验。回归评测会从最早的一条开始，每月最多复核两条，每条恢复 2 点口碑。',
  );
  showQueue(s, s.pending, line);
  line('发布记录', 'h3');
  if (!s.releases.length)
    line('还没有新版本。研发攒满 100 点后，点「发布新模型」查看两种上线方案。');
  for (const r of [...s.releases].reverse()) {
    const box = line('', 'div');
    box.className = 'source-note';
    line('Claude ' + r.model + '.0 · ' + r.month + ' 月 · ' + projects[r.id].label, 'b', box);
    line(
      '发布前待复核 ' +
        r.cases.length +
        ' 条，发布时解决 ' +
        r.cleared +
        ' 条。月活 ' +
        signed(r.users) +
        ' 万，口碑 ' +
        signed(r.reputation) +
        '。',
      'p',
      box,
    );
    showQueue(s, r.cases, line, box);
  }
  line('本局系统卡为虚构游戏记录。');
  link(line, undefined, '查看 Anthropic 公开的模型系统卡', systemCards);
}

export function openRelease(s, openPanel, line, select) {
  openPanel(
    'Claude ' + (s.model + 1) + '.0 · 发布评审',
    '两种方案各需 10 万和一次行动。当前待复核 ' + s.pending.length + ' 条，月底排班尚未执行。',
  );
  const options = line('', 'div');
  options.className = 'release-options';
  for (const id of ['launch', 'pilot']) {
    const d = delta(s, releaseEffect(s, id));
    const b = line('', 'button', options);
    b.dataset.release = id;
    line(projects[id].label + '　月活 +' + d.users + ' 万 · 口碑 ' + signed(d.reputation), 'b', b);
    line(
      id === 'pilot'
        ? '小范围先试用，同时复核最早两条，剩余问题留在队列。'
        : '触达更多用户。每条待复核使口碑奖励减少 4 点，最多减 20 点。队列保留。',
      'span',
      b,
    );
    b.onclick = () => select(id);
  }
  showQueue(s, s.pending, line);
  line('Dario 批注（虚构）', 'h3');
  line(
    s.pending.length
      ? '测试组说还有 ' +
          s.pending.length +
          ' 条没过。我把发布会改叫公测，明天测试组就有几百万同事了。'
      : '发布会的日期倒是一次回归都没出过问题。能不能请日历组也来带带模型组？',
  );
}
