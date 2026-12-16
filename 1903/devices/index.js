// The 1903 episode's devices, in the film's order.  index.html?d=<key>; the first is the default.
export const DEVICES = {
  plate: () => import("./plate.js"),
  chamber: () => import("./chamber.js"),
  heat: () => import("./heat.js"),
  magnet: () => import("./magnet.js"),
  counters: () => import("./counters.js"),
};
export const DEFAULT = "plate";
