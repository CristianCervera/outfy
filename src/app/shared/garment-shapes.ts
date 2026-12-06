/**
 * Hand-drawn silhouettes of each garment category in a 100×100 box.
 * `body` is filled with the garment colour/pattern, `trim` with a darker
 * shade (soles, cuffs, buckles), and `lines` are stroked details.
 */
export interface Shape {
  body: string[];
  trim?: string[];
  lines?: string[];
  dots?: [number, number, number][];
}

const SHORT_SLEEVE_TOP =
  'M30 18 L40 13 Q50 22 60 13 L70 18 L87 32 L79 43 L70 37 L70 88 L30 88 L30 37 L21 43 L13 32 Z';
const LONG_SLEEVE_TOP =
  'M32 16 L42 11 Q50 19 58 11 L68 16 L80 26 L89 72 L79 74 L70 40 L70 88 L30 88 L30 40 L21 74 L11 72 L20 26 Z';
const HIP_JACKET =
  'M31 15 L42 10 L50 14 L58 10 L69 15 L81 25 L90 74 L80 76 L71 40 L72 90 L28 90 L29 40 L20 76 L10 74 L19 25 Z';
const LONG_COAT =
  'M31 13 L42 8 L50 12 L58 8 L69 13 L81 23 L90 70 L80 72 L71 38 L75 97 L25 97 L29 38 L20 72 L10 70 L19 23 Z';
const TROUSERS = 'M29 7 L71 7 L75 95 L56 95 L50 33 L44 95 L25 95 Z';
const SHOE_SOLE = 'M7 72 L93 72 L93 79 Q93 81 91 81 L9 81 Q7 81 7 79 Z';

