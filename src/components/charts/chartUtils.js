import { useLayoutEffect, useRef, useState } from 'react';

/** Tracks an element's width so SVG charts draw at real pixels (text never stretches). */
export function useWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    setWidth(el.clientWidth);
    const ro = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

/** Clean y-axis: a round top value and evenly spaced ticks from 0. */
export function niceScale(max, count = 4) {
  if (!(max > 0)) return { max: 1, ticks: [0, 1] };
  const raw = max / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const n = raw / mag;
  const step = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * mag;
  const top = Math.ceil(max / step) * step;
  const ticks = [];
  for (let v = 0; v <= top + step / 1e6; v += step) ticks.push(v);
  return { max: top, ticks };
}

/** Column with a 4px rounded data-end, square at the baseline. */
export function columnPath(x, y, w, h, r = 4) {
  if (h <= 0.5) return '';
  const rr = Math.min(r, w / 2, h);
  return `M${x},${y + h}V${y + rr}Q${x},${y} ${x + rr},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + h}Z`;
}

/** Keeps a tooltip inside its chart: returns a left offset in px. */
export const clampTip = (x, width, tipWidth = 190) => Math.min(Math.max(x, tipWidth / 2 + 4), Math.max(width - tipWidth / 2 - 4, tipWidth / 2));
