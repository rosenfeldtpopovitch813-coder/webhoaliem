import React from 'react';
import {
  Axes2D,
  C,
  DiagramSvg,
  Dot,
  MText,
  SubPanel,
  VLabel,
  samplePath,
  useArrow,
} from './svgPrimitives';

export const ContinuityGraphDiagram: React.FC = () => {
  // Left: Continuous at x0
  const lOx = 38;
  const lOy = 148;
  const lX = (x: number) => lOx + x * 32;
  const lY = (y: number) => lOy - y * 28;
  const contFn = (x: number) => 1.3 + 0.45 * x + 0.35 * Math.sin(1.4 * x);
  const contPath = samplePath(contFn, 0.2, 3.6, 45, lX, lY);

  // Right: Discontinuous jump at x0
  const rOx = 216;
  const rOy = 148;
  const rX = (x: number) => rOx + x * 32;
  const rY = (y: number) => rOy - y * 28;
  const leftBranch = samplePath((x) => 1.1 + 0.25 * x, 0.2, 1.85, 25, rX, rY);
  const rightBranch = samplePath((x) => 2.25 + 0.28 * (x - 1.85) * (x - 1.85), 1.85, 3.6, 25, rX, rY);

  return (
    <DiagramSvg viewBox="0 0 360 182" ariaLabel="So sánh hàm số liên tục và gián đoạn tại x0">
      <SubPanel x={8} y={8} w={166} h={166} title="Liên tục tại x₀" accent={C.pine} />
      <Axes2D ox={lOx} oy={lOy} xMin={22} xMax={162} yTop={32} yBot={162} />
      <path d={contPath} fill="none" stroke={C.pine} strokeWidth={2.2} strokeLinecap="round" />
      <line x1={lX(1.9)} y1={lOy} x2={lX(1.9)} y2={lY(contFn(1.9))} stroke={C.muted} strokeWidth={1} strokeDasharray="3 2.5" />
      <line x1={lOx} y1={lY(contFn(1.9))} x2={lX(1.9)} y2={lY(contFn(1.9))} stroke={C.muted} strokeWidth={1} strokeDasharray="3 2.5" />
      <Dot cx={lX(1.9)} cy={lY(contFn(1.9))} r={3.6} color={C.pine} />
      <MText x={lX(1.9)} y={lOy + 11} size={10}>x₀</MText>
      <MText x={lOx - 14} y={lY(contFn(1.9))} size={9}>f(x₀)</MText>
      <VLabel x={96} y={40} size={8.6} color={C.pine} bold={false}>lim f(x) = f(x₀)</VLabel>

      <SubPanel x={186} y={8} w={166} h={166} title="Gián đoạn tại x₀" accent={C.vermilion} />
      <Axes2D ox={rOx} oy={rOy} xMin={200} xMax={340} yTop={32} yBot={162} />
      <path d={leftBranch} fill="none" stroke={C.vermilion} strokeWidth={2.2} strokeLinecap="round" />
      <path d={rightBranch} fill="none" stroke={C.vermilion} strokeWidth={2.2} strokeLinecap="round" />
      <line x1={rX(1.85)} y1={rOy} x2={rX(1.85)} y2={rY(2.25)} stroke={C.muted} strokeWidth={1} strokeDasharray="3 2.5" />
      <Dot cx={rX(1.85)} cy={rY(1.1 + 0.25 * 1.85)} r={3.5} color={C.vermilion} hollow />
      <Dot cx={rX(1.85)} cy={rY(2.25)} r={3.5} color={C.vermilion} />
      <MText x={rX(1.85)} y={rOy + 11} size={10}>x₀</MText>
      <VLabel x={274} y={40} size={8.6} color={C.vermilion} bold={false}>lim⁻ ≠ lim⁺ (đứt nét)</VLabel>
    </DiagramSvg>
  );
};

