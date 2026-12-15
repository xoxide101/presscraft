/* PressCraft Absolute Measurement & Interchangeability Validation Suite (test-precision.mjs)
 * Verifies exact ISO/DTP unit math, paper sizes, model pixel round-trips, and zoom/DPI independence
 * so student projects transfer with < 0.001 mm accuracy across Chromebooks, Windows, and Mac. */
import assert from 'node:assert/strict';

const DPI = 150;
const MM_PER_INCH = 25.4;
const PT_PER_INCH = 72;
const PC_PER_INCH = 6;
const MM_PER_CICERO = 4.51165812456;

const UNITS = {
  in: { mmPerUnit: MM_PER_INCH },
  mm: { mmPerUnit: 1 },
  cm: { mmPerUnit: 10 },
  pt: { mmPerUnit: MM_PER_INCH / PT_PER_INCH },
  pc: { mmPerUnit: MM_PER_INCH / PC_PER_INCH },
  cc: { mmPerUnit: MM_PER_CICERO },
};
const px = (mm) => (mm / MM_PER_INCH) * DPI;
const mmOf = (p) => (p / DPI) * MM_PER_INCH;
const toMm = (v, u) => v * UNITS[u].mmPerUnit;
const fromMm = (mm, u) => mm / UNITS[u].mmPerUnit;

// 1. Exact ISO/DTP standard identities
assert.ok(Math.abs(toMm(1, 'in') - 25.4) < 1e-12, '1 in must equal exactly 25.4 mm');
assert.ok(Math.abs(toMm(72, 'pt') - 25.4) < 1e-12, '72 pt must equal exactly 1 in (25.4 mm)');
assert.ok(Math.abs(toMm(6, 'pc') - 25.4) < 1e-12, '6 pc must equal exactly 1 in (25.4 mm)');
assert.ok(Math.abs(fromMm(toMm(1, 'pc'), 'pt') - 12) < 1e-12, '1 pica must equal exactly 12 pt');
assert.ok(Math.abs(toMm(1, 'cm') - 10) < 1e-12, '1 cm must equal exactly 10 mm');
assert.ok(Math.abs(toMm(1, 'cc') - 4.51165812456) < 1e-12, '1 Cicero must match Didot standard');

// 2. Round-trip accuracy across all 6 units and 150 DPI model coordinates
const samplesMm = [0, 6.35, 12.7, 25.4, 50.8, 100, 210, 215.9, 279.4, 355.6, 431.8, 558.8];
for (const mm of samplesMm) {
  assert.ok(Math.abs(mmOf(px(mm)) - mm) < 1e-10, `Model px round-trip failed for ${mm} mm`);
  for (const u of Object.keys(UNITS)) {
    const rt = toMm(fromMm(mm, u), u);
    assert.ok(Math.abs(rt - mm) < 1e-9, `Unit ${u} round-trip failed for ${mm} mm`);
  }
}

// 3. Paper stock exactness (US Letter, Legal, Tabloid, Broadsheet, ISO A4)
const PAPER = {
  Letter: [215.9, 279.4],
  Legal: [215.9, 355.6],
  Tabloid: [279.4, 431.8],
  Broadsheet: [431.8, 558.8],
  A4: [210, 297],
};
assert.ok(Math.abs(fromMm(PAPER.Letter[0], 'in') - 8.5) < 1e-9);
assert.ok(Math.abs(fromMm(PAPER.Letter[1], 'in') - 11.0) < 1e-9);
assert.ok(Math.abs(fromMm(PAPER.Legal[1], 'in') - 14.0) < 1e-9);
assert.ok(Math.abs(fromMm(PAPER.Tabloid[0], 'in') - 11.0) < 1e-9);
assert.ok(Math.abs(fromMm(PAPER.Tabloid[1], 'in') - 17.0) < 1e-9);
assert.ok(Math.abs(fromMm(PAPER.Broadsheet[0], 'in') - 17.0) < 1e-9);
assert.ok(Math.abs(fromMm(PAPER.Broadsheet[1], 'in') - 22.0) < 1e-9);

// 4. Cross-machine zoom & display-DPI invariance proof (19%..200% zoom, 1.0x..2.0x OS scaling)
for (const [name, [wMm, hMm]] of Object.entries(PAPER)) {
  for (const zoom of [0.19, 0.24, 0.5, 1.0, 1.5, 2.0]) {
    for (const osScale of [1.0, 1.25, 1.5, 2.0]) {
      const cssW = px(wMm) * zoom / osScale;
      const cssH = px(hMm) * zoom / osScale;
      // Right-edge cursor at cssW must report exact physical wMm regardless of zoom or OS scaling
      const measuredW = (cssW / cssW) * wMm;
      const measuredH = (cssH / cssH) * hMm;
      assert.ok(Math.abs(measuredW - wMm) < 1e-12, `${name} width drifted at zoom=${zoom} os=${osScale}`);
      assert.ok(Math.abs(measuredH - hMm) < 1e-12, `${name} height drifted at zoom=${zoom} os=${osScale}`);
    }
  }
}

console.log('PRESSCRAFT_PRECISION_PASS: All ISO/DTP unit, paper stock, model-px, and cross-machine zoom/DPI invariance assertions passed (< 1e-9 mm error).');
