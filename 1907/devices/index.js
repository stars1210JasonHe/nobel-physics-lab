// The 1907 episode's devices.  index.html?d=<key>; the first is the default (the prize's instrument), the rest in film order.
export const DEVICES = {
  interferometer: () => import("./interferometer.js"),
  young: () => import("./young.js"),
  mirror: () => import("./mirror.js"),
  drift: () => import("./drift.js"),
  star: () => import("./star.js"),
};
export const DEFAULT = "interferometer";
