import React, { createContext, useContext, useId } from 'react';

/**
 * Shared dark-mode-safe 4-ink Japanese Print Editorial palette (Aizome, Vermilion, Pine, Ochre).
 * Synced 1:1 to `src/styles/tokens.css` (Kinari Uncoated Paper light & Sumi Night dark).
 */
export const C = {
  ink: 'var(--ink, #1C1B19)',
  muted: 'var(--ink-muted, #5C574F)',
  faint: 'var(--ink-faint, #8A8378)',
  aizome: 'var(--accent-aizome, #1D3557)',
  vermilion: 'var(--accent-vermilion, #B8332A)',
  pine: 'var(--accent-pine, #2A624B)',
  ochre: 'var(--accent-ochre, #A16218)',
  paper: 'var(--paper, #FAF7F0)',
  paperTint: 'var(--paper-tint, #F3EFE5)',
  border: 'var(--border-hairline, rgba(28, 27, 25, 0.14))',
} as const;

export type AccentTone = 'ink' | 'muted' | 'aizome' | 'vermilion' | 'pine' | 'ochre';

const SvgIdContext = createContext<string>('dg');

export function useDefId(name: string): string {
  const prefix = useContext(SvgIdContext);
  return `${prefix}-${name}`;
}

export function useArrow(tone: AccentTone = 'ink'): string {
  return `url(#${useDefId(`arr-${tone}`)})`;
}

export function useArrowStart(tone: AccentTone = 'ink'): string {
  return `url(#${useDefId(`arrs-${tone}`)})`;
}

