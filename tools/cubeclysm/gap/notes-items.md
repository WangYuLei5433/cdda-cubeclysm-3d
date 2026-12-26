# items

设计决定、共用部件和已知问题，每条一行。进度不用记，用 `gap.mjs status` 看。
- 绘图工具在 `page/gap-items-kit.js`：`Kit`（box/cyl/lie/turn/lathe/path/ring/ball/plate/hull/decal/at）+ 材质函数；坐标随便用什么单位，`recipes({ id: [最长边 mm, draw] })` 会按最长边缩放并自动选贴图密度。
- `lathe` 的截面必须从外侧由下往上再翻到里侧，写反了面会朝里（看起来是空的）。`decal` 从正面（−Z）看是正的。
- 官方名称和体积在 `page/gap-items-names.js`（从目录生成，新 id 要先有一行）。
- 族文件：`gap-items-chem.js` 药品化学品燃料；`gap-items-small.js` 弹壳、钱、证件、地图、种子、诱变剂。；`gap-items-bionics.js` 生化插件（统一托盘 + 按描述画的装置，故障件用锈色托盘）。

## 后几批（2026-12-26）
- 备用零件：`gap-items-parts.js`、`gap-items-parts2.js`；枪：`gap-items-guns.js`；神器、陷阱：`gap-items-odd.js`；尸体：`gap-items-corpses.js`（衣着完整，姿势在 `POSES['gap:<id>']`）。
- 电器 `ap_*`：`parts-appliances.js`，放在 `ground` 架上（y=0）。`furnish(q, node, 'f_…')` 直接把家具配方画进零件库；`moved()` 借用零件库里已有的外观并放到地面或支架上。面数大的只有一种外观（`ANY`），损坏时不变样，名单看 `TWICE`。
- 单看零件：`node tools/cubeclysm/vehicle-sheet.mjs 输出.png --part ap_oven,ap_forge --state whole,crashed`；发布：`gap.mjs ship items vehicle_parts`。
