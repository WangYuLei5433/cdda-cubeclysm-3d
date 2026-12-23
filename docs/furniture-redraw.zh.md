# 家具重绘进度（300 件）

暂停于 2026-12-23。目标：从 713 个家具模型里挑出设计最差的 300 个，按重绘枪械的精细度重做。

## 现状

- 300 件的配方都已写完，并已接入 `terrain.js`（同 id 的旧配方自动失效）。
- **还没有构建和绑定**：`models/cubeclysm/furniture/` 和 `meshset.json` 仍是旧模型，游戏里看到的也还是旧家具。
- 枪械 315 件已全部完成并绑定，不在此列。

| 文件（`tools/cubeclysm/page/`） | 内容 | 件数 | 预览 |
| --- | --- | --- | --- |
| `furniture-home.js` `HOME` | 桌柜床等家居 | 45 | 已看 |
| `furniture-seats.js` `SEATS` | 座椅 | 28 | 已看 |
| `furniture-kitchen.js` `KITCHEN` | 厨卫、炉灶 | 37 | 已看 |
| `furniture-store.js` `STORE` | 储物、箱柜、货盘 | 42 | 已看 |
| `furniture-yard.js` `YARD` | 户外、招牌、罐体 | 41 | 已看 |
| `furniture-play.js` `PLAY` | 健身、娱乐、机床 | 37 | 已看 |
| `furniture-heaps.js` `HEAPS` | 土堆、石堆、码垛 | 43 | 最后一次调整后只看了 3 件 |
| `furniture-medical-redraw.js` `MEDICAL` | 医疗、实验室 | 27 | 只看了一轮正面，问题未改 |

公用部分：`furniture-draw.js`（绘制层）、`furniture-parts.js`（柜门、把手、脚轮等零件）、`furniture-data.js`（官方名称与描述）、`furniture-redraw.js`（汇总 300 件）。

## 待修

医疗组第一轮预览看到的：

- `f_autoclave`、`f_autoclave_full`：圆形开口被一块圆盘挡住，看不到内胆、搁架和包裹，两件看起来一样。
- `f_CTscan`、`f_MRI`：扫描孔看起来像一块实心圆盘，要能看穿；CT 的发光环过亮。这几件可能是同一个原因，先查 `turn` 的轮廓方向和绘制层如何封口。
- `f_curtain`：帘子底边和顶边露出亮色锯齿。
- `f_centrifuge`：开盖后高 787，旧模型 456，盖子改为合上或压低。
- `f_anesthetic`：3150 个三角面，略超；顶板上有一个多余的黑条（显示器穿出顶板）。
- `f_dialysis`：机身上的 HEMO 字样被前面的桶挡住。
- 代码里有几处尺寸 0.1/0.2 的占位小件（`drum`、`monitor`），没有用，可以删。

土石堆：

- `f_dirtmound_tall` 顶部仍偏尖，`gravel_tall`、`pebble_tall` 也要看一下；把最上面一圈放宽。
- `f_pebble_mound_tall`（约 4000 面）、`f_pebble_mound_mid`（约 3300）、`f_rock_mound_tall`（3248）面数偏多，减少或简化石子。

其他超过 3000 面的：`f_organ` 3764，`f_stook_full` 3216，`f_pallet_cement` 3140，`f_machinery_light` 3032；`f_balthazar_server`、`f_exercise` 和玻璃冷柜减过面，还没重新量。

## 接下来的步骤

1. 修完上面的问题，再从背面和顶面各看一遍所有组，查破面。
2. 构建。**不要同时跑多个 `build.mjs`**，它们会互相覆盖 `sources/cubeclysm/index.json`；分批依次跑。
3. 绑定时只带这 300 个 id，确认 `meshset.json` 里其他条目没有变化，`faceWall` 仍在（`f_styling_station`、`f_lab_bench`、`f_fume_hood`、`f_curtain`、`f_curtain_open`）。
4. 跑尺寸对比，再进游戏看。

```sh
npm install && npx playwright install chromium   # 换设备后第一次

# 预览一组（不写入素材库）；--angle 可选 f b front top；--bound 看已绑定的旧模型
node tools/cubeclysm/sheet.mjs /tmp/medical.png --cols 6 --w 310 --h 310 @furniture-medical-redraw:MEDICAL
node tools/cubeclysm/sheet.mjs /tmp/one.png --cols 2 --w 500 --h 500 f_autoclave f_CTscan

node tools/cubeclysm/build.mjs --only f_table,f_desk
npm run -s bind -- --only f_table,f_desk

python3 tools/cubeclysm/furniture-sizes.py       # 与重绘前的尺寸对比，列出异常
```

300 个 id 就是 `tools/cubeclysm/furniture-old-sizes.json` 的键。

## 绘制约定

- 单位毫米，正面朝 −Z，原点在格子中心，底面在 y=0，一格 1000×1000。沿用旧模型的占地，先核对 CDDA 官方描述和体积再画。
- 每件约 2000 个三角面以内，最多 3000。
- 图案只画在与坐标轴对齐的面上；斜面要图案时加 `wrap: true`。顶面文字用 `topText`。
- `turn` 的轮廓从外侧底部开始，向外、过边沿、再到内侧；要朝 −Z 开口时用 `within(c, { ry: Math.PI }, …)`，不要把轮廓取负。
- `within` 的 `rx` 为正时抬起 −Z 一端。`tube` 的半径数组长度必须与路径点数一致。
