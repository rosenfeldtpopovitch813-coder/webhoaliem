import React from 'react';
import {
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
  useDefId,
} from './svgPrimitives';

export const Rational11Diagram: React.FC = () => {
  // Left: ad - bc > 0 (increasing: y = 0.6 - 0.85/(x - 0.8))
  const lOx = 82;
  const lOy = 104;
  const lX = (x: number) => lOx + x * 24;
  const lY = (y: number) => lOy - y * 22;
  const x0 = 0.7;
  const y0 = 0.55;
  const lLeft = samplePath((x) => y0 - 0.85 / (x - x0), -2.4, x0 - 0.36, 40, lX, lY);
  const lRight = samplePath((x) => y0 - 0.85 / (x - x0), x0 + 0.36, 3.2, 40, lX, lY);

  // Right: ad - bc < 0 (decreasing: y = 0.6 + 0.85/(x - 0.8))
  const rOx = 266;
  const rOy = 104;
  const rX = (x: number) => rOx + x * 24;
  const rY = (y: number) => rOy - y * 22;
  const rLeft = samplePath((x) => y0 + 0.85 / (x - x0), -2.4, x0 - 0.36, 40, rX, rY);
  const rRight = samplePath((x) => y0 + 0.85 / (x - x0), x0 + 0.36, 3.2, 40, rX, rY);

  return (
    <DiagramSvg viewBox="0 0 368 184" ariaLabel="Đồ thị hàm phân thức bậc nhất trên bậc nhất">
      {/* Left Panel */}
      <SubPanel x={6} y={6} w={174} h={172} title="ad − bc > 0 (Đồng biến)" accent={C.pine} />
      <Axes2D ox={lOx} oy={lOy} xMin={18} xMax={168} yTop={28} yBot={168} />
      <line x1={lX(x0)} y1={32} x2={lX(x0)} y2={164} stroke={C.vermilion} strokeWidth={1.2} strokeDasharray="4 2.5" />
      <line x1={22} y1={lY(y0)} x2={162} y2={lY(y0)} stroke={C.vermilion} strokeWidth={1.2} strokeDasharray="4 2.5" />
      <path d={lLeft} fill="none" stroke={C.pine} strokeWidth={2.1} strokeLinecap="round" />
      <path d={lRight} fill="none" stroke={C.pine} strokeWidth={2.1} strokeLinecap="round" />
      <Dot cx={lX(x0)} cy={lY(y0)} r={3} color={C.ochre} />
      <MText x={lX(x0) + 11} y={lY(y0) - 9} size={9.5} color={C.ochre} bold>I</MText>

      {/* Right Panel */}
      <SubPanel x={188} y={6} w={174} h={172} title="ad − bc < 0 (Nghịch biến)" accent={C.aizome} />
      <Axes2D ox={rOx} oy={rOy} xMin={200} xMax={350} yTop={28} yBot={168} />
      <line x1={rX(x0)} y1={32} x2={rX(x0)} y2={164} stroke={C.vermilion} strokeWidth={1.2} strokeDasharray="4 2.5" />
      <line x1={204} y1={rY(y0)} x2={344} y2={rY(y0)} stroke={C.vermilion} strokeWidth={1.2} strokeDasharray="4 2.5" />
      <path d={rLeft} fill="none" stroke={C.aizome} strokeWidth={2.1} strokeLinecap="round" />
      <path d={rRight} fill="none" stroke={C.aizome} strokeWidth={2.1} strokeLinecap="round" />
      <Dot cx={rX(x0)} cy={rY(y0)} r={3} color={C.ochre} />
      <MText x={rX(x0) + 11} y={rY(y0) - 9} size={9.5} color={C.ochre} bold>I</MText>
      <VLabel x={275} y={168} size={8} color={C.muted} bold={false}>Tâm đối xứng I(−d/c; a/c)</VLabel>
    </DiagramSvg>
  );
};

