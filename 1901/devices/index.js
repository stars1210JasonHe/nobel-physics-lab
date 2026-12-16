// The 1901 episode's devices, in page order.  index.html?d=<key>; the first is the default.  (kit.js holds shared helpers.)
export const DEVICES = { screen: () => import("./screen.js"), tube: () => import("./tube.js"), slabs: () => import("./slabs.js") };
export const DEFAULT = "screen";
