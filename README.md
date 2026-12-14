# HappyPlay

做一款能和当前 Agent 一起玩的回合制游戏。成品是单个 HTML 文件，离线可以和规则机器人玩。Agent 能运行本地命令时，可以读盘、落子并在游戏里说话。无需托管服务器、远程 MCP 或额外模型密钥。

## 先试玩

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
- 当前版本仅支持同机两人轮流行动，未实现跨设备房间或平台自动唤醒。DSH、手机应用及其他宿主尚未实机联调。
