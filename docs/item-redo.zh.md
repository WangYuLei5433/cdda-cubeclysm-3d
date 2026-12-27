# 重画不像的旧物品

2026-12-28 开始。目标：早期成批生成的物品模型里，把**看不出是什么、或者和官方描述不符**的重画一遍。`gap-*` 和 `guns.js` 的物品抽查过，质量合格，不在范围内。

## 中断后怎么继续

进度由工具推算：绑定模型的来源是 `page/redo-*.js` 就算重画完了。

```sh
node tools/cubeclysm/redo.mjs status     # 每条线：审了几张图、要重画多少、剩多少
git status --short | grep redo           # 有没有写了配方但没发布的
```

对每条没做完的线开一个 agent，提示词：

> 按 docs/item-redo.zh.md 继续做 `<线名>` 这条线，直到 status 里这条线审完且剩 0，然后去帮别的线。

开工先读本文和 `tools/cubeclysm/redo/notes-<线名>.md`，再看自己的 `page/redo-<线名>*.js`；先 `release <线名>` 清掉没画完的认领。

## 五条线

| 线名 | 内容 | 审图张数（每张 80 件） |
|---|---|---:|
| `food` | 食物、饮料、种子、药品 | 19 |
| `wear` | 衣帽、面具、首饰、包、护具（放在地上的样子） | 12 |
| `tools` | 工具、仪器、机器、厨具、玩具乐器等 | 11 |
| `goods` | 杂物、容器、日用品、钱币、神器 | 15 |
| `parts` | 零件、书报、弹药、弹匣、近战武器、化学品、载具零件 | 28 |

## 流程

**第一步，审图**：`sources/cubeclysm/review/<线名>-NN.png`（没有就 `redo.mjs review '<线名>-'` 重新生成；重画之后重新生成可以复查）。每看 2–4 张就记一次：

```sh
node tools/cubeclysm/redo.mjs bad food id1,id2 "三种饼干一模一样，像托盘"   # 要重画的，原因写短
node tools/cubeclysm/redo.mjs seen food 01,02
```

判断标准：**遮住名字，还能不能认出是什么**。这些要重画：

- 认不出，或者像别的东西；形状太粗（多棱钻石状的帽子、石头状的面具、一块板代替的包和箱子）。
- 明显不同的东西共用一个造型（不同的鸟蛋、生的和煎的、不同的机器）。
- 和官方描述、材质、颜色矛盾；比例明显不对；部件悬空、标签竖在旁边、有破面。

认得出、只是不精致的**留着**，不要为了好看重画。只差材质或尺码的同类（金戒指和银戒指）本来就该长得一样，只要颜色对就行。

**第二步，成族重画**（一批 30–60 件，同一族一起画）：

```sh
node tools/cubeclysm/redo.mjs list food 40 --match egg          # 还没画的，带官方体积、尺寸、描述
node tools/cubeclysm/redo.mjs sheet /绝对路径/a.png --cols 8 --w 200 --h 180 id1,id2   # 预览，不保存
node tools/cubeclysm/redo.mjs ship food id1,id2                 # 构建 + 绑定 + git add，自动排队
node tools/cubeclysm/redo.mjs keep food id1                     # 再看一眼觉得可以，不画了
```

写配方 → `sheet` 看图 → 改 → **每批做完立刻 `ship`**。`list` 里 `*` 表示长度是缺省值，不可信。

**第三步，帮别的线**：自己的线审完且剩 0 后不要停。先看有没有别的线还没审完的图（帮审：直接 `bad <那条线> …` 和 `seen <那条线> NN`，从最后一张往前看），没有就画剩得最多的那条线：先 `claim <那条线> <自己> id1,id2`，画完 `ship <自己> …`。所有人画之前都要先 `claim`（自己线的写 `claim food food …`），一次只认领马上要画的一族。五条线都剩 0 才结束。

## 配方写法

每族一个文件 `page/redo-<线名>-<族>.js`，在 `page/redo-<线名>.js` 里汇总成 `REDO`。样例见 `page/redo-wear-hardhats.js`。

```js
import { pl, recipes } from './redo-kit.js';
const jug = (c) => (k) => { k.lathe([...], pl(c)); };
export const JUGS = recipes({ jug_a: [240, jug(0xe0e0d8)], jug_b: [0, jug(0x3060a0)] }, 'redo-goods-jugs.js');
```

- 第一个数是真实的最长边（毫米），0 用官方目录的。画的时候单位随意，会按最长边缩放并居中落地。
- 画笔 `k` 和材质见 `page/gap-items-kit.js`。`lathe` 截面从外侧由下往上、再翻到里侧，反了面会朝里。别人的绘制函数可以导入，不能改。
- 有现成的好函数就用，例如 `gap-armor*.js` 的头盔、手套、靴子，`gap-items-chem.js` 的瓶罐盒，家具配方。
- 正面朝 −Z，长条物品沿 X 放。手持的东西，握柄那一块的 `name` 写 `grip`，另一头写 `blade`、`head`、`tip` 等，握点靠名字推算；弓弦写 `string`。

## 规则

- 严格映射：一个 id 一个模型，照官方描述和体积画，先看 `list` 给的描述再画。相近的 id 用同一个参数化函数，但要有看得出的差别（形状、部件、颜色，不只是换一点色）。
- 低模方块风格：轮廓准确最重要，靠体块说话，不靠贴图；圆的东西 10–18 边；一般 200–1500 个三角面，最多 3000。旧模型里的小件可以画成一小堆或一对，要看得清。
- 官方名称不要印到不该有字的东西上；真有包装标签的可以印，标签要贴在表面上。
- 不画色情内容；人偶、人体模型保持穿着或无细节。
- 只改自己的 `page/redo-<线名>*.js` 和 `tools/cubeclysm/redo/notes-<线名>.md`。**不要直接运行 `build.mjs`、`bind.mjs`、`grips.mjs`**，不要改别的文件，不提交、不推送、不切分支、不 `git stash`。
- 省额度：不开子 agent；数据表 + 参数化函数；一张预览看 30–60 件，最多改两轮；不要整份读大文件；临时图片放自己的临时目录。
- 设计约定、共用函数、没把握的地方记进 `notes-<线名>.md`，一条一行。

## 全部做完后（主会话做一次）

1. `node tools/cubeclysm/grips.mjs`，重新生成握点。
2. `npm test`；在 Cataclysm-Vox 里跑手持物品相关的浏览器测试。
3. 重新生成审图抽查，由用户决定提交。
