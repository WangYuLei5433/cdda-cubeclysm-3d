# 车辆拼装约定

车辆 = **车身模型**（kit，每种车身一个）+ **公共零件库**（只有一个，所有车共用）+ 车上实际装的零件（CDDA 数据）。游戏、工作室和预览工具都按本文的规则显示。

## 坐标

- 1 单位 = 1 格 = 1 米；车头朝 −Z，右侧 +X，地面 y = 0。
- CDDA 安装位 `[mx 向前, my 向右]` 所在格的中心固定是 `x = my − 0.5`，`z = −(mx + 0.5)`（`vehicle-core.js` 的 `spot`）。所有车同一公式，**不要**按各车重新居中。
- 车内地板高 `FLOOR = 0.27`。人高 1.8。

## 车身模型（kit）

用 `kitOf(p, extras, warp)` 开始，得到 `slot`、`opening`。一个槽是车身上的一处，槽里是若干外观：

- 外观 `look(名字, 零件 id 列表, draw(q, node), { states, open })`；id 末尾可用 `*`。装了其中一种零件、且状态相符，就显示。
- 状态：默认画两份，完好 `ok` 和损坏 `broken`（同一个 draw，`q.broken` 为真时自动变形、掉漆）；损坏看不出差别的用 `ANY`，省面数。
- `swing: [轴, 角度]`：槽的 `at` 是铰链。右侧车门 `['y', 1.05]`，左侧 `['y', -1.05]`；后备箱盖 `['x', -1.05]`。
- **每块车身归它所在安装位的零件**：拆掉就空出来，坏了只坏那一块，相邻块必须严丝合缝。
- 能改装的位置要有多种外观：车门槽要能放玻璃门、不透明门、加固门、木板、玻璃；风挡槽要能放玻璃、加固玻璃、板。照着轿车（`vehicle-kit.js`）的零件列表做，不要只写原厂那一种。

- 程序认得的名字：
  - 槽名 `roof`：玩家在车里时隐藏。车顶、车顶上的警灯行李架、挡住视线的高处结构都用这个槽名（同一安装位可以有多个 `roof` 槽）。零件库里 `roof` 方式放置的东西也一起隐藏。
  - 外观里名为 `spin` 的子组：随行驶滚动，原点在轮轴上，绕 X 轴；名为 `steering` 的子组：方向盘，绕 Z 轴。装有 `*steerable*` 轮架的安装位，车轮槽（槽名 `wheel`）会转向。
  - 滑动门：车身的门沿车身向后（+Z）滑；零件库 `edge` 门沿自己的 +X 滑。

`extras`（全部可省）：

| 键 | 含义 |
| --- | --- |
| `seats` | `{ "mx,my": { at: [x,y,z], drive? } }`，人坐的位置；`at` 是脚底原点，轿车是座椅中心处 y = −0.29 |
| `floor` | 车内地板高度，默认 0.27；零件库的东西按它抬高 |
| `top` | 车顶外表面高度，数字或 `{ "mx,my": 高度, "*": 默认 }`；车顶上的零件（炮塔、太阳能板）放在这里 |
| `spots` | `{ "mx,my": [x, z] }`：车身比格子窄时，这一格的零件往里挪到哪里 |
| `skip` | 零件 id 列表：这种车身上不用零件库画的东西（被车身完全盖住的） |
| `paints` | `{ "车辆 id": 颜色, "*": 颜色 }`：固定涂装（警车、校车、救护车）；省略则每辆车随机颜色 |

配方：`{ id: 'vehicle_<名字>_kit', kit: true, ids: [CDDA 车辆 id], desc, dir: 'vehicles', ppm: 44, source, batchByNode: true, build(p) { …; shareSwatches(p); } }`。

一个车身模型可以服务布局不完全相同的几种车：槽画全，车上没装的自然不显示。

## 公共零件库

