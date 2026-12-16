// The 1908 episode's devices.  index.html?d=<key>; the first is the default (the prize's plate), the rest in film order.
export const DEVICES = {
  plate: () => import("./plate.js"),
  electrometer: () => import("./electrometer.js"),
  rope: () => import("./rope.js"),
  wiener: () => import("./wiener.js"),
  holder: () => import("./holder.js"),
  autochrome: () => import("./autochrome.js"),
};
export const DEFAULT = "plate";
