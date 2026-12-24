# 墙体门窗等地形重绘

2026-12-24 完成。[对象表](terrain-redraw-list.zh.md) 里的 `t_` 地形全部重画并绑定，连同原先没算在内的地面、屋顶、楼梯、梯子和坡道，共 207 个模型。表中 6 个 `f_` 条目（帆布门帘、珠帘、柜台门）已随家具重画；16 种树木灌木保持低模植物风格，没有改动。

| 部分 | 数量 | 源文件（`tools/cubeclysm/page/`） |
|---|---:|---|
| 平面墙（只提供贴图） | 45 | `terrain-walls.js` |
| 玻璃墙、木桩墙、立柱、卷帘等整件墙 | 16 | `terrain-fences.js` |
| 围栏栏杆 | 14 | `terrain-fences.js` |
| 窗 | 33 | `terrain-windows.js` |
| 门 | 51 | `terrain-doors.js` |
| 栅栏门 | 10 | `terrain-doors.js` |
| 地面、屋顶、檐沟 | 20 | `terrain-ground.js` |
| 楼梯、梯子、坡道 | 18 | `terrain-stairs.js` |

公用部分：`terrain-paint.js`（可拼接贴图的画笔）、`terrain-data.js`（官方名称与描述）、`terrain-redraw.js`（汇总，`terrain.js` 会跳过同名旧配方）。立体部件用家具的绘制层 `furniture-draw.js`。

## 约定

- 平面墙是一个名为 `wall` 的方块，带 `surface: 'wall'`。引擎只取 `surfaceFaces` 里的侧面和顶面贴图，自己画 0.26 m 厚、2 m 高的连续墙，所以不能做立体起伏。
- 窗带 `opening: [宽, 窗台高, 窗顶高]`（米），引擎按它在墙上开洞，+z 是室内。窗框与墙同厚，内外贴脸压住洞口。民用窗 `[0.84, 1.0, 1.72]`，橱窗和铁栏窗 `[1, 0.3, 1.95]`，彩窗 `[1, 0, 2]`（自带整块石墙）。
- 门宽 1 m、高 2 m，门扇铰链在 x = −0.43，正面朝 −z。
- 围栏沿 x 方向直通整格，两端在 x = ±0.5 相接。
- `t_gutter_drop`、`t_gutter_downspout`、`t_glass_roof`、`t_grate` 不能带 `surface`。
- `build.mjs --only` 和 `bind --only` 的 id 用逗号分隔。用空格时只会处理第一个，而且不报错。

## 门的节点

门和栅栏门拆成几个具名节点，引擎才能让门扇动起来：

| 节点 | 内容 |
|---|---|
| `door_head` | 门楣和门槛，横贯整格 |
| `door_jamb_l`、`door_jamb_r` | 左右门框；双开门相接的一侧由引擎隐藏 |
| `door_fixed` | 不随门扇动的部分：固定玻璃、钉板、报警触点、帘子 |
| `door_leaf` | 会动的门扇 |

条目里的 `door: { pivot, slide?, leaf? }`：`pivot` 是铰链的 x 坐标；`slide` 表示平移的距离，用于玻璃门；`leaf: false` 表示没有会动的门扇，开、关各用自己的模型。正面 −z 是室外，门向 +z（室内）开。有门扇的门，打开状态用关闭状态的模型，所以每扇能开的门都要有 `_c`。

玻璃墙、卷帘等带 `alongWall: true`，由引擎顺着墙的走向摆放。

## 引擎侧

Cataclysm-Vox 已支持以上节点和 `alongWall`（`src/render/doors.ts`、`map-layer.ts`）。绑定之后要在那边运行 `node tools/cubeclysm/link.mjs`，游戏才会读到新条目。
