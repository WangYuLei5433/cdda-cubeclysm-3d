# wear

- 族文件：`redo-wear-{hardhats,jewelry,carry,bags,heads,face,feet,cloth}.js`，由 `redo-wear.js` 汇总；帮其他组画的在 `redo-wear-help-*.js`（MRE 主食、变异手臂和大腿）。
- 软的东西用 `redo-wear-kit.js`：`skin`（任意曲面）、`soft`（圆鼓的软体）、`hose`（布管、皮管）、`cloth`（有厚度的布面）、`strap`（带子）、`smooth`/`arc`（曲线点）。毛皮和树皮贴图在 `redo-wear-paint.js`。
- `borrow(id, extra, drop)` 借用 gap-armor 已画的护甲，单位是米；`drop` 按名字去掉小件（如铆钉），用来把面数压到 3000 以内。同一个配方里不要混用厘米和米。
- 成对的护具左右并排放地上；围巾分三种状态：绕好的、`_loose` 摊开的、`_headwrap` 包头的，`long` 多绕一圈。
- MRE 主食共用一个剪开的包装袋，靠里面的菜区分；新菜在 `DISH` 表里加一行。
- 存疑：Foodperson 面具官方描述没写样子，画成汉堡头吉祥物；`military_vis_aug_system` 与开启版同形、只是不发光；`helmet_eod` 沿用 `helmet_eod_on`；目录里带 * 的尺寸不可靠，改用现实长度；`xl_/xs_wetsuit_spring` 没标记，仍是旧画法。