export const Rational21Diagram: React.FC = () => {
  // Left: 2 extrema (a > 0): y = 0.55x + 0.3 + 0.75/(x - 0.5)
  const lOx = 84;
  const lOy = 104;
  const lX = (x: number) => lOx + x * 22;
  const lY = (y: number) => lOy - y * 20;
  const x0 = 0.4;
  const asymL = (x: number) => 0.55 * (x - x0) + 0.35;
  const f1 = (x: number) => asymL(x) + 0.72 / (x - x0);
  const f1L = samplePath(f1, -2.7, x0 - 0.32, 45, lX, lY);
  const f1R = samplePath(f1, x0 + 0.32, 3.2, 45, lX, lY);

  // Right: No extrema: y = 0.55(x-x0) + 0.35 - 0.72/(x-x0)
  const rOx = 268;
  const rOy = 104;
  const rX = (x: number) => rOx + x * 22;
  const rY = (y: number) => rOy - y * 20;
  const f2 = (x: number) => asymL(x) - 0.72 / (x - x0);
  const f2L = samplePath(f2, -2.7, x0 - 0.32, 45, rX, rY);
  const f2R = samplePath(f2, x0 + 0.32, 3.2, 45, rX, rY);

  return (
    <DiagramSvg viewBox="0 0 368 184" ariaLabel="Đồ thị hàm phân thức bậc hai trên bậc nhất">
      <SubPanel x={6} y={6} w={174} h={172} title="Có 2 cực trị (a·m > 0)" accent={C.aizome} />
      <Axes2D ox={lOx} oy={lOy} xMin={18} xMax={168} yTop={28} yBot={168} />
      <line x1={lX(x0)} y1={32} x2={lX(x0)} y2={164} stroke={C.vermilion} strokeWidth={1.15} strokeDasharray="4 2.5" />
      <line x1={lX(-2.6)} y1={lY(asymL(-2.6))} x2={lX(3.2)} y2={lY(asymL(3.2))} stroke={C.vermilion} strokeWidth={1.15} strokeDasharray="4 2.5" />
      <path d={f1L} fill="none" stroke={C.aizome} strokeWidth={2.1} strokeLinecap="round" />
      <path d={f1R} fill="none" stroke={C.aizome} strokeWidth={2.1} strokeLinecap="round" />
      <Dot cx={lX(x0)} cy={lY(0.35)} r={3} color={C.ochre} />
      <MText x={lX(x0) + 10} y={lY(0.35) + 9} size={9.5} color={C.ochre} bold>I</MText>

      <SubPanel x={188} y={6} w={174} h={172} title="Không có cực trị (đơn điệu)" accent={C.pine} />
      <Axes2D ox={rOx} oy={rOy} xMin={200} xMax={350} yTop={28} yBot={168} />
      <line x1={rX(x0)} y1={32} x2={rX(x0)} y2={164} stroke={C.vermilion} strokeWidth={1.15} strokeDasharray="4 2.5" />
      <line x1={rX(-2.6)} y1={rY(asymL(-2.6))} x2={rX(3.2)} y2={rY(asymL(3.2))} stroke={C.vermilion} strokeWidth={1.15} strokeDasharray="4 2.5" />
      <path d={f2L} fill="none" stroke={C.pine} strokeWidth={2.1} strokeLinecap="round" />
      <path d={f2R} fill="none" stroke={C.pine} strokeWidth={2.1} strokeLinecap="round" />
      <Dot cx={rX(x0)} cy={rY(0.35)} r={3} color={C.ochre} />
      <MText x={rX(x0) + 10} y={rY(0.35) + 9} size={9.5} color={C.ochre} bold>I</MText>
    </DiagramSvg>
  );
};

