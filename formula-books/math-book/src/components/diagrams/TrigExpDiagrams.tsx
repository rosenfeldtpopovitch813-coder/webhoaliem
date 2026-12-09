import React from 'react';
import {
  AngleArc,
  Axes2D,
  C,
  DiagramSvg,
  Dot,
  MText,
  RightAngle,
  SubPanel,
  VLabel,
  samplePath,
  useArrow,
} from './svgPrimitives';

/** Shared mini unit-circle scaffold for trig angle relations */
const UnitCircleBase: React.FC<{ cx: number; cy: number; r: number }> = ({ cx, cy, r }) => (
  <g>
    <Axes2D
      ox={cx}
      oy={cy}
      xMin={cx - r - 24}
      xMax={cx + r + 28}
      yTop={cy - r - 22}
      yBot={cy + r + 22}
      xLabel="cos"
      yLabel="sin"
      originPos="bl"
    />
    <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.ink} strokeWidth={1.35} strokeOpacity={0.7} />
    <MText x={cx + r + 6} y={cy + 9} size={9.5} color={C.muted} italic={false}>1</MText>
    <MText x={cx - r - 9} y={cy + 9} size={9.5} color={C.muted} italic={false}>−1</MText>
    <MText x={cx - 8} y={cy - r - 5} size={9.5} color={C.muted} italic={false}>1</MText>
    <MText x={cx - 10} y={cy + r + 7} size={9.5} color={C.muted} italic={false}>−1</MText>
  </g>
);

export const TrigOppositeDiagram: React.FC = () => {
  const cx = 112;
  const cy = 98;
  const r = 64;
  const a = (38 * Math.PI) / 180;
  const mx = cx + r * Math.cos(a);
  const my = cy - r * Math.sin(a);
  const my2 = cy + r * Math.sin(a);

  return (
    <DiagramSvg viewBox="0 0 330 196" ariaLabel="Cung đối nhau alpha và trừ alpha">
      <UnitCircleBase cx={cx} cy={cy} r={r} />
      <AngleArc cx={cx} cy={cy} r={22} startDeg={0} endDeg={38} color={C.aizome} fillOpacity={0.18} />
      <AngleArc cx={cx} cy={cy} r={26} startDeg={0} endDeg={-38} color={C.vermilion} fillOpacity={0.16} />

      {/* Dashed projections */}
      <line x1={mx} y1={my} x2={mx} y2={my2} stroke={C.pine} strokeWidth={1.3} strokeDasharray="3.5 2.5" />
      <line x1={cx} y1={my} x2={mx} y2={my} stroke={C.aizome} strokeWidth={1.1} strokeDasharray="3 2.5" />
      <line x1={cx} y1={my2} x2={mx} y2={my2} stroke={C.vermilion} strokeWidth={1.1} strokeDasharray="3 2.5" />

      {/* Radii */}
      <line x1={cx} y1={cy} x2={mx} y2={my} stroke={C.aizome} strokeWidth={1.8} />
      <line x1={cx} y1={cy} x2={mx} y2={my2} stroke={C.vermilion} strokeWidth={1.8} />

      <Dot cx={mx} cy={my} color={C.aizome} />
      <Dot cx={mx} cy={my2} color={C.vermilion} />
      <Dot cx={mx} cy={cy} r={2.4} color={C.pine} />

      <MText x={mx + 12} y={my - 6} size={11} color={C.aizome}>M(α)</MText>
      <MText x={mx + 16} y={my2 + 8} size={11} color={C.vermilion}>M′(−α)</MText>
      <MText x={cx + 31} y={cy - 10} size={10.5} color={C.aizome}>α</MText>
      <MText x={cx + 35} y={cy + 13} size={10.5} color={C.vermilion}>−α</MText>

      {/* Summary callout card */}
      <SubPanel x={212} y={24} w={110} h={146} title="Cung đối (Cos đối)" accent={C.pine} />
      <MText x={267} y={58} size={11} color={C.pine} bold>cos(−α) = cos α</MText>
      <MText x={267} y={84} size={10.5} color={C.vermilion}>sin(−α) = −sin α</MText>
      <MText x={267} y={108} size={10.5} color={C.ink}>tan(−α) = −tan α</MText>
      <MText x={267} y={132} size={10.5} color={C.ink}>cot(−α) = −cot α</MText>
      <VLabel x={267} y={155} size={8.8} color={C.muted} bold={false}>Cùng hoành độ cos</VLabel>
    </DiagramSvg>
  );
};

