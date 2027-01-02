// Safe to edit by hand
// =============================================================================
// choicePictures - the small drawings on the section editor's picture cards
// =============================================================================
// One drawing per option value, filed under the field's key from
// PICTURE_CHOICE_FIELDS in src/lib/section-editor.ts (`type.field`, or
// `*.field` for a choice many sections share). Each drawing is a tiny wireframe
// of the section as the site lays it out: a heading bar, text lines, a photo,
// an arch, a button. They show shape, side and size only, never a colour the
// editor could pick (rule 9).
//
// The colours are the brand's own (brand/brand.config.json), so a reskin
// redraws them. An option with no drawing here still shows as a card with its
// words, so adding an option to a schema never breaks the input.
// =============================================================================

import type { ReactNode } from 'react';
import brand from '../../../brand/brand.config.json';

const L = brand.palette.light;
const T = brand.palette.theme;

const C = {
  paper: L['--background'],
  card: L['--card'],
  ink: L['--foreground'],
  muted: L['--muted'],
  line: L['--muted-foreground'],
  border: L['--border'],
  brick: T['--color-primary'],
  deep: T['--color-accent'],
  tint: L['--accent'],
};

const W = 120;
const H = 76;

/** The drawing's frame: the page ground with a hairline edge. */
function Frame({ children, ground = C.paper }: { children: ReactNode; ground?: string }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" aria-hidden="true" focusable="false">
      <rect x="0.5" y="0.5" width={W - 1} height={H - 1} rx="6" fill={ground} stroke={C.border} />
      {children}
    </svg>
  );
}

/** A heading bar and text lines starting at (x, y). */
function Words({
  x,
  y,
  w,
  lines = 3,
  ink = C.ink,
  soft = C.line,
  center = false,
  button = false,
}: {
  x: number;
  y: number;
  w: number;
  lines?: number;
  ink?: string;
  soft?: string;
  center?: boolean;
  button?: boolean;
}) {
  const head = w * 0.7;
  const widths = [1, 0.86, 0.66, 0.9].slice(0, lines);
  const at = (lw: number) => (center ? x + (w - lw) / 2 : x);
  return (
    <g>
      <rect x={at(head)} y={y} width={head} height={5} rx={1.5} fill={ink} />
      {widths.map((f, i) => (
        <rect
          key={i}
          x={at(w * f)}
          y={y + 10 + i * 5}
          width={w * f}
          height={2.4}
          rx={1.2}
          fill={soft}
          opacity={0.55}
        />
      ))}
      {button && (
        <rect
          x={at(w * 0.42)}
          y={y + 12 + lines * 5}
          width={w * 0.42}
          height={6}
          rx={3}
          fill={C.brick}
        />
      )}
    </g>
  );
}

/** A photo: a soft field with a hill and a sun, the universal picture sign. */
function Photo({
  x,
  y,
  w,
  h,
  r = 3,
  arch = false,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  r?: number;
  arch?: boolean;
}) {
  const id = `clip-${x}-${y}-${w}-${h}-${arch ? 'a' : 'r'}`;
  const shape = arch
    ? `M${x} ${y + h} V${y + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} V${y + h} Z`
    : undefined;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          {shape ? <path d={shape} /> : <rect x={x} y={y} width={w} height={h} rx={r} />}
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect x={x} y={y} width={w} height={h} fill={C.tint} />
        <circle cx={x + w * 0.72} cy={y + h * 0.32} r={Math.min(w, h) * 0.1} fill={C.card} />
        <path
          d={`M${x - 2} ${y + h} L${x + w * 0.35} ${y + h * 0.55} L${x + w * 0.6} ${y + h * 0.78} L${x + w * 0.78} ${y + h * 0.62} L${x + w + 2} ${y + h} Z`}
          fill={C.brick}
          opacity={0.35}
        />
      </g>
    </g>
  );
}

/** The three stepping stones from the church mark, small. */
function Stones({
  x,
  y,
  s = 1,
  fill = C.brick,
}: {
  x: number;
  y: number;
  s?: number;
  fill?: string;
}) {
  return (
    <g fill={fill}>
      <rect x={x} y={y + 4 * s} width={7 * s} height={3 * s} rx={1.5 * s} />
      <rect x={x + 8 * s} y={y + 2 * s} width={7 * s} height={3 * s} rx={1.5 * s} />
      <rect x={x + 16 * s} y={y} width={7 * s} height={3 * s} rx={1.5 * s} />
    </g>
  );
}

