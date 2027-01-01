# Audit: avioweave/road-work (cross-audit with avioweave/pets)

Date: 2027-01-01. Scope: verify the live demo works with no console errors, and check whether a
work-zone sequence actually composes props in a correct MUTCD-like taper pattern, or whether props
are just placed ad-hoc.

## Live demo: no console errors

Loaded `https://avioweave.github.io/road-work/` in a real headless Chromium (with a console-error
hook installed before navigation) and exercised the "Road strip" view, the prop selector (all 11
props), cone size, barrier color/scuffed, matrix-trailer message, arrow-board pattern, and flagger
paddle face. Zero console/page errors at any point. `npm run test:browser` (Playwright smoke test,
18 shots across the strip and every single-prop view) also reports 0 errors and every shot passes
its "canvas isn't blank" pixel check.

## Genuine gap found: the only "scene" was ad-hoc, not a real work zone

`buildRoadStrip` (`src/scene.js`) is literally: "one of every catalog prop, evenly spaced along the
shoulder." It is a fine catalog browser for the demo's "see everything" view, but it is **not** a
work-zone sequence — it places a portable restroom next to a flagger paddle next to a jersey
barrier next to a grade stake, in catalog-declaration order, all at one fixed lateral offset. That
was the only multi-prop composition in the repo, and it does not reflect how a real work zone is
laid out (MUTCD Part 6: advance warning → taper → tangent/buffer → enclosed work area).

**Fix**: added `src/workZone.js` / `buildWorkZoneTaper()`, a real composed one-lane-closure taper:

- `taperLengthFt({speedMph, offsetWidthFt})` implements the actual MUTCD Table 6C-4 formula
  (`L = W·S` for speeds ≥45mph, `L = W·S²/60` below that), not an invented number.
- `deviceSpacingFt(speedMph, {tangent})` approximates MUTCD Table 6C-3's device-spacing guidance
  (spacing in feet ≈ speed in mph through the taper, double that along the tangent/buffer run).
- Advance warning signs sit upstream of the taper start, using the existing `generateSign`.
- A flagger paddle (speed <45mph) or an arrow board (≥45mph) controls the taper entrance — picked
  automatically by speed, matching real practice, not both at once.
- Channelizing devices (cones or drums, selectable) taper diagonally from the lane line to the full
  shoulder offset over the computed taper length, then continue straight through the tangent/buffer
  run at wider spacing — verified by test to be monotonically non-decreasing in lateral offset and
  to end exactly at the full offset.
- The work area sits *beyond* the buffer space (never inside it — the buffer is what protects
  workers from a vehicle that doesn't complete the taper), enclosed by a real jersey-barrier run or
  chain-link fence panels, with actual equipment (geotextile roll, grade-stake cluster, portable
  restroom) placed inside the enclosure.
- Added to the live demo as a new "Work zone taper (MUTCD-style)" scene option (speed, device type,
  enclosure type controls) and to `test/browser-demo.mjs` (two new screenshot checks at 35mph and
  55mph, both passing with 0 console errors on the live-equivalent local build).
- 13 new unit tests in `test/workZone.test.mjs` (taper formula correctness, lateral tapering,
  tangent constancy, sign/control placement, enclosure + equipment placement, determinism, device
  swapping). Full suite: 31/31 passing (up from 19/19 before this change).

`buildRoadStrip` was left in place unchanged — it's still useful as a "browse the whole catalog"
view, just honestly re-labeled in this audit as what it is, not a realistic layout.

## Test-infra gap found and fixed (unrelated repo, same root cause)

`npm run test:browser` failed out of the box on a fresh clone in both `road-work` and `pets`:
`playwright` is referenced by `test/browser-demo.mjs` and documented in each README, but was never
declared in `package.json`'s `devDependencies`. Added `"playwright": "^1.49"` as a devDependency
here (and in `avioweave/pets` — see that repo's own AUDIT.md) so `npm install && npm run
test:browser` actually works for a fresh clone.

## Needs Lewis's decision

- **Taper geometry parameters (lane width, taper/tangent/work-area lengths) are currently function
  arguments with sensible defaults, not wired into the demo UI beyond speed/device/enclosure.** If
  he wants the demo itself to expose lane width or work-area length as sliders (vs. just speed),
  that's a small follow-up, not done here to keep this change scoped to the actual gap found.
- **Two-lane/both-direction closures, and a downstream termination taper** (MUTCD also defines a
  shorter taper at the *end* of a lane closure, and two-way-traffic flagger stations) are out of
  scope for this pass — `buildWorkZoneTaper` models the single most common case (one-lane closure on
  a one-direction approach). Worth a follow-up if Lewis wants broader work-zone-type coverage.
- The advance-warning-sign spacing and the taper-control (flagger vs. arrow-board) z-offset are
  reasonable approximations tuned by eye for a 3D demo, not cited MUTCD table values the way the
  taper-length/spacing formulas are — flagged here rather than presented as more precisely sourced
  than they are.