`page/vehicle-parts.js` 导出 `VEHICLE_PARTS = [一个配方]`，id `vehicle_parts`，`kit: true`。车身模型没有画的零件（按安装位判断），由它画。用 `kitOf` 返回的 `shelf(名字, 放置方式, { at, swing, sit })`，画在以格子中心为原点的坐标里：

| 放置方式 | 含义 |
| --- | --- |
| `tile` | 车内：按 `FLOOR` 高的地板画，程序按车身的 `floor` 抬高 |
| `ground` | 按地面画（车轮、支架） |
| `edge` | 立在格子边上的板：画在前边缘（z = −0.5，正面朝 −Z），程序在每个没有邻格的边上各放一块；车内的则横在通道上 |
| `roof` | y = 0 是车顶外表面；没有车身时车顶在 1.55（大车更高） |
| `shell` | 弧面车壳的一块，见下节；架子带 `cell`，门带 `leaf: true` |

位置规则全部在 `page/kit-rules.js`（预览、工作室、游戏共用；游戏里的 `src/render/vehicle-rules.js` 是它的副本，由 Vox 的 `tools/cubeclysm/link.mjs` 更新，不要直接改副本）。

### 没有车身模型的车

两列以上、带墙或车顶的车，由 `page/parts-shell.js` 的弧面车壳封成一个整体，样式和轿车一致：

- 格子分成四个区：`cab` 驾驶室（高板、有车顶）、`nose` 车头、`boot` 后备箱（车尾单独一排，有盖子或发动机）、`bed` 敞开的货斗。每格只画本区边缘上的那几块，名字见 `parts-shell.js` 开头。
- **车身比格子窄**：4 格宽的车画成约 2.4 米，和轿车一样。`frameOf` 算出每一列的中心和宽度，只装墙和门的外侧列更窄；6 格以上宽或车厢长的车画得更高。`tile` 的东西按列宽收窄，车轮只移动不变形。
- 车架、护甲板、车灯、车顶立柱也由车壳画。
- 只有一列的车（自行车、手推车）不用车壳，板子按 `edge` 放在格子边上。

- `sit: [x, y, z]`：这是座位，人的脚底原点。
- `extras.hidden`：确实看不见的零件（车锁、黑匣子之类）列在这里。
- 没有车身模型的车（玩家自己拼的车、底盘）**整辆**由零件库拼成。

## 文件分工

| 文件 | 说明 |
| --- | --- |
| `page/vehicle-core.js` | 公共核心：材质、`Piece`、门窗、车轮、槽，改动会影响所有车辆 |
| `page/vehicle-kit.js` | 轿车，精细度标准，改动会影响所有车辆 |
| `page/fleet-road.js`、`page/road-*.js` | 公路组：`export const ROAD_KITS = […]` |
| `page/fleet-other.js`、`page/other-*.js` | 其他组：`export const OTHER_KITS = […]` |
| `page/vehicle-parts.js`、`page/parts-*.js` | 零件库，归其他组 |

## 预览和检查

```sh
node tools/cubeclysm/vehicle-sheet.mjs --layout pickup                     # 看 CDDA 布局
node tools/cubeclysm/vehicle-sheet.mjs 输出.png --group road --state whole,open,crashed,bare --angle fl,rr --man pickup
node tools/cubeclysm/vehicle-sheet.mjs 输出.png --part tank,turret_mount,seat    # 只看零件
node tools/cubeclysm/vehicle-sheet.mjs --check --group road                # 每辆车：缺画的零件、没座位、面数、错位的槽
```

预览不写任何模型文件。`build.mjs` 和 `bind.mjs` 会改共享的索引，不要同时跑两个。

## 尺度

- 比例参照轿车：真车尺寸 × 1.25 左右，长度贴合格子数，宽度略小于格子数。
- 面数：一般车身（含所有外观）≤ 35000，大巴、火车、大型直升机 ≤ 60000。零件每件 100–800，含损坏外观。
