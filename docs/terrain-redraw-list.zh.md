# 墙体门窗重绘对象表

2026-12-24 整理，当天已全部重绘，结果见 [terrain-redraw.zh.md](terrain-redraw.zh.md)；下面的「现状」是重绘前的情况。「格数」和「出现率」来自 [census](census.zh.md) 的地图抽样统计，格数越多，玩家越常看到。「现状」是现有模型的三角面数，「缺」表示目前没有专用模型。

## 墙体（56 种：重绘 55，新做 1）

### 混凝土墙（12 种，93283 格）

| id | 名称 | 格数 | 出现率 | 现状 |
|---|---|---:|---:|---|
| `t_concrete_wall` | 混凝土墙 | 54858 | 58% | 12 面 |
| `t_strconc_wall_w` | 白色强化混凝土墙 | 11427 | 24% | 12 面 |
| `t_concrete_wall_w` | 白色混凝土墙 | 8893 | 31% | 12 面 |
| `t_sconc_wall_w` | 白色简易混凝土墙 | 4506 | 19% | 12 面 |
| `t_concrete_wall_gray` | 灰色混凝土墙 | 4161 | 24% | 12 面 |
| `t_strconc_wall_gray` | 灰色强化混凝土墙 | 3318 | 14% | 12 面 |
| `t_sconc_wall_gray` | 灰色简易混凝土墙 | 2259 | 12% | 12 面 |
| `t_strconc_wall` | 强化混凝土墙 | 2043 | 11% | 12 面 |
| `t_sconc_wall` | 简易混凝土墙 | 1493 | 8% | 12 面 |
| `t_strconc_wall_b` | 蓝色强化混凝土墙 | 210 | 0% | 12 面 |
| `t_strconc_wall_orange` | 橙色强化混凝土墙 | 104 | 0% | 12 面 |
| `t_strconc_wall_black` | 黑色强化混凝土墙 | 11 | 0% | 12 面 |

### 粉刷墙（各色）（13 种，44754 格）

| id | 名称 | 格数 | 出现率 | 现状 |
|---|---|---:|---:|---|
| `t_wall_w` | 白色的墙 | 18648 | 50% | 12 面 |
| `t_wall_gray` | 灰色墙壁 | 6420 | 33% | 12 面 |
| `t_wall_g` | 绿色的墙 | 4804 | 26% | 12 面 |
| `t_wall_y` | 黄色的墙 | 2668 | 24% | 12 面 |
| `t_wall_b` | 蓝色的墙 | 2510 | 26% | 12 面 |
| `t_wall_black` | 黑色的墙 | 2147 | 17% | 12 面 |
| `t_wall_brown` | 棕色的墙 | 1937 | 18% | 12 面 |
| `t_wall_r` | 红色的墙 | 1744 | 17% | 12 面 |
| `t_wall_orange` | 橙色的墙 | 1565 | 17% | 12 面 |
| `t_wall` | 墙 | 968 | 6% | 12 面 |
| `t_wall_P` | 粉色的墙 | 569 | 6% | 12 面 |
| `t_wall_p` | 紫色的墙 | 481 | 3% | 12 面 |
| `t_wall_cyan` | 青色的墙 | 293 | 3% | 12 面 |

### 异常墙（黑玻璃、血肉、真菌）（3 种，25577 格）

| id | 名称 | 格数 | 出现率 | 现状 |
|---|---|---:|---:|---|
| `t_nether_glass_wall` | 黑玻璃 | 23791 | 4% | 12 面 |
| `t_concrete_wall_flesh` | 血肉覆盖的墙 | 1748 | 2% | 396 面 |
| `t_fungus_wall` | 真菌墙 | 38 | 0% | 192 面 |

### 砖、石、土墙（7 种，16554 格）

| id | 名称 | 格数 | 出现率 | 现状 |
|---|---|---:|---:|---|
| `t_brick_wall` | 砖墙 | 14914 | 43% | 12 面 |
| `t_rock_wall` | 石墙 | 1287 | 3% | 12 面 |
| `t_wall_dirt` | 光滑泥墙 | 171 | 1% | 12 面 |
| `t_rock_red` | 红色石块 | 100 | 2% | 12 面 |
| `t_rock_blue` | 蓝色石块 | 60 | 2% | 12 面 |
| `t_rock_green` | 绿色石块 | 20 | 2% | 12 面 |
| `t_soil` | 实心土 | 2 | 1% | 12 面 |

