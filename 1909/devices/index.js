// The 1909 episode's devices, in page order.  index.html?d=<key>; the first is the default.
export const DEVICES = {
  pole: () => import("./pole.js"),
  curve: () => import("./curve.js"),
  spark: () => import("./spark.js"),
  braun: () => import("./braun.js"),
  receiver: () => import("./receiver.js"),
};
export const DEFAULT = "pole";
