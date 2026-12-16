// The 1910 episode's devices, in page order.  index.html?d=<key>; the first is the default.
export const DEVICES = {
  box: () => import("./box.js"),
  andrews: () => import("./andrews.js"),
  throttle: () => import("./throttle.js"),
};
export const DEFAULT = "box";
