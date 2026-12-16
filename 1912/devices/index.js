// The 1912 episode's devices (Dalén: the sun valve, the flasher, the acetylene cylinder).  index.html?d=<key>; the first is the default.
// Order: the prize's own instrument first, then as they come up in the film.
export const DEVICES = {
  valve: () => import("./valve.js"),
  cylinder: () => import("./cylinder.js"),
  flasher: () => import("./flasher.js"),
  rods: () => import("./rods.js"),
  rail: () => import("./rail.js"),
};
export const DEFAULT = "valve";
