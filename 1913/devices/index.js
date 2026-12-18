// The 1913 episode's devices (Kamerlingh Onnes: liquid helium, superconductivity).  index.html?d=<key>; the first is the default.
// Order: the discovery the episode is about first, then as they come up in the film, the 1879 pendulum last.
export const DEVICES = {
  mercury: () => import("./mercury.js"),
  liquefier: () => import("./liquefier.js"),
  coil: () => import("./coil.js"),
  ring: () => import("./ring.js"),
  pendulum: () => import("./pendulum.js"),
};
export const DEFAULT = "mercury";