export const SHAPES: Record<string, Shape> = {
  tshirt: {
    body: [SHORT_SLEEVE_TOP],
    lines: ['M40 13 Q50 22 60 13', 'M30 37 L30 30', 'M70 37 L70 30'],
  },
  'tank-top': {
    body: ['M36 10 L42 10 Q50 30 58 10 L64 10 Q63 25 71 32 L71 88 L29 88 L29 32 Q37 25 36 10 Z'],
    lines: ['M42 10 Q50 30 58 10'],
  },
  shirt: {
    body: [LONG_SLEEVE_TOP],
    lines: [
      'M42 11 L46 21 L50 15 L54 21 L58 11',
      'M50 15 L50 88',
      'M80 70 L89 68',
      'M11 68 L20 70',
    ],
    dots: [
      [52.5, 30, 1.1],
      [52.5, 44, 1.1],
      [52.5, 58, 1.1],
      [52.5, 72, 1.1],
    ],
  },
  blouse: {
    body: [
      'M32 17 L42 12 Q50 20 58 12 L68 17 L84 34 Q80 42 74 42 L70 38 Q74 64 76 88 Q50 93 24 88 Q26 64 30 38 L26 42 Q20 42 16 34 Z',
    ],
    lines: [
      'M42 12 Q50 20 58 12',
      'M46 17 Q50 24 54 17',
      'M76 42 Q72 38 70 38',
      'M24 42 Q28 38 30 38',
    ],
  },
  polo: {
    body: [SHORT_SLEEVE_TOP],
    lines: [
      'M40 13 L45 22 L50 17 L55 22 L60 13',
      'M50 17 L50 32',
      'M79 43 L72 38',
      'M21 43 L28 38',
    ],
    dots: [
      [52, 23, 1],
      [52, 29, 1],
    ],
  },
  sweater: {
    body: [LONG_SLEEVE_TOP],
    trim: [
      'M30 82 L70 82 L70 88 L30 88 Z',
      'M79 74 L89 72 L88 67 L78 69 Z',
      'M21 74 L11 72 L12 67 L22 69 Z',
    ],
    lines: ['M42 11 Q50 19 58 11', 'M41 14 Q50 23 59 14'],
  },
  hoodie: {
    body: ['M38 16 Q36 2 50 2 Q64 2 62 16 Z', LONG_SLEEVE_TOP],
    trim: ['M30 82 L70 82 L70 88 L30 88 Z'],
    lines: [
      'M42 12 Q50 22 58 12',
      'M46 20 L45 34',
      'M54 20 L55 34',
      'M37 62 L63 62 L67 80 L33 80 Z',
    ],
  },
  cardigan: {
    body: [LONG_SLEEVE_TOP],
    trim: ['M30 83 L70 83 L70 88 L30 88 Z'],
    lines: ['M42 11 L50 46 L58 11', 'M50 46 L50 88'],
    dots: [
      [52.5, 54, 1.2],
      [52.5, 64, 1.2],
      [52.5, 74, 1.2],
    ],
  },
  jacket: {
    body: [HIP_JACKET],
    trim: ['M28 85 L72 85 L72 90 L28 90 Z'],
    lines: [
      'M42 10 L46 18 L50 14 L54 18 L58 10',
      'M50 14 L50 90',
      'M34 60 L44 60',
      'M56 60 L66 60',
    ],
  },
  'denim-jacket': {
    body: [HIP_JACKET],
    trim: ['M28 84 L72 84 L72 90 L28 90 Z'],
    lines: [
      'M42 10 L45 19 L50 14 L55 19 L58 10',
      'M50 14 L50 90',
      'M33 32 L46 32 L46 42 L33 42 Z',
      'M54 32 L67 32 L67 42 L54 42 Z',
      'M33 50 L33 84',
      'M67 50 L67 84',
    ],
    dots: [
      [52.5, 28, 1],
      [52.5, 48, 1],
      [52.5, 64, 1],
      [52.5, 78, 1],
    ],
  },
  'leather-jacket': {
    body: [HIP_JACKET],
    trim: ['M28 84 L72 84 L72 90 L28 90 Z'],
    lines: [
      'M42 10 L36 26 L46 30 L58 10',
      'M46 30 L62 90',
      'M58 10 L66 24 L58 30',
      'M33 56 L42 52',
      'M60 46 L68 44',
    ],
  },
  blazer: {
    body: [HIP_JACKET],
    lines: [
      'M42 10 L44 22 L40 26 L50 52 L60 26 L56 22 L58 10',
      'M50 52 L50 90',
      'M33 70 L43 70',
      'M57 70 L67 70',
      'M57 34 L64 34',
    ],
    dots: [
      [52.5, 60, 1.3],
      [52.5, 70, 1.3],
    ],
  },
  coat: {
    body: [LONG_COAT],
    lines: [
      'M42 8 L44 20 L39 25 L49 48 L60 25 L56 20 L58 8',
      'M49 48 L52 97',
      'M31 66 L41 68',
      'M59 68 L69 66',
    ],
    dots: [
      [55, 52, 1.4],
      [55, 64, 1.4],
      [44, 52, 1.4],
      [44, 64, 1.4],
    ],
  },
  puffer: {
    body: [
      'M32 15 L40 6 L60 6 L68 15 L81 25 L90 74 L80 76 L71 40 L72 90 L28 90 L29 40 L20 76 L10 74 L19 25 Z',
    ],
    trim: ['M40 6 L60 6 L60 14 L40 14 Z'],
    lines: [
      'M29 28 L71 28',
      'M29 44 L71 44',
      'M29 60 L72 60',
      'M28 76 L72 76',
      'M50 14 L50 90',
      'M19 40 L27 38',
      'M81 40 L73 38',
      'M16 56 L25 55',
      'M84 56 L75 55',
    ],
  },
  raincoat: {
    body: ['M38 14 Q36 0 50 0 Q64 0 62 14 Z', LONG_COAT],
    lines: [
      'M42 9 Q50 16 58 9',
      'M50 12 L50 97',
      'M29 52 L71 52',
      'M32 68 L42 68',
      'M58 68 L68 68',
    ],
    dots: [
      [53, 24, 1.2],
      [53, 36, 1.2],
      [53, 62, 1.2],
      [53, 80, 1.2],
    ],
  },
  jeans: {
    body: [TROUSERS],
    lines: [
      'M29 14 L71 14',
      'M33 14 Q36 26 46 22',
      'M67 14 Q64 26 54 22',
      'M50 14 L50 33',
      'M27 88 L45 88',
      'M55 88 L73 88',
    ],
    dots: [[50, 10.5, 1.2]],
  },
  trousers: {
    body: [TROUSERS],
    lines: ['M29 14 L71 14', 'M37 14 L35 95', 'M63 14 L65 95', 'M50 14 L50 33'],
  },
  chinos: {
    body: [TROUSERS],
    lines: ['M29 14 L71 14', 'M34 14 Q36 22 42 22', 'M66 14 Q64 22 58 22', 'M50 14 L50 33'],
    dots: [[50, 10.5, 1.1]],
  },
  joggers: {
    body: ['M29 7 L71 7 L74 88 L57 88 L50 33 L43 88 L26 88 Z'],
    trim: [
      'M29 7 L71 7 L71 15 L29 15 Z',
      'M26 88 L43 88 L43 95 L27 95 Z',
      'M57 88 L74 88 L73 95 L57 95 Z',
    ],
    lines: ['M48 15 L46 26', 'M52 15 L54 26'],
  },
  shorts: {
    body: ['M27 12 L73 12 L78 58 L54 60 L50 36 L46 60 L22 58 Z'],
    lines: ['M27 19 L73 19', 'M50 19 L50 36', 'M33 19 Q36 28 44 26', 'M67 19 Q64 28 56 26'],
  },
  skirt: {
    body: ['M34 12 L66 12 L82 82 Q50 90 18 82 Z'],
    lines: ['M34 19 L66 19', 'M42 19 L36 86', 'M50 19 L50 88', 'M58 19 L64 86'],
  },
  leggings: {
    body: ['M33 7 L67 7 L64 95 L54 95 L50 33 L46 95 L36 95 Z'],
    trim: ['M33 7 L67 7 L67 14 L33 14 Z'],
  },
  dress: {
    body: [
      'M39 6 L44 6 Q50 16 56 6 L61 6 L63 30 Q61 37 59 40 L82 93 Q50 99 18 93 L41 40 Q39 37 37 30 Z',
    ],
    lines: ['M44 6 Q50 16 56 6', 'M41 40 Q50 44 59 40', 'M45 42 L38 95', 'M55 42 L62 95'],
  },
  jumpsuit: {
    body: [
      'M36 6 L42 6 Q50 24 58 6 L64 6 Q63 20 70 28 L70 46 L74 95 L56 95 L50 52 L44 95 L26 95 L30 46 L30 28 Q37 20 36 6 Z',
    ],
    trim: ['M30 42 L70 42 L70 48 L30 48 Z'],
    lines: ['M42 6 Q50 24 58 6'],
  },
  suit: {
    body: [
      'M32 58 L68 58 L71 97 L55 97 L50 66 L45 97 L29 97 Z',
      'M33 9 L42 6 L50 10 L58 6 L67 9 L80 19 L87 56 L78 58 L70 30 L70 64 L30 64 L30 30 L22 58 L13 56 L20 19 Z',
    ],
    trim: ['M45 10 L50 10 L55 10 L52 34 L50 36 L48 34 Z'],
    lines: [
      'M42 6 L44 16 L40 20 L50 40 L60 20 L56 16 L58 6',
      'M50 40 L50 64',
      'M37 97 L38 66',
      'M63 97 L62 66',
    ],
    dots: [[52.5, 48, 1.2]],
  },
  sneakers: {
    body: ['M10 72 Q9 56 20 50 L34 46 Q44 54 58 56 L82 60 Q93 63 93 72 Z'],
    trim: [SHOE_SOLE, 'M8 60 Q8 52 14 50 L16 72 L8 72 Z'],
    lines: ['M36 50 L42 46', 'M42 53 L48 48', 'M48 55 L54 50', 'M30 62 Q50 66 70 64'],
  },
  shoes: {
    body: ['M8 72 Q8 58 22 56 L44 54 Q62 56 78 62 Q93 66 93 72 Z'],
    trim: ['M6 72 L94 72 L94 76 L6 76 Z', 'M6 76 L22 76 L22 81 L6 81 Z'],
    lines: ['M40 56 Q46 62 56 58', 'M44 57 L48 60', 'M48 56 L52 59'],
  },
  loafers: {
    body: ['M8 72 Q8 58 22 57 L42 55 Q62 56 78 62 Q93 66 93 72 Z'],
    trim: [
      'M6 72 L94 72 L94 76 L6 76 Z',
      'M6 76 L20 76 L20 80 L6 80 Z',
      'M46 58 L64 60 L62 64 L46 62 Z',
    ],
    lines: ['M42 56 Q52 66 68 62'],
  },
  boots: {
    body: ['M22 10 L52 10 L54 50 Q70 54 84 60 Q93 64 93 74 L20 74 Q20 40 22 10 Z'],
    trim: ['M18 74 L94 74 L94 82 L18 82 Z', 'M22 10 L52 10 L52 16 L22 16 Z'],
    lines: ['M50 20 L50 50', 'M46 24 L54 24', 'M46 32 L54 32', 'M46 40 L54 40'],
  },
  heels: {
    body: [
      'M10 48 Q24 46 40 62 Q54 72 80 70 Q92 70 92 76 L82 78 Q58 78 44 72 Q32 64 22 62 L22 66 L14 66 Q10 56 10 48 Z',
    ],
    trim: ['M18 64 L24 64 L22 88 L19 88 Z', 'M72 76 L92 76 L92 79 L72 79 Z'],
    lines: ['M40 62 Q50 60 58 70'],
  },
  sandals: {
    body: ['M30 71 Q34 56 44 54 Q54 56 58 71 Z', 'M62 71 Q66 60 74 60 Q80 62 82 71 Z'],
    trim: ['M7 71 L93 71 Q95 76 91 79 L10 79 Q5 77 7 71 Z'],
    lines: ['M18 71 Q22 62 30 64'],
  },
  cap: {
    body: ['M16 62 Q16 28 50 26 Q82 28 82 62 Z'],
    trim: ['M62 58 Q88 54 97 64 Q90 68 62 66 Z', 'M47 24 L53 24 L53 28 L47 28 Z'],
    lines: ['M50 28 L50 62', 'M34 31 Q30 46 30 62', 'M66 31 Q70 46 70 62'],
  },
  beanie: {
    body: ['M20 66 Q20 22 50 20 Q80 22 80 66 Z'],
    trim: ['M17 62 L83 62 L83 80 L17 80 Z'],
    lines: [
      'M26 66 L26 78',
      'M36 66 L36 78',
      'M46 66 L46 78',
      'M56 66 L56 78',
      'M66 66 L66 78',
      'M76 66 L76 78',
    ],
    dots: [[50, 15, 7]],
  },
  scarf: {
    body: [
      'M28 8 L72 8 L72 30 L58 34 L62 88 L46 90 L44 36 L28 30 Z',
      'M44 36 L34 80 L24 78 L32 32 Z',
    ],
    lines: [
      'M28 18 L72 18',
      'M47 90 L47 96',
      'M51 90 L51 96',
      'M55 89 L55 95',
      'M59 89 L59 95',
      'M26 79 L24 85',
      'M30 80 L28 86',
    ],
  },
  bag: {
    body: ['M16 40 L84 40 L90 90 L10 90 Z'],
    trim: ['M44 46 L56 46 L56 54 L44 54 Z'],
    lines: [
      'M32 40 Q32 12 50 12 Q68 12 68 40',
      'M36 40 Q36 18 50 18 Q64 18 64 40',
      'M16 50 L84 50',
    ],
  },
  belt: {
    body: ['M4 42 L96 42 L96 58 L4 58 Z'],
    trim: ['M30 38 L46 38 L46 62 L30 62 Z'],
    lines: ['M34 42 L34 58', 'M60 50 L60 50', 'M66 50 L66 50', 'M72 50 L72 50'],
    dots: [
      [62, 50, 1.4],
      [72, 50, 1.4],
      [82, 50, 1.4],
    ],
  },
  tie: {
    body: ['M44 6 L56 6 L58 14 L54 19 L63 80 L50 95 L37 80 L46 19 L42 14 Z'],
    lines: ['M42 14 L58 14', 'M46 19 L54 19'],
  },
};

