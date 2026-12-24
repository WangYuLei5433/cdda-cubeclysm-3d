# 墙体门窗等地形重绘

2026-12-24 完成。[对象表](terrain-redraw-list.zh.md) 里的 `t_` 地形全部重画并绑定，连同原先没算在内的地面、屋顶、楼梯、梯子和坡道，共 193 个模型。表中 6 个 `f_` 条目（帆布门帘、珠帘、柜台门）已随家具重画；16 种树木灌木保持低模植物风格，没有改动。

| 部分 | 数量 | 源文件（`tools/cubeclysm/page/`） |
|---|---:|---|
| 平面墙（只提供贴图） | 44 | `terrain-walls.js` |
| 玻璃墙、木桩墙、立柱、卷帘等整件墙 | 16 | `terrain-fences.js` |
| 围栏栏杆 | 14 | `terrain-fences.js` |
| 窗 | 33 | `terrain-windows.js` |
| 门 | 40 | `terrain-doors.js` |
| 栅栏门 | 8 | `terrain-doors.js` |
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

## 引擎侧尚未支持

以下在 Cataclysm-Vox 里，不在本仓库：

- 游戏不使用门的模型，门仍画成单色门板。
- 玻璃墙、卷帘墙不随墙的走向转动，南北走向时方向不对。
