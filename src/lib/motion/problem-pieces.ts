import type { ProblemDrawing } from '@/lib/schemas/companies/problems'

export type PieceLayout = ProblemDrawing | 'mucchio'

const TONES = {
  paper: 'var(--neutral-50)',
  mist: 'var(--neutral-400)',
  slate: 'var(--neutral-700)',
  coal: 'var(--neutral-800)',
  rust: 'var(--brand-500)',
} as const

type Piece = readonly [x: number, y: number, width: number, height: number, rotation: number, tone: keyof typeof TONES]

// biome-ignore format: una riga per pezzo, nello stesso ordine in ogni disegno.
const LAYOUTS: Readonly<Record<PieceLayout, readonly Piece[]>> = {
  mucchio: [
    [20, 26, 34, 12, -24, 'slate'],
    [44, 18, 26, 30, 17, 'coal'],
    [30, 46, 24, 8, 38, 'mist'],
    [52, 42, 20, 9, -41, 'mist'],
    [24, 60, 22, 20, 12, 'slate'],
    [58, 54, 24, 18, -14, 'coal'],
    [42, 66, 18, 20, 29, 'slate'],
    [36, 34, 16, 7, -63, 'paper'],
    [60, 30, 16, 7, 54, 'mist'],
    [28, 76, 20, 6, -9, 'mist'],
    [48, 78, 24, 7, 21, 'paper'],
    [66, 70, 14, 14, -33, 'slate'],
    [40, 54, 12, 7, 72, 'rust'],
    [18, 46, 14, 12, -52, 'coal'],
  ],
  sito: [
    [4, 4, 92, 92, 0, 'coal'],
    [4, 4, 92, 9, 0, 'slate'],
    [10, 7, 14, 3, 0, 'paper'],
    [60, 7, 8, 3, 0, 'mist'],
    [71, 7, 8, 3, 0, 'mist'],
    [82, 7, 8, 3, 0, 'mist'],
    [52, 22, 38, 38, 0, 'slate'],
    [10, 24, 36, 7, 0, 'paper'],
    [10, 34, 28, 7, 0, 'paper'],
    [10, 46, 32, 3, 0, 'mist'],
    [10, 51, 26, 3, 0, 'mist'],
    [10, 68, 38, 20, 0, 'slate'],
    [10, 58, 18, 6, 0, 'rust'],
    [52, 68, 38, 20, 0, 'slate'],
  ],
  negozio: [
    [4, 4, 92, 92, 0, 'coal'],
    [4, 4, 92, 9, 0, 'slate'],
    [10, 7, 14, 3, 0, 'paper'],
    [10, 20, 24, 26, 0, 'slate'],
    [38, 20, 24, 26, 0, 'slate'],
    [66, 20, 24, 26, 0, 'slate'],
    [10, 56, 24, 26, 0, 'slate'],
    [38, 56, 24, 26, 0, 'slate'],
    [66, 56, 24, 26, 0, 'slate'],
    [10, 49, 14, 3, 0, 'mist'],
    [38, 49, 14, 3, 0, 'mist'],
    [66, 49, 14, 3, 0, 'mist'],
    [82, 6, 8, 5, 0, 'rust'],
    [10, 85, 14, 3, 0, 'mist'],
  ],
  gestionale: [
    [4, 4, 92, 92, 0, 'coal'],
    [4, 4, 18, 92, 0, 'slate'],
    [7, 10, 12, 4, 0, 'paper'],
    [7, 20, 10, 3, 0, 'mist'],
    [7, 27, 10, 3, 0, 'mist'],
    [27, 10, 20, 16, 0, 'slate'],
    [50, 10, 20, 16, 0, 'slate'],
    [73, 10, 18, 16, 0, 'slate'],
    [27, 34, 64, 6, 0, 'mist'],
    [27, 44, 64, 6, 0, 'slate'],
    [27, 54, 64, 6, 0, 'slate'],
    [27, 64, 64, 6, 0, 'slate'],
    [27, 78, 30, 8, 0, 'rust'],
    [27, 74, 64, 1, 0, 'slate'],
  ],
  domanda: [
    [34, 14, 10, 10, 0, 'mist'],
    [44, 8, 12, 10, 0, 'mist'],
    [56, 12, 10, 10, 0, 'mist'],
    [60, 22, 10, 10, 0, 'mist'],
    [57, 32, 10, 10, 0, 'mist'],
    [50, 41, 10, 10, 0, 'mist'],
    [45, 50, 10, 10, 0, 'mist'],
    [45, 60, 10, 8, 0, 'mist'],
    [31, 23, 9, 8, 0, 'mist'],
    [12, 70, 8, 3, -20, 'slate'],
    [80, 24, 8, 3, 34, 'slate'],
    [82, 66, 9, 4, -12, 'slate'],
    [45, 76, 10, 13, 0, 'rust'],
    [14, 34, 8, 4, 18, 'slate'],
  ],
}

const FRAME_INSET = 4
const FRAME_SIZE = 92

const place = (value: number): number => ((value - FRAME_INSET) / FRAME_SIZE) * 100
const stretch = (value: number): number => (value / FRAME_SIZE) * 100

const isFramed = (layout: PieceLayout): boolean => layout !== 'mucchio' && layout !== 'domanda'

/** I nomi sono le proprietà `--*` che legge src/styles/problems.css. */
export function piecesOf(layout: PieceLayout): Record<string, string>[] {
  const framed = isFramed(layout)
  return LAYOUTS[layout].map(([x, y, width, height, rotation, tone]) => ({
    '--x': `${(framed ? place(x) : x).toFixed(2)}%`,
    '--y': `${(framed ? place(y) : y).toFixed(2)}%`,
    '--w': `${(framed ? stretch(width) : width).toFixed(2)}%`,
    '--h': `${(framed ? stretch(height) : height).toFixed(2)}%`,
    '--r': `${rotation}deg`,
    '--c': TONES[tone],
  }))
}