### 木墙、原木墙、纸墙（7 种，5687 格）

| id | 名称 | 格数 | 出现率 | 现状 |
|---|---|---:|---:|---|
| `t_wall_wood` | 木墙 | 4191 | 32% | 12 面 |
| `t_wall_log` | 原木墙 | 854 | 9% | 12 面 |
| `t_paper` | 纸墙 | 522 | 3% | 12 面 |
| `t_palisade` | 篱笆墙 | 49 | 0% | 396 面 |
| `t_wall_wood_chipped` | 木墙（缺口） | 48 | 2% | 12 面 |
| `t_palisade_embrasure` | 篱笆墙（射击孔） | 12 | 0% | 456 面 |
| `t_embrasure_log` | 原木墙（射击孔） | 11 | 0% | 72 面 |

### 玻璃墙（6 种，5270 格）

| id | 名称 | 格数 | 出现率 | 现状 |
|---|---|---:|---:|---|
| `t_wall_glass` | 玻璃墙 | 2687 | 47% | 60 面 |
| `t_laminated_glass` | 夹层玻璃墙 | 1153 | 12% | 60 面 |
| `t_reinforced_glass_lab` | 强化玻璃 | 624 | 3% | 60 面 |
| `t_wall_glass_lab` | 玻璃墙 | 463 | 2% | 60 面 |
| `t_wall_glass_alarm` | 玻璃墙 | 250 | 8% | 84 面 |
| `t_reinforced_glass` | 强化玻璃 | 93 | 4% | 60 面 |

### 金属墙（4 种，962 格）

| id | 名称 | 格数 | 出现率 | 现状 |
|---|---|---:|---:|---|
| `t_wall_metal` | 金属墙 | 387 | 6% | 12 面 |
| `t_wall_metal_corrugated` | 波纹钢板墙 | 354 | 6% | 12 面 |
| `t_scrap_wall` | 简易金属墙 | 201 | 3% | 12 面 |
| `t_junk_wall` | 废旧金属墙 | 20 | 1% | 12 面 |

### 柱与支撑（4 种，388 格）

| id | 名称 | 格数 | 出现率 | 现状 |
|---|---|---:|---:|---|
| `t_column` | 支柱 | 200 | 20% | 12 面 |
| `t_support_l` | 大型金属支撑梁 | 95 | 1% | 48 面 |
| `t_bollard` | 路桩 | 85 | 5% | 缺 |
| `t_little_column` | 矮柱 | 8 | 1% | 12 面 |

## 门（55 种：重绘 15，新做 40）

### 木门（19 种，8142 格）

| id | 名称 | 格数 | 出现率 | 现状 |
|---|---|---:|---:|---|
| `t_door_c` | 木门（关） | 3272 | 61% | 72 面 |
| `t_door_o` | 木门（开） | 2074 | 54% | 72 面 |
| `t_door_locked_interior` | 木门（关） | 673 | 46% | 96 面 |
| `t_door_locked` | 木门（关） | 471 | 46% | 96 面 |
| `t_door_frame` | 空门框 | 415 | 40% | 48 面 |
| `t_door_b` | 木门（损坏） | 382 | 39% | 180 面 |
| `t_door_locked_alarm` | 木门（关） | 193 | 33% | 120 面 |
| `t_door_elocked` | 带电子锁的木门（关） | 179 | 32% | 120 面 |
| `t_door_locked_peep` | 木门（关） | 146 | 30% | 120 面 |
| `t_door_elocked_alarm` | 木门（关） | 112 | 27% | 缺 |
| `t_door_elocked_peep` | 木门（关） | 112 | 27% | 缺 |
| `t_door_boarded` | 门（木板封死） | 63 | 8% | 缺 |
| `t_door_lab_c` | 木门（关） | 18 | 2% | 缺 |
| `t_door_b_peep` | 猫眼木门（损坏） | 15 | 5% | 缺 |
| `t_door_boarded_damaged` | 门（木板封死）（损坏） | 11 | 4% | 缺 |
| `t_door_green_c` | 木门（关） | 2 | 1% | 缺 |
| `t_door_o_peep` | 猫眼木门（开） | 2 | 1% | 缺 |
| `t_door_boarded_damaged_peep` | 猫眼门（木板封死）（损坏） | 1 | 0% | 缺 |
| `t_door_c_peep` | 猫眼木门（关） | 1 | 0% | 缺 |