export const TransformTranslateDiagram: React.FC = () => {
  const arrS = useArrow('vermilion');
  const arrE = useArrow('pine');

  // Left: Vertical shift y = f(x) + m (m > 0)
  const lOx = 88;
  const lOy = 132;
  const lX = (x: number) => lOx + x * 24;
  const lY = (y: number) => lOy - y * 24;
  const base = (x: number) => 0.45 * x * x;
  const lOrig = samplePath(base, -2.3, 2.3, 40, lX, lY);
  const lShift = samplePath((x) => base(x) + 1.15, -2.1, 2.1, 40, lX, lY);

  // Right: Horizontal shift y = f(x + m) (m > 0 shifts LEFT)
  const rOx = 278;
  const rOy = 132;
  const rX = (x: number) => rOx + x * 24;
  const rY = (y: number) => rOy - y * 24;
  const rOrig = samplePath(base, -1.6, 2.3, 40, rX, rY);
  const rShift = samplePath((x) => base(x + 1.15), -2.75, 1.15, 40, rX, rY);

  return (
    <DiagramSvg viewBox="0 0 368 182" ariaLabel="Phép tịnh tiến đồ thị theo trục Oy và Ox">
      <SubPanel x={6} y={6} w={174} h={170} title="y = f(x) + m (lên m đv)" accent={C.vermilion} />
      <Axes2D ox={lOx} oy={lOy} xMin={22} xMax={166} yTop={30} yBot={162} />
      <path d={lOrig} fill="none" stroke={C.muted} strokeWidth={1.6} strokeDasharray="4 3" />
      <path d={lShift} fill="none" stroke={C.vermilion} strokeWidth={2.2} strokeLinecap="round" />
      <line x1={lX(0)} y1={lY(0.1)} x2={lX(0)} y2={lY(1.05)} stroke={C.vermilion} strokeWidth={1.6} markerEnd={arrS} />
      <MText x={lX(0) + 12} y={lY(0.6)} size={9.5} color={C.vermilion} bold>+m</MText>
      <MText x={lX(1.9)} y={lY(base(1.9)) + 9} size={8.8} color={C.muted}>f(x)</MText>

      <SubPanel x={188} y={6} w={174} h={170} title="y = f(x + m) (trái m đv)" accent={C.pine} />
      <Axes2D ox={rOx} oy={rOy} xMin={202} xMax={348} yTop={30} yBot={162} />
      <path d={rOrig} fill="none" stroke={C.muted} strokeWidth={1.6} strokeDasharray="4 3" />
      <path d={rShift} fill="none" stroke={C.pine} strokeWidth={2.2} strokeLinecap="round" />
      <line x1={rX(-0.08)} y1={rY(1.8)} x2={rX(-1.05)} y2={rY(1.8)} stroke={C.pine} strokeWidth={1.6} markerEnd={arrE} />
      <MText x={rX(-0.55)} y={rY(2.15)} size={9} color={C.pine} bold>← m</MText>
      <MText x={rX(-1.15)} y={rOy + 11} size={9.5} color={C.pine}>−m</MText>
    </DiagramSvg>
  );
};

export const TransformReflectDiagram: React.FC = () => {
  // Left: y = -f(x) reflect over Ox
  const lOx = 88;
  const lOy = 100;
  const lX = (x: number) => lOx + x * 22;
  const lY = (y: number) => lOy - y * 22;
  const f = (x: number) => 0.38 * (x - 0.6) * (x - 0.6) + 0.35;
  const lOrig = samplePath(f, -1.7, 2.7, 40, lX, lY);
  const lRef = samplePath((x) => -f(x), -1.7, 2.7, 40, lX, lY);

  // Right: y = f(-x) reflect over Oy
  const rOx = 275;
  const rOy = 128;
  const rX = (x: number) => rOx + x * 22;
  const rY = (y: number) => rOy - y * 22;
  const g = (x: number) => 0.55 * (x - 1.25) * (x - 1.25) + 0.3;
  const rOrig = samplePath(g, -0.3, 2.8, 40, rX, rY);
  const rRef = samplePath((x) => g(-x), -2.8, 0.3, 40, rX, rY);

  return (
    <DiagramSvg viewBox="0 0 368 182" ariaLabel="Phép lấy đối xứng đồ thị qua trục Ox và Oy">
      <SubPanel x={6} y={6} w={174} h={170} title="y = −f(x) (đối xứng qua Ox)" accent={C.vermilion} />
      <Axes2D ox={lOx} oy={lOy} xMin={20} xMax={166} yTop={30} yBot={166} />
      <path d={lOrig} fill="none" stroke={C.muted} strokeWidth={1.6} strokeDasharray="4 3" />
      <path d={lRef} fill="none" stroke={C.vermilion} strokeWidth={2.2} strokeLinecap="round" />
      <MText x={lX(2.1)} y={lY(f(2.1)) - 8} size={9} color={C.muted}>f(x)</MText>
      <MText x={lX(2.1)} y={lY(-f(2.1)) + 9} size={9.5} color={C.vermilion} bold>−f(x)</MText>

      <SubPanel x={188} y={6} w={174} h={170} title="y = f(−x) (đối xứng qua Oy)" accent={C.aizome} />
      <Axes2D ox={rOx} oy={rOy} xMin={202} xMax={348} yTop={30} yBot={164} />
      <path d={rOrig} fill="none" stroke={C.muted} strokeWidth={1.6} strokeDasharray="4 3" />
      <path d={rRef} fill="none" stroke={C.aizome} strokeWidth={2.2} strokeLinecap="round" />
      <MText x={rX(1.8)} y={rY(g(1.8)) - 9} size={9} color={C.muted}>f(x)</MText>
      <MText x={rX(-1.8)} y={rY(g(1.8)) - 9} size={9.5} color={C.aizome} bold>f(−x)</MText>
    </DiagramSvg>
  );
};

