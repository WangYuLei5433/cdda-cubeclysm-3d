# Cubeclysm 设计与约束

本文是 cdda-cubeclysm-3d 的现行标准，适用于库里每一个 Cubeclysm 模型和每一份贡献。早期的讨论稿见 [proposal.zh.md](proposal.zh.md)，与本文冲突时以本文为准。生成工具 `tools/cubeclysm/` 和 Cubeclysm 技能（`.claude/skills/cubeclysm/`）都按本文执行。

## 1. 定位

- **一个 CDDA id 对应一个模型。** 每个模型的外观照官方描述做，大小照官方体积做。
- **素材库不含引擎代码。** 各引擎读取 `meshset.json` 和 `.glb`，用仓库自带的工作室（`studio/`，`npm run dev`）预览和检查。
- **严格映射。** 素材集声明 `"match": "exact"`，只绑定精确 id，不经 `looks_like` 或内置类型扩散到其他对象。宁可缺模型，也不拿近似的凑数。描述几乎相同的两个 id 也各做一个模型，在徽章、配色等细节上区分。

## 2. 技术规范

| 项目 | 规则 |
|---|---|
| 单位 | 1 单位 = 1 格 = 1 米 |
| 坐标轴 | +Y 向上，脸朝 −Z（北）。工作室的「正面」相机看向 +Z，所以在那里看到的是背面，这是正常的。 |
| 顶面的字 | 平放物品顶面的字从正面（−Z）读，字头朝 +Z。`gap-items-kit.js` 的 `decal('top')` 就是这样；旧的 `common-loot-kit.js` `top()` 和方块顶面方向相反，用到时把方块名或 id 加进 `page/reading-side.js`。 |
| 原点 | 脚底中心，立在 y = 0。四足时手脚都着地，拖地的部件也要触地，误差在几厘米以内。 |
| 文件 | 每个模型一个 `.glb`（glTF 2.0，不压缩），按 CDDA id 命名；旁边放一张 4 倍放大的贴图集 `.png`，方便重绘。 |
| 贴图 | 每个模型一张贴图集，最近邻采样，不烘焙光照或阴影。脸部用 128 px 的画布，身体约 160 px/米。 |
| 骨骼 | 人形角色（玩家、NPC、人形丧尸）共用一套标准骨骼。关节名、转动中心、转动方向见 [2.1 人形骨骼规范](#21-人形骨骼规范)。其他怪物没有骨骼，由 `rigs.json` 说明哪些顶点是哪条腿、哪只翅膀，见 [2.1 非人形怪物的部件](#非人形怪物的部件)。 |
| 人物和衣物 | 玩家和 NPC 由引擎按角色数据生成，穿什么样的衣服查 `models/cubeclysm/garments.json`，见 [2.2 衣物清单](#22-衣物清单)。人形怪物和大部分衣物的物品模型用同一套代码生成，见 [2.3](#23-圆滑人物人形怪物与衣物物品)。 |
| 身体动画 | 所有人形共用一个动作文件 `models/cubeclysm/animations/humanoid_motion.glb`（三种站立、走、跑、蹲行、匍匐和六种持物姿势），按关节名套用，只记录关节转动。手持物的握点在 `models/cubeclysm/grips.json`。见 [2.1](#21-人形骨骼规范) 的「共享动作片段」和「手持物的握点」。 |
| 特效动画 | 一个名为 **`FX`** 的循环 glTF 动画，周期 2.4 s，**只动 `fx_*` 节点，绝不动关节**，引擎可以把它叠在任何身体动画上，也可以不播放。 |
| 面数 | 只作参考：方块丧尸约 200–500 面，骷髅类约 1000 面；圆滑的人形怪物平均约 1.1 万面，衣物物品约 1000 面。 |
| 署名 | 每个 `meshset.json` 条目都写 `author`、`license`、`source`。 |

## 2.1 人形骨骼规范

玩家、NPC 和人形丧尸都用这一套骨骼，由 `tools/cubeclysm/page/humanoid.js` 生成。下面说的方块和关节帽是方块模型的；圆滑人物（2.3 节）用同名同位置的关节，表面按关节平滑蒙皮，没有关节帽。同一套动作、手持物和衣物都按下面的关节名挂接，所以**关节名和层级不能随意改动**；要加关节，先改本节。

### 关节层级

| 关节 | 父关节 | 转动中心（关节节点的位置） | 下面挂的方块 |
|---|---|---|---|
| `root` | — | 脚底中心，y = 0 | — |
| `body` | `root` | 原点 | 躯干 `torso`、脖子 `neck` |
| `head` | `body` | 脖子顶端 | 头 `head`、头发、头部穿戴物 |
| `shoulders` | `body` | 躯干顶端往下 2 cm | — |
| `upper_arm.L/R` | `shoulders` | 肩头（躯干侧面，大臂顶端中心） | 大臂 `upper_arm.L/R` |
| `forearm.L/R` | `upper_arm` | 肘部（大臂底端中心） | 小臂 `forearm.L/R`、**肘帽 `elbow.L/R` 挂在大臂上** |
| `hand.L/R` | `forearm` | 手腕（小臂底端中心） | 手 `hand.L/R` |
| `grip.L/R` | `hand` | 拳心（手腕往下 0.55 个手长） | 不挂方块；引擎把手持物挂在这里 |
| `thigh.L/R` | `body` | 髋部（大腿顶端中心） | 大腿 `thigh.L/R` |
| `shin.L/R` | `thigh` | 膝部（大腿底端中心） | 小腿 `shin.L/R`、脚 `foot.L/R`；**膝帽 `knee.L/R` 挂在大腿上** |

- **左右**：模型脸朝 −Z，所以角色自己的左边在 −X 方向。`.L` 在 −X，`.R` 在 +X。
- **初始姿势**：关节节点的旋转就是这个模型自己的姿势（`stand`、`reach`、`crawl` 等，见 `pose()`）。玩家和 NPC 是中立站姿，许多丧尸不是。共享动作片段按中立站姿写，**目前只给 `rig: humanoid` 的人物（`humans.js` 里的玩家和 NPC）播放**；带自有姿势的丧尸以后用叠加片段处理（见 Vox 的 `docs/animation-roadmap.zh.md`）。
- **节点名里的点**：three.js 的 glTF 加载器会去掉节点名里的 `.`，`forearm.L` 读进来是 `forearmL`。引擎代码按名字找关节时，两种写法都要认。

### 转动方向

以角色自己为参照，弧度，正值方向如下：

| 关节 | 绕 X 轴（前后摆） | 绕 Z 轴（左右张开） |
|---|---|---|
| `upper_arm` | 正值：手臂向前抬起（`reach` 约 1.25） | `.L` 负值、`.R` 正值：手臂向外张开 |
| `forearm` | 正值：屈肘，小臂向前向上 | 一般不动 |
| `thigh` | 正值：大腿向前抬起 | `.L` 负值、`.R` 正值：腿向外张开 |
| `shin` | 负值：屈膝，小腿向后 | 一般不动 |
| `head` | 正值：抬头 | 歪头 |

### 关节帽

肘部和膝部各有一块关节帽（`elbow.L/R`、`knee.L/R`），由 `jointCaps()` 在穿戴物和特效之后统一添加：

- 挂在**上一节**关节上（肘帽在大臂、膝帽在大腿），中心在关节转动点。
- 宽和厚是下一节（小臂、小腿）的 97%，上下各伸出半个宽度。**站立时完全藏在肢体里，外观不变**；弯曲时露出来，挡住两节方块之间的缺口。
- 用下一节的贴图：短袖时肘部是皮肤，长裤时膝盖是裤子。
- 只在大臂和小臂（大腿和小腿）**都还在**时才加。断肢、骷髅（它们有自己的关节球，名字也叫 `elbow`/`knee`）、爬行者的残腿都不加。
- 关节帽不计入设计体积；在弯曲很大的姿势里，它会让外形尺寸多出一两厘米，这是正常的。

### 动画约定

- **动作片段只记录关节的旋转**，不记录关节的位置和缩放。各种体型（`standard`、`female`、`teen`、`brute`……）四肢长短不同，只记旋转，同一套动作才能套到所有人身上。
- **整体的起伏和位移**由引擎处理，不靠片段：引擎每帧把最低的方块放到地面上（蹲、爬时自然降低），并按移动距离推进片段。片段里 `body` 的位置轨道只是标准体型的参考高度，给工作室预览用，引擎忽略它。
- **特效动画 `FX`** 仍然只动 `fx_*` 节点，可以叠加在任何身体动作上。

### 共享动作片段

所有人形共用一个文件 `models/cubeclysm/animations/humanoid_motion.glb`（`meshset.json` 头部的 `humanoidMotion`），由 `tools/cubeclysm/page/motion.js` 生成：一个中立站姿的标准人体加上全部片段。片段的轨道按关节名套到任何标准骨骼上；文件根节点的 `extras.motion` 列出每个片段的类别、时长、步幅和用到的关节。

| 片段 | 类别 | 时长 (s) | 步幅 (m/周期) | 说明 |
|---|---|---|---|---|
| `Idle` | 站立 | 3 | — | 直立，轻微呼吸；给怪物用（各自的姿势叠加在它上面），也是没有 `Stand` 时的退路 |
| `Stand` | 站立 | 23 | — | 人物用的放松站姿：前半周期重心在右腿、后半在左腿（0 和 ½ 处约两秒换腿），胯与肩反向倾斜，空闲腿微屈；`extras` 里的 `breaths` 是一个周期内的呼吸次数 |
| `StandEven` | 站立 | 23 | — | 同上，但两脚分开、重心大致在中间；和 `Stand` 同相位，可以互相淡入淡出 |
| `Walk` | 移动 | 1 | 1.6 | 大腿 ±24°，手臂反向摆 |
| `Run` | 移动 | 0.62 | 2.8 | 步子大，后腿高踢，屈肘摆臂，身体前倾 |
| `Crouch` | 移动 | 1.3 | 1.0 | 蹲着挪步 |
| `Crawl` | 移动 | 1.6 | 0.7 | 趴地匍匐，身体前后居中 |
| `HoldOne` | 持物 | — | — | 单手持近战武器 |
| `HoldTwo` | 持物 | — | — | 双手持长柄武器 |
| `HoldPistol` | 持物 | — | — | 手枪，双手前举 |
| `HoldRifle` | 持物 | — | — | 长枪，抵肩 |
| `HoldLight` | 持物 | — | — | 手电，单手前照 |
| `HoldCarry` | 持物 | — | — | 双手抱着大件物品 |

- **移动片段**循环播放，**按走过的距离推进**：相位增量 = 移动距离 ÷ 步幅，所以快慢由移动速度决定，脚不打滑。
- **持物片段**只记手臂（`shoulders`、`upper_arm`、`forearm`、`hand`）。引擎把它们盖在移动片段上，移动片段里这些关节的轨道就不播。
- CDDA 的移动方式对应：`walk` → Walk，`run` → Run，`crouch` → Crouch，`prone` → Crawl；停下时人物淡回 Stand，怪物淡回 Idle。
- `Stand` 的腿和 `body` 位置（胯的左右移动）按标准体型写；引擎应把两只脚固定在原地，再反推腿的转动。Vox 的做法见 `src/render/character/idle.ts`：每个人有自己的节奏（按名字定），并加上张望、活动肩膀、挠头、看手等小动作。

### 手持物的握点

`tools/cubeclysm/grips.mjs` 从每个物品模型的方块推算握点，写到 `models/cubeclysm/grips.json`（`meshset.json` 头部的 `itemGrips`）：

```json
{ "<物品 id>": { "at": [x, y, z], "tip": [x, y, z], "len": 0.9, "check": true, "small": true, "override": true } }
```

- `at`：手握的位置（米，模型自身坐标，平放在地上时的姿态）；`tip`：远端（刃、枪口、灯头）的方向，单位向量；`len`：沿长轴的长度。
- `small`：最长边不超过 14 cm，握中间。
- `check`：推算没把握（方块名字没说明哪头是柄，两头又差不多粗），需要在工作室里看一眼。
- `override`：取自 `tools/cubeclysm/grip-overrides.json` 的人工修正（`{ "<id>": { "at": […], "tip": […] } }`）。

模型里有名叫 `grip_point` 的空节点时（枪械都有），直接用它的位置，远端是 −z，不再推算。其余物品的推算规则（按顺序）：

1. 沿最长的轴。方块名字决定哪头是柄：`grip/handle/haft/hilt/stock/pommel/butt…` 在柄端，`blade/barrel/muzzle/head/lens/tip…` 在远端。
2. 名字说不清时，取较细的一端为柄。
3. 有名叫 `grip` 的方块时握它的中间；否则从柄端往里一个手宽（长度的 10%，限制在 5–12 cm）。

引擎把物品的握点对准 `grip.R`。远端的朝向由**持物类别**决定，类别由引擎从游戏数据判断：

| 类别 | 判断 | 朝向（相对身体） |
|---|---|---|
| `pistol` / `rifle` | 枪械，按所用技能分 | 正前方 |
| `light` | 点亮的单手物品 | 前方略向下 |
| `carry` | 非近战武器且体积 ≥ 3 L | 横在身前，两手抱住中间 |
| `two` | 需要双手的近战武器 | 前上方（约 49°） |
| `one` | 其余 | 前上方（约 57°） |

重新推算：`node tools/cubeclysm/grips.mjs`（没有 `--only`，几秒算完全部；换了物品模型后跑一次）。结果不对时改 `grip-overrides.json` 再跑，不要直接改 `grips.json`。

**怎么拿**（`way`）：立着放的瓶、罐、杯正着握瓶身（`stand`），侧面有把手的握把手（`ear`），扁平的书和板子捏边（`flat`）；其余按握柄处理。

**战斗动作**：`models/cubeclysm/animations/combat_motions.json`（`meshset.json` 头部的 `combatMotions`）由 `tools/cubeclysm/motions.mjs` 从开源动作库换算；怎么用它在游戏仓库的 `src/render/combat/`，靶场和游戏共用。

**人手**：`models/cubeclysm/hands.json`（`meshset.json` 头部的 `hands`）是 Quaternius 的人手网格，四指和拇指各有一套固定手型，每件物品记着用哪一个、在手里的位置和角度，游戏只查表。由 `tools/cubeclysm/hands.mjs` 离线算出（逐关节合拢到接触为止）。换了物品模型、改了握点后要重跑：先带几个物品 id 看小样，再跑全量（满线程约 4 分钟）。用法见文件开头。

### 非人形怪物的部件

野兽、鸟、虫、鱼、机器各是一个合并好的网格，没有骨骼。`tools/cubeclysm/rigs.mjs` 按配方里的方块名字认出部件，写到 `models/cubeclysm/rigs.json`（`meshset.json` 头部的 `creatureRigs`）。引擎按它把网格切开、绕关节转动，模型文件本身不变：

```json
{ "<怪物 id>": { "meshes": [3312], "size": [x, y, z],
    "limbs": [{ "kind": "leg", "side": -1, "at": [x, y, z], "ranges": [[网格, 起始顶点, 顶点数]], "order": 0 }] } }
```

- `kind`：`leg` `arm` `wing` `fin` `tail` `head` `jaw` `antenna` `segment` `rotor` `wheel` `stalk`（根部固定、自己摆的短茎）`vine`（两头都固定的藤，`axis` 是从 `at` 指向另一头的单位向量）`ground`（脚下的水滩、泥堆，不随身体转动或翻倒）。`side`：−1 左、1 右、0 中间。`at`：关节位置。
- `order`：第几对腿（0 是最前）；`parent`：挂在哪个部件上（下颌挂在头上）；`splay`：向两侧伸的腿（昆虫）；`folded`：收拢的翅膀。
- 只碰着肢体、不碰身体的小件（爪子、角尖、眼珠）自动归到那个肢体；其余没被认领的方块算身体。只有一条腿时，同时有 `thigh` 和 `foot` 才算（单腿跳）。放在 `moving()` 里的方块自己有动画，不参与。一个部件都没有的怪物不写进文件，整块移动。

**方块名字决定能不能动**，新画怪物时照着取名：

| 部件 | 名字里要有（独立的词，用空格、`-`、`_` 隔开） |
|---|---|
| 腿 | `leg` `foreleg` `thigh` `shin` `paw` `hoof` `toe`。后腿写 `hind-leg`，写成 `hindleg` 认不出。围着身体一圈的腿（三尖树的根、三脚架）每条用一个方块，名字正好是 `root leg`、`leg core`、`faceted leg` 或 `lune leg` |
| 翅膀 | `wing`；收拢的写 `folded-wing-…`。`wing-cover…`、`wing-case` 算身体 |
| 头 | `head` `neck` `skull` `muzzle`；贴着头的眼、耳、角、牙、喙会自动归进来 |
| 下颌 | 往下张的以 `lower-jaw`、`lower-bill`、`lower-beak`、`dropped jaw` 开头，几个头各有各的；向两侧张的写 `mandible` |
| 尾巴 | `tail` |
| 短茎、藤 | 名字正好是 `polyp stalk`、`tangled vine` |
| 地上的东西 | 名字正好是 `acid-pool` `slime-pool` `slime-puddle` `slime-trail` `mud` `earth` `clod` `rubble` `broken ground` 等，全表见 `rigs.mjs` 的 `GROUND` |

```bash
node tools/cubeclysm/rigs.mjs --only mon_dog,mon_crow     # 只重算这几个，其余保留
node tools/cubeclysm/rigs.mjs --parts /tmp/parts.json     # 全部重算（约 2 分钟），部件表存进文件，下次直接用
```

模型重建后要重跑。如果输出 `to rebuild first: …`，说明配方改过而模型没重建，顶点对不上：先用 `build.mjs --only` 重建并绑定。

## 2.2 衣物清单

`models/cubeclysm/garments.json`（`meshset.json` 的 `wardrobe.garments`）写明每件可穿戴物品穿在身上是什么样，共 2973 件。引擎（Cataclysm-Vox `src/render/character/person/clothes.ts`）有各种版型，按清单和穿的人的体型当场裁出衣服：

```json
"jeans": { "cut": "trousers", "c": "#…", "t": "#…", "m": "#…", "s": "#…", "k": "blue", "o": ["belt"], "size": 0.4 }
```

| 字段 | 含义 |
|---|---|
| `cut` | 版型：`shirt` `coat` `trousers` `dress` `suit` `boots` `helmet` `mask` `pack` `sling`……；`none` 表示穿上也看不见 |
| `c` `t` `m` `s` | 主色、镶边、金属、鞋底的颜色 |
| `k` | 这些颜色对应的 CDDA 颜色名；快照里是别的颜色（变体）时，引擎据此换色 |
| `sleeve` `hem` `len` `size` | 袖长、下摆、长短、大小 |
| `o` | 细节，如 `belt` `loose` `metal` `plate` |

由 `tools/cubeclysm/garments.mjs` 生成：

1. 版型和长短取自 CDDA 的覆盖数据 `tools/cubeclysm/page/worn-data.json`（由 Vox 的 `tools/census/armor.test.ts` 启动引擎导出，CDDA 更新后重新导出）；覆盖数据分不清的（棒球帽和牛仔帽）看 id。
2. 颜色取自这件物品自己的模型，所以身上穿的和地上放的颜色一致；没有模型时用 CDDA 的颜色名。
3. `tools/cubeclysm/garments-made.json` 的手工字段盖在最上面。**要改某件衣服就改这个文件**，不要直接改 `garments.json`。

```bash
node tools/cubeclysm/garments.mjs                 # 重新生成清单
node tools/cubeclysm/garments.mjs --list coat     # 列出某个版型下的全部物品
node tools/cubeclysm/garment-items.mjs --only 改过的id   # 地上的样子也跟着更新（2.3 节）
```

早先的方块穿戴层（`page/worn.js`、`worn-made.js`、`models/cubeclysm/worn/`）和外观层（`page/look.js`、`models/cubeclysm/look/`）游戏已经不用，文件暂时保留。

## 2.3 圆滑人物、人形怪物与衣物物品

玩家、人形怪物、地上的衣物是同一套造型代码做出来的，所以风格和颜色一致。代码在 Cataclysm-Vox 的 `src/render/character/person/`；模型库的 `tools/cubeclysm/people/bundle.mjs` 把它打包过来用。因此下面两个脚本需要本机有 Cataclysm-Vox（默认找 `../../gamedesign/Cataclysm-Vox`，不在那里时设环境变量 `CATACLYSM_VOX`），**那边的人物代码改了，这里要重新生成才会跟上**。

| 脚本 | 读 | 写 |
|---|---|---|
| `tools/cubeclysm/people.mjs` | 配方 + 方块模型 `monsters/<id>.glb` | `models/cubeclysm/monsters/people/<id>.glb`（376 个） |
| `tools/cubeclysm/garment-items.mjs` | `garments.json` | `models/cubeclysm/items/worn/<id>.glb`（940 个） |

- **人形怪物**：凡是方块模型用标准骨骼、配方里有 `outfit` 的怪物都换成圆滑版。身体、脸、头发、衣服由配方翻译成人物代码的参数（`people/dress.mjs`），驼背、肚腩、肿瘤做成身体的隆起，其余特殊部件从方块模型取来磨圆（`people/parts.mjs`）。整团血肉、机器人等不成人形的走 `people/soft.mjs`。`FX` 动画保留。
- **衣物物品**：把身上的衣服"脱下来放平"（`people/laid.mjs`）。金属护甲、假发、毯子、面具等保留原来单独做的模型，名单是脚本里的 `OWN`。
- 两个脚本都会把 `meshset.json` 的条目改指到新文件；`bind.mjs` 重新绑定时保留这些路径。加 `--no-bind` 只生成不绑定。

### 改一个模型的完整步骤

```bash
# 人形怪物：先改 page/ 下的配方，重建方块模型，再做圆滑版
node tools/cubeclysm/build.mjs --only mon_zombie_cop
npm run bind -- --only mon_zombie_cop
node tools/cubeclysm/people.mjs --only mon_zombie_cop

# 其他怪物：重建后重算部件
node tools/cubeclysm/build.mjs --only mon_dog
npm run bind -- --only mon_dog
node tools/cubeclysm/rigs.mjs --only mon_dog

# 衣物：改 garments-made.json 后
node tools/cubeclysm/garments.mjs
node tools/cubeclysm/garment-items.mjs --only jeans
node tools/cubeclysm/grips.mjs
```

- **`build.mjs` 一定要带 `--only`**。不带就会重建全部上万个模型，又慢，又会覆盖没打算动的文件。
- `meshset.json` 里的路径变了以后，在 Vox 里重新链接：`CUBECLYSM_DIR=<本仓库> node tools/cubeclysm/link.mjs`。只改模型内容或 `rigs.json`、`garments.json`、`grips.json` 不用重新链接。

## 3. 体积与体型（以 CDDA 官方数据为准）

CDDA 的怪物 `volume` 决定大小等级（`src/monstergenerator.cpp`）：

| 等级 | 体积 |
|---|---|
| tiny | ≤ 7.5 L |
| small | ≤ 46.25 L |
| medium | ≤ 108 L |
| large | ≤ 483.75 L |
| huge | 更大 |

模型的方块总体积按与 `mon_zombie`（62.5 L）的比例对齐官方体积：

| 体型 | 目标倍数 | 例子 |
|---|---|---|
| child | 0.5× | 31.25 L |
| female / teen / lanky | 约 0.8–1.0× | |
| standard | 1.0× | 绝大多数丧尸 |
| tough | 约 1.15–1.3× | 72.5 L 的凯夫拉丧尸兽 |
| fat | 1.5× | 93.75 L |
| brute | 1.6×（四足时 2.24×） | 100 L / 140 L |
| bloated | 1.75× | 108.5 L |
| giant | 14× | 875 L |

- **体积比在约 0.75–1.45 之间算合格。** CDDA 的体积不算衣物，所以穿戴物多的模型会偏高；骷髅类本来就有空隙，会偏低。超出这个范围要在提交说明里写理由。
- **按体积选体型，不看名字。** 比如锈拳丧尸兽（hammer hands）名字里有「brute」，但官方体积只有 62.5 L，所以用普通体型。

## 4. 风格：Cubeclysm

Unturned 式的方块低模：方块做形体，2D 贴图画细节。远看能靠剪影认出是谁，近看靠贴图和 3D 小部件讲故事。

- **头大颈短。** 方头，头宽约为躯干的 0.76，脖子 2 cm，宽度是头的 0.62。这是有意设计的玩具感，不按真人比例。
- **连指手套式方块手**，不分手指。四肢和躯干都是长方体，标准成人身高约 1.75–1.8 m，腿不要太长。
- **脸是乐高式印刷脸。** 由眼、眉、嘴、标记几类部件 PNG 混搭而成，用关键色按色相重新着色。同一批之间表情要各不相同。描述里写了面部变形的，可以移动部件位置（例如眼睛挤到额头），画布上做不出的变形用 3D 部件做。
- **头发是 3D 发型组**（22 种），发型要符合人物身份。
- **服装是 2D 贴图**：领口、口袋、扣子、迷彩、条纹、字母等都画在贴图上。描述里写到的颜色和图案必须照做。颜色可以自由选，但同一批之间要能区分，也要让人一眼看出职业。

## 5. 必须做成 3D 的东西

描述里提到的穿戴物和形体异常，**必须是独立的 3D 方块，不能只改贴图**：

- 帽子、头盔、面罩、护目镜
- 背心、防弹板、背包、气瓶
- 手铐、听诊器
- 肚腩、驼背、肉瘤、囊肿
- 骨甲、骨刺、骨棒、爪子
- 肉管、嵌入身体的垃圾或碎片、阴影丝

部件要大到在默认视距下看得清。

## 6. 特效

只给描述里写到的动态做特效：

| 特效 | 例子 |
|---|---|
| 滴落 | 淤泥、酸液、黑色粘液 |
| 剥落 | 痂片 |
| 冒烟 | 恶臭、毒气、阴影烟雾、蒸汽 |
| 鼓动 | 肚子、囊肿、肉管 |
| 抖动 | 碎片 |
| 摆动 | 阴影丝、垂挂的肌肉条 |
| 火焰 | 燃烧中的身体（发光的火苗，往上窜、闪烁后熄灭） |

特效粒子挂在它产生的部位上，会跟着该部位动。需要动关节的效果（比如头部抽搐）不放进 FX，留给身体动画。

**恶魔类的角**：恶魔类怪物（目前是恶魔丧尸 `mon_zombie_fiend`）按用户要求加 3D 角和火焰，即使官方描述里没写；在配方注释里注明这是偏离官方的地方。角的大小跟着体型走，体型越大角越大、造型越夸张（造型见工具箱的 `horns`）。

## 6.1 场（fd_*）

只做 CDDA 会画出来的场（`display_field: true`）。区域标记（`fd_*_zone`）和官方不显示的场（冷热空气、黑暗、AI 标记等）不做。配方在 `tools/cubeclysm/page/fields.js`，各强度的名字和颜色来自 `fields-data.js`（从 CDDA JSON 生成）。

- **一个外观阶段一个模型。** 官方强度名不同就是不同阶段（血迹溅点 → 血渍 → 血泊），模型名为 `fd_x`、`fd_x__2`、`fd_x__3`，绑定成同一个条目：`files` 按阶段列出，`field.intensity[i]` 表示 CDDA 强度 i+1 显示 `files` 里的第几个。
- **按严重程度选做法：** 小痕迹（血、液体、灰尘、脚印）是镂空贴花；有形体的东西（碎肉、碎石、蛛网、蜜蜂、通风口、传送门）是 3D 方块；危险或会动的东西（火、气体、烟、电、酸、等离子、裂隙）另加 `FX` 循环动画，规则同第 6 节。
- **原点**：格子中心、地面上（`preserveOrigin`），范围是 x、z ∈ [−0.5, 0.5]。气体允许飘出格子边缘一点。
- **叠加**：同一格可以同时有几种场，各自占用自己的层，叠在一起不打架：
  - 地面贴花各有固定高度槽（每槽 1.5 mm，自下而上：焦痕、灰尘、泥土、水、油、血、黏液类、光、脚印、标记），上层的镂空处能看到下层；
  - 碎屑类躺在所有贴花上面，不铺满整格；
  - 蛛网从 0.3 m 高往上挂；
  - 气体和烟是不写深度的半透明雾块，带像素镂空；
  - 火和光是自发光的。

  meshset 条目里的 `field.layer`（`ground` / `debris` / `hang` / `air` / `glow`）给引擎用来排序或剔除。

## 6.2 陷阱（tr_*）

只做能被看见的陷阱，也就是没有 `always_invisible` 的那些。传送触发器、AI 触发器这类 `always_invisible` 的陷阱引擎从不显示，不做。配方在 `tools/cubeclysm/page/traps.js`。

- **外观依据**：CDDA 的陷阱没有自己的描述，造型按名字和它的掉落物品描述来做。例如捕熊夹是"弹簧钢颚 + 压力板"，钉板是"几块木板钉在一起，钉尖朝上"。
- **大小**：按真实尺寸。太小会看不见的放大到 1.3–1.5 倍，并在配方里注明（铁蒺藜、地雷、捕熊夹、绊索的绳子）。
- **原点和层级**：原点和场一样在格子中心、地面上（`preserveOrigin`）。地上的痕迹用场的贴花高度槽；坑的内壁往地面以下延伸 0.3 m，供能剖开地面的引擎显示；顶灯挂在 2 m 层高下面。
- **动画**：会动的陷阱带 `FX` 循环动画，包括旋转刀片、传送门、熔岩、黏液坑、暴露的导管、射击转靶和异界根系。
- **几乎相同的 id**：比如 10 个实验室顶灯、4 个实验室门轨，各做一个模型，靠铭牌颜色、标签位置等细节区分。

## 7. 核对与检查（每个模型都要做）

1. **生成前**：核对官方描述、官方中文名、体积和大小等级。脚本：`.claude/skills/cubeclysm/scripts/cdda_check.py <id>`。
2. **生成后**：检查体积比和最低部件（是否贴地）。用同一个脚本。
3. **渲染检查**：在工作室里看 3/4 正面和头部特写，确认描述里的每个特征都看得清，没有穿模或悬空。脚本：`scripts/preview.mjs`。

官方数据以工作室使用的 CDDA 版本为准（`public/data/cdda/<version>/catalog.json`，记录了 commit）。

## 8. 授权与贡献

- 本库新建的模型一律按 **CC BY-SA 3.0** 发布，与 CDDA 和 CDDA-Tilesets 一致。
- 外部素材只收兼容授权的（如 CC0、CC BY），保留原授权和署名，见 [LICENSE.md](../LICENSE.md) 和 [CREDITS.md](../CREDITS.md)。
- **一律不收**：商业游戏的模型或提取物，NC（禁止商用）或 ND（禁止修改）授权的素材，以及从它们派生的东西。Cubeclysm 只是*风格上*参考 Unturned，不含它的任何素材。
- 贡献以 PR 提交，附工作室截图，并声明作品是自己创作的，按 CC BY-SA 3.0 发布。