### 玻璃门（8 种，1745 格）

| id | 名称 | 格数 | 出现率 | 现状 |
|---|---|---:|---:|---|
| `t_door_glass_frosted_lab_c` | 毛玻璃门（关） | 772 | 4% | 168 面 |
| `t_door_glass_c` | 玻璃门（关） | 625 | 44% | 168 面 |
| `t_laminated_door_glass_c` | 夹层玻璃门（关） | 114 | 10% | 缺 |
| `t_reinforced_door_glass_c` | 强化玻璃门（关） | 88 | 12% | 缺 |
| `t_screen_door_c` | 纱门（关） | 83 | 20% | 缺 |
| `t_door_glass_lab_c` | 玻璃门（关） | 53 | 2% | 缺 |
| `t_door_glass_frosted_c` | 毛玻璃门（关） | 7 | 1% | 缺 |
| `t_door_glass_o` | 玻璃门（开） | 3 | 1% | 缺 |

### 金属门、栏杆门（13 种，1535 格）

| id | 名称 | 格数 | 出现率 | 现状 |
|---|---|---:|---:|---|
| `t_door_metal_locked` | 金属门（关） | 1081 | 40% | 96 面 |
| `t_door_metal_pickable` | 金属门（关） | 188 | 11% | 120 面 |
| `t_door_metal_c` | 金属门（关） | 173 | 16% | 120 面 |
| `t_door_bar_locked` | 栏杆门（关） | 27 | 4% | 缺 |
| `t_door_metal_corrugated_c` | 金属卷帘门（关） | 19 | 4% | 缺 |
| `t_door_metal_c_peep` | 猫眼金属门（关） | 17 | 2% | 缺 |
| `t_door_metal_o` | 金属门（开） | 13 | 3% | 缺 |
| `t_door_bar_c` | 栏杆门（关） | 8 | 2% | 缺 |
| `t_door_bar_o` | 栏杆门（开） | 4 | 2% | 缺 |
| `t_door_metal_corrugated_o` | 金属卷帘门（开） | 2 | 0% | 缺 |
| `t_door_metal_elocked` | 电子锁金属门 | 1 | 0% | 缺 |
| `t_door_metal_interior_locked` | 金属门（关） | 1 | 0% | 缺 |
| `t_secretdoor_metal_c` | 金属墙 | 1 | 0% | 缺 |

### 大门与栅栏门（9 种，541 格）

| id | 名称 | 格数 | 出现率 | 现状 |
|---|---|---:|---:|---|
| `t_chaingate_c` | 铁丝大门（关） | 288 | 28% | 108 面 |
| `t_fencegate_c` | 木制大门（关） | 73 | 7% | 缺 |
| `t_privacy_fencegate_c` | 木制隐私大门（关） | 53 | 16% | 缺 |
| `f_counter_gate_c` | 柜台门（关） | 49 | 14% | 缺 |
| `t_gate_metal_c` | 金属门（关） | 31 | 3% | 缺 |
| `t_chaingate_o` | 铁丝大门（开） | 21 | 3% | 缺 |
| `t_splitrail_fencegate_c` | 木制分离式围栏门（关） | 14 | 3% | 缺 |
| `t_retractable_gate_l` | 卷帘门（锁） | 9 | 0% | 缺 |
| `t_chickenwire_gate_c` | 铁丝网大门（关） | 3 | 1% | 缺 |

### 帘门（帆布、珠帘、门帘）（6 种，104 格）

