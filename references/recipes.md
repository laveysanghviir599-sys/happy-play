# HappyPlay 复用代码速查

源文件保留一个 `<!-- HAPPYPLAY -->`。构建或原生工具启动时自动注入 HappyPlay 与 HappyKit，无需下载库。两个完整范例是 examples/word-duel.html 和 examples/orbit.html。根目录的同名猜词成品和 game.html 用于直接玩。

## 选用模块

| 需求 | 接口 | 返回值 |
| --- | --- | --- |
| 大小写、全半角、标点归一 | HappyKit.normalize(text) | 适合日常名词，数学符号或代码题请自定义 |
| 安全拼入 HTML 文本 | HappyKit.escape(text) | 转义后的文本，常规渲染优先 textContent |
| 洗牌 | HappyKit.shuffle(cards) | 新数组，不修改原牌堆 |
| 不重复抽词 | HappyKit.draw(words, used) | 抽取未使用项，用尽后尽量避开上一个 |
| 比分和连胜 | HappyKit.award(state, "human") | 新状态，含 score 与 streak |
| 轮间选择 | HappyKit.round(state) | 包含 next 和 end 两个动作 |
| 整局结算 | HappyKit.over(state) | 终局快照 |
| 点击控件 | HappyKit.button(label, handler, disabled) | 原生 button 元素 |

## 题库、积分与换词

```js
const K = HappyKit
const words = ['雨伞','苹果','铅笔']
function deal(s = {}) {
  const used = s.used || []
  const word = K.draw(words, used)
  return {turn:'human', actions:['guess'], state:{
    round:(s.round || 0)+1, word,
    used:used.length >= words.length ? [word] : [...used,word],
    score:s.score || {human:0,agent:0}, streak:s.streak || null
  }}
}
const initial = () => deal()
const rematch = previous => deal(previous.state)
function settle(frame, move, input) {
  if(frame.turn==='round') return move==='next' ? deal(frame.state) : K.over(frame.state)
  const won = K.normalize(input)===K.normalize(frame.state.word)
  return K.round(K.award(frame.state,won?'human':'agent'))
}
```

这是本地答题结算片段。需要 AI 行动时返回 agent 帧并指定合法动作，参考暗词对猜的 apply 与 observe。不要依赖页面外的全局变量恢复分数或谜底。

## 接受文字、机器人回答、最小读盘

```js
// 在输入按钮的点击事件里调用，guess 必须在 actions 中。
game.play('guess', input.value)
function bot(frame) {
  return {move:frame.actions[0],say:'我先问一个范围比较大的问题。'}
}
function observe({state:s}) {
  return {role:'猜词者', round:s.round, score:s.score,
    clue:s.clue, history:(s.log || []).slice(-8)}
}
```

完整状态可能会写入本机存档，observe 只减少默认读盘内容。不要在状态中存隐私或账号凭据。给 AI 足够的角色、规则和动作格式，猜词者不应收到要猜的答案。

## 轮间与重开按钮

```js
function controls(root, frame, busy, game) {
  const b=HappyKit.button
  root.replaceChildren()
  if(frame.turn==='round') root.append(
    b('下一轮',()=>game.play('next'),busy),
    b('结束本局',()=>game.play('end'),busy))
  if(frame.turn==='over') root.append(b('再来一局',()=>game.reset()))
}
```

首次 render 可能早于 game 变量赋值，使用事件回调或传入延迟取值函数。在线 reset 仅在 over 后可用，重赛时 revision 继续递增。以 state.round 或自定义步数计分，不要把 revision 当作每局步数。
