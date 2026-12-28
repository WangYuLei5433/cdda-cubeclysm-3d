# parts

- 弹药 `redo-parts-rounds.js`：`CAL` 表是真实弹壳尺寸（壳长、底径、肩高、颈径、全长），弹头朝 +X；+P 用镀镍壳，黑火药发黑，火柴头药红漆口，复装略旧；空尖有孔，软尖露铅，穿甲黑尖。
- 金属 `redo-parts-metals.js`：chunk = 气割的厚板边角料，lump = 锻打的短方坯，scrap = 一小把碎料；钢号用漆点区分（低碳黄、中碳绿、高碳蓝、硬化深蓝、回火紫，和 gap 物品的颜色一致），粗钢带锈。
- 布料 `redo-parts-cloth.js`：`MAT`（整料）和 `PATCH`（拼布的几种颜色）两张表；厚料卷起来，薄料叠起来。官方颜色多是统一的深灰，这里按材质取色。
- 线、橡胶、泡沫、黏土在 `redo-parts-soft.js`；小件和怪弹药在 `redo-parts-small.js`；机器零件在 `redo-parts-machines.js`（射钉枪握把块名 `grip`）。
- `survnote` 的字由 `classic-reading.js` 重画，方块必须正好叫 `handwritten lines`、面叫 `poly`。
- 枪械改装 `redo-parts-gunmods.js`、口径/枪管套件 `redo-parts-retool.js`，共用零件在 `redo-parts-gunkit.js`（侧面轮廓 `sd`、管子 `tubeX`、导轨 `rail`、夹座 `clamp`）：枪口朝 +X，枪托底板朝 −X，握把块名 `grip`；折叠和展开是同一设计的两种姿态。
- 头骨 `redo-parts-skulls.js`：每种动物一张截面表（后脑到鼻尖），再加下颌、牙、角；宝石 `redo-parts-gems.js`：每种宝石一种切工和颜色。
- 牲畜护甲 `redo-parts-barding.js`：按牛、马、狗的身形立着画，里面是空的；牛马按真实大小，最长边 2.1 米（用户 2026-12-29 定），不用官方按体积算出的 600 毫米。
- 粗制武器、长杆、家具、杂件 `redo-parts-heavy.js`：武器平放，柄朝 −X、刃朝 +X，块名 `grip` / `blade` / `head` / `tip`；机器残骸 `redo-parts-wrecks.js`。
- 调料和冲剂 `redo-parts-spices.js`：调料是小碟里的一堆粉加原料，冲剂是印着图案的包装袋。
