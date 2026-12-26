# armor

设计决定、共用部件和已知问题，每条一行。进度不用记，用 `gap.mjs status` 看。

- 数据：`page/gap-armor-data.js` 是一次性从目录导出的 [id, 英文名, 中文名, 体积, 描述]，不用整份读。
- 配方：`gap-armor-<族>.js` 里的行 `[匹配去尺码 id 的正则, 最长边（米）, draw(p, id, m)]`，在 `gap-armor.js` 的 ROWS 汇总；先匹配先用。新增一族＝新增行。
- 尺码：`gap-armor.js` 的 `unsized()` 去掉 xl/xs；xl 长 +9%、xs −9%，宽度再 ±5%。
- 形体＝曲面 × 样式：`gap-armor-kit.js` 出曲面（limb、torso、dome、sub、ripple），`gap-armor-style.js` 的 `dress()` 往曲面上铺材质（plate、mail、scale、splint、brigandine、quilt、sewn、tire、scrap、sheet、carpet、card、fur、polymer、exo）。
- 钢材等级看颜色和配件：lc 灰黄带锈点+黄褐皮带，mc 亮灰+深棕，hc 青灰+铜铆钉+藏青，ch 黑灰+古铜+暗红衬，qt 灰紫+白铆钉+酒红。
- Hub 01（robofac_*）五种配色在 `gap-armor-limbs.js` 的 HUB；战斗外骨骼轻/中/重在 EXO。
- 整套防护服、连体衣和变异皮肤都平铺成全长（约 1.35–1.45 m），没有用目录里“折叠后 600 mm”的长度。
- 身体变异（`integrated_*`）画成平铺的皮壳：`gap-armor-torso.js` 的 `outfit()` 出人形曲面，`gap-armor-extras.js` 铺鳞、毛、树皮、几丁质；爪、角、牙单独画，不带身体。
- 手套 `gloves()`、靴 `boots()`、插板 `ballistic()`/`migo()` 在 `gap-armor-extras.js`；头部在 `gap-armor-heads.js`。
- 帮 items 线画的在 `gap-armor-help-*.js`：running（轮、车架、船壳、装甲板、座椅）、cabin（灯、喇叭、操纵、车载设备、货架）、power（发动机、电机、太阳能、农具）、stores（弹药箱、桶、袋、罐）、odd；都用 `gap-items-kit.js` 的 `recipes`，单位毫米。
- 已知偏重（超过 3000 三角面）：v12_diesel、v12_combustion、v8_diesel、i6_diesel_multifuel、三个 turbine_engine、bulk_liquid_tank、gloves_plate。
- 已知瑕疵：helmet_sci_fi 的月牙观察缝偏细。