| id | 名称 | 格数 | 出现率 | 现状 |
|---|---|---:|---:|---|
| `f_beaded_door` | 珠帘 | 43 | 11% | 缺 |
| `t_door_curtain_c` | 门帘（关） | 23 | 3% | 缺 |
| `f_canvas_door_o` | 帆布门帘（开） | 16 | 2% | 缺 |
| `f_large_canvas_door` | 帆布门帘 | 12 | 1% | 缺 |
| `f_canvas_door` | 帆布门帘 | 7 | 1% | 缺 |
| `f_large_canvas_door_o` | 帆布门帘（开） | 3 | 0% | 缺 |

## 窗（36 种：重绘 19，新做 17）

### 住宅窗（带帘、无帘、双层）（12 种，8588 格）

| id | 名称 | 格数 | 出现率 | 现状 |
|---|---|---:|---:|---|
| `t_window_domestic` | 带帘窗 | 3537 | 52% | 240 面 |
| `t_curtains` | 带帘窗（拉上窗帘） | 1875 | 52% | 216 面 |
| `t_window_domestic_alarm` | 带帘窗 | 1102 | 39% | 264 面 |
| `t_curtains_alarm` | 带帘窗（拉上窗帘） | 624 | 38% | 240 面 |
| `t_window_no_curtains` | 无帘窗 | 450 | 39% | 180 面 |
| `t_window_open` | 带帘窗（开） | 336 | 40% | 240 面 |
| `t_window_no_curtains_open` | 无帘窗（开） | 308 | 42% | 180 面 |
| `t_window_no_curtains_open_alarm` | 无帘窗（开） | 113 | 25% | 204 面 |
| `t_window_no_curtains_alarm` | 无帘窗 | 109 | 24% | 204 面 |
| `t_window_open_alarm` | 带帘窗（开） | 99 | 21% | 264 面 |
| `t_double_pane_glass_with_curtain_open_window_closed` | 带帘双层玻璃窗 | 22 | 0% | 缺 |
| `t_double_pane_glass_with_curtain` | 双层玻璃窗（拉上窗帘） | 13 | 0% | 缺 |

### 普通大窗（2 种，1606 格）

| id | 名称 | 格数 | 出现率 | 现状 |
|---|---|---:|---:|---|
| `t_window` | 窗户 | 1472 | 33% | 60 面 |
| `t_window_alarm` | 窗户 | 134 | 8% | 84 面 |

### 破窗与空窗框（3 种，1273 格）

| id | 名称 | 格数 | 出现率 | 现状 |
|---|---|---:|---:|---|
| `t_window_frame` | 窗框 | 759 | 52% | 336 面 |
| `t_window_empty` | 空窗框 | 498 | 42% | 48 面 |
| `t_window_empty_no_roof` | 空窗框 | 16 | 1% | 缺 |

### 百叶与卷帘窗（3 种，361 格）

| id | 名称 | 格数 | 出现率 | 现状 |
|---|---|---:|---:|---|
| `t_reinforced_glass_shutter_open` | 强化玻璃百叶窗（开） | 240 | 8% | 96 面 |
| `t_reinforced_glass_shutter` | 强化玻璃百叶窗（关） | 111 | 8% | 缺 |
| `t_metal_ventilation_shutter` | 通风百叶窗 | 10 | 0% | 缺 |

### 封窗（木板、强化板、胶带）（8 种，314 格）

| id | 名称 | 格数 | 出现率 | 现状 |
|---|---|---:|---:|---|
| `t_window_boarded` | 窗户（木板封死） | 147 | 9% | 缺 |
| `t_window_boarded_noglass` | 窗户（木板封死） | 52 | 6% | 缺 |
| `t_window_domestic_taped` | 窗户（胶带封死） | 40 | 3% | 420 面 |
| `t_window_reinforced` | 窗户（强化板封死） | 35 | 4% | 缺 |
| `t_window_taped` | 窗户（胶带封死） | 27 | 1% | 504 面 |
| `t_window_reinforced_noglass` | 窗户（强化板封死） | 13 | 3% | 缺 |
| `t_window_no_curtains_taped` | taped window | 0 | — | 360 面 |
| `t_window_alarm_taped` | taped window | 0 | — | 528 面 |

### 铁条窗（5 种，152 格）

