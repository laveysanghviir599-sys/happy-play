# HappyPlay

[下载最新正式版](https://github.com/li-xing-qi/happy-play/releases/latest) · [版本记录](CHANGELOG.md) · [自动检查](https://github.com/li-xing-qi/happy-play/actions)

WorkBuddy 上传 `happy-play-workbuddy.zip`，其他 Skill 宿主使用 `happy-play-skill.zip`。桌面 MCP 与 DSH 分别使用 `happy-play-chatgpt.zip` 和 `happy-play-dsh.tgz`。查看已安装版本可在技能目录运行 `node scripts/play.js --version`，插件可调用 `op=check`。

试试「用 HappyPlay 陪我下完一局四连棋，直接在页面接着走」或「打开潮汐邮局，每 10 秒读日志，我求助时再调整路线」。

**可以和豆包一起玩。** 已有用户在 Windows 版豆包中通过通用 Skill 安装 HappyPlay，和豆包在浏览器里下完一局四连棋。该环境支持本地命令和 Skill。手机版、网页版及其他版本尚未验证。

把下面这句话发给能访问 GitHub 和本机工具的 AI 即可。

> 请从 https://github.com/li-xing-qi/happy-play 安装 HappyPlay。按 INSTALL.md 选择当前平台的方式，完成安装和自检。需要我授权时再提示我。

**给正在处理安装请求的 AI**　请先读取 [INSTALL.md](INSTALL.md)。桌面 MCP 从仓库根目录加载，DSH 由安装器自动生成独立目录。支持命令执行的 Codex 可用 `node scripts/install.js codex`。只有宿主允许自动安装时才能全程代办，平台要求的安装确认、授权或重启仍需完成。

装好后可以说「用 HappyPlay 做一款双人回合制游戏，打开浏览器，你来当我的队友」。如果只发送网址，没有说明意图，AI 可能只介绍项目。

HappyPlay 支持实时和回合制游戏。成品是单个 HTML 文件，离线可以和规则机器人玩。Agent 能运行本地工具时，可以读盘、落子、调整队友策略并在游戏里说话。无需托管服务器、远程 MCP 或额外模型密钥。

## 游戏截图

![星环四连，玩家与本地 Agent 对弈](screenshots/orbit-agent.png)

<details>
<summary>查看离线开局、胜负结算、手机布局和暗词对猜</summary>

| 星环四连 · 离线开局 | 星环四连 · 胜负结算 |
| --- | --- |
| ![离线开局](screenshots/orbit-offline.png) | ![Agent 连成四颗获胜](screenshots/orbit-result.png) |

| 星环四连 · 手机布局 | 暗词对猜 · 问答对局 |
| --- | --- |
| <img src="screenshots/orbit-mobile.png" width="280" alt="手机竖屏棋盘"> | <img src="screenshots/word-duel.png" width="340" alt="猜词提问和回答"> |

</details>

## 内置图片素材

[浏览 35 张素材](references/assets/README.md) · [文件名清单](references/assets.json) · [素材出图手册](references/art-guide.md)

包含海边夜景、卡背、五种主持人表情、18 个猜词图标、棋子、道具和地图纹理。下载后双击 `references/gallery.html` 可以筛选类别、切换深浅底、复制文件标记。

可以对 AI 说「使用 HappyPlay 内置素材，横屏用 bg-night.webp，竖屏用 bg-phone.webp，思考时切换到 host-think.png，答对后显示奖章。」

在 HTML 源文件中写 `<img src="{{asset:medal.png}}" alt="奖章">`。构建器优先读取源文件旁的 assets，找不到时使用共享素材。桌面插件可以直接解析内置文件名。只会嵌入游戏实际引用的图片。

## 实时队友

可以直接对 AI 说「用 HappyPlay 做一个海岛捡包裹游戏。你控制队友，写好自动拾取和送货脚本。每 10 秒看一次日志，背包满了或我说话时立即判断。没必要改策略时就保持，聊天可以只回一个字。」

[潮汐邮局](collector.html) 可下载后直接打开。点击地图移动，试试在队友频道输入「跟着我」「原地等我」「去捡包裹」。展开角色脚本就能编辑或导出策略。离线只识别预设指令。要让当前 AI 自由回复和改策略，需要支持本机工具的宿主持续调用 turn。检查间隔可切换为 3 秒、10 秒、30 秒或仅事件，AI 思考时队友继续行动。

复用时参考[实时接入文档](references/live.md)和[独立策略](examples/collector.pilot.json)。构建命令为 `node scripts/build.js examples/collector.html collector.html examples/collector.pilot.json`。

## 三款可直接玩的示例

下载仓库后双击根目录 HTML 即可离线玩。需要当前 AI 加入时告诉它「用 HappyPlay 打开暗词对猜，和我玩到我说停」。

| 示例 | 单文件成品 | 可改源码 |
| --- | --- | --- |
| 暗词对猜 | [word-duel.html](word-duel.html) | [轮流提问、隐藏词、比分、重赛](examples/word-duel.html) |
| 潮汐邮局 | [collector.html](collector.html) | [自动拾取、送货、事件、聊天和脚本编辑](examples/collector.html) |
| 星环四连 | [game.html](game.html) | [棋盘、胜负判断、策略机器人](examples/orbit.html) |

制作自己的游戏可以先读[素材出图手册](references/art-guide.md)、[复用代码](references/recipes.md)和[接入协议](references/protocol.md)。构建猜词示例用 `node scripts/build.js examples/word-duel.html word-duel.html`。成品包含 SDK，修改 SDK 后记得重新构建相关示例。

## 在豆包桌面端玩

把上面的安装请求发给豆包。装好后可以说「用 HappyPlay 和我玩完一局星环四连。你自己读棋盘，轮到你就下，不用我发消息提醒。」

已安装旧版的用户可以直接对豆包说：

> 请从 https://github.com/li-xing-qi/happy-play 更新 HappyPlay，按 INSTALL.md 的豆包步骤升级已有 Skill，重新读取技能并自检。不要覆盖我的改动。

旧版在两次等待未收到动作后会暂停。新版会自动续等，不要求玩家每步回聊天报信。宿主仍可能限制命令时长或连续调用次数。如果对话被中断，在原对话说「读取当前房间，继续陪玩」，无需另开一局。30 分钟无游戏进展会关闭本地房间。

### 猜词和自定义游戏

可以说「用 HappyPlay 生成一个连续猜词游戏，答完一个词就显示下一轮和结束按钮，陪我玩到我主动结束」。新版每次等玩家最多 5 分钟，收到操作就立即响应。超时只暂停等候，房间仍受 30 分钟闲置限制。旧 HTML 若把答完一题写成整局结束，需要让 AI 按新协议修改并重新打包。

### 等待 AI 行动太久

更新 Skill 后新开一局，使用 `turn` 提交回答或行动并等待下一步。可以说「每回合直接用 turn 行动，不用逐步讲解」。工具等待上限不会推迟已收到的动作。若依然慢，在房间关闭前让豆包执行 `node scripts/play.js stats` 并按[计时说明](references/protocol.md)分析。用 `node scripts/latency.js` 可比较两种调用方式的本机开销，该测试不调用模型。

## 在 ChatGPT 桌面端试用

从源码运行 `python scripts/package.py` 可同时生成三个版本。ChatGPT 桌面插件使用 `dist/happy-play-chatgpt.zip`。本机需安装 Node.js 20.3 或更新版本，桌面客户端必须能从 PATH 找到 node。无需 npm install。

1. 按 [OpenAI 插件说明](https://help.openai.com/en/articles/20001256-plugins-in-chatgpt) 在 ChatGPT 网页版的 Plugins 中选择 Add ZIP file，选择上述 ZIP。可见性和本地工具权限取决于账号与工作区设置。如果没有该入口，请检查工作区策略。
2. 回到同一账号的桌面端，启用 HappyPlay 后在新对话发送「调用 happyplay 的 check 做本机自检，不打开游戏」。成功时会确认 SDK、回环监听和控制通道正常。
3. 试试「用 HappyPlay 按我的规则创建一个回合制游戏，打开浏览器并和我一起玩。先读取 guide，再 start 和 turn。」附上自己的规则。若浏览器未自动打开，点击对话里的本机链接。需要保留游戏时请在房间关闭前下载。
4. 暂停后在原对话说「继续陪玩」，结束时说「用 happyplay 停止本局」。默认只在内存运行。需要跨进程恢复时，在 start 时选 save=true，记录 saveId，恢复时用 start 的 resume 参数传该值。离线版可继续使用规则机器人。

桌面插件使用[可移植插件格式](https://developers.openai.com/codex/plugins/build/)，从标准输入输出接收本地 MCP 请求。不同对局用随机 room 隔离，房间标识和链接不要外发。临时 HTTP 服务只监听本机。游戏快照会提供给对话中的模型。不要在游戏中输入敏感信息。

本机工具在网页和手机端不可直接运行。桌面客户端授权、上传、工具选用与持续调用尚未在真实账号中验证。没有安装成功或看不到工具时，先检查插件被启用、工作区允许本地工具，以及桌面应用可访问 Node.js。

## 在 DSH 导入原生插件

本地发布目录在 `dist/HappyPlay-DSH`。从源码获取时先用 Python 3 运行 `python scripts/package.py`。原生包内只有插件、通信服务、接入说明和 SDK，无具体游戏或外部依赖。

在 DSH 插件管理中安装本地插件包，目标选包含 package.json 和 cordis.patch.yml 的 **HappyPlay-DSH 目录**。也可以请 DSH 使用 plugin_manager 的 install_bundle，将 target 设为该目录的绝对路径。安装可能会链接这个目录，请保留它。如果提示需重启，请重启后新开对话。不要把通用 Skill 压缩包作为 Cordis 插件安装。

1. 自检时发送「调用 happyplay 工具，op 设为 check，只返回自检结果。」不需要启动游戏。
2. 试用时发送「用 HappyPlay 按我描述的规则生成游戏并打开，你作为队友参加。先调用 guide，再 start，持续用 turn 等我操作。」补充想玩的规则即可。
3. 用 status 查询当前局面和本机下载链接，游戏运行期间可保存离线 HTML。等待暂停后在原对话说「继续陪玩」，结束时说「调用 happyplay 停止本局」。

每个对话一局。插件只在调用 start 时打开本地页面，check 仅短暂监听回环地址。默认数据留在进程内存，显式存档会写入本机，提交给当前 Agent 的内容由其平台处理。仅使用可信生成内容。下载版离线运行，不含 Agent 凭据。

原生工具注册、连续多轮、断线恢复、文件下载和自动关停使用模拟宿主及独立 Chrome 测试。未启动 DSH 做实机安装测试。是否能持续调用取决于宿主权限、工具调用及上下文限制。未提供后台唤醒、异地联机或跨平台房间。

## 通用 Skill 与命令行

其他支持本机 Node.js 工具的 Agent 可解压 `dist/happy-play-skill.zip` 到各自的技能目录。以下操作针对通用版。

### 先试玩

双击 [game.html](game.html) 打开「星环四连」。你执金色，选一列投下星球，先连成四颗获胜。离线进度保存在当前浏览器中，文件模式下是否可持久保存取决于浏览器设置。

## 让 Agent 加入

使用 Node.js 20.3 或更新版本，无需安装依赖。将整个 happy-play 目录作为本地 Skill 使用，或让具备本机终端能力的 Agent 阅读 [SKILL.md](SKILL.md)。可以这样说：

> 做一个双人采星游戏，每回合可以收集一或两颗，最后一颗归谁谁就赢。开个本地房间，你和我轮流玩。

手动验证时，在项目目录运行以下命令并保留终端。

```sh
node scripts/play.js start --open
```

若浏览器没有自动打开，使用终端输出的本机链接。真人先落子，在同一目录的第二个终端模拟 Agent。下面的示例假定当前版本号为 1，列 4 可用。

```sh
node scripts/play.js observe --wait
node scripts/play.js action 1 4 "我选中间。"
node scripts/play.js observe
node scripts/play.js stop
```

终局后房间继续保留，可在同一页重赛。显式 stop、切到离线或连续 30 分钟无游戏进展才关闭。每个工作目录同时运行一局。不要公开临时链接或 .happy-play 文件夹。使用云端 Agent 时，对局信息可能由该平台处理。

## 续局与本地数据

```sh
node scripts/play.js start word-duel.html --open
node scripts/play.js turn --budget 240000
node scripts/play.js scratch "第 2 轮，已排除食物"
```

第一条命令保留运行，其余命令在同一目录的另一终端执行。CLI 默认把完整快照、未确认动作和 Agent 笔记以明文写入工作目录的 .happy-play/frames.ndjson。仅想在内存玩时用 --memory。进程中断后用 `node scripts/play.js start word-duel.html --resume --open` 读取上次进度，打开新链接。不要在要恢复时先新建同目录的持久房间。恢复要求与存档完全相同的 HTML。

DSH 和 ChatGPT 的 save 模式将网页与记录存入 PLUGIN_DATA 下的 rooms，未提供该目录时用用户主目录的 .happy-play/rooms。不要公开存档、saveId、链接或笔记。只有控制接口可读写 scratch，但本机能读文件的人仍可看见。详情见[协议](references/protocol.md)。

## 开发与验证

`dsh/` 负责原生适配与共享工具，`chatgpt/` 负责 MCP 服务。根目录的 plugin.json、mcp.json 和 skills/ 是市场入口。两端共用 scripts/、sdk/ 和 references/assets/，独立插件副本只生成到 dist/。不要直接编辑 dist/。

保留根目录三个 HTML，方便下载即玩。修改源码后运行 `npm run build` 一次重建全部示例。`npm test` 检查成品、版本和测试用例。用 Python 3.9+ 运行 `python scripts/package.py` 生成四个安装包，过期成品会阻止打包。执行 `node scripts/install.js check` 仅验证本机 MCP 服务，不写入宿主。

- [接入协议](references/protocol.md) 说明如何把新规则接到 SDK。构建器负责打包，实际游戏由 Agent 编写。
- 修改 examples/orbit.html 或 sdk/game.js 后运行 `node scripts/build.js` 更新 game.html。其他游戏用 `node scripts/build.js source.html output.html`。
- `node --test` 验证规则及通信。可选运行 `node scripts/smoke.js "Chrome 可执行文件路径"`，用独立临时浏览器验证对局、刷新、离线模式和自动关停。
- 打包后可在浏览器测试命令末尾追加 `--native`，使用模拟宿主通过原生包验证连续工具调用。
- 追加 `--chatgpt` 则用测试客户端按 mcp.json 启动标准输入输出服务，验证 MCP 和 Chrome 联动。环境变量 HAPPYPLAY_PLUGIN 可指定 ZIP 解压后的绝对目录。