/** Fabric the illustration imitates: drives its texture and sheen. */
export type Material = 'cotton' | 'knit' | 'denim' | 'leather' | 'silk' | 'wool' | 'technical';

export const MATERIALS: Record<string, Material> = {
  tshirt: 'cotton',
  'tank-top': 'cotton',
  shirt: 'cotton',
  blouse: 'silk',
  polo: 'cotton',
  sweater: 'knit',
  hoodie: 'cotton',
  cardigan: 'knit',
  jacket: 'technical',
  'denim-jacket': 'denim',
  'leather-jacket': 'leather',
  blazer: 'wool',
  coat: 'wool',
  puffer: 'technical',
  raincoat: 'technical',
  jeans: 'denim',
  trousers: 'wool',
  chinos: 'cotton',
  joggers: 'cotton',
  shorts: 'cotton',
  skirt: 'silk',
  leggings: 'technical',
  dress: 'silk',
  jumpsuit: 'cotton',
  suit: 'wool',
  sneakers: 'technical',
  shoes: 'leather',
  loafers: 'leather',
  boots: 'leather',
  heels: 'leather',
  sandals: 'leather',
  cap: 'cotton',
  beanie: 'knit',
  scarf: 'knit',
  bag: 'leather',
  belt: 'leather',
  tie: 'silk',
};

