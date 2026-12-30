# 补全缺失模型（已完成）

2026-12-26 完成，三条线都剩 0：画了 3683 件，跳过 53 件（另有 141 件开工前就排除），原因见 `tools/cubeclysm/gap/skip-*.json`。

另补 29 种休眠丧尸 `pseudo_dormant_*`（`page/dormant.js`）：引擎载入时按 `GEN_DORMANT` 标记生成，不在官方目录里，`gap.mjs` 统计不到。官方更新后要重新核对这份名单。

还没做的：

- 新模型没有在运行中的游戏里逐件看过。
- 342 件左右超过 3000 个三角面，主要是重型护甲，最高约 7600。
- 新物品的握点是推算的，其中 1226 件标了 `check`，需要在工作室里抽查。
- 各线没把握的外观和已知瑕疵见 `tools/cubeclysm/gap/notes-*.md`。

以下是当时的计划和工具用法，以后官方新增 id 时可以照用。

---

2026-12-26 开始。目标：给官方目录里还没有专属模型、并且看得见的 id 全部补上模型。家具、怪物、载具已经做完，剩下的分成三条线，可以同时做，也可以随时停下。

## 中断后怎么继续

**进度不靠手记**，由工具从 `meshset.json` 推算：绑定了的就是做完的。

```sh
node tools/cubeclysm/gap.mjs status            # 三条线各剩多少
git status --short | head                       # 有没有写了配方但没发布的
```

然后对每条没做完的线开一个 agent，提示词：

> 按 docs/gap-fill.zh.md 继续做 `<线名>` 这条线，直到 `gap.mjs status` 里这条线剩 0。

开工先读本文、`tools/cubeclysm/gap/notes-<线名>.md`，再看自己的 `page/gap-<线名>*.js`。配方已写但还没绑定的，先 `sheet` 检查，再 `ship`。

## 三条线

| 线名 | 内容 | 开始时剩余 |
|---|---|---:|
| `armor` | 护甲类物品放在地上的样子（穿在身上的已有） | 1328 |
| `items` | 其余物品，最后做电器类载具零件 `vp_*` | 1383 |
| `terrain` | 地形、陷阱、场 | 1025（陷阱和场剩下的都是官方不显示的，已跳过） |

## 每批的流程（一批约 30–60 件，同一族一起做）

```sh
node tools/cubeclysm/gap.mjs next armor 40                     # 最常见的在前，带官方名称、体积、描述
node tools/cubeclysm/gap.mjs next armor 60 --match brigandine  # 按 id、文件名、分类取一族；加 --brief 只列 id
node tools/cubeclysm/gap.mjs sheet armor /绝对路径/a.png --cols 8 --w 200 --h 170 id1,id2   # 预览，不保存
node tools/cubeclysm/gap.mjs ship armor id1,id2                # 构建 + 绑定 + git add，自动排队
node tools/cubeclysm/gap.mjs skip items id1,id2 "原因"          # 没有东西可画的
```

写配方 → `sheet` 看图 → 改 → `ship`。**每批做完立刻 `ship`**，中断时最多丢一批。

## 先做完的去帮别的线

自己的线剩 0 后**不要停**，去帮剩得最多的那条线，直到三条线都剩 0。

```sh
node tools/cubeclysm/gap.mjs next terrain 40                   # 只列没人认领的
node tools/cubeclysm/gap.mjs claim terrain armor id1,id2       # armor 线的 agent 认领地形的一批
node tools/cubeclysm/gap.mjs ship armor id1,id2                # 发布时仍写自己的线名
```

- **所有人（包括这条线原来的负责人）动手画之前都要先 `claim`**，一次只认领马上要画的一族（30–60 件）。别人认领的不要画，`ship` 也会拒绝。
- 帮忙写的配方放进自己的文件 `page/gap-<自己的线名>-help-<族>.js`，在自己的 `gap-<自己的线名>.js` 汇总；不改别人的文件，可以导入对方的绘制函数。地形配方要带 `group: 'terrain'`，元数据约定照地形线。
- 帮之前先读那条线的提示和 `notes-<线名>.md`。
- 中断后重新开工时，先 `release <线名> <自己的线名>` 清掉没画完的认领；帮过别的线的，那条线也要清。
- 车辆零件库（`vp_*`）只由 `items` 线自己做。

## 规则

- 标准见 [standard.zh.md](standard.zh.md) 第 2、4、6、7 节：严格映射，一个 id 一个模型，按官方描述和体积做，不拿近似的凑数。近似的 id 用同一个参数化函数画，但材质、颜色、部件要有看得出的差别。
- 朝向、原点、尺寸：1 单位 = 1 米，底面 y = 0，正面朝 −Z。物品用 `longestSide`，写法照 `page/clothing.js`；目录里标 `*` 的长度是缺省值，不可信，按体积和常识定。
- 只改自己的文件：`page/gap-<线名>.js`、`page/gap-<线名>-<族>.js`、`gap/notes-<线名>.md`、`gap/skip-<线名>.json`。别人的绘制函数可以导入，不要改。唯一例外：`items` 线做 `vp_*` 时可以改零件库（`page/vehicle-parts.js`、`page/parts-*.js`，见 [vehicle-kits.zh.md](vehicle-kits.zh.md)）。
- **不要直接运行 `build.mjs`、`bind.mjs`**：它们会互相覆盖索引，必须经过 `ship`。
- 只暂存，不提交、不推送。
- 省额度：用数据表 + 参数化函数成族地画，不要一件一个函数；一张预览图看 30–60 件；不要整份读大文件；不要再开子 agent。
- 共用部件、约定和已知问题记进 `notes-<线名>.md`，一条一行。
- 跳过只用于真的没有可画内容的 id（占位符、看不见的、内部专用的假物品），写明原因；不能因为难画而跳过。

## 各线提示

- **armor**：先看 `page/clothing.js`、`clothing-wearables.js`、`clothing-textiles.js` 里现成的头、手、脚、腿、上身函数。大量 id 是“部位 × 材质 × 尺码（`_xs`、`_xl`）”的组合：锁甲、板甲、札甲、棉甲、几丁质等，按这个结构建表。尺码差别按 `clothing.js` 的做法处理。
- **items**：可用的部件在 `item-kit.js`、`common-loot-kit.js`。弹壳、钞票、门禁卡、药片、种子、诱变剂、生化插件各是一族。极小的物品照现有同类的放大方式。人类尸体是普查里最常见的缺口，要做成倒地的人。`vp_ap_*` 大多有对应的家具模型，可照它的造型。
- **terrain**：先读 [terrain-redraw.zh.md](terrain-redraw.zh.md)，墙、地面、门、窗、围栏的节点和 `surface`、`opening`、`door` 约定必须遵守，否则游戏里显示不对；树木用 `foliage.js`、`trees.js` 的画法，灌木花草作物用 `foliage-low.js`、`low-*.js` 的画法（带镂空的叶片，不再用绿球）。地毯、玻璃窗、门禁读卡器、带颜色的墙都是成族的。虚空、露天这类没有实体的可以跳过。

## 全部做完后（由主会话做一次）

1. `node tools/cubeclysm/grips.mjs`：给新物品生成握点。
2. `npm install && npm test`：工作室检查。
3. 在 Cataclysm-Vox 里运行 `CUBECLYSM_DIR=<本库路径> node tools/cubeclysm/link.mjs`，进游戏抽查。
4. 把本文标为已完成，由用户决定提交。