export const TrigComplementaryDiagram: React.FC = () => {
  const cx = 112;
  const cy = 98;
  const r = 64;
  const a1 = (26 * Math.PI) / 180;
  const a2 = (64 * Math.PI) / 180;
  const x1 = cx + r * Math.cos(a1);
  const y1 = cy - r * Math.sin(a1);
  const x2 = cx + r * Math.cos(a2);
  const y2 = cy - r * Math.sin(a2);

  return (
    <DiagramSvg viewBox="0 0 330 196" ariaLabel="Cung phụ nhau alpha và pi/2 trừ alpha">
      <UnitCircleBase cx={cx} cy={cy} r={r} />

      {/* Mirror line y = x */}
      <line
        x1={cx - 42}
        y1={cy + 42}
        x2={cx + 58}
        y2={cy - 58}
        stroke={C.ochre}
        strokeWidth={1.15}
        strokeDasharray="4 3"
      />
      <MText x={cx + 58} y={cy - 63} size={9.5} color={C.ochre}>y = x</MText>

      <AngleArc cx={cx} cy={cy} r={22} startDeg={0} endDeg={26} color={C.aizome} fillOpacity={0.18} />
      <AngleArc cx={cx} cy={cy} r={28} startDeg={0} endDeg={64} color={C.pine} fillOpacity={0.1} />

      {/* Projections */}
      <line x1={x1} y1={y1} x2={x1} y2={cy} stroke={C.aizome} strokeWidth={1.1} strokeDasharray="3 2.5" />
      <line x1={cx} y1={y1} x2={x1} y2={y1} stroke={C.aizome} strokeWidth={1.1} strokeDasharray="3 2.5" />
      <line x1={x2} y1={y2} x2={x2} y2={cy} stroke={C.pine} strokeWidth={1.1} strokeDasharray="3 2.5" />
      <line x1={cx} y1={y2} x2={x2} y2={y2} stroke={C.pine} strokeWidth={1.1} strokeDasharray="3 2.5" />

      {/* Radii */}
      <line x1={cx} y1={cy} x2={x1} y2={y1} stroke={C.aizome} strokeWidth={1.8} />
      <line x1={cx} y1={cy} x2={x2} y2={y2} stroke={C.pine} strokeWidth={1.8} />

      <Dot cx={x1} cy={y1} color={C.aizome} />
      <Dot cx={x2} cy={y2} color={C.pine} />

      <MText x={x1 + 12} y={y1 - 4} size={10.5} color={C.aizome}>α</MText>
      <MText x={x2 + 12} y={y2 - 11} size={10.5} color={C.pine}>π/2 − α</MText>

      <SubPanel x={208} y={24} w={116} h={146} title="Phụ chéo (π/2 − α)" accent={C.pine} />
      <MText x={266} y={58} size={10.5} color={C.pine} bold>sin(π/2−α) = cos α</MText>
      <MText x={266} y={84} size={10.5} color={C.aizome} bold>cos(π/2−α) = sin α</MText>
      <MText x={266} y={108} size={10.5} color={C.ink}>tan(π/2−α) = cot α</MText>
      <MText x={266} y={132} size={10.5} color={C.ink}>cot(π/2−α) = tan α</MText>
      <VLabel x={266} y={155} size={8.6} color={C.muted} bold={false}>Đối xứng qua y = x</VLabel>
    </DiagramSvg>
  );
};