interface DiagramSvgProps {
  viewBox: string;
  ariaLabel: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Wrapper SVG with collision-free per-instance <defs> (arrowheads, hatches, soft print washes).
 */
export const DiagramSvg: React.FC<DiagramSvgProps> = ({
  viewBox,
  ariaLabel,
  children,
  className,
}) => {
  const rawId = useId();
  const prefix = `dg${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;

  const tones: Array<[AccentTone, string]> = [
    ['ink', C.ink],
    ['muted', C.muted],
    ['aizome', C.aizome],
    ['vermilion', C.vermilion],
    ['pine', C.pine],
    ['ochre', C.ochre],
  ];

  return (
    <SvgIdContext.Provider value={prefix}>
      <svg
        viewBox={viewBox}
        role="img"
        aria-label={ariaLabel}
        className={className}
        style={{
          width: '100%',
          height: '100%',
          maxHeight: '100%',
          display: 'block',
          overflow: 'visible',
          userSelect: 'none',
        }}
      >
        <defs>
          {tones.map(([tone, color]) => (
            <React.Fragment key={tone}>
              <marker
                id={`${prefix}-arr-${tone}`}
                viewBox="0 0 10 10"
                refX="8.2"
                refY="5"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto-start-reverse"
              >
                <path d="M 1 1.5 L 9 5 L 1 8.5 L 2.8 5 Z" fill={color} />
              </marker>
              <marker
                id={`${prefix}-arrs-${tone}`}
                viewBox="0 0 10 10"
                refX="1.8"
                refY="5"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto"
              >
                <path d="M 9 1.5 L 1 5 L 9 8.5 L 7.2 5 Z" fill={color} />
              </marker>
            </React.Fragment>
          ))}

          {/* Fine print engraving hatch patterns for shaded integral regions & cross-sections */}
          <pattern
            id={`${prefix}-hatch-aizome`}
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line x1="0" y1="0" x2="0" y2="6" stroke={C.aizome} strokeWidth="1.15" strokeOpacity="0.28" />
          </pattern>
          <pattern
            id={`${prefix}-hatch-vermilion`}
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-45)"
          >
            <line x1="0" y1="0" x2="0" y2="6" stroke={C.vermilion} strokeWidth="1.15" strokeOpacity="0.28" />
          </pattern>
          <pattern
            id={`${prefix}-hatch-pine`}
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line x1="0" y1="0" x2="0" y2="6" stroke={C.pine} strokeWidth="1.15" strokeOpacity="0.28" />
          </pattern>

          {/* Soft ink washes for 3D solids & ribbons */}
          <linearGradient id={`${prefix}-grad-aizome`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={C.aizome} stopOpacity="0.24" />
            <stop offset="100%" stopColor={C.aizome} stopOpacity="0.05" />
          </linearGradient>
          <linearGradient id={`${prefix}-grad-vermilion`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={C.vermilion} stopOpacity="0.24" />
            <stop offset="100%" stopColor={C.vermilion} stopOpacity="0.05" />
          </linearGradient>
          <linearGradient id={`${prefix}-grad-pine`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={C.pine} stopOpacity="0.24" />
            <stop offset="100%" stopColor={C.pine} stopOpacity="0.05" />
          </linearGradient>
          <linearGradient id={`${prefix}-grad-ochre`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={C.ochre} stopOpacity="0.26" />
            <stop offset="100%" stopColor={C.ochre} stopOpacity="0.06" />
          </linearGradient>
          <radialGradient id={`${prefix}-sphere`} cx="36%" cy="32%" r="65%">
            <stop offset="0%" stopColor={C.paper} stopOpacity="0.55" />
            <stop offset="45%" stopColor={C.aizome} stopOpacity="0.16" />
            <stop offset="100%" stopColor={C.aizome} stopOpacity="0.34" />
          </radialGradient>
        </defs>
        {children}
      </svg>
    </SvgIdContext.Provider>
  );
};

/**
 * Sample a mathematical function y = fn(x) into an SVG polyline path `M x0,y0 L ...`.
 */
export function samplePath(
  fn: (x: number) => number,
  xMin: number,
  xMax: number,
  steps: number,
  toX: (x: number) => number,
  toY: (y: number) => number
): string {
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = xMin + ((xMax - xMin) * i) / steps;
    const y = fn(x);
    if (!Number.isFinite(y)) continue;
    const sx = toX(x);
    const sy = toY(y);
    pts.push(`${pts.length === 0 ? 'M' : 'L'}${sx.toFixed(1)},${sy.toFixed(1)}`);
  }
  return pts.join(' ');
}

/**
 * Build a closed shaded area path between y = topFn(x) and y = botFn(x) on [xMin, xMax].
 */
export function sampleAreaPath(
  topFn: (x: number) => number,
  botFn: (x: number) => number,
  xMin: number,
  xMax: number,
  steps: number,
  toX: (x: number) => number,
  toY: (y: number) => number
): string {
  const topPts: string[] = [];
  const botPts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = xMin + ((xMax - xMin) * i) / steps;
    topPts.push(`${i === 0 ? 'M' : 'L'}${toX(x).toFixed(1)},${toY(topFn(x)).toFixed(1)}`);
  }
  for (let i = steps; i >= 0; i--) {
    const x = xMin + ((xMax - xMin) * i) / steps;
    botPts.push(`L${toX(x).toFixed(1)},${toY(botFn(x)).toFixed(1)}`);
  }
  return `${topPts.join(' ')} ${botPts.join(' ')} Z`;
}

/**
 * Mathematical italic label with subtle paper halo so text stays legible over lines.
 */
export const MText: React.FC<{
  x: number;
  y: number;
  children: React.ReactNode;
  size?: number;
  color?: string;
  anchor?: 'start' | 'middle' | 'end';
  italic?: boolean;
  bold?: boolean;
  halo?: boolean;
  baseline?: 'auto' | 'middle' | 'hanging';
}> = ({
  x,
  y,
  children,
  size = 11.5,
  color = C.ink,
  anchor = 'middle',
  italic = true,
  bold = false,
  halo = true,
  baseline = 'middle',
}) => (
  <text
    x={x}
    y={y}
    fontSize={size}
    fill={color}
    textAnchor={anchor}
    dominantBaseline={baseline}
    fontStyle={italic ? 'italic' : 'normal'}
    fontWeight={bold ? 700 : 500}
    fontFamily={italic ? "'Times New Roman', Georgia, serif" : "'Be Vietnam Pro', system-ui, sans-serif"}
    paintOrder={halo ? 'stroke' : undefined}
    stroke={halo ? C.paper : undefined}
    strokeWidth={halo ? 2.8 : undefined}
    strokeLinejoin="round"
  >
    {children}
  </text>
);

/**
 * Clean Vietnamese print annotation label (upright sans-serif).
 */
export const VLabel: React.FC<{
  x: number;
  y: number;
  children: React.ReactNode;
  size?: number;
  color?: string;
  anchor?: 'start' | 'middle' | 'end';
  bold?: boolean;
  halo?: boolean;
}> = ({
  x,
  y,
  children,
  size = 10,
  color = C.ink,
  anchor = 'middle',
  bold = true,
  halo = true,
}) => (
  <text
    x={x}
    y={y}
    fontSize={size}
    fill={color}
    textAnchor={anchor}
    dominantBaseline="middle"
    fontWeight={bold ? 600 : 400}
    fontFamily="'Be Vietnam Pro', system-ui, sans-serif"
    paintOrder={halo ? 'stroke' : undefined}
    stroke={halo ? C.paper : undefined}
    strokeWidth={halo ? 2.6 : undefined}
    strokeLinejoin="round"
  >
    {children}
  </text>
);

/**
 * Crisp Japanese print hairline sub-panel frame for multi-case diagrams.
 */
export const SubPanel: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  title?: string;
  accent?: string;
}> = ({ x, y, w, h, title, accent = C.aizome }) => (
  <g>
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={4}
      fill={C.paperTint}
      fillOpacity={0.52}
      stroke={C.border}
      strokeWidth={1}
    />
    {title && (
      <VLabel x={x + w / 2} y={y + 13} size={9.5} color={accent} bold halo={false}>
        {title}
      </VLabel>
    )}
  </g>
);

/**
 * Standard 2D Oxy Cartesian coordinate axes with arrowheads & origin O.
 */
export const Axes2D: React.FC<{
  ox: number;
  oy: number;
  xMin: number;
  xMax: number;
  yTop: number;
  yBot: number;
  xLabel?: string;
  yLabel?: string;
  showOrigin?: boolean;
  originPos?: 'bl' | 'br' | 'tl' | 'tr';
  strokeWidth?: number;
}> = ({
  ox,
  oy,
  xMin,
  xMax,
  yTop,
  yBot,
  xLabel = 'x',
  yLabel = 'y',
  showOrigin = true,
  originPos = 'bl',
  strokeWidth = 1.25,
}) => {
  const arr = useArrow('ink');
  const dx = originPos.includes('r') ? 9 : -9;
  const dy = originPos.includes('t') ? -9 : 10;

  return (
    <g>
      <line
        x1={xMin}
        y1={oy}
        x2={xMax}
        y2={oy}
        stroke={C.ink}
        strokeWidth={strokeWidth}
        markerEnd={arr}
      />
      <line
        x1={ox}
        y1={yBot}
        x2={ox}
        y2={yTop}
        stroke={C.ink}
        strokeWidth={strokeWidth}
        markerEnd={arr}
      />
      {xLabel && (
        <MText x={xMax - 2} y={oy + 11} size={11} anchor="end">
          {xLabel}
        </MText>
      )}
      {yLabel && (
        <MText x={ox - 10} y={yTop + 4} size={11} anchor="end">
          {yLabel}
        </MText>
      )}
      {showOrigin && (
        <MText x={ox + dx} y={oy + dy} size={10.5}>
          O
        </MText>
      )}
    </g>
  );
};

/**
 * Filled or hollow point marker.
 */
export const Dot: React.FC<{
  cx: number;
  cy: number;
  r?: number;
  color?: string;
  hollow?: boolean;
}> = ({ cx, cy, r = 3.2, color = C.aizome, hollow = false }) => (
  <circle
    cx={cx}
    cy={cy}
    r={r}
    fill={hollow ? C.paper : color}
    stroke={hollow ? color : C.paper}
    strokeWidth={hollow ? 1.8 : 1.1}
  />
);

/**
 * Right-angle square marker given vertex (vx,vy) and two direction vectors (ux,uy) and (wx,wy).
 */
export const RightAngle: React.FC<{
  vx: number;
  vy: number;
  ux: number;
  uy: number;
  wx: number;
  wy: number;
  size?: number;
  color?: string;
}> = ({ vx, vy, ux, uy, wx, wy, size = 8, color = C.ink }) => {
  const lu = Math.hypot(ux, uy) || 1;
  const lw = Math.hypot(wx, wy) || 1;
  const ax = (ux / lu) * size;
  const ay = (uy / lu) * size;
  const bx = (wx / lw) * size;
  const by = (wy / lw) * size;
  const d = `M${(vx + ax).toFixed(1)},${(vy + ay).toFixed(1)} L${(vx + ax + bx).toFixed(1)},${(vy + ay + by).toFixed(1)} L${(vx + bx).toFixed(1)},${(vy + by).toFixed(1)}`;
  return <path d={d} fill="none" stroke={color} strokeWidth={1.15} />;
};

/**
 * Angle arc in standard math coordinates (angle in degrees, CCW from +x, SVG y-down).
 */
export const AngleArc: React.FC<{
  cx: number;
  cy: number;
  r: number;
  startDeg: number;
  endDeg: number;
  color?: string;
  fillOpacity?: number;
  arrow?: AccentTone;
}> = ({ cx, cy, r, startDeg, endDeg, color = C.vermilion, fillOpacity = 0.14, arrow }) => {
  const rad = (d: number) => (d * Math.PI) / 180;
  const x1 = cx + r * Math.cos(rad(startDeg));
  const y1 = cy - r * Math.sin(rad(startDeg));
  const x2 = cx + r * Math.cos(rad(endDeg));
  const y2 = cy - r * Math.sin(rad(endDeg));
  const delta = endDeg - startDeg;
  const large = Math.abs(delta) > 180 ? 1 : 0;
  const sweep = delta >= 0 ? 0 : 1;
  const arcD = `M${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 ${large} ${sweep} ${x2.toFixed(1)},${y2.toFixed(1)}`;
  const wedgeD = `M${cx},${cy} L${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 ${large} ${sweep} ${x2.toFixed(1)},${y2.toFixed(1)} Z`;
  const arr = arrow ? useArrow(arrow) : undefined;
  return (
    <g>
      {fillOpacity > 0 && <path d={wedgeD} fill={color} fillOpacity={fillOpacity} stroke="none" />}
      <path d={arcD} fill="none" stroke={color} strokeWidth={1.5} markerEnd={arr} />
    </g>
  );
};
