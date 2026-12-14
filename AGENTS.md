---
description: PressCraft DTP layout, prepress, serialization, and UI invariants.
---

# PressCraft Engineering Invariants

1. **Chrome Stacking & Popover Mounting**
   - Keep `#pc-pro-bar { overflow: hidden; z-index: 44 }`,
     `.pc-toolstrip { z-index: 46 }`, and `.pc-ruler-corner { z-index: 47 }` so
     `craft-edge.js` (`div.es-host`) never occludes tool strips or rulers.
   - Always mount floating DTP popovers (`.pc-dtp-pop`) directly on
     `document.body` with `position: fixed; z-index: 2147483020` so they are
     never clipped by ribbon/desk overflow.
   - In dark-surface modals (e.g., `#pc-sep-ov`), explicitly set light button
     text/border colors rather than relying on light-theme `.pc-pro-btn` defaults.

2. **Zoom-Independent Readouts & Resize Safety**
   - Compute document/page dimensions from `PC.doc.panels[PC.cur]` (`p.w`, `p.h`
     in mm), never from zoomed `<canvas id="c">` pixel dimensions.
   - Debounce `fitZoom()` inside `requestAnimationFrame` to prevent
     `ResizeObserver loop completed with undelivered notifications.` warnings.

3. **Multi-Size Paper, Serialization & Prepress**
   - Always fall back `PAPER[d.paper]`, `BCARD[d.paper]`, `DISC[d.paper]`, and
     `ENVELOPE[d.paper]` to `.Letter` so `Legal`, `Tabloid`, and `Broadsheet`
     never throw in `panelsFor()` or `output.js`.
   - Register every custom Fabric object property (`wrap`, `wrapMode`,
     `wrapMargin`, `boxTag`, etc.) in `PROPS` inside `js/core.js` so it
     survives panel switches, undo/redo, and save/load.
   - Route all raster print/export sheets through
     `window.PressCraftPrepress.processSheets(out, PC.doc)` and force raster
     output when `colorMode !== 'color'` or `pressMarks` is enabled so B&W,
     4-color CMYK separations, and 4-edge calibration marks match preview 1:1.