export const TrigSupplementaryDiagram: React.FC = () => {
  const cx = 112;
  const cy = 98;
  const r = 64;
  const a = (35 * Math.PI) / 180;
  const x1 = cx + r * Math.cos(a);
  const y1 = cy - r * Math.sin(a);
  const x2 = cx - r * Math.cos(a);

  return (
    <DiagramSvg viewBox="0 0 330 196" ariaLabel="Cung bù nhau alpha và pi trừ alpha">
      <UnitCircleBase cx={cx} cy={cy} r={r} />

      <AngleArc cx={cx} cy={cy} r={20} startDeg={0} endDeg={35} color={C.aizome} fillOpacity={0.18} />
      <AngleArc cx={cx} cy={cy} r={28} startDeg={0} endDeg={145} color={C.vermilion} fillOpacity={0.11} />

      {/* Shared sin height */}
      <line x1={x2} y1={y1} x2={x1} y2={y1} stroke={C.vermilion} strokeWidth={1.35} strokeDasharray="3.5 2.5" />
      <line x1={x1} y1={y1} x2={x1} y2={cy} stroke={C.aizome} strokeWidth={1.1} strokeDasharray="3 2.5" />
      <line x1={x2} y1={y1} x2={x2} y2={cy} stroke={C.vermilion} strokeWidth={1.1} strokeDasharray="3 2.5" />

      <line x1={cx} y1={cy} x2={x1} y2={y1} stroke={C.aizome} strokeWidth={1.8} />
      <line x1={cx} y1={cy} x2={x2} y2={y1} stroke={C.vermilion} strokeWidth={1.8} />

      <Dot cx={x1} cy={y1} color={C.aizome} />
      <Dot cx={x2} cy={y1} color={C.vermilion} />
      <Dot cx={cx} cy={y1} r={2.4} color={C.vermilion} />

      <MText x={x1 + 11} y={y1 - 5} size={10.5} color={C.aizome}>α</MText>
      <MText x={x2 - 16} y={y1 - 8} size={10.5} color={C.vermilion}>π − α</MText>

      <SubPanel x={210} y={24} w={114} h={146} title="Cung bù (Sin bù)" accent={C.vermilion} />
      <MText x={267} y={58} size={10.8} color={C.vermilion} bold>sin(π−α) = sin α</MText>
      <MText x={267} y={84} size={10.5} color={C.ink}>cos(π−α) = −cos α</MText>
      <MText x={267} y={108} size={10.5} color={C.ink}>tan(π−α) = −tan α</MText>
      <MText x={267} y={132} size={10.5} color={C.ink}>cot(π−α) = −cot α</MText>
      <VLabel x={267} y={155} size={8.6} color={C.muted} bold={false}>Cùng tung độ sin</VLabel>
    </DiagramSvg>
  );
};

export const TrigPlusPiDiagram: React.FC = () => {
  const cx = 112;
  const cy = 98;
  const r = 64;
  const a = (32 * Math.PI) / 180;
  const x1 = cx + r * Math.cos(a);
  const y1 = cy - r * Math.sin(a);
  const x2 = cx - r * Math.cos(a);
  const y2 = cy + r * Math.sin(a);

  return (
    <DiagramSvg viewBox="0 0 330 196" ariaLabel="Cung hơn kém pi: alpha và alpha cộng pi">
      <UnitCircleBase cx={cx} cy={cy} r={r} />

      <AngleArc cx={cx} cy={cy} r={19} startDeg={0} endDeg={32} color={C.aizome} fillOpacity={0.18} />
      <AngleArc cx={cx} cy={cy} r={27} startDeg={0} endDeg={212} color={C.ochre} fillOpacity={0.1} />

      {/* Projections */}
      <line x1={x1} y1={y1} x2={x1} y2={cy} stroke={C.aizome} strokeWidth={1.1} strokeDasharray="3 2.5" />
      <line x1={x2} y1={y2} x2={x2} y2={cy} stroke={C.ochre} strokeWidth={1.1} strokeDasharray="3 2.5" />
      <line x1={cx} y1={y1} x2={x1} y2={y1} stroke={C.aizome} strokeWidth={1.1} strokeDasharray="3 2.5" />
      <line x1={cx} y1={y2} x2={x2} y2={y2} stroke={C.ochre} strokeWidth={1.1} strokeDasharray="3 2.5" />

      {/* Diameter connecting alpha and alpha + pi */}
      <line x1={x2} y1={y2} x2={x1} y2={y1} stroke={C.ochre} strokeWidth={1.9} />
      <line x1={cx} y1={cy} x2={x1} y2={y1} stroke={C.aizome} strokeWidth={1.9} />

      <Dot cx={x1} cy={y1} color={C.aizome} />
      <Dot cx={x2} cy={y2} color={C.ochre} />

      <MText x={x1 + 11} y={y1 - 5} size={10.5} color={C.aizome}>α</MText>
      <MText x={x2 - 14} y={y2 + 12} size={10.5} color={C.ochre}>α + π</MText>

      <SubPanel x={208} y={24} w={116} h={146} title="Hơn kém π (Tan/Cot)" accent={C.ochre} />
      <MText x={266} y={58} size={10.5} color={C.ochre} bold>tan(α+π) = tan α</MText>
      <MText x={266} y={84} size={10.5} color={C.ochre} bold>cot(α+π) = cot α</MText>
      <MText x={266} y={108} size={10.5} color={C.ink}>sin(α+π) = −sin α</MText>
      <MText x={266} y={132} size={10.5} color={C.ink}>cos(α+π) = −cos α</MText>
      <VLabel x={266} y={155} size={8.6} color={C.muted} bold={false}>Đối xứng qua tâm O</VLabel>
    </DiagramSvg>
  );
};