export const TangentLineDiagram: React.FC = () => {
  const ox = 56;
  const oy = 152;
  const toX = (x: number) => ox + x * 46;
  const toY = (y: number) => oy - y * 34;

  const f = (x: number) => 0.32 * x * x + 0.45;
  const df = (x: number) => 0.64 * x;
  const x0 = 2.0;
  const y0 = f(x0);
  const k = df(x0);
  const tang = (x: number) => k * (x - x0) + y0;

  const curvePath = samplePath(f, 0.2, 3.45, 55, toX, toY);
  const xN = 3.1;
  const yN = f(xN);

  return (
    <DiagramSvg viewBox="0 0 340 186" ariaLabel="Ý nghĩa hình học của đạo hàm và tiếp tuyến">
      <Axes2D ox={ox} oy={oy} xMin={30} xMax={312} yTop={18} yBot={172} />

      {/* Curve y = f(x) */}
      <path d={curvePath} fill="none" stroke={C.aizome} strokeWidth={2.2} strokeLinecap="round" />
      <MText x={toX(3.38)} y={toY(f(3.38)) - 10} size={10.5} color={C.aizome}>y = f(x)</MText>

      {/* Secant line MN */}
      <line
        x1={toX(1.5)}
        y1={toY(y0 + ((yN - y0) / (xN - x0)) * (1.5 - x0))}
        x2={toX(3.35)}
        y2={toY(y0 + ((yN - y0) / (xN - x0)) * (3.35 - x0))}
        stroke={C.pine}
        strokeWidth={1.3}
        strokeDasharray="4 3"
      />
      <Dot cx={toX(xN)} cy={toY(yN)} r={3} color={C.pine} />
      <MText x={toX(xN) - 12} y={toY(yN) - 6} size={10} color={C.pine}>N</MText>

      {/* Tangent line Δ */}
      <line
        x1={toX(0.65)}
        y1={toY(tang(0.65))}
        x2={toX(3.35)}
        y2={toY(tang(3.35))}
        stroke={C.vermilion}
        strokeWidth={2.1}
      />

      {/* Dashed projections of M(x0, y0) */}
      <line x1={toX(x0)} y1={oy} x2={toX(x0)} y2={toY(y0)} stroke={C.muted} strokeWidth={1} strokeDasharray="3 2.5" />
      <line x1={ox} y1={toY(y0)} x2={toX(x0)} y2={toY(y0)} stroke={C.muted} strokeWidth={1} strokeDasharray="3 2.5" />

      <Dot cx={toX(x0)} cy={toY(y0)} r={3.8} color={C.vermilion} />
      <MText x={toX(x0) - 22} y={toY(y0) - 10} size={10.5} color={C.vermilion} bold>M(x₀; y₀)</MText>
      <MText x={toX(x0)} y={oy + 11} size={10}>x₀</MText>
      <MText x={ox - 13} y={toY(y0)} size={10}>y₀</MText>

      {/* Slope callout */}
      <VLabel x={256} y={136} size={9.5} color={C.vermilion}>Tiếp tuyến Δ</VLabel>
      <MText x={256} y={150} size={10} color={C.vermilion} bold>k = f′(x₀) = tan α</MText>
    </DiagramSvg>
  );
};