/** Soft creases, drawn blurred: a light and a dark stroke per fold. */
export const FOLDS: Record<string, string[]> = {
  tshirt: [
    'M33 45 Q38 52 34 62',
    'M67 45 Q62 52 66 62',
    'M42 70 Q50 74 58 70',
    'M20 36 Q24 38 27 36',
  ],
  'tank-top': ['M36 50 Q40 60 37 72', 'M64 50 Q60 60 63 72'],
  shirt: [
    'M34 46 Q39 56 35 66',
    'M66 46 Q61 56 65 66',
    'M20 40 Q22 52 19 64',
    'M80 40 Q78 52 81 64',
  ],
  blouse: ['M36 50 Q40 62 35 80', 'M64 50 Q60 62 65 80'],
  polo: ['M34 48 Q38 56 35 66', 'M66 48 Q62 56 65 66'],
  sweater: [
    'M35 46 Q40 56 36 70',
    'M65 46 Q60 56 64 70',
    'M20 42 Q23 52 19 62',
    'M80 42 Q77 52 81 62',
  ],
  hoodie: [
    'M35 44 Q40 52 36 60',
    'M65 44 Q60 52 64 60',
    'M20 42 Q23 52 19 62',
    'M80 42 Q77 52 81 62',
  ],
  cardigan: ['M36 48 Q40 58 37 72', 'M64 48 Q60 58 63 72'],
  jacket: [
    'M34 46 Q39 58 35 72',
    'M66 46 Q61 58 65 72',
    'M19 42 Q22 54 18 66',
    'M81 42 Q78 54 82 66',
  ],
  'denim-jacket': ['M35 50 Q39 60 35 74', 'M65 50 Q61 60 65 74'],
  'leather-jacket': ['M34 48 Q38 60 34 74', 'M19 42 Q22 54 18 66', 'M81 42 Q78 54 82 66'],
  blazer: ['M35 40 Q38 52 35 64', 'M65 40 Q62 52 65 64'],
  coat: [
    'M34 46 Q38 62 33 84',
    'M66 46 Q62 62 67 84',
    'M19 40 Q22 52 18 64',
    'M81 40 Q78 52 82 64',
  ],
  raincoat: ['M34 46 Q38 62 33 84', 'M66 46 Q62 62 67 84'],
  jeans: [
    'M36 40 Q40 46 37 52',
    'M64 40 Q60 46 63 52',
    'M33 66 Q38 68 41 66',
    'M59 66 Q63 68 67 66',
    'M31 82 Q36 84 42 82',
  ],
  trousers: [
    'M38 40 Q41 48 38 58',
    'M62 40 Q59 48 62 58',
    'M32 70 Q37 72 42 70',
    'M58 70 Q63 72 68 70',
  ],
  chinos: [
    'M37 40 Q40 48 37 56',
    'M63 40 Q60 48 63 56',
    'M32 70 Q37 72 42 70',
    'M58 70 Q63 72 68 70',
  ],
  joggers: [
    'M36 36 Q40 46 36 56',
    'M64 36 Q60 46 64 56',
    'M31 74 Q36 77 41 74',
    'M59 74 Q64 77 69 74',
  ],
  shorts: ['M33 30 Q38 38 34 48', 'M67 30 Q62 38 66 48'],
  skirt: ['M44 24 Q41 50 36 82', 'M56 24 Q59 50 64 82', 'M50 26 Q49 56 48 84'],
  dress: ['M46 46 Q40 70 33 92', 'M54 46 Q60 70 67 92', 'M50 48 Q50 72 49 94'],
  jumpsuit: ['M38 56 Q41 66 38 80', 'M62 56 Q59 66 62 80'],
  suit: ['M36 34 Q39 44 36 54', 'M64 34 Q61 44 64 54', 'M36 72 Q40 74 44 72'],
  scarf: ['M40 34 Q44 50 42 66', 'M55 40 Q57 60 55 80'],
  bag: ['M28 56 Q50 60 72 56'],
};