export const TrigSpecialCircleDiagram: React.FC = () => {
  const cx = 185;
  const cy = 122;
  const r = 82;
  const arr = useArrow('ink');

  const angles: Array<{ deg: number; label: string; color?: string }> = [
    { deg: 0, label: '0', color: C.ink },
    { deg: 30, label: 'π/6', color: C.aizome },
    { deg: 45, label: 'π/4', color: C.pine },
    { deg: 60, label: 'π/3', color: C.vermilion },
    { deg: 90, label: 'π/2', color: C.ink },
    { deg: 120, label: '2π/3', color: C.vermilion },
    { deg: 135, label: '3π/4', color: C.pine },
    { deg: 150, label: '5π/6', color: C.aizome },
    { deg: 180, label: 'π', color: C.ink },
    { deg: -150, label: '−5π/6', color: C.aizome },
    { deg: -135, label: '−3π/4', color: C.pine },
    { deg: -120, label: '−2π/3', color: C.vermilion },
    { deg: -90, label: '−π/2', color: C.ink },
    { deg: -60, label: '−π/3', color: C.vermilion },
    { deg: -45, label: '−π/4', color: C.pine },
    { deg: -30, label: '−π/6', color: C.aizome },
  ];

  const vals = [0.5, Math.SQRT1_2, Math.sqrt(3) / 2];

  return (
    <DiagramSvg viewBox="0 0 370 244" ariaLabel="Đường tròn lượng giác các góc đặc biệt">
      {/* Projection grid lines for special values */}
      {vals.map((v, idx) => {
        const tone = idx === 0 ? C.vermilion : idx === 1 ? C.pine : C.aizome;
        const dx = r * v;
        const dy = r * Math.sqrt(1 - v * v);
        return (
          <g key={v} stroke={tone} strokeWidth={0.8} strokeDasharray="2.5 2.5" strokeOpacity={0.55}>
            <line x1={cx + dx} y1={cy - dy} x2={cx + dx} y2={cy + dy} />
            <line x1={cx - dx} y1={cy - dy} x2={cx - dx} y2={cy + dy} />
            <line x1={cx - dx} y1={cy - dy} x2={cx + dx} y2={cy - dy} />
            <line x1={cx - dx} y1={cy + dy} x2={cx + dx} y2={cy + dy} />
          </g>
        );
      })}

      {/* Axes */}
      <line x1={cx - r - 30} y1={cy} x2={cx + r + 34} y2={cy} stroke={C.ink} strokeWidth={1.3} markerEnd={arr} />
      <line x1={cx} y1={cy + r + 26} x2={cx} y2={cy - r - 28} stroke={C.ink} strokeWidth={1.3} markerEnd={arr} />
      <MText x={cx + r + 32} y={cy + 12} size={10.5} anchor="end">cos</MText>
      <MText x={cx - 12} y={cy - r - 22} size={10.5} anchor="end">sin</MText>

      {/* Main unit circle */}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.ink} strokeWidth={1.6} />

      {/* Key axis value markers */}
      <MText x={cx + r * 0.5} y={cy + 11} size={8} color={C.vermilion} italic={false}>½</MText>
      <MText x={cx + r * Math.SQRT1_2} y={cy + 11} size={7.8} color={C.pine} italic={false}>√2/2</MText>
      <MText x={cx + r * 0.866} y={cy + 11} size={7.8} color={C.aizome} italic={false}>√3/2</MText>
      <MText x={cx - r * 0.5} y={cy + 11} size={8} color={C.vermilion} italic={false}>−½</MText>

      <MText x={cx - 12} y={cy - r * 0.5} size={8} color={C.aizome} italic={false}>½</MText>
      <MText x={cx - 16} y={cy - r * Math.SQRT1_2} size={7.8} color={C.pine} italic={false}>√2/2</MText>
      <MText x={cx - 16} y={cy - r * 0.866} size={7.8} color={C.vermilion} italic={false}>√3/2</MText>

      {/* Dots & outer angle labels */}
      {angles.map(({ deg, label, color = C.ink }) => {
        const rad = (deg * Math.PI) / 180;
        const px = cx + r * Math.cos(rad);
        const py = cy - r * Math.sin(rad);
        const lr = r + (deg === 90 || deg === -90 ? 15 : 21);
        const lx = cx + lr * Math.cos(rad);
        const ly = cy - lr * Math.sin(rad);
        return (
          <g key={deg}>
            <Dot cx={px} cy={py} r={deg % 90 === 0 ? 3.1 : 2.5} color={color} />
            <MText x={lx} y={ly} size={9.2} color={color} bold={deg % 90 === 0}>
              {label}
            </MText>
          </g>
        );
      })}
    </DiagramSvg>
  );
};

