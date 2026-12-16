// The 1905 episode's devices, in the order the blog first shows them.  index.html?d=<key>; the first is the default.  (kit.js holds shared helpers.)
export const DEVICES = {
  window: () => import("./window.js"),
  deflect: () => import("./deflect.js"),
  absorb: () => import("./absorb.js"),
  photo: () => import("./photo.js"),
};
export const DEFAULT = "window";