function Tiles({ n }: { n: number }) {
  const gap = 5;
  const pad = 12;
  const w = (W - pad * 2 - gap * (n - 1)) / n;
  return (
    <Frame>
      <rect x={pad} y={10} width={44} height={4.5} rx={1.5} fill={C.ink} />
      {Array.from({ length: n * 2 }, (_, i) => (
        <Photo
          key={i}
          x={pad + (i % n) * (w + gap)}
          y={22 + Math.floor(i / n) * 24}
          w={w}
          h={20}
          r={2}
        />
      ))}
    </Frame>
  );
}

type Drawings = Record<string, () => ReactNode>;

/** The church at dusk, small: lit windows, an open door, and its light across the words. */
function Dusk() {
  const light = L['--accent'];
  return (
    <g>
      <rect x="0.5" y="0.5" width={W - 1} height={H - 1} rx="6" fill={C.deep} />
      <rect x="0.5" y="24" width={W - 1} height="16" fill={C.brick} opacity={0.55} />
      <path d="M0.5 40 H119.5 V69.5 a6 6 0 0 1 -6 6 H6.5 a6 6 0 0 1 -6 -6 Z" fill={C.ink} />
      <path d="M66 40 H74 L100 75.5 H40 Z" fill={light} opacity={0.3} />
      <path d="M58 24 L61.5 5 L65 24 Z" fill={C.line} />
      <path d="M16 24 L22 15 H78 L86 24 Z" fill={C.ink} />
      <rect x="18" y="24" width="66" height="16" fill={C.brick} />
      <path d="M58 26 L70 16 L82 26 Z" fill={C.brick} stroke={C.line} strokeWidth="1.2" />
      {[22, 31, 40, 49].map((x) => (
        <rect key={x} x={x} y="28" width="5.5" height="8" fill={light} />
      ))}
      <rect x="66" y="28" width="8" height="12" fill={light} />
      <Words x={12} y={48} w={56} lines={2} ink={C.card} soft={C.card} />
    </g>
  );
}

