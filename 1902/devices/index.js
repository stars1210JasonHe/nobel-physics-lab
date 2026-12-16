// The 1902 episode's devices, in page order.  index.html?d=<key>; the first is the default.
export const DEVICES = {
  magnet: () => import("./magnet.js"),
  oscillator: () => import("./oscillator.js"),
  plate: () => import("./plate.js"),
  slower: () => import("./slower.js"),
};
export const DEFAULT = "magnet";