| id | 名称 | 格数 | 出现率 | 现状 |
|---|---|---:|---:|---|
| `t_window_bars_alarm` | 铁条窗 | 63 | 2% | 缺 |
| `t_window_bars_curtains` | 带帘铁条窗 | 42 | 3% | 缺 |
| `t_window_bars_domestic` | 带帘铁条窗 | 34 | 3% | 缺 |
| `t_window_bars` | 铁条窗 | 11 | 2% | 缺 |
| `t_window_bars_noglass` | 铁条窗框 | 2 | 1% | 缺 |

### 镶花玻璃窗（3 种，120 格）

| id | 名称 | 格数 | 出现率 | 现状 |
|---|---|---:|---:|---|
| `t_window_stained_blue` | 镶花玻璃窗 | 44 | 2% | 缺 |
| `t_window_stained_red` | 镶花玻璃窗石墙 | 41 | 1% | 缺 |
| `t_window_stained_green` | 镶花玻璃窗石墙 | 35 | 1% | 缺 |

## 围栏与栏杆（14 种：重绘 7，新做 7）

### 围栏与栏杆（14 种，21895 格）

| id | 名称 | 格数 | 出现率 | 现状 |
|---|---|---:|---:|---|
| `t_chainfence` | 勾花围栏 | 9086 | 42% | 36 面 |
| `t_privacy_fence` | 木制隐私围栏 | 2777 | 23% | 48 面 |
| `t_concrete_railing` | 混凝土栏杆 | 2550 | 8% | 84 面 |
| `t_railing` | 栏杆 | 2160 | 30% | 108 面 |
| `t_fence` | 尖桩围栏 | 1493 | 13% | 168 面 |
| `t_metal_railing` | 金属栏杆 | 1355 | 21% | 144 面 |
| `t_splitrail_fence` | 分离式围栏 | 1223 | 10% | 48 面 |
| `t_glass_railing` | 玻璃栏杆 | 597 | 5% | 缺 |
| `t_fence_barbed` | 带刺铁丝网 | 235 | 2% | 缺 |
| `t_fence_post` | 围栏桩 | 201 | 29% | 缺 |
| `t_fence_rope` | 绳索围栏 | 147 | 6% | 缺 |
| `t_chickenwire_fence` | 铁丝网围栏 | 38 | 1% | 缺 |
| `t_fence_metal` | 金属栅栏 | 22 | 2% | 缺 |
| `t_chainfence_posts` | 金属桩 | 11 | 4% | 缺 |

## 暂不列入（已有模型，等你决定）

- 地面（14 种）：草丛 `t_grass`、路面 `t_pavement`、林地地面 `t_forestfloor`、枯草 `t_grass_dead`、泥土地 `t_dirt`、人行道 `t_sidewalk`、地板 `t_floor`、黑玻璃 `t_nether_glass_floor`、混凝土地板 `t_thconc_floor`、流动深水 `t_water_moving_dp`、长草 `t_grass_long`、雨水槽 `t_gutter`、黄线路面 `t_pavement_y`、混凝土 `t_concrete`
- 屋顶（3 种）：木瓦屋顶 `t_shingle_flat_roof`、屋顶平台 `t_flat_roof`、天窗 `t_glass_roof`
- 楼梯、梯子、坡道、雨水管（19 种）：落水管口 `t_gutter_drop`、落水管 `t_gutter_downspout`、金属栅格 `t_grate`、楼梯 `t_stairs_up`、楼梯 `t_stairs_down`、向上斜坡（顶部） `t_ramp_up_high`、向上斜坡（底部） `t_ramp_up_low`、梯子 `t_ladder_up`、向上土坡（顶部） `t_earth_ramp_up_high`、梯子 `t_ladder_down`、向上土坡（底部） `t_earth_ramp_up_low`、向上混凝土坡（顶部） `t_concrete_ramp_up_high`、向上混凝土坡（底部） `t_concrete_ramp_up_low`、梯子 `t_ladder_up_down`、楼梯 `t_stairs_down_no_roof`、向上斜轨（顶部） `t_railroad_ramp_up_high`、向上斜轨（底部） `t_railroad_ramp_up_low`、向上人行道（顶部） `t_sidewalk_ramp_up_high`、向上人行道（底部） `t_sidewalk_ramp_up_low`
- 树木与灌木（16 种）：已是认可的低模植物风格，不动。
