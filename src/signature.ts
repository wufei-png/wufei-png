import { getStroke } from 'perfect-freehand';
import { svgPathProperties } from 'svg-path-properties';

// The pen moves left to right. The second pass adds the F crossbar and the i dot.
export const pen = [
  ['M4 42 C10 29 33 7 30 18 C23 40 8 86 23 64 Q41 37 51 24 C48 37 34 86 50 64 C68 41 97 0 78 12 Q66 21 63 33', 0, 585],
  ['M56 57 Q66 52 78 40 C57 69 73 64 91 41 Q77 69 102 49', 555, 245],
  ['M99 32 C110 12 160 12 185 8', 835, 188],
  ['M144 13 Q121 42 108 76', 1000, 175],
  ['M106 48 Q131 38 155 37', 1170, 108],
  ['M133 55 C157 51 161 34 148 42 C133 52 133 70 171 39 C147 74 181 48 208 41', 1270, 305],
  ['M174 31 L177 27', 1595, 80],
] as const;

// Generate pressure-sensitive outlines at build time. Only the SVG ships to readers.
export function outline(d: string) {
  const path = new svgPathProperties(d);
  const length = path.getTotalLength();
  if (length < 8) return 'M172 32 Q173 24 180 25 Q180 31 172 32Z';
  const steps = Math.ceil(length / 2);
  const samples = Array.from({length: steps + 1}, (_, i) => {
    const at = length * i / steps;
    const {x, y} = path.getPointAtLength(at);
    const down = path.getTangentAtLength(at).y;
    return [x, y, .47 + .39 * down];
  });
  const points = getStroke(samples, {
    simulatePressure: false, size: 4.5, thinning: .72, streamline: 0,
    smoothing: .55, last: true, start: { taper: Math.min(6, length / 5) },
    end: { taper: Math.min(10, length / 5) },
  });
  return 'M' + points.map(([x,y]) => x.toFixed(1) + ',' + y.toFixed(1)).join(' ') + 'Z';
}