export const MonotonicityCurveDiagram: React.FC = () => {
  const arrE = useArrow('pine');
  const arrS = useArrow('vermilion');

  const lOx = 36;
  const lOy = 148;
  const lX = (x: number) => lOx + x * 32;
  const lY = (y: number) => lOy - y * 28;
  const incPath = samplePath((x) => 0.55 + 0.68 * x + 0.16 * Math.sin(1.7 * x), 0.3, 3.6, 40, lX, lY);

  const rOx = 214;
  const rOy = 148;
  const rX = (x: number) => rOx + x * 32;
  const rY = (y: number) => rOy - y * 28;
  const decPath = samplePath((x) => 3.4 - 0.68 * x + 0.15 * Math.sin(1.8 * x), 0.3, 3.6, 40, rX, rY);

  return (
    <DiagramSvg viewBox="0 0 360 182" ariaLabel="Tính đồng biến và nghịch biến của hàm số">
      {/* Increasing */}
      <SubPanel x={8} y={8} w={166} h={166} title="Đồng biến: f′(x) > 0" accent={C.pine} />
      <Axes2D ox={lOx} oy={lOy} xMin={22} xMax={162} yTop={32} yBot={162} />
      <path d={incPath} fill="none" stroke={C.pine} strokeWidth={2.2} markerEnd={arrE} />
      <line x1={lX(1.1)} y1={lOy} x2={lX(1.1)} y2={lY(1.45)} stroke={C.muted} strokeWidth={1} strokeDasharray="2.5 2.5" />
      <line x1={lX(2.7)} y1={lOy} x2={lX(2.7)} y2={lY(2.23)} stroke={C.muted} strokeWidth={1} strokeDasharray="2.5 2.5" />
      <Dot cx={lX(1.1)} cy={lY(1.45)} r={3} color={C.pine} />
      <Dot cx={lX(2.7)} cy={lY(2.23)} r={3} color={C.pine} />
      <MText x={lX(1.1)} y={lOy + 10} size={9.5}>x₁</MText>
      <MText x={lX(2.7)} y={lOy + 10} size={9.5}>x₂</MText>
      <VLabel x={100} y={40} size={8.4} color={C.pine} bold={false}>Đồ thị đi lên ↗</VLabel>

      {/* Decreasing */}
      <SubPanel x={186} y={8} w={166} h={166} title="Nghịch biến: f′(x) < 0" accent={C.vermilion} />
      <Axes2D ox={rOx} oy={rOy} xMin={200} xMax={340} yTop={32} yBot={162} />
      <path d={decPath} fill="none" stroke={C.vermilion} strokeWidth={2.2} markerEnd={arrS} />
      <line x1={rX(1.1)} y1={rOy} x2={rX(1.1)} y2={rY(2.79)} stroke={C.muted} strokeWidth={1} strokeDasharray="2.5 2.5" />
      <line x1={rX(2.7)} y1={rOy} x2={rX(2.7)} y2={rY(1.42)} stroke={C.muted} strokeWidth={1} strokeDasharray="2.5 2.5" />
      <Dot cx={rX(1.1)} cy={rY(2.79)} r={3} color={C.vermilion} />
      <Dot cx={rX(2.7)} cy={rY(1.42)} r={3} color={C.vermilion} />
      <MText x={rX(1.1)} y={rOy + 10} size={9.5}>x₁</MText>
      <MText x={rX(2.7)} y={rOy + 10} size={9.5}>x₂</MText>
      <VLabel x={278} y={40} size={8.4} color={C.vermilion} bold={false}>Đồ thị đi xuống ↘</VLabel>
    </DiagramSvg>
  );
};

export const ExtremaCurveDiagram: React.FC = () => {
  const ox = 52;
  const oy = 148;
  const toX = (x: number) => ox + x * 46;
  const toY = (y: number) => oy - y * 28;
  // f(x) = 0.45(x-2.4)^3 - 1.35(x-2.4) + 2.2 -> extrema at x1 = 1.4, x2 = 3.4
  const f = (x: number) => 0.45 * Math.pow(x - 2.4, 3) - 1.35 * (x - 2.4) + 2.2;
  const curve = samplePath(f, 0.42, 4.45, 70, toX, toY);
  const x1 = 1.4;
  const y1 = f(x1);
  const x2 = 3.4;
  const y2 = f(x2);

  return (
    <DiagramSvg viewBox="0 0 330 186" ariaLabel="Cực đại và cực tiểu của hàm số">
      <Axes2D ox={ox} oy={oy} xMin={28} xMax={308} yTop={18} yBot={172} />

      <path d={curve} fill="none" stroke={C.aizome} strokeWidth={2.3} strokeLinecap="round" />

      {/* Horizontal tangent lines at extrema */}
      <line x1={toX(x1 - 0.65)} y1={toY(y1)} x2={toX(x1 + 0.65)} y2={toY(y1)} stroke={C.vermilion} strokeWidth={1.5} strokeDasharray="4 2.5" />
      <line x1={toX(x2 - 0.65)} y1={toY(y2)} x2={toX(x2 + 0.65)} y2={toY(y2)} stroke={C.pine} strokeWidth={1.5} strokeDasharray="4 2.5" />

      {/* Projections */}
      <line x1={toX(x1)} y1={oy} x2={toX(x1)} y2={toY(y1)} stroke={C.muted} strokeWidth={1} strokeDasharray="3 2.5" />
      <line x1={toX(x2)} y1={oy} x2={toX(x2)} y2={toY(y2)} stroke={C.muted} strokeWidth={1} strokeDasharray="3 2.5" />

      <Dot cx={toX(x1)} cy={toY(y1)} r={4} color={C.vermilion} />
      <Dot cx={toX(x2)} cy={toY(y2)} r={4} color={C.pine} />

      <VLabel x={toX(x1)} y={toY(y1) - 14} size={9.8} color={C.vermilion}>Cực đại (CĐ)</VLabel>
      <VLabel x={toX(x2)} y={toY(y2) + 15} size={9.8} color={C.pine}>Cực tiểu (CT)</VLabel>

      <MText x={toX(x1)} y={oy + 11} size={10} color={C.vermilion}>x_CĐ</MText>
      <MText x={toX(x2)} y={oy + 11} size={10} color={C.pine}>x_CT</MText>

      {/* Sign indicators for f' positioned cleanly in open space away from the curve */}
      <VLabel x={85} y={129} size={9} color={C.pine}>f′ &gt; 0 (+)</VLabel>
      <VLabel x={190} y={66} size={9} color={C.vermilion}>f′ &lt; 0 (−)</VLabel>
      <VLabel x={282} y={94} size={9} color={C.pine}>f′ &gt; 0 (+)</VLabel>
    </DiagramSvg>
  );
};

