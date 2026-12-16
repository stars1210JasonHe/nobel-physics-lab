// The 1904 episode's devices, in page order.  index.html?d=<key>; the first is the default.
export const DEVICES = {
  globe: () => import("./globe.js"),
  furnace: () => import("./furnace.js"),
  sky: () => import("./sky.js"),
  match: () => import("./match.js"),
  kundt: () => import("./kundt.js"),
};
export const DEFAULT = "globe";
