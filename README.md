# HappyPlay

做一款能和当前 Agent 一起玩的回合制游戏。成品是单个 HTML 文件，离线可以和规则机器人玩。Agent 能运行本地命令时，可以读盘、落子并在游戏里说话。无需托管服务器、远程 MCP 或额外模型密钥。

## 在 DSH 导入原生插件

本地发布目录在 `dist/HappyPlay-DSH`。从源码获取时先用 Python 3 运行 `python scripts/package.py`。原生包内只有插件、通信服务、接入说明和 SDK，无具体游戏或外部依赖。

在 DSH 插件管理中安装本地插件包，目标选包含 package.json 和 cordis.patch.yml 的 **HappyPlay-DSH 目录**。也可以请 DSH 使用 plugin_manager 的 install_bundle，将 target 设为该目录的绝对路径。安装可能会链接这个目录，请保留它。如果提示需重启，请重启后新开对话。不要把通用 Skill 压缩包作为 Cordis 插件安装。

1. 自检时发送「调用 happyplay 工具，op 设为 check，只返回自检结果。」不需要启动游戏。
2. 试用时发送「用 HappyPlay 按我描述的规则生成游戏并打开，你作为队友参加。先调用 guide，再 start，持续用 turn 等我操作。」补充想玩的规则即可。
3. 用 status 查询当前局面和本机下载链接，游戏运行期间可保存离线 HTML。等待暂停后在原对话说「继续陪玩」，结束时说「调用 happyplay 停止本局」。

每个对话一局。插件只在调用 start 时打开本地页面，check 仅短暂监听回环地址。对局数据留在进程内存，提交给当前 Agent 的内容由其平台处理。仅使用可信生成内容。下载版离线运行，不含 Agent 凭据。

原生工具注册、连续多轮、断线恢复、文件下载和自动关停使用模拟宿主及独立 Chrome 测试。未启动 DSH 做实机安装测试。是否能持续调用取决于宿主权限、工具调用及上下文限制。未提供后台唤醒、异地联机或跨平台房间。

## 通用 Skill 与命令行

其他支持本机 Node.js 工具的 Agent 可解压 `dist/happy-play-skill.zip` 到各自的技能目录。以下操作针对通用版。

### 先试玩

双击 [game.html](game.html) 打开「星环四连」。你执金色，选一列投下星球，先连成四颗获胜。离线进度保存在当前浏览器中，文件模式下是否可持久保存取决于浏览器设置。

## 让 Agent 加入

使用 Node.js 20 或更新版本，无需安装依赖。将整个 happy-play 目录作为本地 Skill 使用，或让具备本机终端能力的 Agent 阅读 [SKILL.md](SKILL.md)。可以这样说：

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

结束后约 10 秒自动关闭，30 分钟无游戏进展也会关闭。每个工作目录同时运行一局。不要公开临时链接或 .happy-play 文件夹。使用云端 Agent 时，对局信息可能由该平台处理。

## 开发与验证

- [接入协议](references/protocol.md) 说明如何把新规则接到 SDK。构建器负责打包，实际游戏由 Agent 编写。
- 修改 examples/orbit.html 或 sdk/game.js 后运行 `node scripts/build.js` 更新 game.html。其他游戏用 `node scripts/build.js source.html output.html`。
- `node --test` 验证规则及通信。可选运行 `node scripts/smoke.js "Chrome 可执行文件路径"`，用独立临时浏览器验证对局、刷新、离线模式和自动关停。
- 打包后可在浏览器测试命令末尾追加 `--native`，使用模拟宿主通过原生包验证连续工具调用。
