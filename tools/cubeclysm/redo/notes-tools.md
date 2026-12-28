# tools

- 手持工具平放在 y=0 附近，握把朝 −X、工作端朝 +X；块名用 `grip` 和 `head`/`blade`/`tip`。
- 共用函数在 `redo-tools-kit.js`：`flat`（平面轮廓挤出）、`band`、`arc`、`circle`、`stick`、`lash`、`axeHead`、`pick`。
- 每个家族一个文件：blades、hafted、bars、jaws、machines、furnished、music、fire、devices、kits；都在 `redo-tools.js` 汇总。
- 点亮状态用 `redo-tools-fire.js` 的 `lit(...)`：先画熄灭时的旧配方，再加发光部件。
- 假物品（家具/机器代用）直接用 `FURNITURE_REDRAW` 的模型缩小（`redo-tools-furnished.js`）。
- 工具箱、化妆盒用 `openCase`（开盖），刀具、牙科工具、撬锁工具用 `roll`（展开的布卷）。
- `UPS_off` 与 `UPS_OFF` 只差大小写，文件名用 `UPS_off_catalog`；redo.mjs 不能单独构建它，要用 `build.mjs --only UPS_off_catalog` 再 `bind.mjs --only UPS_off_catalog`。
- 疑问：`beckoning_stone`、`calming_stone`、`escape_stone`、`unstable_rift` 官方描述只有触感，外形按名称和用途自行设计。
- 疑问：`inflatable_dragon`、`tarp_raincatcher` 的颜色（红、黄）取自官方颜色字段，描述没有写颜色。
- 手工具（锤、扳手、钳、螺丝刀、手电筒、锯、撬棍、工具组）统一在 `redo-tools-hand.js`：`loft`（按截面渐变的弯条，做羊角、钳柄、撬爪）、`grain`（顺着柄走的木纹；`woodP` 用在圆柄上会变成竹节）、`lens`（手电筒的反光碗和点亮的镜面）。
