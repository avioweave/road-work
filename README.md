# AvioWeave Road Work

> **Working codename — not yet confirmed by Lewis.**

Work zones for the AvioWeave family: the traffic-control devices that fence off a road crew, and the
road/utility work itself going on behind them — for roads built/traced across the family (Trace, Signs,
Railroad, Sim/Terrain).

Part of the [AvioWeave](https://github.com/avioweave) family.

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

## Catalog (planned)

**Traffic control**
- Cone, traffic drum/pylon
- Barricade: plastic sawhorse, three-rail, folding, interlocking (orange, white)
- Jersey barrier: concrete, white, yellow — clean and scuffed/worn variants
- Water-filled barrier
- Orange plastic construction fence
- Matrix message board trailer (towable, solar, strobe/arrow board, reconfigurable face)
- Flood light (towable light tower / portable floods)
- Flashing signal (work-in-progress arrow board / beacon)
- Open-manhole guard rail
- Hard hat
- Flagger figure holding a sign-on-pole (sign face/geometry via `@avioweave/signs`)

**Work in progress / crew equipment**
- Road surface condition state: paved, scraped/milled, aggregate base, curbwork (geometry/state;
  look via `@avioweave/materials` + `@avioweave/surfaces`)
- Asphalt mid-lay with tack coat (state/sheen parameter over Materials' asphalt)
- Concrete mid-pour with exposed reinforcement (rebar mesh over Materials' concrete)
- Geotextiles and geogrids
- Stormwater structures (inlets, catch basins)
- Utility conduits and pipes
- Utility-locate spray markings (APWA colors, above)
- Grade stakes and hub lines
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
- Portable restrooms

## Building geometry: not applicable here

[avioweave/avioweave-buildings](https://git.lewismoten.com/lewismoten/avioweave-buildings) (private Forgejo
repo; not yet on GitHub) now has catalog types for police/fire/jail/prison/hospital stations and a park
`gatehouse` booth. Noting it here for completeness since those new types were added alongside this repo's
creation: **road-work has no police/fire/jail/hospital/gatehouse building in its own scope** (job trailers and
portable restrooms above are road-work props, not stationary facility buildings), so there is nothing to
redirect — this repo should keep using `@avioweave/signs`/`@avioweave/materials`/`@avioweave/surfaces` as
already documented above and does not need avioweave-buildings for anything in its current wishlist.

## Open questions

- Does the matrix message board's LED display belong here permanently, or should the reconfigurable
  text/arrow-matrix rendering move into Signs once more than one repo wants a dynamic sign face?
- How much of the flagger figure (the person, not the sign) should live here vs. in
  [avioweave/people](https://github.com/avioweave/people)?

## License

MIT, see [LICENSE](LICENSE).