/** Visible stitching (topstitch), drawn as a fine dashed line. */
export const STITCHES: Record<string, string[]> = {
  jeans: [
    'M30 13.5 L70 13.5',
    'M34 15 Q37 25 46 21.5',
    'M66 15 Q63 25 54 21.5',
    'M49 15 L49 32',
    'M27 89 L44 89',
    'M56 89 L73 89',
  ],
  'denim-jacket': [
    'M34 33 L45 33 L45 41 L34 41 Z',
    'M55 33 L66 33 L66 41 L55 41 Z',
    'M29 84.5 L71 84.5',
  ],
  chinos: ['M30 13.5 L70 13.5'],
  shirt: ['M48.5 16 L48.5 88', 'M51.5 16 L51.5 88'],
  jacket: ['M48.5 15 L48.5 89', 'M29 85.5 L71 85.5'],
  'leather-jacket': ['M29 84.5 L71 84.5'],
  coat: ['M30 94 L74 94'],
  puffer: ['M29 27 L71 27', 'M29 43 L71 43', 'M29 59 L72 59', 'M28 75 L72 75'],
  raincoat: ['M30 94 L74 94'],
  boots: ['M20 72.5 L92 72.5'],
  sneakers: ['M12 70.5 L90 70.5'],
  shoes: ['M10 71 L90 71'],
  loafers: ['M10 71 L90 71', 'M46 58 L63 60'],
  bag: ['M18 43 L82 43', 'M14 86 L86 86'],
  belt: ['M6 45 L96 45', 'M6 55 L96 55'],
  cap: ['M50 29 L50 61'],
};