export const TransformAbsFxDiagram: React.FC = () => {
  const ox = 160;
  const oy = 122;
  const toX = (x: number) => ox + x * 44;
  const toY = (y: number) => oy - y * 32;
  const f = (x: number) => 0.72 * x * x - 1.3;
  const origBelow = samplePath(f, -1.344, 1.344, 35, toX, toY);
  const absCurve = samplePath((x) => Math.abs(f(x)), -2.35, 2.35, 80, toX, toY);

  return (
    <DiagramSvg viewBox="0 0 330 184" ariaLabel="Biến đổi đồ thị y = |f(x)|">
      <Axes2D ox={ox} oy={oy} xMin={30} xMax={298} yTop={20} yBot={170} />

      {/* Deleted below-Ox dashed arc */}
      <path d={origBelow} fill="none" stroke={C.muted} strokeWidth={1.6} strokeDasharray="4 3" />

      {/* Upward flip arrow */}
      <line x1={toX(0)} y1={toY(-1.2)} x2={toX(0)} y2={toY(1.18)} stroke={C.vermilion} strokeWidth={1.5} strokeDasharray="2.5 2.5" markerEnd={useArrow('vermilion')} />

      {/* Resulting |f(x)| graph */}
      <path d={absCurve} fill="none" stroke={C.aizome} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />

      <Dot cx={toX(-1.344)} cy={oy} r={3} color={C.vermilion} />
      <Dot cx={toX(1.344)} cy={oy} r={3} color={C.vermilion} />

      <VLabel x={246} y={40} size={10} color={C.aizome}>y = |f(x)|</VLabel>
      <VLabel x={248} y={54} size={8.6} color={C.muted} bold={false}>Giữ phần trên Ox</VLabel>
      <VLabel x={248} y={66} size={8.6} color={C.vermilion} bold={false}>Lật phần dưới lên Ox</VLabel>
    </DiagramSvg>
  );
};

