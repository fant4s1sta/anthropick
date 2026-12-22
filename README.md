# AnthroPick · A畜模拟器

**造福全人类＊**<br>
＊以地图为准。

中国大陆用户问「我也算吗？」Dario 翻了翻地图，按下了红钮。

[在线体验](https://refusal-lab-dario.timelyrain.chatgpt.site)

## 怎么玩

- 选「封号特辑」，输入一句话，或者留空点「一键生成封号通知书」随机抽题。
- 在通知书里换条 Dario 批注，勾选「隐藏原话」，保存 1080 × 1440 的 PNG。支持的浏览器还可复制图片或调起系统分享。
- 切到「经典拒绝」，看看为什么煮个鸡蛋也得先过伦理审查。
- 选[「公关翻车」](https://refusal-lab-dario.timelyrain.chatgpt.site/#press)当一次记者。输入关键词、选快捷问题或留空随机提问。你可以追问、换虚构批注、连看下一题，还能展开「这是什么梗？」核对事件背景和出处。
- 点一下插画里的红钮。Dario 的手比你的问题快。

本站为非官方讽刺作品。对白、批注、封号与申诉情节均为虚构。页面不读取位置，不调用模型，也不会向 Anthropic 提交申诉。最近 30 条记录保存在当前浏览器，可在「拒绝档案」中清空。

## 本地开发

项目使用 Vite 和原生 JavaScript，无需后端。建议使用 Node.js 22.12+ 或 24 LTS。在仓库根目录执行以下命令，然后打开终端显示的地址。

```sh
npm ci
npm run dev
```

| 命令 | 用途 |
| --- | --- |
| `npm test` | 用 Node.js 内置测试工具检查场景匹配、批注轮换和本地档案 |
| `npm run build` | 生成可部署的静态文件到 `dist/` |
| `npm run preview` | 在本机预览最近一次构建 |

发布时将 `dist/` 的内容部署到静态服务器。构建使用相对路径，也可部署到子目录。源码使用 ES 模块，请通过本地开发服务器打开。

## 目录结构

```text
index.html             页面入口
public/
├── fonts/             像素字体与授权文件
└── images/            像素插图与站点图标
src/
├── main.js            页面交互与应用状态
├── scenarios.js       场景、匹配词、批注和申诉文案
├── press.js           模拟记者会话题、虚构追问和资料来源
├── simulator.js       场景选择、示例翻页与批注轮换
├── archive.js         本地档案读写
├── icons.js           快捷问题的像素图标
├── ui.js              窗口、音效和提示
├── poster/            通知书绘制、预览和图片分享
└── styles/            页面、响应式布局和通知书样式
tests/                 自动化测试
.githooks/             Git 提交检查和安装脚本
```

新增快捷问题时，在 [scenarios.js](src/scenarios.js) 对应模式的示例列表中添加一项。匹配按列表顺序进行，添加后用 `npm test` 确认示例能命中自己的文案。

## 提交规范

首次克隆后运行 `sh .githooks/setup.sh`，在本仓库启用提交模板和中文标题检查。钩子需要 Python 3，不修改全局 Git 配置。

首行使用 `类型(可选范围): 中文描述`，类型与范围使用半角符号，冒号后留一个空格。破坏性变更可在冒号前加 `!`。正文与标题之间空一行。

```text
feat: 增加通知书分享功能
fix(poster): 修复长批注排版
refactor: 整理场景匹配逻辑
```

可用类型见 [提交模板](.gitmessage)。Git 自动生成的合并、回退和自动整理提交可保留默认标题。

## 素材

插图为 AI 生成的讽刺漫画。中文像素字体使用 [Fusion Pixel](https://github.com/TakWolf/fusion-pixel-font)，许可见 [FONT-LICENSE.txt](public/fonts/FONT-LICENSE.txt)。