export const MinMaxSegmentDiagram: React.FC = () => {
  const ox = 50;
  const oy = 150;
  const toX = (x: number) => ox + x * 46;
  const toY = (y: number) => oy - y * 28;
  // f(x) on [0.8, 4.4] where min is at interior critical point and max is at right endpoint b
  const f = (x: number) => 0.36 * Math.pow(x - 2.3, 3) - 1.1 * (x - 2.3) + 2.0;
  const curve = samplePath(f, 0.8, 4.4, 65, toX, toY);
  const a = 0.8;
  const b = 4.4;
  const xMinPt = 2.3 + Math.sqrt(1.1 / 1.08); // ~3.31
  const yMinVal = f(xMinPt);
  const yMaxVal = f(b);

  return (
    <DiagramSvg viewBox="0 0 330 186" ariaLabel="Giá trị lớn nhất và nhỏ nhất trên đoạn [a, b]">
      <Axes2D ox={ox} oy={oy} xMin={28} xMax={308} yTop={18} yBot={172} />

      {/* Highlighted closed interval [a, b] on Ox */}
      <line x1={toX(a)} y1={oy} x2={toX(b)} y2={oy} stroke={C.aizome} strokeWidth={3.2} />
      <Dot cx={toX(a)} cy={oy} r={2.8} color={C.aizome} />
      <Dot cx={toX(b)} cy={oy} r={2.8} color={C.aizome} />
      <MText x={toX(a)} y={oy + 12} size={10.5} color={C.aizome} bold>a</MText>
      <MText x={toX(b)} y={oy + 12} size={10.5} color={C.aizome} bold>b</MText>

      {/* Vertical bounds */}
      <line x1={toX(a)} y1={oy} x2={toX(a)} y2={toY(f(a))} stroke={C.muted} strokeWidth={1} strokeDasharray="3 2.5" />
      <line x1={toX(b)} y1={oy} x2={toX(b)} y2={toY(yMaxVal)} stroke={C.vermilion} strokeWidth={1.1} strokeDasharray="3 2.5" />

      {/* Horizontal Max / Min levels */}
      <line x1={ox} y1={toY(yMaxVal)} x2={toX(b)} y2={toY(yMaxVal)} stroke={C.vermilion} strokeWidth={1.2} strokeDasharray="4 2.5" />
      <line x1={ox} y1={toY(yMinVal)} x2={toX(xMinPt)} y2={toY(yMinVal)} stroke={C.pine} strokeWidth={1.2} strokeDasharray="4 2.5" />
      <line x1={toX(xMinPt)} y1={oy} x2={toX(xMinPt)} y2={toY(yMinVal)} stroke={C.pine} strokeWidth={1} strokeDasharray="2.5 2.5" />

      {/* Curve */}
      <path d={curve} fill="none" stroke={C.aizome} strokeWidth={2.4} strokeLinecap="round" />

      <Dot cx={toX(a)} cy={toY(f(a))} r={3.4} color={C.aizome} />
      <Dot cx={toX(b)} cy={toY(yMaxVal)} r={4.2} color={C.vermilion} />
      <Dot cx={toX(xMinPt)} cy={toY(yMinVal)} r={4.2} color={C.pine} />

      <MText x={ox - 16} y={toY(yMaxVal)} size={10} color={C.vermilion} bold>M</MText>
      <MText x={ox - 16} y={toY(yMinVal)} size={10} color={C.pine} bold>m</MText>
      <VLabel x={toX(b) - 24} y={toY(yMaxVal) - 10} size={9.5} color={C.vermilion}>Max = M</VLabel>
      <VLabel x={toX(xMinPt)} y={toY(yMinVal) + 14} size={9.5} color={C.pine}>Min = m</VLabel>
    </DiagramSvg>
  );
};