export const PendulumHarmonicDiagram: React.FC = () => {
  const arrOchre = useArrow('ochre');
  const pivotX = 64;
  const pivotY = 26;
  const L = 112;
  const theta = (24 * Math.PI) / 180;
  const bobX = pivotX + L * Math.sin(theta);
  const bobY = pivotY + L * Math.cos(theta);

  // Harmonic wave x(t) = A cos(ωt) on right panel
  const ox = 152;
  const oy = 102;
  const toX = (t: number) => ox + t * 24;
  const toY = (v: number) => oy - v * 46;
  const wavePath = samplePath((t) => Math.cos(t), 0, 2.35 * Math.PI, 80, toX, toY);

  return (
    <DiagramSvg viewBox="0 0 360 190" ariaLabel="Dao động điều hòa con lắc và đồ thị hình sin">
      {/* Left: Pendulum */}
      <SubPanel x={8} y={10} w={118} h={170} title="Con lắc đơn" accent={C.aizome} />
      <line x1={38} y1={pivotY} x2={90} y2={pivotY} stroke={C.ink} strokeWidth={2.2} />
      {/* Equilibrium vertical */}
      <line x1={pivotX} y1={pivotY} x2={pivotX} y2={pivotY + L + 14} stroke={C.muted} strokeWidth={1.1} strokeDasharray="3.5 2.5" />
      {/* Arc of motion */}
      <path
        d={`M${(pivotX - L * Math.sin(theta)).toFixed(1)},${bobY.toFixed(1)} A${L},${L} 0 0 0 ${bobX.toFixed(1)},${bobY.toFixed(1)}`}
        fill="none"
        stroke={C.ochre}
        strokeWidth={1.3}
        strokeDasharray="3 2"
        markerEnd={arrOchre}
      />
      {/* Rod & bob */}
      <line x1={pivotX} y1={pivotY} x2={bobX} y2={bobY} stroke={C.aizome} strokeWidth={2} />
      <circle cx={pivotX} cy={pivotY} r={3} fill={C.ink} />
      <circle cx={bobX} cy={bobY} r={8.5} fill={C.vermilion} fillOpacity={0.22} stroke={C.vermilion} strokeWidth={1.8} />
      <MText x={pivotX + 12} y={pivotY + 42} size={10} color={C.aizome}>α</MText>
      <MText x={pivotX + 28} y={pivotY + 62} size={10} color={C.aizome}>l</MText>
      <MText x={pivotX} y={pivotY + L + 24} size={9.5} color={C.muted}>VTCB (x=0)</MText>

      {/* Right: Cosine displacement graph */}
      <SubPanel x={136} y={10} w={216} h={170} title="x(t) = A·cos(ωt + φ)" accent={C.vermilion} />
      <Axes2D ox={ox} oy={oy} xMin={144} xMax={340} yTop={42} yBot={164} xLabel="t" yLabel="x" originPos="bl" />

      {/* +A and -A guidelines */}
      <line x1={ox} y1={toY(1)} x2={332} y2={toY(1)} stroke={C.vermilion} strokeWidth={0.9} strokeDasharray="3 2.5" />
      <line x1={ox} y1={toY(-1)} x2={332} y2={toY(-1)} stroke={C.vermilion} strokeWidth={0.9} strokeDasharray="3 2.5" />
      <MText x={ox - 10} y={toY(1)} size={9.5} color={C.vermilion}>A</MText>
      <MText x={ox - 12} y={toY(-1)} size={9.5} color={C.vermilion}>−A</MText>

      {/* Wave curve */}
      <path d={wavePath} fill="none" stroke={C.aizome} strokeWidth={2.2} strokeLinecap="round" />

      {/* Period T bracket */}
      <line x1={toX(0)} y1={toY(1) - 8} x2={toX(2 * Math.PI)} y2={toY(1) - 8} stroke={C.pine} strokeWidth={1.3} markerEnd={useArrow('pine')} />
      <line x1={toX(2 * Math.PI)} y1={toY(1)} x2={toX(2 * Math.PI)} y2={oy} stroke={C.pine} strokeWidth={1} strokeDasharray="2.5 2.5" />
      <MText x={toX(Math.PI)} y={toY(1) - 14} size={10} color={C.pine} bold>Chu kì T</MText>
      <Dot cx={toX(0)} cy={toY(1)} r={3} color={C.aizome} />
      <Dot cx={toX(2 * Math.PI)} cy={toY(1)} r={3} color={C.pine} />
    </DiagramSvg>
  );
};

