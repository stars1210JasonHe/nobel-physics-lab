// The 1911 episode's devices, in page order (the order they come up in the film).  index.html?d=<key>; the first is the default.
export const DEVICES = {
  cavity: () => import("./cavity.js"),
  box: () => import("./box.js"),
  mirror: () => import("./mirror.js"),
  sun: () => import("./sun.js"),
  reststrahlen: () => import("./reststrahlen.js"),
};
export const DEFAULT = "cavity";