export const AsymptotesHorizontalDiagram: React.FC = () => {
  const ox = 155;
  const oy = 132;
  const toX = (x: number) => ox + x * 28;
  const toY = (y: number) => oy - y * 24;
  // y = 1.6 + 1.4 / (x^2 + 0.8) on right and y = 1.6 - 1.2/(x^2+0.9) or classic (1.6x + 1)/(x + 0.5)
  const rightC = samplePath((x) => 1.6 + 2.1 / (x + 0.8), 0.1, 4.7, 50, toX, toY);
  const leftC = samplePath((x) => 1.6 - 2.1 / (-x + 0.8), -4.5, -0.1, 50, toX, toY);

  return (
    <DiagramSvg viewBox="0 0 330 182" ariaLabel="Đường tiệm cận ngang y = y0">
      <Axes2D ox={ox} oy={oy} xMin={22} xMax={308} yTop={18} yBot={168} />

      {/* Horizontal asymptote y = y0 */}
      <line x1={26} y1={toY(1.6)} x2={302} y2={toY(1.6)} stroke={C.vermilion} strokeWidth={1.7} strokeDasharray="5 3" />
      <MText x={ox - 12} y={toY(1.6) - 8} size={10} color={C.vermilion} bold>y₀</MText>

      <path d={rightC} fill="none" stroke={C.aizome} strokeWidth={2.2} strokeLinecap="round" />
      <path d={leftC} fill="none" stroke={C.aizome} strokeWidth={2.2} strokeLinecap="round" />

      <VLabel x={248} y={toY(1.6) - 16} size={9.6} color={C.vermilion}>TCN: y = y₀</VLabel>
      <VLabel x={82} y={36} size={9} color={C.aizome} bold={false}>lim(x→±∞) f(x) = y₀</VLabel>
    </DiagramSvg>
  );
};

export const AsymptotesVerticalDiagram: React.FC = () => {
  const ox = 88;
  const oy = 104;
  const toX = (x: number) => ox + x * 32;
  const toY = (y: number) => oy - y * 24;
  const x0 = 2.0;

  const rightC = samplePath((x) => 0.4 + 1.1 / (x - x0), x0 + 0.36, 5.5, 45, toX, toY);
  const leftC = samplePath((x) => 0.4 + 1.1 / (x - x0), -1.4, x0 - 0.36, 45, toX, toY);

  return (
    <DiagramSvg viewBox="0 0 330 182" ariaLabel="Đường tiệm cận đứng x = x0">
      <Axes2D ox={ox} oy={oy} xMin={26} xMax={304} yTop={16} yBot={168} />

      {/* Vertical asymptote x = x0 */}
      <line x1={toX(x0)} y1={20} x2={toX(x0)} y2={166} stroke={C.vermilion} strokeWidth={1.7} strokeDasharray="5 3" />
      <MText x={toX(x0) + 12} y={oy + 12} size={10.5} color={C.vermilion} bold>x₀</MText>

      <path d={rightC} fill="none" stroke={C.aizome} strokeWidth={2.2} strokeLinecap="round" />
      <path d={leftC} fill="none" stroke={C.aizome} strokeWidth={2.2} strokeLinecap="round" />

      <VLabel x={toX(x0) + 42} y={32} size={9.6} color={C.vermilion}>TCĐ: x = x₀</VLabel>
      <MText x={toX(x0) + 18} y={48} size={9.5} color={C.aizome}>+∞</MText>
      <MText x={toX(x0) - 18} y={154} size={9.5} color={C.aizome}>−∞</MText>
    </DiagramSvg>
  );
};

