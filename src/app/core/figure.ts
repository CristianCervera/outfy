/**
 * Fashion-figure geometry: two mannequins (women's and men's) described by
 * body landmarks, and garments built from those landmarks so they "wear"
 * correctly on either body. Everything lives in a 200×520 box.
 *
 * Shapes are point outlines turned into smooth closed curves.
 */
export type FigureKind = 'female' | 'male';
type Pt = [number, number];

interface Joint {
  x: number;
  y: number;
  hw: number; // half width
}

export interface Body {
  kind: FigureKind;
  head: { cx: number; cy: number; rx: number; ry: number };
  neck: { top: number; bottom: number; hw: number };
  /** Torso half widths from the base of the neck down to the crotch. */
  torso: { y: number; hw: number }[];
  shoulderY: number;
  chestY: number;
  waistY: number;
  hipY: number;
  crotchY: number;
  /** Left arm, shoulder to fingertips (the right arm mirrors it). */
  arm: Joint[];
  /** Left leg below the hip: knee, calf, ankle (the right leg mirrors it). */
  leg: Joint[];
  foot: { length: number; hw: number };
}

const FEMALE: Body = {
  kind: 'female',
  head: { cx: 100, cy: 46, rx: 17.5, ry: 23 },
  neck: { top: 62, bottom: 88, hw: 7.5 },
  torso: [
    { y: 86, hw: 9 },
    { y: 92, hw: 28 },
    { y: 100, hw: 35 },
    { y: 128, hw: 31 },
    { y: 186, hw: 21 },
    { y: 236, hw: 33 },
    { y: 262, hw: 31 },
  ],
  shoulderY: 100,
  chestY: 128,
  waistY: 186,
  hipY: 236,
  crotchY: 262,
  arm: [
    { x: 66, y: 104, hw: 8.5 },
    { x: 56, y: 182, hw: 6.5 },
    { x: 49, y: 252, hw: 4.6 },
    { x: 46, y: 284, hw: 5.2 },
  ],
  leg: [
    { x: 87, y: 362, hw: 10.5 },
    { x: 88, y: 405, hw: 10 },
    { x: 90, y: 464, hw: 5.5 },
  ],
  foot: { length: 26, hw: 6 },
};

const MALE: Body = {
  kind: 'male',
  head: { cx: 100, cy: 44, rx: 19.5, ry: 24.5 },
  neck: { top: 62, bottom: 88, hw: 10.5 },
  torso: [
    { y: 86, hw: 12 },
    { y: 92, hw: 35 },
    { y: 101, hw: 43 },
    { y: 132, hw: 36 },
    { y: 196, hw: 26 },
    { y: 238, hw: 29 },
    { y: 266, hw: 28.5 },
  ],
  shoulderY: 101,
  chestY: 132,
  waistY: 196,
  hipY: 238,
  crotchY: 266,
  arm: [
    { x: 59, y: 106, hw: 10.5 },
    { x: 48, y: 190, hw: 8 },
    { x: 42, y: 260, hw: 5.6 },
    { x: 39, y: 292, hw: 6.2 },
  ],
  leg: [
    { x: 85, y: 364, hw: 12 },
    { x: 86, y: 408, hw: 11.5 },
    { x: 88, y: 466, hw: 6.6 },
  ],
  foot: { length: 28, hw: 7 },
};

export const BODIES: Record<FigureKind, Body> = { female: FEMALE, male: MALE };

// ---------------------------------------------------------------------------
// Geometry helpers
// ---------------------------------------------------------------------------
const r = (n: number) => Math.round(n * 10) / 10;
const mirror = ([x, y]: Pt): Pt => [200 - x, y];

