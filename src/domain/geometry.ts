/** Element positions as the page reports them, in CSS pixels from the top-left of the viewport. */
export type Box = { readonly x: number; readonly y: number; readonly width: number; readonly height: number };
export type Viewport = { readonly width: number; readonly height: number };

/** C1: fully visible without scrolling. A missing or zero-size element is never visible. */
export const isFullyInViewport = (box: Box | null, viewport: Viewport): boolean =>
  box !== null &&
  box.width > 0 &&
  box.height > 0 &&
  box.x >= 0 &&
  box.y >= 0 &&
  box.x + box.width <= viewport.width &&
  box.y + box.height <= viewport.height;

/** C4: "top left" means entirely inside the viewport's top-left quarter. */
export const isInTopLeftQuarter = (box: Box | null, viewport: Viewport): boolean =>
  box !== null &&
  box.x >= 0 &&
  box.y >= 0 &&
  box.x + box.width <= viewport.width / 2 &&
  box.y + box.height <= viewport.height / 2;

/** Two elements overlap when their boxes share any area. */
export const overlaps = (a: Box | null, b: Box | null): boolean =>
  a !== null && b !== null && a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
