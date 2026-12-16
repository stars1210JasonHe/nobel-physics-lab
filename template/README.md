# Template: writing a device

A device is one ES module in `<year>/devices/`, default-exporting an object. Register it in `<year>/devices/index.js`:

```js
export const DEVICES = { globe: () => import("./globe.js"), prism: () => import("./prism.js") };
export const DEFAULT = "globe";
```

The template draws the page, the controls and the readouts; the device describes them and builds its 3D apparatus.

## The device object

```js
import { THREE, LANG } from "../lab.js";    // three.js and the page language ("zh" | "en")
import P from "../physics.js";              // built from ../physics.json

export default {
  title:  { zh: "…", en: "…" },
  poster: "<svg …>…</svg>",                 // shown before the tap: a flat drawing, no WebGL
  view: { pos: [x, y, z], target: [x, y, z], fov: 32, min: 4.5, max: 18,
          half: [w, h] },                   // half-size of the apparatus around target: the camera backs off until it fits the stage
  controls: [
    { type: "seg",    id, label, value, options: [{ v, label }, …] },
    { type: "select", id, label, value, options: [{ v, label }, …] or (state) => [...] },   // a function is re-run on every change
    { type: "slider", id, label, value, min, max, step, fmt: (v) => "…" },
    { type: "toggle", id, label, labelOn, value: false },
  ],
  readouts: [{ id, label, cls: "gold" | undefined }, …],
  read(state) { return { <readout id>: "text", … }; },   // a pure function of the state: it runs before the tap as well
  foot: { zh: "…", en: "…" },                // sources, and what is drawn rather than measured (HTML allowed)
  create(ctx) {                              // runs on the tap. ctx = { THREE, scene, cam, renderer, controls, state, tier, tr, LANG }
    // build meshes into ctx.scene
    return {
      update(dt, t, state) {},               // every frame; state holds the current control values
      setTier(tier) {},                      // optional: the template lowered quality because frames were slow
      dispose() {},                          // optional: anything not in the scene (geometries and materials in it are freed for you)
    };
  },
};
```

Every label is `{ zh, en }`. Labels follow the `lang` parameter, never the narration of the film.

## Rules a device keeps

- **Controls change the physics, not a timeline.** A slider is a temperature, a pressure, a wavelength; the readouts are computed
  from it in `read()`.
- **Every number has a source.** Put it in `physics.json` with the source next to it, and recompute it in `verify_lab.py`; the build
  stops when that script fails. Give the script a control: a deliberately wrong input it must reject.
- **Say what is drawn.** Anything not to scale or not measured (exaggerated pointers, molecules as balls, counts) is named in
  `foot` and in the year's README.
- **Quality by tier.** `ctx.tier` is 0 (weak phone), 1 (phone), 2 (desktop). Scale particle counts and segment counts with it,
  and keep the tier-2 scene light enough for an ordinary laptop.
- **Look**: dark ground `#101114`, chalk text `#ede6d6`, gold `#c9a44c`, the colours of the year's film.
