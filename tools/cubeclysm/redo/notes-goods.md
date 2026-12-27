# goods

- 公用函数在 `redo-goods-kit.js`：`grid`（一张图铺在多个面上，也可以给 `{ px: (u, v) => 颜色 }` 逐点上色）、`wrap`（贴着罐身的弧形标签）、`sphere`（可按方向上色的球）、`cushion`（垫子、袋子）、`art`（底色 + 一个词 + 自画图案）。标签一律用 `wrap` 贴在表面，不再立一块板。
- `res` 是最长边 96 像素的倍数，不是每毫米像素数；印花不清楚时调到 2–2.6。
- 瓶罐桶 `redo-goods-bottles.js`、盒箱 `redo-goods-boxes.js`、袋包 `redo-goods-bags.js`、家用 `redo-goods-home.js`、玩具游戏 `redo-goods-games.js`、自然物 `redo-goods-nature.js`、神器与人偶等 `redo-goods-odd.js`。
- `carton_284ml` 高 100 mm、`carton_milk` 高 250 mm，比官方给的长度（70、130）大：按官方长度装不下它的容积。
- `bodypillow` 官方说是卷起来存放的，这里画成展开的鼓枕头，否则认不出；印花只用爱心，没有画官方描述里的动漫人物。
- `rock_sock` 长 260 mm，比按体积推算的 100 mm 长：袜子要能甩，握的一头 `name` 是 `grip`。
- 六个 `nl_kipple_scrap_*` 官方没有说明用途，各画成一件不同的怪装置，按材质取色。
- 三个损坏人偶部件与 `imperfect_doll_complete` 用同一套布料颜色，能看出是同一个娃娃的零件；人偶都穿衣服。
- `tainted_marrow` 与 `tainted_marrow_human` 只差颜色，官方描述也几乎一样。
- 内部占位物品（animal、apparatus、fire、fertilizer、debug_* 等）不改；普通弹药盒认得出，也不改。
