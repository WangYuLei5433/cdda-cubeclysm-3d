# food

- 公用件在 `page/redo-food-kit.js`：`fd`（食物颗粒纹理）、`sp`（多色斑点）、`label` + `wrap`（包在瓶罐上的标签）、`plate`、`bowl`、`scatter`（散成一堆）、`sweep`（沿曲线变粗细的管）、`leaf`、`ribbedBody`（带棱的圆身）。
- `decal` 的画法必须写成 `[fn, {}]`，只给函数会渲染成黑色。
- 液体类物品画成装着它的瓶、罐、杯；标签只写种类词，不写官方名。
- 水果常在旁边放半个切开的，帮助辨认；种子只能按形状和颜色区分，同类种子盖住名字认不出具体植物。
- 蛋、瓶罐、内脏、肉、种子、水果、蔬菜、面点熟食各一个文件：`redo-food-{eggs,bottles,organs,meats,seeds,fruit,veg,baked}.js`；粉末和香料在 `redo-parts-spices.js`，MRE 在 `redo-wear-help-mre.js`。
- 面点 `redo-food-baked.js`：三明治用 `sandwich([[颜色, 厚度, 外扩, 种类]])` 按夹层列表生成（种类 leaf/round/wavy/drip），派用 `wedge`，砂锅菜用 `cass`，果冻用 `jelly`。
- 五种 cracklins 共用 `redo-food-organs.js` 的 `rinds`：鼓泡的粗卷，不要画成薄片。
- `nl_flesh_powerbox` 保留旧模型：官方描述就是“完美的立方体”。
- `pea_pods` 官方描述写的是切碎的羽衣甘蓝，和名字矛盾，按豆荚画。
- grass、nectar、small_plant、underbrush、camp_meal_* 是占位或虫子食物，按字面画；调试物品带光环。
- 旧配方（`common-loot-kit.js` 的 `top()`）印在顶面的字从正面看是倒的，由 `page/reading-side.js` 在烘焙前转正，配方本身不用改。
