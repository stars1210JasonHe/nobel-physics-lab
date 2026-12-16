// The 1906 episode's devices, in page order.  index.html?d=<key>; the first is the default.
export const DEVICES = { cross: () => import("./cross.js"), conduct: () => import("./conduct.js"), cloud: () => import("./cloud.js"), cup: () => import("./cup.js") };
export const DEFAULT = "cross";
