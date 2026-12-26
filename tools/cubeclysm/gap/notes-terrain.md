# terrain 线笔记（一条一行）

## 约定（帮忙的也要遵守）
- 配方 `{ id, build(p), dir: 'terrain', ppm: 192, preciseBounds: true, batchByMaterial: true }`；没有 `dir`/`group` 会进错目录。
- `furniture-draw.js` 的单位是毫米，地面 y=0，正面 −Z；`put` 会把 y<0 的部分压平到地面，楼梯井等要先设 `p.below = true`。
- 引擎在每个有模型的地形下面都会再画一层地面（y≈0），所以坑、墓、井口不能往地下画：画成高出地面的土圈加一块近黑的“洞”片。只有 `t_stairs_down` 一类带 GOES_DOWN 的会打开下方地面。
- 普通独立物件（机器、井、方尖碑）**不要**写 `surface`、`opening`、`door`、`alongWall`；写了会被当成墙或窗拉伸。
- 读卡器、电梯按钮、对讲机嵌在墙里（不透明、不可通行）：画一段 260 mm 厚的墙，两面都装设备，写 `alongWall: true`（`gap-terrain-controls.js` 的 `stub`、`reader`、`both`）。
- `surface: 'wall'|'floor'|'roof'` + `atlasScale: 1` 只用于一块方盒的贴图模型（`wallOf`、`tileOf`）；半墙、柱子等整体模型写 `surface: 'wall'`，不写 atlasScale；玻璃墙和成排的薄墙加 `alongWall: true`。
- 窗 `opening` [宽, 窗台, 上沿]：住宅 [.84,1,1.72]，店面 [1,.3,1.95]，整格 [1,0,2]；+z 是室内。
- 门的节点 `door_head`、`door_jamb_l/_r`、`door_fixed`、`door_leaf`；`door:{pivot:-.43, slide?:-.4, leaf?:false}`；开着的门在引擎里借用关着的门扇，所以 `_c`、`_o` 要成对；没有门扇的写 `leaf:false`。
- 围栏沿 x 方向画一格长，不写 `surface`、`alongWall`，引擎按旗标 AUTO_WALL_SYMBOL + THIN_OBSTACLE 识别并转向；只有 THIN_OBSTACLE 的（护栏、铁丝桩）不会被识别，写 `alongWall: true`。
- 楼梯朝 −Z 上升。id 含 tree/bush/rock 的模型会被引擎随机转向。
- 不能给露天（open_air、NO_FLOOR）画模型，会凭空多一块地板。
- 用黑玻璃做的（vitrified）：画之前设 `p.blackGlass = true`，或画完调用 `vitrify(p)`。

## 可复用的函数
- `gap-terrain-fx.js`：`take(p,id,build,正则)` 从现成模型取部件；`coat(p,色,中间亮度,挑选)` 刷漆；`recolour`、`vitrify`、`without`、`glowing`、`metallic`。删部件后必须经过 `rehome`（`take`/`without` 已带）。
- `gap-terrain-pictures.js`：地面贴图 `tiles, linoleum, boards, carpet, slabs, bricks, rock, soil, sand, chips, moss, water, ice, lava, tread, plate…`。
- `gap-terrain-ground.js`：`tile(id, surface, top, edge, extra, o)`、`lamp`、`meadow`。
- `gap-terrain-walls.js`：`dress(现成墙id,{map,over,top})` 改色加画、`barkFace`、`daylight`、`mottleW`。
- `gap-terrain-doors.js`：`lens(c,x0,x1,y0,y1)` 灯塔透镜。
- `gap-terrain-plantkit.js`：从 vegetation.js 抄出的植物部件（那边没有导出），种子用 `p.seed ?? p.id`。

## 已知情况
- 铁轨：无后缀和 `_v` 沿 z，`_h` 和小轨沿 x，`_d/_d1` 是 “/”，`_d2` 是 “\”。
- 带灯的地面 `*_olight`：灯画在 2 m 高的天花板位置。
- 三层、四层、钢化、塑料窗靠窗框颜色、层数和角上的圆点数区分；加固款外层玻璃有钢丝网和铁角。
- 单件三角面控制在 4000 以内。成排的小灯、仪表用贴图；`b:0` 的方盒 12 面，带倒角约 44 面；瓷绝缘子每片只用两个截面。
- `turn` 的截面要沿轴从小到大写，倒着写会里外翻面（看起来像缺了几块扇形）。
- 坑、窝、墓：`gap-terrain-pits.js` 的 `crater`、`pool`。机器：`gap-terrain-machines.js`。半墙、射击孔、护栏：`gap-terrain-runs.js`。
- `t_skylight_frame` 带 NO_FLOOR，但它有实体木框，所以画了；引擎会在框下补一块地面，看不到下层。
- 只差大小写的 id（`t_wall_p` 紫、`t_wall_P` 粉）在 macOS 上会写进同一个文件：粉色的配方用 `id: …_pink, ids: [原 id]`。旧的 `t_wall_p`/`t_wall_P` 仍有这个问题。