export const TransformFAbsXDiagram: React.FC = () => {
  const ox = 165;
  const oy = 128;
  const toX = (x: number) => ox + x * 42;
  const toY = (y: number) => oy - y * 30;
  // f(x) = (x - 1.1)^2 - 0.8
  const f = (x: number) => 0.72 * (x - 1.1) * (x - 1.1) - 0.85;
  const discardedLeft = samplePath(f, -1.2, 0, 28, toX, toY);
  const keptRight = samplePath(f, 0, 2.75, 45, toX, toY);
  const mirroredLeft = samplePath((x) => f(-x), -2.75, 0, 45, toX, toY);

  return (
    <DiagramSvg viewBox="0 0 330 184" ariaLabel="Biến đổi đồ thị y = f(|x|)">
      <Axes2D ox={ox} oy={oy} xMin={28} xMax={302} yTop={20} yBot={170} />

      {/* Discarded original left branch */}
      <path d={discardedLeft} fill="none" stroke={C.muted} strokeWidth={1.4} strokeDasharray="3.5 3" strokeOpacity={0.75} />

      {/* Kept right branch + mirrored left branch */}
      <path d={keptRight} fill="none" stroke={C.aizome} strokeWidth={2.4} strokeLinecap="round" />
      <path d={mirroredLeft} fill="none" stroke={C.pine} strokeWidth={2.4} strokeLinecap="round" />

      {/* Mirror arrow across Oy */}
      <line x1={toX(0.95)} y1={toY(-0.85)} x2={toX(-0.9)} y2={toY(-0.85)} stroke={C.pine} strokeWidth={1.4} strokeDasharray="3 2" markerEnd={useArrow('pine')} />
      <Dot cx={toX(0)} cy={toY(f(0))} r={3.3} color={C.aizome} />

      <VLabel x={84} y={36} size={9.8} color={C.pine}>Đối xứng qua Oy</VLabel>
      <VLabel x={252} y={36} size={9.8} color={C.aizome}>Giữ phần x ≥ 0</VLabel>
      <VLabel x={82} y={164} size={8.4} color={C.muted} bold={false}>Bỏ phần x &lt; 0 cũ</VLabel>
    </DiagramSvg>
  );
};

export const OpenBox3DDiagram: React.FC = () => {
  const hatch = `url(#${useDefId('hatch-vermilion')})`;
  const gradI = `url(#${useDefId('grad-aizome')})`;

  // Left: Flat sheet (x0=28, y0=32, size=112, cut=24)
  const sx = 28;
  const sy = 34;
  const S = 112;
  const c = 24;

  return (
    <DiagramSvg viewBox="0 0 364 182" ariaLabel="Bài toán tối ưu cắt 4 góc làm hộp không nắp">
      {/* Left Panel: Flat cardboard */}
      <SubPanel x={8} y={6} w={162} h={170} title="Tấm bìa cạnh a (cắt góc x)" accent={C.aizome} />
      <rect x={sx} y={sy} width={S} height={S} fill={C.aizome} fillOpacity={0.08} stroke={C.aizome} strokeWidth={1.5} />
      {/* 4 corner cuts */}
      {[
        [sx, sy],
        [sx + S - c, sy],
        [sx, sy + S - c],
        [sx + S - c, sy + S - c],
      ].map(([cx, cy], idx) => (
        <rect key={idx} x={cx} y={cy} width={c} height={c} fill={hatch} stroke={C.vermilion} strokeWidth={1.2} />
      ))}
      {/* Inner fold box */}
      <rect x={sx + c} y={sy + c} width={S - 2 * c} height={S - 2 * c} fill="none" stroke={C.aizome} strokeWidth={1.2} strokeDasharray="3.5 2.5" />
      <MText x={sx + c / 2} y={sy + c / 2} size={9} color={C.vermilion} bold>x</MText>
      <MText x={sx + S / 2} y={sy + S / 2} size={9.5} color={C.aizome} bold>a − 2x</MText>
      <MText x={sx + S / 2} y={sy + S + 14} size={9.5} color={C.ink}>Cạnh a</MText>

      {/* Arrow */}
      <line x1={174} y1={92} x2={194} y2={92} stroke={C.ochre} strokeWidth={2} markerEnd={useArrow('ochre')} />

      {/* Right Panel: Folded 3D Open Box */}
      <SubPanel x={198} y={6} w={158} h={170} title="Hộp không nắp V(x)" accent={C.pine} />
      {/* Isometric open box vertices */}
      {/* Back-bottom: (248, 86), Back-right: (322, 86), Front-right: (302, 128), Front-left: (228, 128) */}
      {/* Shift up by h=34 for top rim */}
      {/* Back inner faces */}
      <polygon points="248,52 322,52 322,86 248,86" fill={C.pine} fillOpacity={0.12} stroke={C.pine} strokeWidth={1.2} />
      <polygon points="228,94 248,52 248,86 228,128" fill={C.pine} fillOpacity={0.18} stroke={C.pine} strokeWidth={1.2} />
      {/* Hidden base edges */}
      <line x1={248} y1={86} x2={322} y2={86} stroke={C.muted} strokeWidth={1} strokeDasharray="3 2.5" />
      <line x1={248} y1={86} x2={228} y2={128} stroke={C.muted} strokeWidth={1} strokeDasharray="3 2.5" />
      {/* Front visible faces */}
      <polygon points="228,94 302,94 302,128 228,128" fill={gradI} stroke={C.aizome} strokeWidth={1.6} />
      <polygon points="302,94 322,52 322,86 302,128" fill={C.aizome} fillOpacity={0.2} stroke={C.aizome} strokeWidth={1.6} />
      {/* Top open rim */}
      <polygon points="228,94 302,94 322,52 248,52" fill="none" stroke={C.aizome} strokeWidth={1.6} />

      <MText x={265} y={141} size={9.5} color={C.aizome}>a − 2x</MText>
      <MText x={326} y={114} size={9.5} color={C.aizome}>a − 2x</MText>
      <MText x={218} y={111} size={9.5} color={C.vermilion} bold>x</MText>
      <MText x={277} y={162} size={9.5} color={C.pine} bold>V = x(a − 2x)²</MText>
    </DiagramSvg>
  );
};

