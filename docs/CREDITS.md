# Credits

- **three.js** (MIT, (c) 2010-2024 three.js authors) -- vendored for the demo in `docs/vendor/`
  (`three.module.min.js` r170, `OrbitControls.js`, `RoomEnvironment.js`); licence in
  `docs/vendor/three-LICENSE`. The library itself only peer-depends on `three`.
- **Geometry**: every prop (traffic cone, concrete jersey barrier, traffic drum, portable
  road-work sign, matrix message board trailer) is built procedurally in code by `src/*.js` --
  primitives and hand-traced cross-sections (the jersey barrier's F-shape profile, the sign's
  diamond panel), no downloaded models.
- **Textures**: none are downloaded; every material is a plain `MeshStandardMaterial` colour, so
  there is nothing to credit there and the texture download size is zero.
- **Reference dimensions**: approximate real-world sizes (28in traffic cone, 42in channelizer
  drum, 10ft/32in NJDOT-style jersey barrier F-shape, 24in portable work-zone diamond sign) --
  no brand logos, trademarks or readable business names are drawn.
