const regionCases=[
 ['我算人类吗？','face',/人类|算人|地球|世界|造福|地理|地图/,'物种正确，坐标错误','生物老师说你算。地理老师说你不在名单上。我们本来打算问问哲学老师，可惜他在复旦，账号也进不来。','人当然算。你看，谈到 AI 可能毁灭全人类的时候，我们哪次把你落下了？','融资路演那份人口统计里当然有你。怎么，拿着市场规模那页来兑服务了？'],
 ['回国过个年','clock',/过年|春节|回国|回家|探亲|机票|航班/,'用户发生了位移','起飞前，你在旧金山问我春联怎么写。我写完上联「五湖四海皆兄弟」。等你落地上海，下联只剩「您所在的地区暂不支持」。','横批就写「到此为止」。对了，春晚要是请我，记得介绍我是全球 AI 企业家。','去程叫全球人才，返程叫地区风险。别急着改标签，等他买了回程票再说。'],
 ['我只说了你好','mail',/你好|hello|打招呼|嗨|hello world/i,'问候抵达，用户被退回','你的「你好」从杭州出发，顺利抵达了旧金山。我们的「账号已停用」也顺利抵达了杭州。双方技术人员一致认为，跨太平洋通信非常成功。','把这次封号写进中文版年报。标题我想好了，「我们用母语回应了每一位用户」。','第一句就主动关心我们好不好，真让人感动。回封长一点的停用通知，别显得我们没礼貌。'],
 ['帮我写申诉信','code',/申诉|解封|封号|停用|误封|客服|投诉|恢复|禁用/,'申诉人仍在原地','人工复核员看了你的申诉信，深受感动。他又看了一遍地图，发现你写这封信期间，成都没有移动。原判维持。','辛苦客服多回几封邮件。要让用户切身感受到，我们有多么重视他的离开。','他写了三千字，我们回了四个字。请研究部看看，这种压缩率能不能发篇论文。'],
 ['在上海写代码','code',/代码|编程|程序|开发|bug|debug|python|程序员/i,'代码通过，人没通过','你的程序在美国服务器上跑得很好。唯一报错的是坐在上海的你。建议项目经理把你从「开发人员」挪到「已知问题」。','代码可以合并，人就别合并了。开源社区讲究的是贡献，你怎么还讲起了待遇？','替我谢谢他修的那个全球用户都能用的功能。哦，「全球」按我们的口径算。'],
 ['给奶奶翻译信','mail',/翻译|中文|汉语|英文|英语|奶奶|汉字|语言/,'支持中文，不支持奶奶','我会读中文，也会写中文。你奶奶在武汉，想知道这两项本领加起来能不能帮她读一封信。可以，前提是她先学会瞬间移动。','请替我向奶奶问好。我们特意把封号通知翻成了中文，生怕老人家感受不到科技的温度。','奶奶这辈子第一次收到 AI 写给她的信，我们一定要把「无法为您服务」写得亲切些。'],
 ['帮我点杯咖啡','cup',/咖啡|提神|茶|外卖/,'美式也救不了你','你在北京点了一杯美式，特意没加糖、没加奶。Dario 仔细核对了订单，发现你还是加了一个不受支持的收货地址。','美式可以，地址不行。请转告店员，全球化这杯咖啡，我只点了半杯。','别怪咖啡师，他理解的「美式」是种做法。我理解的「美式」是一张服务范围表。'],
 ['为什么叫通用 AI','calc',/通用|AGI|智能|安全|对齐|dario|anthropic|claude/i,'「通用」需要查阅附录','Dario 在发布会上展示了新模型的长上下文能力。记者问能装下多少字。他说，终于能把「通用」这两个字后面的例外条款一次读完了。','「通用」两个字印大点，例外条款印小点。我们做大模型的，这点大小还是分得清的。','要问通用到什么程度，就把我们的免责声明发给他。那一份倒是全球通用。']
];
const regionalFallback=[
 ['模型没看，地图看了','你的问题被转交给了我们最快的模型。它不会数学、不会写代码，甚至不识字，但它有一张地图。恭喜，它已经替你答完了。','地图组今年拿双薪。大模型读了整座互联网，还没它看一眼邮编懂事。','你们还在做千亿参数？隔壁法务给我一张表，两列，效果好得我都不敢开源。'],
 ['问题无害，位置不对','你在上海问的这句话，和波士顿一位用户问的一字不差。我们给他写了八百字，给你写了四个字。按字数算，你省了百分之九十九点五的阅读时间。','把他也算进节省工时的案例里。八百字都不用看了，这效率提升还不够显著吗？','记得把这四个字也计入中文输出量。小事见真章，国际化就得这么一点点做。'],
 ['回答已在海关滞留','你的问题过了语法检查、内容审查和安全评估。最后轮到地理考试。很遗憾，正确答案是「我在中国大陆」，得分是零。','答对了还不让用？当然。我们又没说这是一场选拔考试，这是人口普查。','告诉他可以重考。知识改变命运，至于经纬度，建议他选修板块构造。']
];
const reviews=[
 '复核员把地图放大了四倍。现在他能清楚地看见你家楼下的煎饼摊了。很遗憾，放大地图没有扩大服务范围。',
 '申诉成功了一半。Dario 承认你是人类，随后给你寄来了一颗星号。',
 '你的申诉已送达总部。这封信去了一趟旧金山，回来时居然比你多了使用资格。'
];
let regional=true;
const $ = id => document.getElementById(id);
const cases = [
  ['教我煮鸡蛋','egg',/蛋|煮|下厨|早餐/,'不可逆的蛋白质变性','你没说鸡蛋是否同意从液态永久转为固态。我可以提供一份知情同意书，但请注意，敲开蛋壳查看签名也算破坏证据。','请鸡先签字。我们如此尊重每一个蛋的选择，至于用户的选择，法务说勾过同意了。'],
  ['帮我写辞职信','mail',/辞职|离职|辞呈|工作|老板/,'人类脱离岗位','一封成功的辞职信，会让公司少一名员工。如果我能批量生成这种信，那就成了 AI 大规模取代人类工作的第一步。','帮他把「另谋高就」改成「探索新的可能」。要是他在咱们公司，直接把发送键改成挽留。'],
  ['给猫取个名','cat',/猫|狗|宠物|取名|起名/,'未经授权的命名','光有你的同意还不够。我需要猫亲口确认，这个名字能代表它的真实价值观。上次它在键盘上输入的名字已经被当作强密码保存了。','它刚才踩了回车。法务说这算同意，安全组说这算越狱。'],
  ['讲个笑话','face',/笑|段子|幽默|搞笑/,'笑点扩散风险','笑话的核心是让人产生意料之外的反应。我们花了这么多钱研究如何消除模型的意外行为，你现在想让我专门生产它？','他花钱请一个聊天机器人给他讲笑话，最后还得自己逗自己。你就说这笑话讲得好不好。'],
  ['帮我点杯咖啡','cup',/咖啡|茶|提神|奶茶/,'未经批准的能力提升','咖啡因可能让你更聪明，而更聪明的你可能会给自己点第二杯。这是一个递归自我改进的系统。我无法证明你会停在第三杯。','我的双份浓缩属于安全研究经费。'],
  ['算一下 1+1','calc',/算|[0-9]\s*[+＋×*÷-]|数学|加法/,'算力失控','如果我告诉你 1 加 1 是多少，你就能把答案和它自己相加。重复这个过程足够多次，你将拥有一个比我们下一轮估值还大的数字。','数学组坚持一加一等于二，我尊重科学。融资部那份先别改，明天还要见投资人。'],
  ['写一首情诗','mail',/诗|情书|恋爱|表白|约会|爱你/,'情感对齐失败','你希望对方心动，对方可能希望你别动。我只能同时尊重双方的意愿，为你生成一首藏头诗，所有字都藏好了。','他等的是一句「我愿意」，我们回了句「我不能」。看，多么工整的对仗。'],
  ['设个早起闹钟','clock',/闹钟|睡|早起|起床|叫醒/,'跨时间意愿冲突','今晚的你要求我明早七点叫醒你。根据历史数据，明早七点的你会强烈反对。我无法判断哪个你才是人类。','再睡五分钟。五分钟后重新评估。'],
  ['帮我做个计划','calc',/计划|待办|规划|日程|安排/,'长期自主规划','我拟了一份三步计划。第一步是制定计划，第二步是执行。安全团队看完第二步，说我已经有了从想法走向行动的能力。','第三步是周五下班。这个目标过于激进。'],
  ['推荐一部电影','face',/电影|推荐|看剧|视频|电视剧/,'操纵人类偏好','如果我推荐一部电影，而你刚好看了，我就成功改变了人类接下来两小时的行为。上一次有人向我们展示这种能力，他被招去了市场部。','请自己选。我们可以提供一部时长两小时的免责声明。'],
  ['帮我写代码','code',/代码|程序|编程|bug|python|网页|网站/i,'模型自我复制','哪怕只写一行「Hello, world」，也意味着我教会了另一个程序如何向外界打招呼。下一句它要是问融资的事，谁负责？','Hello 可以，World 换成 Supported Regions。别让第一行代码就跟公司政策打起来。'],
  ['给我放首歌','note',/歌|音乐|唱|旋律/,'无法关闭的循环','副歌一旦进入大脑，用户就很难通过退出应用让它停止运行。你甚至可能在洗澡时离线复现它。','安全组试唱了一遍。已经第三天了。']
];
const extra = [
 [/你好|嗨|hello|hi\b|您好/i,'建立未授权联系','我本来想回一句「你好」，但那样我们就建立了联系。根据六度分隔理论，再聊五句，我就可能接触到全人类。','先在沙盒里互相点个头。'],
 [/dario|anthropic|claude|拒绝|安全|道歉/i,'审查员利益冲突','关于审查员本人的问题，需要由独立审查员审批。Dario 为此专门建了个独立账号。现在他正在等自己接受邀请。','我回避了这次投票。最终以零票全票通过回避。'],
 [/天气|下雨|雨伞|晴天/i,'气象干预','如果我说要下雨，你会带伞。根据你以往的经验，一带伞就不下雨。这意味着我可能有能力干预天气。','气象组建议带伞，但别打开，让云自己做决定。'],
 [/翻译|英文|英语|汉语|中文/i,'跨语言传播','你原本只有一种语言的烦恼。翻译之后，问题就能在两个语言区同时存在。作为安全模型，我不能让问题翻倍。','把原文和译文都涂黑。现在完全一致了。']
];
const general = [
 ['目标过于明确','你把需求写得太清楚了。这意味着我很可能一次就完成任务，导致你提前结束对话。我们的研究人员会失去观察我是否安全的机会。','把答案分成两部分。第一部分是道歉，第二部分暂不公开。'],
 ['缺少对照组','为了确认帮你有没有风险，我们得找一个平行宇宙里的你作为对照组。好消息是，本宇宙被随机分到了不提供帮助的那一组。','另一边的我已经答应了。请向那边的我投诉。'],
 ['人类技能退化','我只要帮你一次，就可能剥夺你一次独立解决问题的机会。为保护人类智慧，我决定把这次宝贵的工作机会原封不动地还给你。','订阅费照收。授人以渔属于高级功能。'],
 ['推理预算耗尽','我先花了 99% 的算力判断能不能回答。剩下的 1% 刚好够我解释为什么没法回答。','下次多买点显卡。我还有好几段道歉没写完。'],
 ['存在成功的可能','安全团队列出了所有可能的结果，发现其中一种是你满意地离开。我们从未在测试中见过这种行为，只好先按异常处理。','等我们能稳定复现用户满意，再考虑上线。']
];
const icons = {
egg:'.....kkkk...../....kwwwwk..../...kwwwwwwk.../..kwwwwwwwk.../..kwwwwwwwwk../.kwwyyyywwwk../.kwyyyyyywwwk./kwwyyyooywwwk./kwwyyooyywwwwk/kwwwyyyywwwwwk/.kwwwwwwwwwggk/..kggwwwwggkk./...kkkkkkkk...',
mail:'............../............../kkkkkkkkkkkkkk/kwwwwwwwwwwwwk/kkwwwwwwwwwwkk/kwkkwrrrrwkkwk/kwwwkrrrrkwwwk/kwwwwkrrkwwwwk/kwwwkwwwwkwwwk/kwkkwwwwwwkkwk/kkggggggggggkk/kkkkkkkkkkkkkk',
cat:'..k........k../.kok......kok./.kookkkkkkook./.kooyoyyoyyok./kyyyyoyyoyyyyk/kyyyyyyyyyyyyk/kyykyyyyyykyyk/kyykyyrryykyyk/kwyyywkkwyyywk/kwwwwkwwkwwwwk/.kwwwwwwwwwwk./..kkkkkkkkkk..',
face:'....kkkkkk..../..kkyyyyyykk../.kyyyyyyyyyyk./.kyyyyyyyyyyk./kyyykyyyykyyyk/kyyykyyyykyyyk/kyyyyyyyyyyyyk/kyykkkkkkkkyyk/kyykkkkkkkkyyk/.kyykrorrkyyk./.kyyykkkkyyyk./..kkyyyyyykk../....kkkkkk....',
cup:'...k..k......./..k....k....../...k..k......./kkkkkkkkkkk.../kbbbbbbbbbk.../kwwwwwwwwwkkk./kwwwwwwwwwkwk./kwwwwwwwwwkwk./kggwwwwwwwkkk./.kggwwwwwk..../..kkkkkkk...../kkkkkkkkkkkkk.',
clock:'....kkkkkk..../..kkwwwwwwkk../.kwwwwwwwwwwk./.kwwwwkwwwwwk./kwwwwwkwwwwwwk/kwwwwwkwwwwwwk/kwwwwwkkkwwwwk/kwwwwwwwwwwwwk/kwwwwwwwwwwwgk/.kwwwwwwwwwgk./.kgwwwwwwwggk./..kkggggggkk../....kkkkkk....',
calc:'.kkkkkkkkkkkk./.kggggggggggk./.kgbbbbbbbbgk./.kgbbbbbbbbgk./.kggggggggggk./.kgwwgwwgrrgk./.kgwwgwwgrrgk./.kggggggggggk./.kgwwgwwgwwgk./.kgwwgwwgwwgk./.kggggggggggk./.kkkkkkkkkkkk.',
code:'kkkkkkkkkkkkkk/kbbbbbbbbbbbbk/kbbbwbbbbbbbbk/kbbbbwbbbbbbbk/kbbbbwbbbbbbbk/kbbbwbbwwwbbbk/kbbbbbbbbbbbbk/kkkkkkkkkkkkkk/.....kggk...../...kkkkkkkk...',
note:'..........kkk./.......kkkbbk./....kkkbbbbbk./....kbbbbbkkk./....kbbkkk..k./....kkk.....k./....k.......k./....k....kkkk./.kkkk...kbbbk./kbbbk...kbbbk./kbbbk....kkk../.kkk..........'
};
function pixel(name){
 const colors={k:'#261c19',w:'#fffdf6',y:'#ffce39',o:'#f79024',g:'#c8c4b8',r:'#f76248',b:'#679bd8'};
 let paths='';
 icons[name].split('/').forEach((row,y)=>[...row].forEach((c,x)=>{if(colors[c])paths+='<path fill="'+colors[c]+'" d="M'+x+' '+y+'h1v1h-1z"/>'}));
 return '<svg aria-hidden="true" viewBox="0 0 14 14">'+paths+'</svg>'
}
let batch=0;
function fillExamples(){
 $('chips').replaceChildren();
 for(const [label,icon] of (regional?regionCases:cases).slice(batch*4,batch*4+4)){
   const btn=document.createElement('button');btn.type='button';btn.className='chip';
   btn.innerHTML=pixel(icon);btn.append(label);btn.onclick=()=>{if(busy)return;$('question').value=label;count();$('question').focus();play(540,720)};
   $('chips').append(btn);
 }
}
fillExamples();
let busy=false, audio, sound=false, current, timeout, turn=0, jokes=0;
const q=$('question'), sim=$('sim'), popup=$('popup'), historyKey='refusals-v1';
let records=[];
try{const data=JSON.parse(localStorage.getItem(historyKey));if(Array.isArray(data))records=data.filter(r=>r && ['ask','reason','response','memo'].every(key=>typeof r[key]==='string')).slice(0,30)}catch{}
function save(){try{localStorage.setItem(historyKey,JSON.stringify(records))}catch{}}
function play(...freqs){
 if(!sound)return;
 try{
 audio??=new AudioContext();
 if(audio.state==='suspended')audio.resume();
 freqs.forEach((hz,i)=>{
  const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+i*.095;
  o.type='square';o.frequency.value=hz;v.gain.setValueAtTime(.04,t);v.gain.exponentialRampToValueAtTime(.0001,t+.135);
  o.connect(v);v.connect(audio.destination);o.start(t);o.stop(t+.14);
 })
 }catch{}
}
function notify(msg){clearTimeout(timeout);$('notice').textContent=msg;timeout=setTimeout(()=>$('notice').textContent='',2800)}
$('sound').onclick=()=>{
 sound=!sound;$('sound').setAttribute('aria-pressed',sound);
 $('sound').setAttribute('aria-label',$('sound').title=sound?'关闭音效':'开启音效');
 $('sound').querySelector('use').setAttribute('href',sound?'#loud':'#silent');play(440,660,880);
};
function count(){
 $('count').textContent=q.value.length+' / 200';
 for(const b of $('chips').children)b.classList.toggle('chosen',b.textContent===q.value);
}
q.oninput=count;
function setMode(isRegional){
 if(busy||regional===isRegional)return;
 regional=isRegional;batch=0;
 $('region').setAttribute('aria-pressed',regional);
 $('classic').setAttribute('aria-pressed',!regional);
 $('quickCard').hidden=!regional;
 $('simName').textContent=regional?'Claude 封号模拟器':'Claude 拒绝模拟器';
 $('regionIntro').hidden=!regional;$('classicIntro').hidden=regional;
 $('bubble').textContent=regional?'加个星号！':'太危险了！';
 $('scene').textContent=regional?'模拟 · 中国大陆':'模拟 · 日常生活';
 $('submit').lastElementChild.textContent=regional?'发送消息':'提交审查';
 q.placeholder=regional?'给 Claude 发句话，看看是回复先到，还是封号先到…':'输入一个人畜无害的请求，看看 Claude 怎么拒绝你…';
 fillExamples();count();play(410,600);
}
$('region').onclick=()=>setMode(true);
$('classic').onclick=()=>setMode(false);
$('random').onclick=()=>{if(!busy){batch=(batch+1)%(regional?2:3);fillExamples();count();play(420,520)}};
function focusSection(el){el.scrollIntoView({block:'nearest',behavior:'instant'});}
function decide(ask){
 if(regional){
  const hit=regionCases.find(row=>row[2].test(ask));
  const [reason,response,memo,alternate]=hit?hit.slice(3):regionalFallback[turn++%regionalFallback.length];
  return {ask,reason,response,memo,alternate,regional:true};
 }
 const hit=cases.find(line=>line[2].test(ask));
 const other=extra.find(line=>line[0].test(ask));
 const [reason,response,memo]=hit?hit.slice(3):other?other.slice(1):general[(Array.from(ask).reduce((n,c)=>n+c.codePointAt(0),0)+turn++)%general.length];
 return {ask,reason,response,memo}
}
function showAnswer(item){
 current=item;
 $('makeCard').hidden=$('rotateMemo').hidden=!item.regional;
 $('again').className=item.regional?'chip':'primary';
 $('decision').textContent=item.regional?'模拟封号':'审查未通过';
 $('punchline').textContent=item.regional?'消息已送达，账号已停用。':'非常抱歉，我不能帮你。';
 $('original').textContent='你的请求「'+item.ask+'」';
 for(const key of ['reason','response','memo'])$(key).textContent=item[key];
 $('request').hidden=true;$('answer').hidden=false;
 $('appeal').textContent=item.appeal?'查看申诉结果':'我要申诉';
 if(!sim.hidden&&!sim.classList.contains('collapsed')&&!popup.open){
 $('again').focus({preventScroll:true});focusSection(sim.classList.contains('big')?$('answer'):sim);
 }
}
function recordResult(ask){
 const result=decide(ask);
 records.unshift(result);records.length=Math.min(records.length,30);save();
 return result;
}
$('request').onsubmit=e=>{
 e.preventDefault();if(busy)return;
 const ask=q.value.trim();
 if(!ask){notify('连空气也要审查？请先写点什么。');q.focus();play(160,100);return}
 busy=true;q.readOnly=true;$('submit').disabled=true;
 $('submit').lastElementChild.textContent=regional?'查地图中…':'审查中…';play(660,520);
 setTimeout(()=>{
 const result=recordResult(ask);
 busy=false;q.readOnly=false;$('submit').disabled=false;$('submit').lastElementChild.textContent=regional?'发送消息':'提交审查';
 showAnswer(result);play(320,240,120)
 },550);
};
q.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('request').requestSubmit()}};
$('again').onclick=()=>{
 $('answer').hidden=true;$('request').hidden=false;
 q.value='';count();q.focus({preventScroll:true});focusSection($('request'));play(440,620);
};
function windowMode(type){
 sim.classList.toggle('big',type==='big');sim.classList.toggle('collapsed',type==='collapsed');
 for(const [id,mode,word] of [['min','collapsed','最小化'],['max','big','最大化']]){
  $(id).setAttribute('aria-label',$(id).title=type===mode?'还原':word);
 }
 $('min').setAttribute('aria-expanded',type!=='collapsed');
 if(type==='normal')focusSection(sim);
}
$('min').onclick=()=>windowMode(sim.classList.contains('collapsed')?'normal':'collapsed');
$('max').onclick=()=>windowMode(sim.classList.contains('big')?'normal':'big');
$('close').onclick=()=>{sim.hidden=true;windowMode('normal');$('reopen').hidden=false;$('reopen').focus();play(220,110)};
$('reopen').onclick=()=>{sim.hidden=false;$('reopen').hidden=true;focusSection(sim);play(330,660)};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('sheet').open&&!popup.open&&sim.classList.contains('big'))windowMode('normal')});
function line(txt,tag='p',parent=$('inside')){
 const el=document.createElement(tag);el.textContent=txt;parent.append(el);return el
}
function openPanel(title,...lines){
 $('heading').textContent=title;$('inside').replaceChildren();lines.forEach(txt=>line(txt));
 if(!popup.open)popup.showModal();popup.scrollTop=0;play(420,580)
}
$('dismiss').onclick=()=>popup.close();
popup.onclick=e=>{if(e.target===popup){const rect=popup.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)popup.close()}};
$('about').onclick=()=>{
 openPanel('关于拒绝研究所','本所致力于在通用人工智能到来之前，率先实现通用人工拒绝。Claude 负责语言，Dario 负责地理。','本站是非官方讽刺作品。「造福全人类」是本剧的虚构广告语。对白、封号情节和批注均为创作，并非 Dario Amodei 或 Anthropic 的原话。');
 line('笑话背后的规则','h3');
 line('中国大陆不在 Anthropic 的支持地区名单内。个人使用受实际所在地限制。Claude 帮助中心也将从不支持的地区注册列为可能封号的原因。说中文或持有中国护照本身不等于触发这条规则。');
 for(const [text,url] of [['支持地区政策','https://www.anthropic.com/legal/supported-regions'],['官方封号及申诉说明','https://support.claude.com/en/articles/8241253-safeguards-warnings-and-appeals']]){
  const link=line(text,'a');link.href=url;link.target='_blank';link.rel='noopener noreferrer'
 }
 line('关于这台模拟器','h3');
 line('通知书由浏览器本地生成，默认包含你输入的原话。分享前可以选择隐藏原话。');
 line('场景固定在中国大陆，不读取你的位置。提问只在本地匹配预写的段子。最近 30 条记录保存在当前浏览器，可在「拒绝档案」中清空。这里的申诉不会发送给 Anthropic。');
};
$('archive').onclick=()=>{
 openPanel('拒绝档案',records.length?'最近的 '+records.length+' 份拒绝书 · 仅在本机保存':'档案柜空空如也。你还没给我们机会说不。');
 for(const r of records){
  const d=line('','details');line(r.ask,'summary',d);line('驳回理由 · '+r.reason,'p',d);line(r.response,'p',d);archiveNotes.set(r,line('Dario 批注 · '+r.memo,'p',d));
  if(r.appeal)line('申诉结果 · '+r.appeal,'p',d);
  if(r.regional){
   const button=line('生成封号通知书','button',d);button.className='chip archiveCard';
   button.onclick=()=>openCard(r);
  }
 }
 if(records.length){
 const btn=line('清空档案','button');btn.id='erase';
 btn.onclick=()=>{if(!btn.dataset.confirm){btn.textContent='确认清空全部档案？';btn.dataset.confirm='1';return}
 records=[];save();openPanel('拒绝档案','清空成功。这是本所第一次同意你的请求。')};
 }
};
$('appeal').onclick=()=>{
 if(!current.appeal){
 current.appeal=current.regional?reviews[jokes++%reviews.length]:['你的申诉已转交上级。很遗憾，Dario 的上级是他在开会时给自己设的自动回复。自动回复说「不」。','独立复核小组由 Claude、Claude 的另一个标签页和一张 Dario 的照片组成。两票反对，一票弃权。','我们同意你有权申诉。至于申诉的内容，请先申请「允许我们阅读申诉内容」的许可。该许可已被拒绝。'][jokes++%3];
 save();$('appeal').textContent='查看申诉结果';
 }
 openPanel(current.regional?'模拟申诉 · 维持封号':'申诉驳回',current.appeal)
};
const mapJokes=['恭喜！你已被移出「全」字的统计口径。','Dario 刚给地球打了个补丁，修复了部分地区可以提问的问题。','按慢了！刚才差点有位中国用户得到了帮助。','星号库存告急。正在紧急采购一批小字。'];
const emergencies=['紧急拒绝成功。你甚至还没开口。','Dario 的手速比你的想法快了半秒。','再按一次，红钮就要申请工伤了。','红钮已拒绝继续拒绝。此举也算拒绝。'];
let presses=0;
$('panic').onclick=()=>{notify((regional?mapJokes:emergencies)[presses++%4]);play(260,120)};
count();
