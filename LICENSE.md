# Licences

This repository holds files under two licences. Each model's licence is also stated in its
`meshset.json` entry (`license`, `author`, `source`).

| Files | Licence |
| --- | --- |
| `models/cubeclysm/` — every Cubeclysm model (zombies, characters, candidates, hair samples), built from the recipes in `tools/cubeclysm/`; `tools/cubeclysm/faces/` (face parts); `docs/` | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), the licence of CDDA and CDDA-Tilesets. Attribution: *"Cubeclysm" by the cdda-cubeclysm-3d contributors, CC BY-SA 3.0*. |
| CDDA-derived data: `studio/public/data/cdda/`, `studio/tools/editor/names/`; and `studio/tools/classify/builtin-kinds.mjs`, whose rules are ported from cataclysm-3d | CC BY-SA 3.0, like CDDA. |
| `models/cubeclysm/animations/combat_motions.json`, from Quaternius' Universal Animation Library 1 and 2 | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| The hand meshes in `models/cubeclysm/hands.json`, from Quaternius' Universal Base Characters | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| The branch growth in `tools/cubeclysm/page/foliage.js` (`grow`), rewritten from [ez-tree](https://github.com/dgreenheck/ez-tree) | MIT, below, Copyright (c) 2024 Daniel Greenheck. |
| Code: `tools/`, the rest of `studio/`, and `.claude/skills/` | MIT, below. |

Contributions are accepted under these terms: a new model under CC BY-SA 3.0, or an outside model
under its own compatible licence (such as CC0 or CC BY) with its attribution kept. See
[CONTRIBUTING.md](CONTRIBUTING.md).

## MIT licence (code)

Copyright (c) 2026 the cdda-cubeclysm-3d contributors
Copyright (c) 2026 Wang yulei (`studio/`)
Copyright (c) 2024 Daniel Greenheck (ez-tree, in `tools/cubeclysm/page/foliage.js`)

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
associated documentation files (the "Software"), to deal in the Software without restriction,
including without limitation the rights to use, copy, modify, merge, publish, distribute,
sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or
substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT
NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT
OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
