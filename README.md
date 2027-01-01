# AvioWeave Road Work

<img src="icon.svg" width="72" height="72" alt="icon" align="right">


Work zones for the AvioWeave family: the traffic-control devices that fence off a road crew, and the
road/utility work itself going on behind them — for roads built/traced across the family (Trace, Signs,
Railroad, Sim/Terrain).

Part of the [AvioWeave](https://github.com/avioweave) family.

## v2: what's actually built

[**Live demo**](https://avioweave.github.io/road-work/) -- the full wishlist below is the long-term vision;
v2 ships 11 real procedural three.js props, each with distinct geometry, arranged along a road strip:

- **Traffic cone** (`src/cone.js`) -- 18in/28in/36in sizes, tapered cone body, weighted base plate, 1-2
  retroreflective collar bands.
- **Jersey barrier, concrete** (`src/jerseyBarrier.js`) -- the real F-shape cross-section (sloped toe, mid
  break, near-vertical top) extruded along its length, with an optional scuffed/worn surface-streak variant.
  Also supports `color: 'white' | 'yellow'` tints toward the wishlist's full barrier set.
- **Traffic drum** (`src/drum.js`) -- tapered barrel, corrugation ribs, two retroreflective bands.
- **Portable road-work sign on a stand** (`src/sign.js`) -- a diamond panel (its own rotated-square
  geometry) on a folding A-frame stand.
- **Matrix message board trailer** (`src/trailer.js`) -- towable chassis, wheels, tow hitch, tilted solar
  panel, strobe lights, and a real reconfigurable LED matrix (an `InstancedMesh` grid driven by a tiny
  dot-matrix font) that actually renders whatever message text you pass it.
- **Geotextile fabric roll** (`src/geotextileRoll.js`) -- a rolled length of woven/non-woven fabric with a
  hollow cardboard core visible at both ends, a shrink-wrap skin, a printed label band, and a short
  unrolled flap peeling onto the ground. Three stock width variants (`lengthKey`).
- **Grade stake** (`src/gradeStake.js`) -- a square wooden survey stake with a chiseled 4-sided pointed
  tip, a painted grade/elevation band, and a flagging-tape ribbon; `generateGradeStakeCluster` places
  2+ stakes with a taut string hub-line run between them.
- **Portable restroom** (`src/portableRestroom.js`) -- a draft-tapered molded-plastic single-stall unit
  with a proud-mounted door, slide-lock occupied/vacant indicator, roof vent stack + louvers, and a rear
  service hatch.
- **Flashing arrow board / WIP signal** (`src/arrowBoard.js`) -- a skid-mounted (not wheeled) amber-lamp
  panel with 4 real lamp patterns (`arrowRight`/`arrowLeft`/`bar`/`caution`), distinct from the matrix
  trailer's alphanumeric board and wheeled chassis.
- **Flagger paddle sign** (`src/flaggerPaddle.js`) -- a double-faced handheld paddle (octagonal red STOP
  one side, rectangular orange SLOW the other, same pole) with an optional rigged flagger figure holding it.
- **Temporary chain-link fence panel** (`src/fencePanel.js`) -- a tube-steel frame with a real interwoven
  diamond chain-link lattice built from two `InstancedMesh` families of diagonal bars, on free-standing
  concrete feet.

Install/use: `import { CATALOG, generateProp, buildRoadStrip } from '@lewismoten/avioweave-road-work'`.
`npm test` runs the unit suite (`test/road-work.test.mjs`); `npm run test:browser` is a Playwright smoke
test that loads the live demo headless and checks it actually renders.

Everything else in the wishlist/catalog below (barricades, water barriers, orange construction fencing,
flood lights, the full road-surface-condition states -- paved/scraped surface, trench/rebar geometry,
survey instruments, hand tools, job trailers, etc.) is **not built yet** and stays tracked here as future
work.

## Lewis's wishlist (verbatim)

> For road crews we also need cones, signs, barriers, matrix message board trailer, flood lights,
> baracades, plastic baracade sawhorse, flasing signals for road work in progress, traffic pylon,
> jersey barrier (concrete, white, and/or yellow), water barrier, orange plastic construction fence,
> three rail construction barricade, folding barricade, interlocking orange baracade (as well as
> white), scuff marks on jersey barriers, traffic drum, rails around open mainhole, hard hats, varying
> signs, where some may be on a pole held by a flagger. Then we have what is being worked on - paved
> road, scraped road, aggregate base and curbwork, aslphault and tack coat, concrete and
> reinforcement, geotextiles and geogrids, stormwater structures, utility conduits and pipes, utility
> markings, grade stakes and hub lines, survey instruments, field testing equipment, compact power
> equipment, hand tools, power and illumination, erosion and sediment controls, worker personal
> protective equipment, job trailers, water coolers, road dug through, jack hammer, diamond saw
> cutting groove in asphault, portable restrooms.

Typos kept as written above (`baracade`/`baracades` → barricade, `mainhole` → manhole, `flasing` →
flashing, `aslphault`/`asphault` → asphalt). The catalog below uses the normalized names.

## Vision

Two linked halves, both scoped in this repo:

### 1. Traffic control / work-zone devices
Cones and traffic drums/pylons; barricades (plastic sawhorse, three-rail, folding, interlocking —
orange and white); jersey barriers (concrete, white, and/or yellow — with scuff-mark wear as a real
surface detail, not just a clean barrier); water-filled barriers; orange plastic construction fence;
matrix message board trailer; flood lights; flashing signals for active work; rails/guards around an
open manhole; hard hats; a flagger holding a sign on a pole.

### 2. The work itself, and crew equipment
Road-surface **condition states** — paved, scraped/milled, aggregate base, curbwork, asphalt mid-lay
with tack coat, concrete mid-pour with visible reinforcement — plus geotextiles/geogrids; stormwater
structures (inlets, catch basins); utility conduits/pipes; utility-locate spray-paint markings;
grade stakes and hub lines; survey instruments; field-testing equipment; compact power equipment;
hand tools; portable power and lighting; erosion and sediment controls (silt fence, etc.); worker
PPE; job trailers; water coolers; an open/dug-through road trench; a jackhammer; a diamond saw
cutting a control-joint groove in fresh asphalt; portable restrooms.

## Scoping vs. [avioweave/signs](https://github.com/avioweave/signs)

Signs already owns post + sign-face geometry (diamond, rectangle, octagon, circle, custom shapes),
correct colors, mount heights and post types for road/airport/rail/trail signage. Work-zone warning
signs (orange diamonds: "Road Work Ahead," "Flagger Ahead," lane-closure arrows, speed-limit-reduction
panels) are standard road sign faces on standard posts — **this repo does not duplicate that
geometry**. It depends on `@avioweave/signs` for every sign face and post.

What's genuinely distinct and stays here, because Signs' vision doesn't cover it:
- **Flagger-held sign**: a sign face (reusing Signs' geometry/materials) mounted on a short hand
  pole, held by a rigged/posed figure — the pole-hold rig and the figure pairing are road-work-
  specific, not a static post placement.
- **Matrix message board trailer**: a towable trailer chassis with a solar panel, a strobe/arrow
  board, and a reconfigurable LED matrix face (scrolling text, arrow patterns) — a powered,
  towed device, not a static sign-on-post. The matrix display itself may later move to Signs if it
  turns out to be reusable there; for now it ships here because the trailer/power/mount assembly is
  road-work equipment.

Everything else under "varying signs" in the wishlist (the static warning/regulatory/guide signs
around a work zone) is Signs' job: this repo places Signs' sign components at road-work-appropriate
mount points, it does not define new sign-face shapes or colors.

## Scoping vs. [avioweave/materials](https://github.com/avioweave/materials) and [avioweave/surfaces](https://github.com/avioweave/surfaces)

Materials owns the PBR asphalt and concrete presets (`createMaterial('asphalt' | 'concrete', ...)`);
Surfaces owns the procedural ground/pavement look used at the terrain scale. Neither owns a notion of
a road *mid-construction* — paved vs. scraped/milled vs. aggregate base vs. curbwork vs. asphalt still
hot with tack coat vs. concrete still curing with exposed rebar are geometry/state distinctions, not
new textures.

**This repo's job**: the geometry and condition state — milled-edge profiles, aggregate base
gradation/compaction look, curb forms, wet tack-coat sheen as a material parameter handed to
Materials' asphalt preset (not a new asphalt texture), exposed-rebar mesh geometry over Materials'
concrete preset, the open trench itself, conduit/pipe runs, and the props laid on top (barriers,
cones, equipment, survey gear, PPE, trailers).

**Materials/Surfaces' job, referenced not duplicated**: the actual asphalt/concrete/gravel PBR look
and the ground-material tiling. Road Work calls `@avioweave/materials` for surface materials and
`@avioweave/surfaces` for terrain-scale ground classes rather than drawing its own asphalt or concrete
texture.

## Utility-locate marking colors

Spray-paint colors for underground utility locates follow the APWA Uniform Color Code (ANSI Z535.1),
not an invented palette:

| Color | Facility |
| --- | --- |
| White | Proposed excavation route/limits |
| Pink | Temporary survey markings |
| Red | Electric power lines, cables, conduit, lighting cables |
| Yellow | Gas, oil, steam, petroleum, gaseous materials |
| Orange | Communication, alarm/signal lines, cables, conduit, fiber |
| Blue | Potable water |
| Purple | Reclaimed water, irrigation, slurry lines |
| Green | Sewers and drain lines |

Source: APWA "Guidelines for Uniform Temporary Marking of Underground Facilities."

## Catalog (v1 built, rest planned)

**Traffic control**
- [x] Cone — `src/cone.js`
- [x] Traffic drum/pylon — `src/drum.js`
- [ ] Barricade: plastic sawhorse, three-rail, folding, interlocking (orange, white)
- [x] Jersey barrier: concrete — `src/jerseyBarrier.js` (clean + scuffed/worn variants, white/yellow tints)
- [ ] Jersey barrier: dedicated white/yellow geometry variants beyond a colour tint
- [ ] Water-filled barrier
- [x] Temporary chain-link fence panel — `src/fencePanel.js`
- [ ] Orange plastic construction fence (non-chain-link variant)
- [x] Matrix message board trailer (towable, solar, strobe/arrow board, reconfigurable LED face) — `src/trailer.js`
- [ ] Flood light (towable light tower / portable floods)
- [x] Flashing arrow board / WIP signal (skid-mounted amber lamp panel) — `src/arrowBoard.js`
- [ ] Open-manhole guard rail
- [ ] Hard hat
- [x] Portable road-work sign on a stand — `src/sign.js` (generic diamond panel; not yet wired to
      `@avioweave/signs`' real sign-face catalog)
- [x] Flagger paddle sign (STOP/SLOW double-faced handheld, optional figure) — `src/flaggerPaddle.js`

**Work in progress / crew equipment**
- Road surface condition state: paved, scraped/milled, aggregate base, curbwork (geometry/state;
  look via `@avioweave/materials` + `@avioweave/surfaces`)
- Asphalt mid-lay with tack coat (state/sheen parameter over Materials' asphalt)
- Concrete mid-pour with exposed reinforcement (rebar mesh over Materials' concrete)
- [x] Geotextile fabric roll — `src/geotextileRoll.js` (geogrid roll variant still planned)
- Stormwater structures (inlets, catch basins)
- Utility conduits and pipes
- Utility-locate spray markings (APWA colors, above)
- [x] Grade stake and hub line — `src/gradeStake.js` (`generateGradeStakeCluster` for the string line)
- Survey instruments
- Field-testing equipment
- Compact power equipment
- Hand tools
- Portable power and lighting
- Erosion and sediment controls (silt fence, etc.)
- Worker PPE
- Job trailers
- Water coolers
- Open/dug-through road trench
- Jackhammer
- Diamond saw cutting a control-joint groove in asphalt
- [x] Portable restroom — `src/portableRestroom.js`

## Open questions

- Does the matrix message board's LED display belong here permanently, or should the reconfigurable
  text/arrow-matrix rendering move into Signs once more than one repo wants a dynamic sign face?
- How much of the flagger figure (the person, not the sign) should live here vs. in
  [avioweave/people](https://github.com/avioweave/people)?

## License

MIT, see [LICENSE](LICENSE).