export const ExpDecayCurveDiagram: React.FC = () => {
  const ox = 152;
  const oy = 154;
  const toX = (x: number) => ox + x * 42;
  const toY = (y: number) => oy - y * 28;

  const growPath = samplePath((x) => Math.pow(1.85, x), -2.4, 2.15, 60, toX, toY);
  const decayPath = samplePath((x) => Math.pow(0.55, x), -2.15, 2.75, 60, toX, toY);

  return (
    <DiagramSvg viewBox="0 0 340 190" ariaLabel="Đồ thị hàm số mũ tăng trưởng và suy giảm">
      <Axes2D ox={ox} oy={oy} xMin={34} xMax={316} yTop={18} yBot={174} xLabel="x (hoặc t)" yLabel="y" />

      {/* Asymptote y = 0 highlight */}
      <line x1={40} y1={oy} x2={304} y2={oy} stroke={C.muted} strokeWidth={1} strokeDasharray="4 3" />

      {/* Curves */}
      <path d={growPath} fill="none" stroke={C.pine} strokeWidth={2.2} strokeLinecap="round" />
      <path d={decayPath} fill="none" stroke={C.vermilion} strokeWidth={2.2} strokeLinecap="round" />

      {/* Common point (0, 1) */}
      <Dot cx={toX(0)} cy={toY(1)} r={3.5} color={C.aizome} />
      <MText x={toX(0) - 16} y={toY(1) - 6} size={10} color={C.aizome} bold>(0; 1)</MText>

      {/* Half-life step on decay curve */}
      <line x1={toX(1.16)} y1={oy} x2={toX(1.16)} y2={toY(0.5)} stroke={C.ochre} strokeWidth={1.1} strokeDasharray="3 2.5" />
      <line x1={ox} y1={toY(0.5)} x2={toX(1.16)} y2={toY(0.5)} stroke={C.ochre} strokeWidth={1.1} strokeDasharray="3 2.5" />
      <Dot cx={toX(1.16)} cy={toY(0.5)} r={2.8} color={C.ochre} />
      <MText x={toX(1.16)} y={oy + 11} size={9.5} color={C.ochre}>T</MText>
      <MText x={ox - 12} y={toY(0.5)} size={9} color={C.ochre}>½</MText>

      {/* Curve labels */}
      <VLabel x={252} y={36} size={10} color={C.pine}>y = aˣ (a &gt; 1)</VLabel>
      <VLabel x={252} y={49} size={8.8} color={C.muted} bold={false}>Tăng trưởng mũ</VLabel>

      <VLabel x={74} y={36} size={10} color={C.vermilion}>y = aˣ (0 &lt; a &lt; 1)</VLabel>
      <VLabel x={74} y={49} size={8.8} color={C.muted} bold={false}>Suy giảm / phân rã</VLabel>
    </DiagramSvg>
  );
};
