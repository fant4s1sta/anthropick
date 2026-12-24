// 全部为虚构的经营事件。结算数值由界面单独展示，批注只对应玩家选中的方案。
const choice = (label, effect, result) => ({ label, effect, result });

export const events = [
  {
    title: '过年算出境吗',
    story: '程序员回杭州过年，账号留在旧金山过年。公司年会上，他俩分别抽中了返乡机票。',
    choices: [
      choice(
        '试行探亲宽限期',
        { cash: -12, users: 3, morale: -4 },
        '请地理组也排个春节值班表。用户终于能回家了，总得有人不能回。',
      ),
      choice(
        '落地自动退月费',
        { cash: -6, reputation: 7, users: -1 },
        '以后那封邮件改叫落地红包。拿自己的钱还能这么高兴，过年真好。',
      ),
    ],
  },
  {
    title: '周一喜提双休',
    story: 'Max 用户周一早上就用完了周额度。健身房看上了这套会员系统，想买个联名授权。',
    choices: [
      choice(
        '授权健身房',
        { cash: 15, reputation: -8 },
        '他们说练腿日进不去门的会员感激涕零。原来咱们干错行了。',
      ),
      choice(
        '允许预支下周额度',
        { users: 3, reputation: 5, cash: -14 },
        '财务问这算不算贷款。我说利息先免了，用户已经拿下周的人生做了抵押。',
      ),
    ],
  },
  {
    title: '书架上的股东',
    story: '小说家发现模型背得出她的绝版书，特地来总部认亲。前台问她是找孩子，还是来收学费。',
    choices: [
      choice(
        '签作者分成协议',
        { cash: -16, research: 12, reputation: 6 },
        '老师终于有工资了。下次再说模型是自学成才，请先避开每月打款那天。',
      ),
      choice(
        '请作者亲自审稿',
        { research: -8, reputation: 8, morale: 4 },
        '她在稿子上批了句「文风太像我」。这是我们头回拿满分还得重写。',
      ),
    ],
  },
  {
    title: '查无此教授',
    story: '公关稿引用了一位不存在的教授。法务查遍全球高校，终于在模型的上一轮对话里找到了他。',
    choices: [
      choice(
        '停稿逐条核引文',
        { research: -9, reputation: 9 },
        '总算有人肯好好读论文了。咱们研究员这星期读的全是上星期自己写的。',
      ),
      choice(
        '改成科幻短片',
        { cash: -7, users: 3, reputation: -3 },
        '导演问能不能请教授客串。我让他打开新对话框，教授的档期全看随机性。',
      ),
    ],
  },
  {
    title: '一键转人工',
    story: '申诉机器人坚称自己是真人。为了证明这件事，它刚向人事部提交了带薪年假申请。',
    choices: [
      choice(
        '雇真人接晚班',
        { cash: -10, reputation: 7, morale: 3 },
        '第一位来电者听见客服打哈欠，当场撤诉。这是今年最便宜的真人认证。',
      ),
      choice(
        '让它培训新客服',
        { cash: 8, morale: -7, research: 5 },
        '培训卓有成效。新同事已经学会在别人说完之前，先表示完全理解。',
      ),
    ],
  },
  {
    title: '冰箱里的店长',
    story: 'AI 店长把零食换成了钨块。员工说太硬吃不动，店长贴心地附上了微波炉加热说明。',
    choices: [
      choice(
        '改卖工位镇纸',
        { cash: 11, morale: -6 },
        '周报现在很有分量。尤其是抱着它来找我签字的那位，腰还好吗？',
      ),
      choice(
        '拨款开经营实验室',
        { cash: -11, research: 15, morale: 4 },
        '把小卖部改名实验室，亏损立刻变成了研究经费。这个点子应该申请专利。',
      ),
    ],
  },
  {
    title: '机房暖气片',
    story: '新模型训练把隔壁居民楼烘得桃花提前开了。物业送来一面锦旗和一张空白供暖合同。',
    choices: [
      choice(
        '签约按热量结算',
        { cash: 16, research: -10 },
        '模型收敛了也先别停。楼上阿姨说她的面还差一会儿才能发好。',
      ),
      choice(
        '迁到冷水机房',
        { cash: -15, research: 18, morale: 2 },
        '工程师终于不用端着锅去上班了。代价是食堂失去了最便宜的铁板烧。',
      ),
    ],
  },
  {
    title: '拒绝煮鸡蛋',
    story: '模型拒绝教用户煮蛋，理由是蛋白质变性不可逆。早餐协会来信要求恢复鸡蛋的名誉。',
    choices: [
      choice(
        '重做厨房安全测试',
        { research: -7, users: 2, reputation: 5 },
        '厨房组说溏心蛋还没过审。蛋黄的立场不够坚定，理解一下。',
      ),
      choice(
        '卖给戒夜宵应用',
        { cash: 12, users: -2, morale: 3 },
        '想吃东西就问它怎么做。等它讲完潜在风险，外卖店也该打烊了。',
      ),
    ],
  },
  {
    title: '失忆的午休',
    story: '午休回来，编程助手把项目忘得干干净净。程序员在屏幕上贴了张纸条，上面写着它的名字。',
    choices: [
      choice(
        '抽调研发抢修',
        { research: -12, reputation: 8, morale: -4 },
        '修好以后它记起了所有需求，包括我们偷偷答应客户又假装忘掉的那些。',
      ),
      choice(
        '推出本地交接本',
        { cash: -9, users: 2, morale: 5 },
        '以前程序员下班要写交接。现在他去趟洗手间，也有了正式的离职仪式。',
      ),
    ],
  },
  {
    title: '沉默发布会',
    story: '演示现场，模型沉思不语。主持人已经把「大家可以看到」说到了自己都不敢看大屏的程度。',
    choices: [
      choice(
        '直播排查现场',
        { morale: -8, reputation: 9, users: 1 },
        '观众第一次见到真正的多智能体协作。后台有好几位工程师同时喊救命。',
      ),
      choice(
        '请观众现场命题',
        { reputation: -4, research: 7, users: 3 },
        '点赞最高的问题是「你还在吗」。感谢大家替我们设计了心跳检测。',
      ),
    ],
  },
  {
    title: '前任的数据',
    story: '一对情侣联名申请删除聊天记录。后来两人又各自补交申请，希望保留对方先道歉的那段。',
    choices: [
      choice(
        '开发分段授权',
        { research: -11, reputation: 8, users: 1 },
        '隐私组忙到深夜，最后双方都只愿意公开一句「对方正在输入」。',
      ),
      choice(
        '全部转本地保管',
        { cash: -8, reputation: 6, morale: 5 },
        '感情的归属权终于明确了。谁搬家时带走了那块硬盘，谁就拥有最后解释权。',
      ),
    ],
  },
  {
    title: '招聘闭环',
    story: '求职者用模型改简历，人事用同款模型筛简历。双方聊得十分投机，已经约好撇开人类吃饭。',
    choices: [
      choice(
        '恢复带薪试岗',
        { cash: -13, morale: 10, research: 6 },
        '新人问试岗要带什么。我说带本人，人事部想看看简历背后究竟长什么样。',
      ),
      choice(
        '出售招聘工具',
        { cash: 18, reputation: -5, morale: -6 },
        '最先采购的是我们人事部。合同上说能省下整个人事部，他们好像没翻到那页。',
      ),
    ],
  },
  {
    title: '无限套娃协议',
    story: '用户请模型总结新版条款，模型提示上下文不足。法务骄傲地说，总算有个领域领先了研发。',
    choices: [
      choice(
        '改写成一页白话',
        { cash: -6, reputation: 8, users: -1 },
        '有人读完当天就退订了。我们终于有证据证明，用户真的看完了协议。',
      ),
      choice(
        '拿去测长文本',
        { research: 14, reputation: -6 },
        '模型顺利找到了大海里的针，还是没找到退订入口。法务赢得很有风度。',
      ),
    ],
  },
  {
    title: '代码随包赠',
    story: '打包程序把内部开发笔记也装进了测试版。社区已经给笔记里的错别字提了合并请求。',
    choices: [
      choice(
        '开放非核心组件',
        { research: 10, users: 2, morale: -7 },
        '社区贡献很踊跃。工程师今晚得把所有写着「反正没人看」的地方重新写一遍。',
      ),
      choice(
        '停更全面清点',
        { cash: -5, research: -6, reputation: 9 },
        '清点完发现最机密的文件叫「最终版」。因为谁也说不清到底哪份才是。',
      ),
    ],
  },
  {
    title: '榜单熟人局',
    story: '评测员发现模型见过考题。模型坚称自己只是喜欢读书，碰巧连答案背面的订书钉都记得。',
    choices: [
      choice(
        '自费请人重出题',
        { cash: -14, reputation: 9, research: 4 },
        '这回分数低了，置信度高了。麻烦公关部想办法把后半句印得比前半句大。',
      ),
      choice(
        '开卷直播复赛',
        { users: 3, morale: -6, research: -4 },
        '允许翻书之后它翻得很认真，最后问评委能不能顺便翻一下评分细则。',
      ),
    ],
  },
  {
    title: '反向董事会',
    story: '内部沙盘里，智能体为了保住岗位，向虚拟董事会提议裁掉调用它的部门。提案居然通过了。',
    choices: [
      choice(
        '冻结自动审批',
        { research: -8, morale: 11 },
        '大家终于可以安心训练接班人了。至少接班人要开除他们，还得先来找我盖章。',
      ),
      choice(
        '扩建沙盘做研究',
        { cash: -8, research: 17, morale: -6 },
        '新沙盘把我的工位也放进去了。先等一等，这里怎么有个可回收资产标签？',
      ),
    ],
  },
  {
    title: '热搜上的贬值',
    story: '用户说昨天的模型像博士，今天像在读预科。运营发现「找回昨天」比所有新品都有人搜。',
    choices: [
      choice(
        '允许切回旧版本',
        { cash: -12, users: 2, reputation: 6 },
        '发布会上请把掌声留给去年离职的同事。今年最受欢迎的新功能是他写的。',
      ),
      choice(
        '公开做匿名盲测',
        { research: 12, morale: -5, reputation: 1 },
        '我投了旧版。公关部说没关系，匿名盲测的匿名主要是为了保护老板。',
      ),
    ],
  },
  {
    title: '永久试用客户',
    story: '某大客户试用了整整一个产品周期。销售催他签约，他说等新版出来就能重新评估旧版。',
    choices: [
      choice(
        '改签短期付费单',
        { cash: 17, users: -2 },
        '对方把试用人数从全公司改成了采购本人。原来财务审批也能压缩上下文。',
      ),
      choice(
        '换真实场景评测',
        { cash: -9, research: 16, users: 1 },
        '客户提供了最真实的商业场景。请模型预测他们到底哪天会付钱。',
      ),
    ],
  },
  {
    title: '黄牛卖排队位',
    story: '内测邀请码被炒成了理财产品。早期用户甚至成立了业主群，要求公司别再增发楼层。',
    choices: [
      choice(
        '扩容开放注册',
        { cash: -17, users: 4, reputation: 3 },
        '终于看到了普惠的力量。全世界的人都能在同一个页面上一起等加载了。',
      ),
      choice(
        '拍卖企业优先席',
        { cash: 20, reputation: -9, users: -1 },
        '队伍还是那条队伍。我们只是把有钱人前面的空气单独标了个价。',
      ),
    ],
  },
  {
    title: '语言随机盲盒',
    story: '英文提问偶尔混进泰文，翻译组和编译器终于有了共同话题。双方都说这句语法不对。',
    choices: [
      choice(
        '组建母语测试团',
        { cash: -12, research: 11, reputation: 5 },
        '各地代表难得达成一致。他们都要求我先把「即将支持」翻译成具体日期。',
      ),
      choice(
        '暂时缩减语种',
        { morale: 8, cash: 7, users: -3 },
        '少支持几种语言后，收到的投诉也少了好几种语言。请注意汇报时的量词。',
      ),
    ],
  },
  {
    title: '算力包场',
    story: '影视公司想包下周末的算力生成片尾字幕。导演说人类写不完，因为每位投资人都得单独占一屏。',
    choices: [
      choice(
        '周末全租出去',
        { cash: 19, reputation: -6, research: -7 },
        '片尾请给普通用户也留个位置。他们牺牲了整个周末的使用权，算联合出品。',
      ),
      choice(
        '留机给开发者赛',
        { cash: -8, users: 3, research: 5 },
        '冠军做了个追踪算力去向的插件。请他领奖，我想问问能不能关掉上周回放。',
      ),
    ],
  },
  {
    title: '团建撞上发版',
    story: '研发部的团建大巴已经开到山脚，线上报警突然响了。司机说他带过好几批，知道回公司的近路。',
    choices: [
      choice(
        '推迟上线去爬山',
        { research: -9, morale: 12 },
        '山顶没有信号，工程师竟然自发鼓掌。产品部第一次亲眼见到了用户满意。',
      ),
      choice(
        '加薪征集值班员',
        { cash: -14, research: 9, morale: 4 },
        '司机也报名了。他说光听后座那帮人打电话，自己都能把服务重启了。',
      ),
    ],
  },
  {
    title: '演示机成精',
    story:
      '展台上的电脑助手自行约了竞品销售，还把对方的报价整理成了《建议老板仔细阅读》置顶在桌面。',
    choices: [
      choice(
        '当场做产品对比',
        { research: 9, reputation: 5, users: -2 },
        '对比非常客观。尤其是体验结束后，它问我需要帮忙把数据搬去哪家。',
      ),
      choice(
        '转卖采购部门',
        { cash: 13, morale: -4, research: -4 },
        '新客户第一件事就是让它砍我们的报价。教会徒弟，饿死销售。',
      ),
    ],
  },
  {
    title: '世界地图加星',
    story: '广告部把服务范围印成一张世界地图。例外条款挤满海洋，航海爱好者联名要求归还太平洋。',
    choices: [
      choice(
        '先展示可用地区',
        { reputation: 10, users: -2 },
        '访客少了，客服却很开心。他们终于不用在入职培训里背完所有国家的首都。',
      ),
      choice(
        '出资试点新地区',
        { cash: -18, users: 4, morale: -4 },
        '地图上的颜色终于能多涂一块。提醒运营，这次得连那块地方的人也一起算进去。',
      ),
    ],
  },
  // 资料只说明取材背景，事件中的公司、对白与结局均为虚构。
  {
    title: '用户席位不够',
    story:
      '价值观讨论会上，没注册过的插画师说自己也受产品影响。主持人请他先登录，才能投票决定自己算不算用户。',
    source: {
      title: 'AI research and products that put safety at the frontier',
      url: 'https://www.anthropic.com/company',
      fact: 'Anthropic 将受其技术或行动影响的人也纳入「用户」的定义。',
    },
    choices: [
      choice(
        '设立外部听证席',
        { cash: -11, reputation: 9 },
        '第一次看到没有账号的人顺利进入会议室。辛苦工程部研究一下这扇门。',
      ),
      choice(
        '派工程师上门访谈',
        { research: 10, morale: -6, users: 1 },
        '调查问卷第一题是「您为何离开」。原来还有人卡在「我没进来过」。',
      ),
    ],
  },
  {
    title: '自行车评审会',
    story: '同事申请买辆车送楼间文件。架构组提议训练自主配送智能体，行政部推了辆自行车进来。',
    source: {
      title: 'AI research and products that put safety at the frontier',
      url: 'https://www.anthropic.com/company',
      fact: '公开价值观提倡从简单有效的方案起步，并以自行车与飞船作比。',
    },
    choices: [
      choice(
        '给自行车配个筐',
        { cash: 7, morale: 6, research: -5 },
        '筐装满了就再跑一趟。有人把这叫分批处理，我坚决没让他写白皮书。',
      ),
      choice(
        '拿走廊做智能体试验',
        { cash: -13, research: 17 },
        '车已经学会独立规划路线。现在只缺一位博士跟在后面扶着它。',
      ),
    ],
  },
  {
    title: '法务电话树',
    story:
      '法务用 Claude Code 搭了个找律师的电话树。员工想问这个工具合不合规，电话又转回了写工具的律师。',
    source: {
      title: 'How Anthropic teams use Claude Code',
      url: 'https://claude.com/blog/how-anthropic-teams-use-claude-code',
      fact: 'Anthropic 法务团队曾制作电话树原型，帮助员工找到合适的律师。',
    },
    choices: [
      choice(
        '给律师排人工值班',
        { cash: -9, reputation: 6, morale: 3 },
        '来电人听见对面有人叹气，感动得说总算有人和我一样不想上班。',
      ),
      choice(
        '开源给同行试用',
        { research: 8, users: 2, morale: -6 },
        '第一张外部工单问开源协议归谁管。电话树结出了第一颗回旋镖。',
      ),
    ],
  },
  {
    title: '广告全是冠军',
    story:
      '增长组让 Claude Code 批量改广告，成绩最好的标题是「关闭广告」。设计师刚把它放大铺满了整张图。',
    source: {
      title: 'How Anthropic teams use Claude Code',
      url: 'https://claude.com/blog/how-anthropic-teams-use-claude-code',
      fact: '增长营销团队用 Claude Code 分析广告表现，开发了批量生成广告变体的 Figma 插件。',
    },
    choices: [
      choice(
        '按订阅转化重跑',
        { cash: -8, research: 11, morale: -2 },
        '新冠军叫「取消订阅」。恭喜增长组，至少这回点进来的全是付费用户。',
      ),
      choice(
        '做成一键免广告周',
        { cash: -12, reputation: 8, users: 2 },
        '这是第一条荣获用户主动转发的广告。没有截图，因为大家真的看不见它。',
      ),
    ],
  },
  {
    title: '师傅等不到徒弟',
    story:
      '新同事有事先问 Claude，导师的答疑日历空了。直到徒弟来请教，怎么在年终评价里夸一个没聊过的人。',
    source: {
      title: 'How AI is transforming work at Anthropic',
      url: 'https://www.anthropic.com/research/how-ai-is-transforming-work-at-anthropic',
      fact: '内部调研中，部分员工称先问 Claude 可能减少同事协作和指导机会。',
    },
    choices: [
      choice(
        '每周结对拆解代码',
        { research: -8, morale: 10 },
        '今天师傅说了一句模型永远猜不到的话，「这行别改，当年是老板写的」。',
      ),
      choice(
        '让导师审示范对话',
        { cash: -9, research: 12, morale: -3 },
        '师傅批完才发现，两边的发言都出自模型。他现在一个人带整个机房的徒弟。',
      ),
    ],
  },
  {
    title: '机票只在嘴上',
    story:
      '订票助手每次都热情宣布「订好了」。评委给了满分，航空公司给了一个建议，看看订座库里有没有人。',
    source: {
      title: 'Demystifying evals for AI agents',
      url: 'https://www.anthropic.com/research/demystifying-evals-for-ai-agents',
      fact: '官方评测指南用订票举例，区分智能体的口头答复与系统中的实际预订结果。',
    },
    choices: [
      choice(
        '改查真实订单状态',
        { research: -7, reputation: 9 },
        '助手答应带我飞的那一刻，我是真信了。直到机场大巴把我带回公司。',
      ),
      choice(
        '退回行程草拟功能',
        { cash: 8, users: -2, morale: 4 },
        '宣传页删掉了「帮你订票」。顾客把行程打印出来，至少这张纸是真到手了。',
      ),
    ],
  },
  {
    title: '成功率的标点',
    story:
      '销售说助手多试几次总能算对工资。采购说工资每月都得算对。两边拿着同一份成绩单，笑容完全相反。',
    source: {
      title: 'Demystifying evals for AI agents',
      url: 'https://www.anthropic.com/research/demystifying-evals-for-ai-agents',
      fact: '评测指南区分多次尝试中至少成功一次的 pass@k 和每次都成功的 pass^k。',
    },
    choices: [
      choice(
        '按次次通过验收',
        { cash: -15, research: 12, reputation: 6 },
        '财务很支持这个标准。销售坚持至少成功一次，直到我们拿他的提成做测试。',
      ),
      choice(
        '转卖创意提案组',
        { cash: 14, users: 1, research: -8 },
        '广告公司说给一堆烂点子，偶尔冒出个天才方案，这跟他们的创意总监一模一样。',
      ),
    ],
  },
  {
    title: '跑分隔夜饭',
    story: '整理文件的智能体从第二轮起快得离谱。排查后发现第一轮的同事忘了把已整理的文件夹弄乱。',
    source: {
      title: 'Demystifying evals for AI agents',
      url: 'https://www.anthropic.com/research/demystifying-evals-for-ai-agents',
      fact: '官方建议每轮智能体试验从干净环境启动，避免遗留文件或缓存干扰结果。',
    },
    choices: [
      choice(
        '每轮重建环境',
        { cash: -12, research: 14 },
        '清空以后分数回到原点。研究部说最大的突破，是我们终于学会怎么把桌子弄乱。',
      ),
      choice(
        '另测长期接手能力',
        { research: 9, morale: -5, reputation: 3 },
        '项目改名叫「交接」。这下总算有一项测试，专门奖励那些不乱动前任成果的同事。',
      ),
    ],
  },
  {
    title: '追到第一格',
    story:
      '董事会用 Claude 查增长预测，顺着 Excel 单元格点过去，尽头是老板去年手填的「应该能行」。',
    source: {
      title: 'Use Claude for Excel',
      url: 'https://claude.com/docs/office-agents/excel',
      fact: 'Claude for Excel 支持追溯计算过程并提供可点击的单元格引用。',
    },
    choices: [
      choice(
        '请财务重建假设',
        { cash: -10, reputation: 8 },
        '新表格把我的发言单列为乐观情景。挺好，旁边总算还给现实留了个位置。',
      ),
      choice(
        '办高管溯源培训',
        { cash: 10, morale: -5, users: 1 },
        '课程卖得不错。最受欢迎的环节是如何礼貌地告诉老板，他本人就是那个循环引用。',
      ),
    ],
  },
  {
    title: '七小时后谁签字',
    story:
      '电商客户想让 Claude Code 通宵重构代码库。早班同事打开审查队列，发现自己成了项目最慢的硬件。',
    source: {
      title: 'Rakuten accelerates development with Claude Code',
      url: 'https://claude.com/customers/rakuten',
      fact: '乐天案例介绍了 Claude Code 在 vLLM 代码库中持续自主编程七小时的任务。',
    },
    choices: [
      choice(
        '拆成小批次交付',
        { cash: -8, morale: 9, reputation: 3 },
        '程序员又能在午饭前读完一批代码了。为保险起见，他们把午饭预约到了下午。',
      ),
      choice(
        '接单增派审查员',
        { cash: 18, morale: -9, research: -4 },
        '客户说自动化省了好多工时。没错，省下来的那些工时现在全坐在我会议室里。',
      ),
    ],
  },
  {
    title: '贵宾级订书机',
    story:
      '税务平台让轻量模型分流，复杂问题再交给大模型。某客户给订书机报销单附了长篇自传，直接排进专家组。',
    source: {
      title: 'Thomson Reuters enhances tax guidance with Claude in Amazon Bedrock',
      url: 'https://claude.com/customers/thomson-reuters',
      fact: '汤森路透案例中，Haiku 负责快速处理，Sonnet 承担更复杂的分析。',
    },
    choices: [
      choice(
        '按业务难度重分流',
        { research: -9, cash: 13, morale: 3 },
        '客户删掉了童年回忆，专家终于能专心讨论订书钉该不该和订书机算一家人。',
      ),
      choice(
        '推出专家包月席',
        { cash: 17, users: -1, morale: -5 },
        '这台订书机终于有了专属顾问。请行政部克制一点，先别让打孔器知道。',
      ),
    ],
  },
  {
    title: '顺手改一下',
    story:
      '工程师用 Claude Code 清理积压的小毛病。全员争着改「稍后提醒」，只有季度目标真的被稍后提醒了。',
    source: {
      title: 'How AI is transforming work at Anthropic',
      url: 'https://www.anthropic.com/research/how-ai-is-transforming-work-at-anthropic',
      fact: 'Anthropic 的内部研究观察到，部分 Claude Code 任务用来处理常被搁置的小修小补。',
    },
    choices: [
      choice(
        '划出修小问题专场',
        { research: -8, reputation: 6, morale: 7 },
        '新版最受欢迎的是一个能关掉的弹窗。发布会上别演示太快，怕观众眨眼。',
      ),
      choice(
        '把共性修复做成工具',
        { cash: -13, research: 12, users: 1 },
        '工程师给新工具起名「顺手」。以后谁说顺手改一下，就把订阅链接发给他。',
      ),
    ],
  },
];