/** Smooth closed curve through the points (Catmull-Rom as cubic Béziers). */
export function smooth(points: Pt[], tension = 0.5): string {
  const n = points.length;
  let d = `M${r(points[0][0])} ${r(points[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = points[(i - 1 + n) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const p3 = points[(i + 2) % n];
    const k = tension / 3;
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k];
    d += ` C${r(c1[0])} ${r(c1[1])} ${r(c2[0])} ${r(c2[1])} ${r(p2[0])} ${r(p2[1])}`;
  }
  return d + 'Z';
}

/** Open polyline, for seams and details. */
export function line(points: Pt[]): string {
  return points.map((p, i) => `${i ? 'L' : 'M'}${r(p[0])} ${r(p[1])}`).join(' ');
}

/** Points on both sides of a limb's centre line, `ease` wider than the body. */
function limbSides(joints: Joint[], ease: number): { outer: Pt[]; inner: Pt[] } {
  const outer: Pt[] = [];
  const inner: Pt[] = [];
  joints.forEach((j, i) => {
    const a = joints[Math.max(0, i - 1)];
    const b = joints[Math.min(joints.length - 1, i + 1)];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    // Left limbs run downwards, so the normal (-dy, dx) points outwards (to smaller x).
    const nx = -dy / len;
    const ny = dx / len;
    const w = j.hw + ease;
    outer.push([j.x + nx * w, j.y + ny * w]);
    inner.push([j.x - nx * w, j.y - ny * w]);
  });
  return { outer, inner };
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/** Torso half width at a height, with `ease`. */
function torsoHw(body: Body, y: number, ease = 0): number {
  const t = body.torso;
  if (y <= t[0].y) return t[0].hw + ease;
  for (let i = 1; i < t.length; i++) {
    if (y <= t[i].y)
      return lerp(t[i - 1].hw, t[i].hw, (y - t[i - 1].y) / (t[i].y - t[i - 1].y)) + ease;
  }
  return t[t.length - 1].hw + ease;
}

/** Arm joints cut at a fraction of its length (0 = shoulder, 1 = fingertips). */
function armUpTo(body: Body, fraction: number): Joint[] {
  const pts = body.arm;
  const segs = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y));
  const total = segs.reduce((s, l) => s + l, 0);
  let left = total * fraction;
  const out: Joint[] = [pts[0]];
  for (let i = 0; i < segs.length; i++) {
    if (left >= segs[i]) {
      out.push(pts[i + 1]);
      left -= segs[i];
    } else {
      const t = left / segs[i];
      out.push({
        x: lerp(pts[i].x, pts[i + 1].x, t),
        y: lerp(pts[i].y, pts[i + 1].y, t),
        hw: lerp(pts[i].hw, pts[i + 1].hw, t),
      });
      break;
    }
  }
  return out;
}

/** Left leg joints from the hip down to `toY`. */
function legUpTo(body: Body, toY: number): Joint[] {
  const top: Joint = {
    x: (100 - body.torso[body.torso.length - 1].hw + 99) / 2,
    y: body.crotchY,
    hw: (body.torso[body.torso.length - 1].hw - 1) / 2,
  };
  const all = [top, ...body.leg];
  const out: Joint[] = [all[0]];
  for (let i = 1; i < all.length; i++) {
    if (all[i].y <= toY) out.push(all[i]);
    else {
      const t = (toY - all[i - 1].y) / (all[i].y - all[i - 1].y);
      out.push({
        x: lerp(all[i - 1].x, all[i].x, t),
        y: toY,
        hw: lerp(all[i - 1].hw, all[i].hw, t),
      });
      break;
    }
  }
  return out;
}

const both = (left: Pt[]): Pt[][] => [left, left.map(mirror)];

// ---------------------------------------------------------------------------
// Mannequin
// ---------------------------------------------------------------------------
export function mannequin(body: Body) {
  const shapes: string[] = [];
  const { head, neck } = body;
  // Arms (with hands), legs (with feet), torso, neck, head.
  for (const side of [1, -1]) {
    const { outer, inner } = limbSides(body.arm, 0);
    const pts = [...outer, ...inner.reverse()];
    shapes.push(smooth(side === 1 ? pts : pts.map(mirror), 0.45));
  }
  for (const side of [1, -1]) {
    const joints = legUpTo(body, 500);
    const { outer, inner } = limbSides(joints, 0);
    const ankle = joints[joints.length - 1];
    const foot: Pt[] = [
      [ankle.x - body.foot.hw, ankle.y + 4],
      [ankle.x - body.foot.hw - 1, ankle.y + body.foot.length - 6],
      [ankle.x - 1, ankle.y + body.foot.length],
      [ankle.x + body.foot.hw, ankle.y + body.foot.length - 6],
      [ankle.x + body.foot.hw - 1, ankle.y + 4],
    ];
    const pts = [
      [100 - torsoHw(body, body.hipY), body.hipY] as Pt,
      ...outer.slice(1),
      ...foot,
      ...inner.reverse().slice(0, -1),
      [99.5, body.crotchY] as Pt,
    ];
    shapes.push(smooth(side === 1 ? pts : pts.map(mirror), 0.4));
  }
  const torso: Pt[] = [];
  for (const t of body.torso) torso.push([100 - t.hw, t.y]);
  torso.push([100, body.crotchY + 3]);
  for (const t of [...body.torso].reverse()) torso.push([100 + t.hw, t.y]);
  shapes.push(smooth(torso, 0.4));
  shapes.push(
    smooth(
      [
        [100 - neck.hw, neck.top],
        [100 - neck.hw - 1, neck.bottom],
        [100 + neck.hw + 1, neck.bottom],
        [100 + neck.hw, neck.top],
      ],
      0.3,
    ),
  );
  const headShape: Pt[] = [
    [head.cx, head.cy - head.ry],
    [head.cx + head.rx * 0.95, head.cy - head.ry * 0.45],
    [head.cx + head.rx * 0.8, head.cy + head.ry * 0.5],
    [head.cx, head.cy + head.ry],
    [head.cx - head.rx * 0.8, head.cy + head.ry * 0.5],
    [head.cx - head.rx * 0.95, head.cy - head.ry * 0.45],
  ];
  shapes.push(smooth(headShape, 0.55));
  // Subtle mannequin joints.
  const lines = [
    line([
      [100 - torsoHw(body, body.waistY) + 4, body.waistY],
      [100 + torsoHw(body, body.waistY) - 4, body.waistY],
    ]),
    ...both([
      [100 - torsoHw(body, body.shoulderY) + 6, body.shoulderY + 4],
      [100 - torsoHw(body, body.shoulderY) + 14, body.shoulderY + 12],
    ]).map(line),
  ];
  return { shapes, lines };
}

// ---------------------------------------------------------------------------
// Garments
// ---------------------------------------------------------------------------
export interface WornShape {
  /** Filled with the garment's fabric. */
  body: string[];
  /** Darker parts: soles, cuffs, collars, buckles. */
  trim?: string[];
  /** Seams and details. */
  lines?: string[];
  /** Topstitching (dashed). */
  stitches?: string[];
  /** Buttons. */
  dots?: Pt[];
}

type Neckline = 'crew' | 'v' | 'scoop' | 'collar' | 'strap';

/** A top from the shoulders to `hemY`, optional sleeves to a fraction of the arm. */
function top(
  body: Body,
  opts: { hemY: number; ease: number; sleeve: number; neck: Neckline; hemFlare?: number },
): WornShape {
  const { hemY, ease } = opts;
  const shapes: string[] = [];
  // Sleeves first, so the body covers the armhole.
  if (opts.sleeve > 0) {
    for (const side of [1, -1]) {
      const joints = armUpTo(body, opts.sleeve);
      const { outer, inner } = limbSides(joints, ease * 0.6 + 1.2);
      const shoulder: Pt = [100 - torsoHw(body, body.shoulderY, ease) + 4, body.shoulderY - 7];
      const armpit: Pt = [100 - torsoHw(body, body.shoulderY + 22, ease) + 6, body.shoulderY + 22];
      const pts = [shoulder, ...outer, ...inner.reverse(), armpit];
      shapes.push(smooth(side === 1 ? pts : pts.map(mirror), 0.35));
    }
  }
  const neckDepth = { crew: 8, scoop: 18, v: 34, collar: 6, strap: 20 }[opts.neck];
  const neckHw = body.neck.hw + (opts.neck === 'scoop' ? 9 : opts.neck === 'strap' ? 4 : 3);
  const left: Pt[] = [];
  const shoulderTop = opts.neck === 'strap' ? body.shoulderY + 2 : body.torso[1].y;
  left.push([100 - neckHw, body.neck.bottom - 3 + (opts.neck === 'strap' ? 10 : 0)]);
  if (opts.neck === 'strap') {
    left.push([100 - neckHw - 5, body.shoulderY + 4]);
    left.push([100 - torsoHw(body, body.chestY - 6, ease) + 1, body.chestY - 6]);
  } else {
    left.push([100 - torsoHw(body, shoulderTop, ease), shoulderTop]);
    left.push([100 - torsoHw(body, body.shoulderY, ease), body.shoulderY + 1]);
  }
  for (const y of [body.chestY, body.waistY, body.hipY].filter((y) => y < hemY - 4)) {
    left.push([100 - torsoHw(body, y, ease), y]);
  }
  left.push([100 - torsoHw(body, hemY, ease) - (opts.hemFlare ?? 0), hemY]);
  const right = left.map(mirror).reverse();
  const neckline: Pt[] =
    opts.neck === 'v'
      ? [[100, body.neck.bottom + neckDepth]]
      : [
          [100 + neckHw * 0.55, body.neck.bottom + neckDepth * 0.8],
          [100, body.neck.bottom + neckDepth],
          [100 - neckHw * 0.55, body.neck.bottom + neckDepth * 0.8],
        ];
  shapes.push(smooth([...left, [100, hemY + 1.5], ...right, ...neckline], 0.35));
  return { body: shapes };
}

/** Trousers from the waist to `hemY` (shorts, jeans, leggings…). */
function trousers(
  body: Body,
  opts: { hemY: number; ease: number; flare?: number; riseY?: number },
): WornShape {
  const waistY = opts.riseY ?? body.waistY + 6;
  const joints = legUpTo(body, opts.hemY);
  const { outer, inner } = limbSides(joints, opts.ease);
  const hem = joints[joints.length - 1];
  const flare = opts.flare ?? 0;
  const left: Pt[] = [
    [100 - torsoHw(body, waistY, opts.ease * 0.6), waistY],
    [100 - torsoHw(body, body.hipY, opts.ease), body.hipY],
    ...outer.slice(1, -1),
    [hem.x - hem.hw - opts.ease - flare, hem.y],
    [hem.x + hem.hw + opts.ease + flare * 0.4, hem.y],
    ...inner.slice(1, -1).reverse(),
    [99.5, body.crotchY + 4],
  ];
  const right = left.map(mirror).reverse();
  const outline = [...left, ...right];
  return {
    body: [smooth(outline, 0.25)],
    lines: [
      line([
        [100, waistY + 2],
        [100, body.crotchY],
      ]),
    ],
  };
}

/** A skirt from the waist, flaring to `hemY`. */
function skirt(body: Body, hemY: number, flare: number, fromY = body.waistY + 2): WornShape {
  const hipHw = torsoHw(body, body.hipY, 3);
  const pts: Pt[] = [
    [100 - torsoHw(body, fromY, 1.5), fromY],
    [100 - hipHw, body.hipY],
    [100 - hipHw - flare, hemY],
    [100, hemY + 4],
    [100 + hipHw + flare, hemY],
    [100 + hipHw, body.hipY],
    [100 + torsoHw(body, fromY, 1.5), fromY],
  ];
  return { body: [smooth(pts, 0.3)] };
}

/** An outer layer (jacket, coat) worn open at the neck: two panels meeting below a V. */
function outer(
  body: Body,
  opts: { hemY: number; ease: number; vY: number; lapels?: boolean; hood?: boolean },
): WornShape {
  const base = top(body, {
    hemY: opts.hemY,
    ease: opts.ease,
    sleeve: 0.93,
    neck: 'v',
    hemFlare: 3,
  });
  const lines: string[] = [
    line([
      [100, opts.vY],
      [100, opts.hemY],
    ]),
    ...both([
      [100 - torsoHw(body, body.waistY + 30, opts.ease) + 8, body.waistY + 30],
      [100 - 12, body.waistY + 30],
    ]).map(line),
  ];
  const trim: string[] = [];
  if (opts.lapels) {
    for (const side of [1, -1]) {
      const pts: Pt[] = [
        [100 - body.neck.hw - 3, body.neck.bottom - 3],
        [100 - body.neck.hw - 12, body.neck.bottom + 10],
        [100 - 16, opts.vY - 22],
        [100 - 1, opts.vY],
        [100 - body.neck.hw + 2, body.neck.bottom + 6],
      ];
      trim.push(smooth(side === 1 ? pts : pts.map(mirror), 0.2));
    }
  }
  if (opts.hood) {
    trim.push(
      smooth(
        [
          [100 - body.neck.hw - 14, body.neck.bottom - 2],
          [100, body.neck.bottom - 12],
          [100 + body.neck.hw + 14, body.neck.bottom - 2],
          [100, body.neck.bottom + 8],
        ],
        0.4,
      ),
    );
  }
  return { body: base.body, trim, lines };
}

function shoes(body: Body, kind: string): WornShape {
  const out: WornShape = { body: [], trim: [], lines: [] };
  for (const side of [1, -1]) {
    const a = body.leg[body.leg.length - 1];
    const f = body.foot;
    const m = (pts: Pt[]) => (side === 1 ? pts : pts.map(mirror));
    if (kind === 'boots') {
      const shaft = body.leg[1];
      out.body.push(
        smooth(
          m([
            [shaft.x - shaft.hw + 0.5, shaft.y + 14],
            [a.x - a.hw - 2, a.y],
            [a.x - f.hw - 2, a.y + f.length - 6],
            [a.x - 1, a.y + f.length + 1],
            [a.x + f.hw + 2, a.y + f.length - 6],
            [a.x + a.hw + 2, a.y],
            [shaft.x + shaft.hw - 0.5, shaft.y + 14],
          ]),
          0.3,
        ),
      );
      out.trim!.push(
        smooth(
          m([
            [a.x - f.hw - 2.5, a.y + f.length - 4],
            [a.x - 1, a.y + f.length + 3.5],
            [a.x + f.hw + 2.5, a.y + f.length - 4],
            [a.x - 1, a.y + f.length],
          ]),
          0.3,
        ),
      );
      continue;
    }
    const top = kind === 'heels' || kind === 'sandals' ? a.y + 8 : a.y + 2;
    const shoe: Pt[] = [
      [a.x - f.hw - 1, top],
      [a.x - f.hw - 2, a.y + f.length - 7],
      [a.x - 1, a.y + f.length + (kind === 'heels' ? 2 : 1)],
      [a.x + f.hw + 2, a.y + f.length - 7],
      [a.x + f.hw + 1, top],
    ];
    if (kind === 'sandals') {
      out.body.push(
        ...[a.y + 10, a.y + 17].map((y) =>
          line(
            m([
              [a.x - f.hw - 1.5, y],
              [a.x + f.hw + 1.5, y],
            ]),
          ),
        ),
      );
      out.trim!.push(
        smooth(
          m([
            [a.x - f.hw - 2, a.y + f.length - 5],
            [a.x - 1, a.y + f.length + 2.5],
            [a.x + f.hw + 2, a.y + f.length - 5],
            [a.x - 1, a.y + f.length - 1],
          ]),
          0.3,
        ),
      );
      continue;
    }
    out.body.push(smooth(m(shoe), 0.35));
    if (kind === 'sneakers') {
      out.trim!.push(
        smooth(
          m([
            [a.x - f.hw - 2.5, a.y + f.length - 6],
            [a.x - 1, a.y + f.length + 3.5],
            [a.x + f.hw + 2.5, a.y + f.length - 6],
            [a.x - 1, a.y + f.length + 0.5],
          ]),
          0.3,
        ),
      );
      out.lines!.push(
        line(
          m([
            [a.x - 3, a.y + 6],
            [a.x + 3, a.y + 6],
          ]),
        ),
        line(
          m([
            [a.x - 3, a.y + 10],
            [a.x + 3, a.y + 10],
          ]),
        ),
      );
    }
    if (kind === 'loafers')
      out.lines!.push(
        line(
          m([
            [a.x - f.hw + 1, a.y + 9],
            [a.x + f.hw - 1, a.y + 9],
          ]),
        ),
      );
  }
  return out;
}

/**
 * The worn shape of a garment category on a body.
 * `layer` says how it stacks: -1 boots (under trouser legs), 0 bottoms, 1 tops/dresses, 2 mid, 3 outer, 4 shoes, 5 accessories.
 */
export function wornShape(
  body: Body,
  category: string,
): { shape: WornShape; layer: number } | null {
  const b = body;
  const hipHem = b.hipY + 8;
  const knee = b.leg[0].y;
  const ankle = b.leg[b.leg.length - 1].y;
  switch (category) {
    case 'tshirt':
      return { layer: 1, shape: top(b, { hemY: hipHem, ease: 3, sleeve: 0.24, neck: 'crew' }) };
    case 'polo': {
      const s = top(b, { hemY: hipHem, ease: 3, sleeve: 0.24, neck: 'collar' });
      s.trim = both([
        [100 - b.neck.hw - 4, b.neck.bottom - 4],
        [100 - b.neck.hw - 10, b.neck.bottom + 6],
        [100, b.neck.bottom + 8],
      ]).map((p) => smooth(p, 0.2));
      s.dots = [
        [101, b.neck.bottom + 12],
        [101, b.neck.bottom + 20],
      ];
      return { layer: 1, shape: s };
    }
    case 'tank-top':
      return { layer: 1, shape: top(b, { hemY: b.hipY, ease: 1.5, sleeve: 0, neck: 'strap' }) };
    case 'shirt': {
      const s = top(b, { hemY: hipHem + 6, ease: 3.5, sleeve: 0.86, neck: 'collar', hemFlare: 1 });
      s.trim = both([
        [100 - b.neck.hw - 3, b.neck.bottom - 6],
        [100 - b.neck.hw - 9, b.neck.bottom + 6],
        [100, b.neck.bottom + 7],
      ]).map((p) => smooth(p, 0.2));
      s.lines = [
        line([
          [100, b.neck.bottom + 6],
          [100, hipHem + 6],
        ]),
      ];
      s.dots = [40, 62, 84, 106, 128].map((dy) => [102, b.neck.bottom + dy] as Pt);
      return { layer: 1, shape: s };
    }
    case 'blouse':
      return {
        layer: 1,
        shape: top(b, { hemY: hipHem, ease: 5, sleeve: 0.62, neck: 'scoop', hemFlare: 3 }),
      };
    case 'sweater': {
      const s = top(b, { hemY: hipHem + 4, ease: 5, sleeve: 0.86, neck: 'crew' });
      s.trim = [
        smooth(
          [
            [100 - torsoHw(b, hipHem - 4, 5), hipHem - 4],
            [100 - torsoHw(b, hipHem + 4, 5), hipHem + 4],
            [100 + torsoHw(b, hipHem + 4, 5), hipHem + 4],
            [100 + torsoHw(b, hipHem - 4, 5), hipHem - 4],
          ],
          0.1,
        ),
      ];
      return { layer: 2, shape: s };
    }
    case 'hoodie': {
      const s = top(b, { hemY: hipHem + 4, ease: 6, sleeve: 0.86, neck: 'crew' });
      s.trim = [
        smooth(
          [
            [100 - b.neck.hw - 14, b.neck.bottom],
            [100, b.neck.bottom - 10],
            [100 + b.neck.hw + 14, b.neck.bottom],
            [100, b.neck.bottom + 10],
          ],
          0.4,
        ),
      ];
      s.lines = [
        line([
          [100 - 22, b.waistY + 14],
          [100 + 22, b.waistY + 14],
        ]),
        line([
          [96, b.neck.bottom + 8],
          [95, b.chestY + 6],
        ]),
        line([
          [104, b.neck.bottom + 8],
          [105, b.chestY + 6],
        ]),
      ];
      return { layer: 2, shape: s };
    }
    case 'cardigan': {
      const s = top(b, { hemY: hipHem + 6, ease: 6, sleeve: 0.86, neck: 'v' });
      s.lines = [
        line([
          [100, b.neck.bottom + 34],
          [100, hipHem + 6],
        ]),
      ];
      s.dots = [50, 72, 94, 116].map((dy) => [102, b.neck.bottom + dy] as Pt);
      return { layer: 2, shape: s };
    }
    case 'jacket':
    case 'leather-jacket':
    case 'denim-jacket':
    case 'puffer':
      return {
        layer: 3,
        shape: outer(b, {
          hemY: hipHem + 12,
          ease: category === 'puffer' ? 11 : 7.5,
          vY: b.chestY + 6,
          lapels: category === 'leather-jacket' || category === 'denim-jacket',
        }),
      };
    case 'blazer':
      return {
        layer: 3,
        shape: outer(b, { hemY: hipHem + 18, ease: 7, vY: b.waistY - 6, lapels: true }),
      };
    case 'coat':
      return {
        layer: 3,
        shape: outer(b, { hemY: knee + 18, ease: 9, vY: b.chestY + 22, lapels: true }),
      };
    case 'raincoat':
      return {
        layer: 3,
        shape: outer(b, { hemY: knee + 12, ease: 9, vY: b.chestY + 14, lapels: true }),
      };
    case 'jeans':
    case 'chinos':
    case 'trousers':
      return {
        layer: 0,
        shape: trousers(b, {
          hemY: ankle - 2,
          ease: category === 'trousers' ? 4.5 : 3,
          flare: category === 'trousers' ? 2 : 0,
        }),
      };
    case 'joggers': {
      const s = trousers(b, { hemY: ankle - 6, ease: 5 });
      return { layer: 0, shape: s };
    }
    case 'leggings':
      return { layer: 0, shape: trousers(b, { hemY: ankle - 4, ease: 0.8 }) };
    case 'shorts':
      return { layer: 0, shape: trousers(b, { hemY: b.crotchY + 44, ease: 5, flare: 2 }) };
    case 'skirt':
      return { layer: 0, shape: skirt(b, knee + 24, 20) };
    case 'dress': {
      const bodice = top(b, { hemY: b.waistY + 4, ease: 2, sleeve: 0, neck: 'strap' });
      const sk = skirt(b, knee + 32, 30, b.waistY);
      return {
        layer: 1,
        shape: {
          body: [...sk.body, ...bodice.body],
          lines: [
            line([
              [100 - torsoHw(b, b.waistY, 2), b.waistY + 2],
              [100 + torsoHw(b, b.waistY, 2), b.waistY + 2],
            ]),
          ],
        },
      };
    }
    case 'jumpsuit': {
      const legs = trousers(b, { hemY: ankle - 4, ease: 5, flare: 3, riseY: b.waistY });
      const bodice = top(b, { hemY: b.waistY + 8, ease: 2.5, sleeve: 0, neck: 'strap' });
      return {
        layer: 1,
        shape: {
          body: [...legs.body, ...bodice.body],
          trim: [
            smooth(
              [
                [100 - torsoHw(b, b.waistY - 3, 3), b.waistY - 3],
                [100 - torsoHw(b, b.waistY + 5, 3), b.waistY + 5],
                [100 + torsoHw(b, b.waistY + 5, 3), b.waistY + 5],
                [100 + torsoHw(b, b.waistY - 3, 3), b.waistY - 3],
              ],
              0.1,
            ),
          ],
        },
      };
    }
    case 'suit': {
      const legs = trousers(b, { hemY: ankle - 2, ease: 4.5 });
      const jacket = outer(b, { hemY: hipHem + 18, ease: 7, vY: b.waistY - 6, lapels: true });
      return {
        layer: 3,
        shape: { body: [...legs.body, ...jacket.body], trim: jacket.trim, lines: jacket.lines },
      };
    }
    case 'sneakers':
    case 'shoes':
    case 'loafers':
    case 'heels':
    case 'sandals':
      return { layer: 4, shape: shoes(b, category) };
    case 'boots':
      // Put on before the trousers, so the trouser legs fall over the shaft.
      return { layer: -1, shape: shoes(b, category) };
    case 'scarf': {
      const y = b.neck.bottom;
      return {
        layer: 5,
        shape: {
          body: [
            smooth(
              [
                [100 - b.neck.hw - 9, y - 10],
                [100, y - 4],
                [100 + b.neck.hw + 9, y - 10],
                [100 + b.neck.hw + 11, y + 4],
                [100, y + 12],
                [100 - b.neck.hw - 11, y + 4],
              ],
              0.4,
            ),
            smooth(
              [
                [100 + 2, y + 4],
                [100 + 14, y + 6],
                [100 + 16, b.chestY + 46],
                [100 + 4, b.chestY + 48],
              ],
              0.2,
            ),
          ],
          lines: [
            line([
              [100 + 5, b.chestY + 48],
              [100 + 5, b.chestY + 54],
            ]),
            line([
              [100 + 10, b.chestY + 47],
              [100 + 10, b.chestY + 53],
            ]),
            line([
              [100 + 15, b.chestY + 46],
              [100 + 15, b.chestY + 52],
            ]),
          ],
        },
      };
    }
    case 'beanie': {
      const h = b.head;
      return {
        layer: 5,
        shape: {
          body: [
            smooth(
              [
                [h.cx - h.rx - 2, h.cy - 4],
                [h.cx - h.rx * 0.8, h.cy - h.ry - 4],
                [h.cx, h.cy - h.ry - 9],
                [h.cx + h.rx * 0.8, h.cy - h.ry - 4],
                [h.cx + h.rx + 2, h.cy - 4],
              ],
              0.4,
            ),
          ],
          trim: [
            smooth(
              [
                [h.cx - h.rx - 3, h.cy - 12],
                [h.cx + h.rx + 3, h.cy - 12],
                [h.cx + h.rx + 3, h.cy - 2],
                [h.cx - h.rx - 3, h.cy - 2],
              ],
              0.1,
            ),
          ],
        },
      };
    }
    case 'cap': {
      const h = b.head;
      return {
        layer: 5,
        shape: {
          body: [
            smooth(
              [
                [h.cx - h.rx - 1, h.cy - 8],
                [h.cx - h.rx * 0.7, h.cy - h.ry - 2],
                [h.cx, h.cy - h.ry - 5],
                [h.cx + h.rx * 0.7, h.cy - h.ry - 2],
                [h.cx + h.rx + 1, h.cy - 8],
              ],
              0.4,
            ),
          ],
          trim: [
            smooth(
              [
                [h.cx - h.rx, h.cy - 10],
                [h.cx + h.rx + 12, h.cy - 8],
                [h.cx + h.rx + 10, h.cy - 4],
                [h.cx - h.rx, h.cy - 6],
              ],
              0.2,
            ),
          ],
        },
      };
    }
    case 'belt': {
      const y = b.waistY + 6;
      const hw = torsoHw(b, y, 4);
      return {
        layer: 5,
        shape: {
          body: [
            smooth(
              [
                [100 - hw, y - 3],
                [100 + hw, y - 3],
                [100 + hw, y + 4],
                [100 - hw, y + 4],
              ],
              0.05,
            ),
          ],
          trim: [
            smooth(
              [
                [96, y - 4],
                [104, y - 4],
                [104, y + 5],
                [96, y + 5],
              ],
              0.05,
            ),
          ],
        },
      };
    }
    case 'tie': {
      const y = b.neck.bottom + 6;
      return {
        layer: 5,
        shape: {
          body: [
            smooth(
              [
                [97, y],
                [103, y],
                [102, y + 8],
                [105, b.waistY - 10],
                [100, b.waistY - 2],
                [95, b.waistY - 10],
                [98, y + 8],
              ],
              0.1,
            ),
          ],
        },
      };
    }
    case 'bag': {
      const hand = b.arm[b.arm.length - 1];
      const x = 200 - hand.x; // carried in the right hand
      const y = hand.y - 2;
      const w = b.kind === 'female' ? 17 : 19;
      return {
        layer: 5,
        shape: {
          body: [
            smooth(
              [
                [x - w, y + 8],
                [x + w, y + 8],
                [x + w + 3, y + 44],
                [x - w - 3, y + 44],
              ],
              0.08,
            ),
          ],
          lines: [
            line([
              [x - w * 0.55, y + 8],
              [x - w * 0.4, y - 10],
              [x + w * 0.4, y - 10],
              [x + w * 0.55, y + 8],
            ]),
          ],
          trim: [
            smooth(
              [
                [x - 3, y + 14],
                [x + 3, y + 14],
                [x + 3, y + 19],
                [x - 3, y + 19],
              ],
              0.05,
            ),
          ],
        },
      };
    }
    default:
      return null;
  }
}