export const CHOICE_PICTURES: Record<string, Drawings> = {
  'heroSection.scene': {
    photo: () => (
      <Frame>
        <Photo x={0.5} y={0.5} w={W - 1} h={H - 1} r={6} />
        <rect x="0.5" y="0.5" width={W - 1} height={H - 1} rx="6" fill={C.deep} opacity={0.35} />
        <path d="M54 20 L70 29 L54 38 Z" fill={C.card} opacity={0.9} />
        <Words x={12} y={48} w={56} lines={2} ink={C.card} soft={C.card} />
      </Frame>
    ),
    dusk: () => (
      <Frame>
        <Dusk />
      </Frame>
    ),
  },
  'heroSection.heroStyle': {
    arch: () => (
      <Frame>
        <Words x={10} y={22} w={50} button />
        <Photo x={72} y={10} w={38} h={58} arch />
      </Frame>
    ),
    photo: () => (
      <Frame>
        <Photo x={0.5} y={0.5} w={W - 1} h={H - 1} r={6} />
        <rect x="0.5" y="0.5" width={W - 1} height={H - 1} rx="6" fill={C.deep} opacity={0.45} />
        <Words x={20} y={24} w={80} center ink={C.card} soft={C.card} lines={2} button />
      </Frame>
    ),
  },
  'heroSection.size': {
    tall: () => (
      <Frame>
        <rect x="0.5" y="0.5" width={W - 1} height={56} rx="6" fill={C.muted} />
        <Words x={12} y={18} w={56} lines={2} button />
        <rect x={12} y={63} width={70} height={2.4} rx={1.2} fill={C.line} opacity={0.4} />
        <rect x={12} y={68} width={52} height={2.4} rx={1.2} fill={C.line} opacity={0.4} />
      </Frame>
    ),
    short: () => (
      <Frame>
        <rect x="0.5" y="0.5" width={W - 1} height={30} rx="6" fill={C.muted} />
        <Words x={12} y={9} w={56} lines={1} />
        <Words x={12} y={40} w={90} lines={4} ink={C.line} />
      </Frame>
    ),
  },
  'richTextSection.width': {
    normal: () => (
      <Frame>
        <Words x={12} y={14} w={96} lines={4} />
        <rect x={12} y={50} width={90} height={2.4} rx={1.2} fill={C.line} opacity={0.55} />
        <rect x={12} y={55} width={80} height={2.4} rx={1.2} fill={C.line} opacity={0.55} />
      </Frame>
    ),
    narrow: () => (
      <Frame>
        <Words x={34} y={12} w={52} lines={4} />
        <rect x={34} y={48} width={50} height={2.4} rx={1.2} fill={C.line} opacity={0.55} />
        <rect x={34} y={53} width={44} height={2.4} rx={1.2} fill={C.line} opacity={0.55} />
        <rect x={34} y={58} width={48} height={2.4} rx={1.2} fill={C.line} opacity={0.55} />
      </Frame>
    ),
  },
  'richTextSection.align': {
    left: () => (
      <Frame>
        <Words x={14} y={18} w={80} lines={4} />
      </Frame>
    ),
    center: () => (
      <Frame>
        <Words x={20} y={18} w={80} lines={4} center />
      </Frame>
    ),
  },
  'imageTextSection.art': {
    photo: () => (
      <Frame>
        <Photo x={10} y={12} w={38} h={54} arch />
        <Words x={58} y={24} w={50} />
      </Frame>
    ),
    mark: () => (
      <Frame>
        <circle cx={29} cy={38} r={20} fill={C.card} stroke={C.border} />
        <Stones x={17} y={33} />
        <Words x={58} y={24} w={50} />
      </Frame>
    ),
    baptism: () => (
      <Frame>
        <circle cx={29} cy={38} r={20} fill={C.tint} />
        {[30, 37, 44].map((y) => (
          <path
            key={y}
            d={`M13 ${y} q4 -3 8 0 t8 0 t8 0 t8 0`}
            fill="none"
            stroke={C.brick}
            strokeWidth={1.6}
            strokeLinecap="round"
            opacity={0.7}
          />
        ))}
        <Words x={58} y={24} w={50} />
      </Frame>
    ),
    building: () => (
      <Frame>
        <rect x={0.5} y={8} width={W - 1} height={36} fill={C.card} />
        <g fill="none" stroke={C.ink} strokeWidth={1.1} strokeLinejoin="round" opacity={0.75}>
          <path d="M34 40 V26 L48 16 L62 26 V40" />
          <path d="M62 40 V30 H86 V40" />
          <path d="M48 16 V8 M45 11 H51" />
          <path d="M45 40 V32 a3 3 0 0 1 6 0 V40" />
          <path d="M18 40 H102" />
        </g>
        <Words x={20} y={52} w={80} lines={1} center />
      </Frame>
    ),
    none: () => (
      <Frame>
        <Words x={16} y={20} w={88} lines={4} />
      </Frame>
    ),
  },
  'imageTextSection.imageSide': {
    left: () => (
      <Frame>
        <Photo x={10} y={12} w={42} h={52} />
        <Words x={60} y={22} w={48} button />
      </Frame>
    ),
    right: () => (
      <Frame>
        <Words x={12} y={22} w={48} button />
        <Photo x={68} y={12} w={42} h={52} />
      </Frame>
    ),
  },
  'imageTextSection.layout': {
    split: () => (
      <Frame>
        <Photo x={10} y={12} w={42} h={52} />
        <Words x={60} y={22} w={48} button />
      </Frame>
    ),
    whole: () => (
      <Frame>
        <Photo x={8} y={18} w={48} h={40} r={2} />
        <Words x={62} y={22} w={48} button />
      </Frame>
    ),
    panel: () => (
      <Frame>
        <Photo x={0.5} y={0.5} w={60} h={H - 1} r={6} />
        <rect x={60} y={0.5} width={59.5} height={H - 1} rx={0} fill={C.deep} />
        <rect x={112} y={0.5} width={7.5} height={H - 1} rx={6} fill={C.deep} />
        <Words x={68} y={22} w={44} ink={C.card} soft={C.card} lines={2} button />
      </Frame>
    ),
  },
  'spacerSection.variant': {
    ornament: () => (
      <Frame>
        <Words x={12} y={8} w={70} lines={1} ink={C.line} />
        <path d={`M14 40 H46 M74 40 H106`} stroke={C.border} strokeWidth={1.2} />
        <Stones x={48.5} y={35} />
        <Words x={12} y={56} w={70} lines={1} ink={C.line} />
      </Frame>
    ),
    line: () => (
      <Frame>
        <Words x={12} y={8} w={70} lines={1} ink={C.line} />
        <path d={`M14 40 H106`} stroke={C.line} strokeWidth={1.2} opacity={0.6} />
        <Words x={12} y={56} w={70} lines={1} ink={C.line} />
      </Frame>
    ),
    space: () => (
      <Frame>
        <Words x={12} y={8} w={70} lines={1} ink={C.line} />
        <rect
          x={14}
          y={30}
          width={92}
          height={20}
          rx={3}
          fill="none"
          stroke={C.line}
          strokeDasharray="3 3"
          opacity={0.6}
        />
        <path
          d="M60 33 V47 M57 36 L60 33 L63 36 M57 44 L60 47 L63 44"
          stroke={C.line}
          strokeWidth={1.1}
          fill="none"
          opacity={0.8}
        />
        <Words x={12} y={56} w={70} lines={1} ink={C.line} />
      </Frame>
    ),
  },
  'logoStripSection.layout': {
    row: () => (
      <Frame>
        <rect x={12} y={14} width={40} height={4.5} rx={1.5} fill={C.ink} />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={12 + i * 20} y={34} width={16} height={10} rx={2} fill={C.muted} />
        ))}
      </Frame>
    ),
    grid: () => (
      <Frame>
        <rect x={12} y={10} width={40} height={4.5} rx={1.5} fill={C.ink} />
        {Array.from({ length: 8 }, (_, i) => (
          <rect
            key={i}
            x={12 + (i % 4) * 25}
            y={24 + Math.floor(i / 4) * 18}
            width={21}
            height={12}
            rx={2}
            fill={C.muted}
          />
        ))}
      </Frame>
    ),
  },
  'embedSection.heightHint': {
    short: () => (
      <Frame>
        <rect x={12} y={10} width={40} height={4.5} rx={1.5} fill={C.ink} />
        <rect x={12} y={22} width={96} height={20} rx={3} fill={C.card} stroke={C.border} />
      </Frame>
    ),
    medium: () => (
      <Frame>
        <rect x={12} y={10} width={40} height={4.5} rx={1.5} fill={C.ink} />
        <rect x={12} y={22} width={96} height={34} rx={3} fill={C.card} stroke={C.border} />
      </Frame>
    ),
    tall: () => (
      <Frame>
        <rect x={12} y={10} width={40} height={4.5} rx={1.5} fill={C.ink} />
        <rect x={12} y={22} width={96} height={48} rx={3} fill={C.card} stroke={C.border} />
      </Frame>
    ),
  },
  'buttonRowSection.layout': {
    buttons: () => (
      <Frame>
        <Words x={12} y={14} w={60} lines={1} />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={12 + i * 32} y={42} width={28} height={9} rx={4.5} fill={C.brick} />
        ))}
      </Frame>
    ),
    cards: () => (
      <Frame>
        <Words x={12} y={10} w={60} lines={1} />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect
              x={12 + i * 33}
              y={32}
              width={29}
              height={32}
              rx={3}
              fill={C.card}
              stroke={C.border}
            />
            <rect x={16 + i * 33} y={37} width={18} height={3.5} rx={1.2} fill={C.ink} />
            <rect
              x={16 + i * 33}
              y={44}
              width={20}
              height={2.2}
              rx={1.1}
              fill={C.line}
              opacity={0.55}
            />
            <rect
              x={16 + i * 33}
              y={49}
              width={16}
              height={2.2}
              rx={1.1}
              fill={C.line}
              opacity={0.55}
            />
          </g>
        ))}
      </Frame>
    ),
  },
  '*.columns': {
    '2': () => <Tiles n={2} />,
    '3': () => <Tiles n={3} />,
    '4': () => <Tiles n={4} />,
  },
};
