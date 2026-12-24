# 家具重绘（已完成）

2026-12-24 完成。全部家具按重绘枪械的精细度重画，已构建并绑定到 `meshset.json`。

- 新配方 677 件：第一批 300 件，第二批 377 件。
- 另有 22 件沿用已认可的低模植物风格（`vegetation.js`：花、绿篱、盆栽、小块石头、碎石堆等）；种植箱的幼苗、成熟两种状态也在其中，箱体已换成新画的，共 24 件。
- 14 件是游戏里的隐形标记（`f_clear`、`f_no_item`、`f_fake_bench_hands`、11 个 `f_region_*`），不画。

| 文件（`tools/cubeclysm/page/`） | 内容 | 件数 |
| --- | --- | --- |
| `furniture-home.js` | 桌柜床等家居 | 45 |
| `furniture-seats.js` | 座椅 | 28 |
| `furniture-kitchen.js` | 厨卫、炉灶 | 37 |
| `furniture-store.js` | 储物、箱柜、货盘 | 42 |
| `furniture-yard.js` | 户外、招牌、罐体 | 41 |
| `furniture-play.js` | 健身、娱乐、机床 | 37 |
| `furniture-heaps.js` | 土堆、石堆、码垛 | 43 |
| `furniture-medical-redraw.js` | 医疗、实验室 | 27 |
| `furniture-power.js` | 发电机、售货机、货架、杂项 | 44 |
| `furniture-works.js` | 锻造、窑炉、压机、磨坊 | 65 |
| `furniture-shelter.js` | 帐篷、纸板、堆料、通风口 | 68 |
| `furniture-vitrified-redraw.js` | 玻璃化的人体与家具 | 48 |
| `furniture-exodii.js` | Exodii、LIXA、XEDRA 设备 | 52 |
| `furniture-wilds.js` | 野生植物、种植箱、海洋生物、残骸 | 67 |
| `furniture-nether.js` | 外星组织、真菌、冥界植物、石棺石像 | 33 |

公用部分：`furniture-draw.js`（绘制层）、`furniture-parts.js`（零件）、`furniture-data.js`（官方名称与描述）、`furniture-redraw.js`（汇总）。

## 已知情况

- 逐件核对过预览图，还没有在运行中的游戏里逐件看过。
- 少数模型略超 3000 个三角面，最多约 3800（`f_pipe_stack_tall`、`f_beaded_door` 等），用 `furniture-sizes.py` 可列出。
- 打开的柜门、箱盖和伸出的手臂会略微超出一格。

## 常用命令

```sh
npm install && npx playwright install chromium   # 换设备后第一次
node tools/cubeclysm/sheet.mjs /tmp/a.png --cols 6 --w 310 --h 310 @furniture-medical-redraw:MEDICAL   # 预览一组；--angle f|b|front|top；--bound 看已绑定的
node tools/cubeclysm/build.mjs --only f_table,f_desk     # 不要同时跑多个，它们会互相覆盖 sources/cubeclysm/index.json
npm run -s bind -- --only f_table,f_desk
python3 tools/cubeclysm/furniture-sizes.py               # 与重绘前的尺寸对比（按旋转后的包围盒算，底面读数会偏低）
```

下一项：墙、门、窗、栅栏，见 [terrain-redraw-list.zh.md](terrain-redraw-list.zh.md)。

## 绘制约定

- 单位毫米，正面朝 −Z，原点在格子中心，底面在 y=0，一格 1000×1000。沿用旧模型的占地，先核对 CDDA 官方描述和体积再画。
- 每件约 2000 个三角面以内，最多 3000。
- 图案只画在与坐标轴对齐的面上；斜面要图案时加 `wrap: true`。顶面文字用 `topText`。
- `turn` 的轮廓从外侧底部开始，向外、过边沿、再到内侧；要朝 −Z 开口时用 `within(c, { ry: Math.PI }, …)`，不要把轮廓取负。
- `within` 的 `rx` 为正时抬起 −Z 一端。`tube` 的半径数组长度必须与路径点数一致。
- 绘制层会把低于 y=0 的顶点压到地面；整件要移回格子中心时用 `furniture-redraw.js` 里的 `SHIFT`。