export const AsymptotesObliqueDiagram: React.FC = () => {
  const ox = 152;
  const oy = 104;
  const toX = (x: number) => ox + x * 28;
  const toY = (y: number) => oy - y * 24;
  // f(x) = 0.55x + 0.4 + 0.9 / (x - 0.5)
  const asym = (x: number) => 0.55 * x + 0.4;
  const f = (x: number) => asym(x) + 0.85 / (x - 0.5);

  const rightC = samplePath(f, 0.88, 4.4, 50, toX, toY);
  const leftC = samplePath(f, -3.9, 0.12, 50, toX, toY);

  return (
    <DiagramSvg viewBox="0 0 330 182" ariaLabel="Đường tiệm cận xiên y = ax + b">
      <Axes2D ox={ox} oy={oy} xMin={24} xMax={304} yTop={16} yBot={168} />

      {/* Vertical asymptote x = 0.5 */}
      <line x1={toX(0.5)} y1={20} x2={toX(0.5)} y2={166} stroke={C.muted} strokeWidth={1.2} strokeDasharray="3.5 3" />

      {/* Oblique asymptote y = ax + b */}
      <line x1={toX(-3.9)} y1={toY(asym(-3.9))} x2={toX(4.4)} y2={toY(asym(4.4))} stroke={C.vermilion} strokeWidth={1.7} strokeDasharray="5 3" />

      <path d={rightC} fill="none" stroke={C.aizome} strokeWidth={2.2} strokeLinecap="round" />
      <path d={leftC} fill="none" stroke={C.aizome} strokeWidth={2.2} strokeLinecap="round" />

      <VLabel x={256} y={40} size={9.5} color={C.vermilion}>TCX: y = ax + b</VLabel>
      <VLabel x={82} y={32} size={8.8} color={C.muted} bold={false}>TCĐ: x = x₀</VLabel>
    </DiagramSvg>
  );
};

export const CubicShapesDiagram: React.FC = () => {
  const drawMini = (
    gx: number,
    gy: number,
    title: string,
    accent: string,
    fn: (x: number) => number,
    showExtremaLine?: boolean
  ) => {
    const cx = gx + 96;
    const cy = gy + 58;
    const toX = (x: number) => cx + x * 24;
    const toY = (y: number) => cy - y * 15;
    const path = samplePath(fn, -2.05, 2.05, 45, toX, toY);
    return (
      <g>
        <SubPanel x={gx} y={gy} w={192} h={104} title={title} accent={accent} />
        <line x1={gx + 16} y1={cy} x2={gx + 176} y2={cy} stroke={C.muted} strokeWidth={0.9} />
        <line x1={cx} y1={gy + 22} x2={cx} y2={gy + 96} stroke={C.muted} strokeWidth={0.9} />
        <path d={path} fill="none" stroke={accent} strokeWidth={2.1} strokeLinecap="round" />
        {/* Inflection point I(0, 0) */}
        <Dot cx={cx} cy={cy} r={2.8} color={C.ochre} />
        <MText x={cx + 8} y={cy + 9} size={9} color={C.ochre}>I</MText>
        {showExtremaLine && (
          <>
            <line x1={toX(-1.35)} y1={toY(1.62)} x2={toX(1.35)} y2={toY(-1.62)} stroke={C.vermilion} strokeWidth={1.1} strokeDasharray="3 2" />
            <Dot cx={toX(-1)} cy={toY(1.2)} r={2.6} color={C.vermilion} />
            <Dot cx={toX(1)} cy={toY(-1.2)} r={2.6} color={C.vermilion} />
          </>
        )}
      </g>
    );
  };

  return (
    <DiagramSvg viewBox="0 0 404 222" ariaLabel="4 dạng đồ thị hàm số bậc 3 y = ax^3 + bx^2 + cx + d">
      {drawMini(6, 6, 'a > 0, Δ′ > 0 (2 cực trị)', C.aizome, (x) => 0.6 * x * x * x - 1.8 * x, true)}
      {drawMini(206, 6, 'a < 0, Δ′ > 0 (2 cực trị)', C.vermilion, (x) => -0.6 * x * x * x + 1.8 * x)}
      {drawMini(6, 114, 'a > 0, Δ′ ≤ 0 (đồng biến)', C.pine, (x) => 0.42 * x * x * x + 0.35 * x)}
      {drawMini(206, 114, 'a < 0, Δ′ ≤ 0 (nghịch biến)', C.ochre, (x) => -0.42 * x * x * x - 0.35 * x)}
    </DiagramSvg>
  );
};
