import type { OpeningFamily } from '@/api/openings';


export const OPENINGS: OpeningFamily[] = [
  {
    name: 'Ruy Lopez',
    code: 'C60-C99',
    variants: 2,
    items: [
      { eco: 'C60', name: 'Ruy Lopez' },
      { eco: 'C90', name: 'Ruy Lopez: закрытый вариант' },
    ],
  },
  {
    name: 'QGD',
    code: 'D30-D69',
    variants: 1,
    items: [{ eco: 'D37', name: 'QGD: вариация с 4.Nf3' }],
  },
  {
    name: 'Sicilian Defense',
    code: 'B20-B99',
    variants: 2,
    items: [
      { eco: 'B90', name: 'Sicilian Defense: Najdorf Variation' },
      { eco: 'B31', name: 'Sicilian Defense: Rossolimo Attack' },
    ],
  },
  {
    name: 'Italian Game',
    code: 'C50-C59',
    variants: 1,
    items: [{ eco: 'C50', name: 'Italian Game' }],
  },
  {
    name: 'Slav Defense',
    code: 'D10-D19',
    variants: 1,
    items: [{ eco: 'D16', name: 'Slav Defense' }],
  },
  {
    name: 'French Defense',
    code: 'C00-C19',
    variants: 1,
    items: [{ eco: 'C00', name: 'French Defense' }],
  },
  {
    name: 'Caro-Kann Defense',
    code: 'B10-B19',
    variants: 1,
    items: [{ eco: 'B12', name: 'Caro-Kann Defense' }],
  },
  {
    name: 'Indian Defense',
    code: 'A45-A79',
    variants: 2,
    items: [
      { eco: 'A45', name: 'Indian Defense' },
      { eco: 'E60', name: "King's Indian Defense" },
    ],
  },
];