export const EpidemicCurveDiagram: React.FC = () => {
  const ox = 46;
  const oy = 152;
  const toX = (t: number) => ox + t * 26;
  const toY = (v: number) => oy - v * 28;
  // Bell velocity curve N'(t) = 3.8 * (t/4.5)^2 * exp(2 - 2*(t/4.5)) peaking at t = 4.5
  const rate = (t: number) => 3.7 * Math.pow(t / 4.2, 2) * Math.exp(2 - (2 * t) / 4.2);
  const path = samplePath(rate, 0, 9.6, 75, toX, toY);
  const tPeak = 4.2;
  const vPeak = rate(tPeak);

  return (
    <DiagramSvg viewBox="0 0 330 184" ariaLabel="Đồ thị tốc độ truyền bệnh theo thời gian">
      <Axes2D ox={ox} oy={oy} xMin={28} xMax={312} yTop={18} yBot={168} xLabel="t (ngày)" yLabel="v(t) = f′(t)" />

      {/* Highlight growing vs declining zones */}
      <rect x={toX(0)} y={26} width={toX(tPeak) - toX(0)} height={oy - 26} fill={C.vermilion} fillOpacity={0.07} />
      <rect x={toX(tPeak)} y={26} width={toX(9.5) - toX(tPeak)} height={oy - 26} fill={C.pine} fillOpacity={0.07} />

      <path d={path} fill="none" stroke={C.aizome} strokeWidth={2.3} strokeLinecap="round" />

      {/* Peak marker */}
      <line x1={toX(tPeak)} y1={oy} x2={toX(tPeak)} y2={toY(vPeak)} stroke={C.vermilion} strokeWidth={1.3} strokeDasharray="4 2.5" />
      <Dot cx={toX(tPeak)} cy={toY(vPeak)} r={4} color={C.vermilion} />
      <RightAngle vx={toX(tPeak)} vy={oy} ux={0} uy={-1} wx={1} wy={0} size={6} color={C.muted} />

      <VLabel x={toX(tPeak)} y={toY(vPeak) - 13} size={9.5} color={C.vermilion}>Đỉnh tốc độ (f″(t₀)=0)</VLabel>
      <MText x={toX(tPeak)} y={oy + 11} size={10} color={C.vermilion} bold>t₀</MText>

      <VLabel x={toX(2.1)} y={134} size={8.6} color={C.vermilion}>Lây nhanh dần</VLabel>
      <VLabel x={toX(7.1)} y={134} size={8.6} color={C.pine}>Lây chậm dần</VLabel>
    </DiagramSvg>
  );
};
