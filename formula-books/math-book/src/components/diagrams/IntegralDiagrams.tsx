import React from 'react';
import {
  Axes2D,
  C,
  DiagramSvg,
  Dot,
  MText,
  SubPanel,
  VLabel,
  sampleAreaPath,
  samplePath,
  useArrow,
  useDefId,
} from './svgPrimitives';

export const PhysicsSvaCycleDiagram: React.FC = () => {
  const arrS = useArrow('vermilion');
  const arrE = useArrow('pine');

  const box = (x: number, title: string, sym: string, accent: string) => (
    <g>
      <rect x={x} y={66} width={86} height={54} rx={10} fill={accent} fillOpacity={0.12} stroke={accent} strokeWidth={1.8} />
      <MText x={x + 43} y={85} size={13.5} color={accent} bold>{sym}</MText>
      <VLabel x={x + 43} y={106} size={9.2} color={C.ink} bold={false}>{title}</VLabel>
    </g>
  );

  return (
    <DiagramSvg viewBox="0 0 360 184" ariaLabel="Sơ đồ liên hệ đạo hàm và nguyên hàm giữa s(t), v(t), a(t)">
      {box(14, 'Quãng đường', 's(t)', C.aizome)}
      {box(137, 'Vận tốc', 'v(t)', C.ochre)}
      {box(260, 'Gia tốc', 'a(t)', C.vermilion)}

      {/* Top arrows: Derivative */}
      <path d="M 80,62 Q 118,22 156,62" fill="none" stroke={C.vermilion} strokeWidth={1.9} markerEnd={arrS} />
      <path d="M 203,62 Q 241,22 279,62" fill="none" stroke={C.vermilion} strokeWidth={1.9} markerEnd={arrS} />
      <VLabel x={118} y={32} size={9.2} color={C.vermilion}>Đạo hàm s′(t)</VLabel>
      <VLabel x={241} y={32} size={9.2} color={C.vermilion}>Đạo hàm v′(t)</VLabel>

      {/* Bottom arrows: Integral / Antiderivative */}
      <path d="M 279,124 Q 241,164 203,124" fill="none" stroke={C.pine} strokeWidth={1.9} markerEnd={arrE} />
      <path d="M 156,124 Q 118,164 80,124" fill="none" stroke={C.pine} strokeWidth={1.9} markerEnd={arrE} />
      <VLabel x={241} y={156} size={9.2} color={C.pine}>Nguyên hàm ∫a(t)dt</VLabel>
      <VLabel x={118} y={156} size={9.2} color={C.pine}>Nguyên hàm ∫v(t)dt</VLabel>
    </DiagramSvg>
  );
};

export const IntegralAreaBasicDiagram: React.FC = () => {
  const hatch = `url(#${useDefId('hatch-aizome')})`;
  const ox = 52;
  const oy = 148;
  const toX = (x: number) => ox + x * 46;
  const toY = (y: number) => oy - y * 30;
  const f = (x: number) => 1.85 + 0.65 * Math.sin(1.25 * x - 0.5) + 0.18 * x;
  const a = 0.9;
  const b = 4.3;

  const area = sampleAreaPath(f, () => 0, a, b, 50, toX, toY);
  const curve = samplePath(f, 0.2, 5.1, 60, toX, toY);

  return (
    <DiagramSvg viewBox="0 0 330 182" ariaLabel="Ý nghĩa hình học của tích phân xác định">
      <Axes2D ox={ox} oy={oy} xMin={28} xMax={310} yTop={18} yBot={168} />

      {/* Shaded area under curve */}
      <path d={area} fill={C.aizome} fillOpacity={0.14} />
      <path d={area} fill={hatch} />
      <line x1={toX(a)} y1={oy} x2={toX(a)} y2={toY(f(a))} stroke={C.aizome} strokeWidth={1.4} />
      <line x1={toX(b)} y1={oy} x2={toX(b)} y2={toY(f(b))} stroke={C.aizome} strokeWidth={1.4} />

      <path d={curve} fill="none" stroke={C.aizome} strokeWidth={2.3} strokeLinecap="round" />

      <MText x={toX(a)} y={oy + 12} size={10.5} color={C.aizome} bold>a</MText>
      <MText x={toX(b)} y={oy + 12} size={10.5} color={C.aizome} bold>b</MText>
      <MText x={toX(2.6)} y={toY(1.1)} size={12.5} color={C.aizome} bold>S = ∫ f(x) dx</MText>
      <MText x={toX(4.7)} y={toY(f(4.7)) - 11} size={10.5} color={C.aizome}>y = f(x) ≥ 0</MText>
    </DiagramSvg>
  );
};

export const IntegralOddEvenDiagram: React.FC = () => {
  // Left: Even function on [-a, a]
  const lOx = 92;
  const lOy = 142;
  const lX = (x: number) => lOx + x * 28;
  const lY = (y: number) => lOy - y * 24;
  const evenF = (x: number) => 0.48 * x * x + 0.7;
  const evenArea = sampleAreaPath(evenF, () => 0, -2, 2, 40, lX, lY);
  const evenCurve = samplePath(evenF, -2.3, 2.3, 45, lX, lY);

  // Right: Odd function on [-a, a]
  const rOx = 276;
  const rOy = 104;
  const rX = (x: number) => rOx + x * 28;
  const rY = (y: number) => rOy - y * 22;
  const oddF = (x: number) => 0.45 * x * x * x * 0.55 + 0.55 * x;
  const oddPos = sampleAreaPath(oddF, () => 0, 0, 2, 25, rX, rY);
  const oddNeg = sampleAreaPath(oddF, () => 0, -2, 0, 25, rX, rY);
  const oddCurve = samplePath(oddF, -2.25, 2.25, 45, rX, rY);

  return (
    <DiagramSvg viewBox="0 0 368 184" ariaLabel="Tích phân hàm số chẵn và hàm số lẻ trên [-a, a]">
      <SubPanel x={6} y={6} w={174} h={172} title="Hàm chẵn: ∫₋ₐᵃ = 2∫₀ᵃ" accent={C.pine} />
      <Axes2D ox={lOx} oy={lOy} xMin={18} xMax={168} yTop={30} yBot={162} />
      <path d={evenArea} fill={C.pine} fillOpacity={0.18} />
      <path d={evenCurve} fill="none" stroke={C.pine} strokeWidth={2.1} />
      <line x1={lX(-2)} y1={lOy} x2={lX(-2)} y2={lY(evenF(-2))} stroke={C.pine} strokeWidth={1.2} />
      <line x1={lX(2)} y1={lOy} x2={lX(2)} y2={lY(evenF(2))} stroke={C.pine} strokeWidth={1.2} />
      <MText x={lX(-2)} y={lOy + 11} size={9.5}>−a</MText>
      <MText x={lX(2)} y={lOy + 11} size={9.5}>a</MText>
      <MText x={lX(-1)} y={lY(0.55)} size={10} color={C.pine} bold>+S</MText>
      <MText x={lX(1)} y={lY(0.55)} size={10} color={C.pine} bold>+S</MText>

      <SubPanel x={188} y={6} w={174} h={172} title="Hàm lẻ: ∫₋ₐᵃ f(x)dx = 0" accent={C.vermilion} />
      <Axes2D ox={rOx} oy={rOy} xMin={200} xMax={352} yTop={30} yBot={168} />
      <path d={oddPos} fill={C.pine} fillOpacity={0.2} />
      <path d={oddNeg} fill={C.vermilion} fillOpacity={0.2} />
      <path d={oddCurve} fill="none" stroke={C.aizome} strokeWidth={2.1} />
      <line x1={rX(-2)} y1={rOy} x2={rX(-2)} y2={rY(oddF(-2))} stroke={C.vermilion} strokeWidth={1.2} />
      <line x1={rX(2)} y1={rOy} x2={rX(2)} y2={rY(oddF(2))} stroke={C.pine} strokeWidth={1.2} />
      <MText x={rX(-2)} y={rOy - 9} size={9.5}>−a</MText>
      <MText x={rX(2)} y={rOy + 11} size={9.5}>a</MText>
      <MText x={rX(-1.2)} y={rY(-0.55)} size={9.5} color={C.vermilion} bold>−S</MText>
      <MText x={rX(1.2)} y={rY(0.55)} size={9.5} color={C.pine} bold>+S</MText>
    </DiagramSvg>
  );
};

export const IntegralAreaCasesDiagram: React.FC = () => {
  // 3 panels across 420x168
  // Panel 1: f(x) vs Ox (partially below)
  const p1Ox = 24;
  const p1Oy = 104;
  const p1X = (x: number) => p1Ox + x * 28;
  const p1Y = (y: number) => p1Oy - y * 24;
  const f1 = (x: number) => Math.sin(1.4 * x) * 1.3;
  const a1Pos = sampleAreaPath(f1, () => 0, 0.2, Math.PI / 1.4, 25, p1X, p1Y);
  const a1Neg = sampleAreaPath(f1, () => 0, Math.PI / 1.4, 3.3, 25, p1X, p1Y);

  // Panel 2: f(x) >= g(x)
  const p2Ox = 162;
  const p2Oy = 136;
  const p2X = (x: number) => p2Ox + x * 28;
  const p2Y = (y: number) => p2Oy - y * 24;
  const fTop = (x: number) => 2.5 + 0.35 * Math.sin(1.5 * x);
  const gBot = (x: number) => 0.8 + 0.28 * (x - 1.8) * (x - 1.8);
  const a2 = sampleAreaPath(fTop, gBot, 0.5, 3.2, 30, p2X, p2Y);

  // Panel 3: Crossing at c
  const p3Ox = 300;
  const p3Oy = 136;
  const p3X = (x: number) => p3Ox + x * 28;
  const p3Y = (y: number) => p3Oy - y * 24;
  const fa = (x: number) => 0.65 * x + 0.5;
  const fb = (x: number) => 2.8 - 0.55 * x;
  const cX = (2.8 - 0.5) / 1.2; // 1.917
  const a3L = sampleAreaPath(fb, fa, 0.4, cX, 20, p3X, p3Y);
  const a3R = sampleAreaPath(fa, fb, cX, 3.3, 20, p3X, p3Y);

  return (
    <DiagramSvg viewBox="0 0 420 168" ariaLabel="3 dạng tính diện tích hình phẳng bằng tích phân">
      {/* Case 1 */}
      <SubPanel x={4} y={6} w={132} h={156} title="Dạng 1: Với trục Ox" accent={C.aizome} />
      <Axes2D ox={p1Ox} oy={p1Oy} xMin={12} xMax={128} yTop={30} yBot={152} showOrigin={false} />
      <path d={a1Pos} fill={C.aizome} fillOpacity={0.2} />
      <path d={a1Neg} fill={C.vermilion} fillOpacity={0.2} />
      <path d={samplePath(f1, 0.1, 3.4, 40, p1X, p1Y)} fill="none" stroke={C.aizome} strokeWidth={2} />
      <MText x={p1X(1.1)} y={p1Y(0.65)} size={9} color={C.aizome}>+</MText>
      <MText x={p1X(2.9)} y={p1Y(-0.55)} size={9} color={C.vermilion}>−</MText>
      <MText x={70} y={151} size={8.8} color={C.ink}>S = ∫|f(x)|dx</MText>

      {/* Case 2 */}
      <SubPanel x={144} y={6} w={132} h={156} title="Dạng 2: Giữa f và g" accent={C.pine} />
      <Axes2D ox={p2Ox} oy={p2Oy} xMin={152} xMax={268} yTop={30} yBot={150} showOrigin={false} />
      <path d={a2} fill={C.pine} fillOpacity={0.2} />
      <path d={samplePath(fTop, 0.3, 3.4, 30, p2X, p2Y)} fill="none" stroke={C.aizome} strokeWidth={1.9} />
      <path d={samplePath(gBot, 0.3, 3.4, 30, p2X, p2Y)} fill="none" stroke={C.pine} strokeWidth={1.9} />
      <line x1={p2X(0.5)} y1={p2Y(gBot(0.5))} x2={p2X(0.5)} y2={p2Y(fTop(0.5))} stroke={C.muted} strokeWidth={1} strokeDasharray="2.5 2" />
      <line x1={p2X(3.2)} y1={p2Y(gBot(3.2))} x2={p2X(3.2)} y2={p2Y(fTop(3.2))} stroke={C.muted} strokeWidth={1} strokeDasharray="2.5 2" />
      <MText x={p2X(1.85)} y={p2Y(1.75)} size={9.5} color={C.pine} bold>f − g</MText>
      <MText x={210} y={151} size={8.8} color={C.ink}>S = ∫|f − g|dx</MText>

      {/* Case 3 */}
      <SubPanel x={284} y={6} w={132} h={156} title="Dạng 3: Tách cận c" accent={C.ochre} />
      <Axes2D ox={p3Ox} oy={p3Oy} xMin={292} xMax={408} yTop={30} yBot={150} showOrigin={false} />
      <path d={a3L} fill={C.ochre} fillOpacity={0.22} />
      <path d={a3R} fill={C.aizome} fillOpacity={0.22} />
      <path d={samplePath(fa, 0.3, 3.4, 20, p3X, p3Y)} fill="none" stroke={C.aizome} strokeWidth={1.8} />
      <path d={samplePath(fb, 0.3, 3.4, 20, p3X, p3Y)} fill="none" stroke={C.vermilion} strokeWidth={1.8} />
      <line x1={p3X(cX)} y1={p3Oy} x2={p3X(cX)} y2={p3Y(fa(cX))} stroke={C.ochre} strokeWidth={1.1} strokeDasharray="2.5 2" />
      <Dot cx={p3X(cX)} cy={p3Y(fa(cX))} r={3} color={C.ochre} />
      <MText x={p3X(cX)} y={p3Oy + 9} size={9.5} color={C.ochre} bold>c</MText>
      <MText x={350} y={151} size={8.6} color={C.ink}>∫ₐᶜ + ∫ᶜᵇ</MText>
    </DiagramSvg>
  );
};

export const QuickParabolaEllipseDiagram: React.FC = () => {
  const hatchI = `url(#${useDefId('hatch-aizome')})`;
  const hatchE = `url(#${useDefId('hatch-pine')})`;

  // Left: Parabolic segment width 2R = 110, height h = 76
  const pcx = 92;
  const pBase = 136;
  const pR = 54;
  const pH = 74;
  const pPath = `M${pcx - pR},${pBase} Q${pcx},${pBase - 2 * pH} ${pcx + pR},${pBase} Z`;

  // Right: Ellipse cx=275, cy=98, a=62, b=38
  const ecx = 275;
  const ecy = 98;
  const ea = 62;
  const eb = 38;

  return (
    <DiagramSvg viewBox="0 0 368 178" ariaLabel="Công thức tính nhanh diện tích Parabol và Elip">
      <SubPanel x={6} y={6} w={174} h={166} title="Parabol: S = (4/3)R·h" accent={C.aizome} />
      <path d={pPath} fill={C.aizome} fillOpacity={0.14} />
      <path d={pPath} fill={hatchI} stroke={C.aizome} strokeWidth={2} />
      <line x1={pcx} y1={pBase} x2={pcx} y2={pBase - pH} stroke={C.vermilion} strokeWidth={1.5} strokeDasharray="3.5 2.5" />
      <MText x={pcx + 9} y={pBase - pH / 2} size={10.5} color={C.vermilion} bold>h</MText>
      <MText x={pcx - pR / 2} y={pBase + 11} size={10} color={C.aizome}>R</MText>
      <MText x={pcx + pR / 2} y={pBase + 11} size={10} color={C.aizome}>R</MText>
      <VLabel x={92} y={160} size={8.8} color={C.muted} bold={false}>= (2/3)·(đáy)·h</VLabel>

      <SubPanel x={188} y={6} w={174} h={166} title="Elip: S = π·a·b" accent={C.pine} />
      <ellipse cx={ecx} cy={ecy} rx={ea} ry={eb} fill={C.pine} fillOpacity={0.14} />
      <ellipse cx={ecx} cy={ecy} rx={ea} ry={eb} fill={hatchE} stroke={C.pine} strokeWidth={2} />
      <line x1={ecx - ea - 10} y1={ecy} x2={ecx + ea + 10} y2={ecy} stroke={C.ink} strokeWidth={1} />
      <line x1={ecx} y1={ecy + eb + 10} x2={ecx} y2={ecy - eb - 10} stroke={C.ink} strokeWidth={1} />
      <line x1={ecx} y1={ecy} x2={ecx + ea} y2={ecy} stroke={C.vermilion} strokeWidth={2} />
      <line x1={ecx} y1={ecy} x2={ecx} y2={ecy - eb} stroke={C.ochre} strokeWidth={2} />
      <MText x={ecx + ea / 2} y={ecy + 11} size={10.5} color={C.vermilion} bold>a</MText>
      <MText x={ecx - 10} y={ecy - eb / 2} size={10.5} color={C.ochre} bold>b</MText>
      <VLabel x={275} y={160} size={8.8} color={C.muted} bold={false}>x²/a² + y²/b² = 1</VLabel>
    </DiagramSvg>
  );
};

export const VolumeSliceSxDiagram: React.FC = () => {
  const arr = useArrow('ink');
  const gradI = `url(#${useDefId('grad-aizome')})`;
  const ay = 104;

  return (
    <DiagramSvg viewBox="0 0 340 182" ariaLabel="Thể tích vật thể tính theo thiết diện S(x)">
      {/* x-axis passing through solid */}
      <line x1={26} y1={ay} x2={318} y2={ay} stroke={C.ink} strokeWidth={1.3} markerEnd={arr} />
      <MText x={315} y={ay + 12} size={11} anchor="end">x</MText>

      {/* Smooth 3D solid body envelope between a=74 and b=262 */}
      <path
        d="M 74,76 C 122,42 204,40 262,68 L 262,140 C 204,168 122,166 74,132 Z"
        fill={gradI}
        stroke={C.aizome}
        strokeWidth={1.7}
      />
      {/* End caps */}
      <ellipse cx={74} cy={ay} rx={11} ry={28} fill={C.aizome} fillOpacity={0.12} stroke={C.aizome} strokeWidth={1.4} />
      <ellipse cx={262} cy={ay} rx={13} ry={36} fill={C.aizome} fillOpacity={0.18} stroke={C.aizome} strokeWidth={1.4} />

      {/* Highlighted slice plane S(x) at x = 168 */}
      <polygon
        points="154,32 194,20 194,162 154,174"
        fill={C.vermilion}
        fillOpacity={0.09}
        stroke={C.vermilion}
        strokeWidth={1.1}
        strokeDasharray="3.5 2.5"
      />
      <ellipse cx={172} cy={ay} rx={15} ry={47} fill={C.vermilion} fillOpacity={0.28} stroke={C.vermilion} strokeWidth={2} />

      {/* Axis ticks a, x, b */}
      <Dot cx={74} cy={ay} r={2.8} color={C.ink} />
      <Dot cx={172} cy={ay} r={3.2} color={C.vermilion} />
      <Dot cx={262} cy={ay} r={2.8} color={C.ink} />
      <MText x={74} y={ay + 42} size={10.5} bold>a</MText>
      <MText x={172} y={ay + 59} size={10.5} color={C.vermilion} bold>x</MText>
      <MText x={262} y={ay + 48} size={10.5} bold>b</MText>

      <VLabel x={218} y={32} size={10} color={C.vermilion}>Thiết diện S(x)</VLabel>
      <MText x={76} y={32} size={10.5} color={C.aizome} bold>V = ∫ₐᵇ S(x) dx</MText>
    </DiagramSvg>
  );
};

export const VolumeRevolutionOxOyDiagram: React.FC = () => {
  const arrE = useArrow('pine');
  const arrS = useArrow('vermilion');
  const gradI = `url(#${useDefId('grad-aizome')})`;
  const gradE = `url(#${useDefId('grad-pine')})`;

  return (
    <DiagramSvg viewBox="0 0 368 184" ariaLabel="Thể tích khối tròn xoay quanh trục Ox và trục Oy">
      {/* Left: Around Ox */}
      <SubPanel x={6} y={6} w={174} h={172} title="Quay quanh Ox: π∫f²(x)dx" accent={C.aizome} />
      <Axes2D ox={32} oy={104} xMin={18} xMax={168} yTop={30} yBot={166} showOrigin={false} />
      {/* Vase body around Ox */}
      <path
        d="M 54,76 Q 94,48 142,66 L 142,142 Q 94,160 54,132 Z"
        fill={gradI}
        stroke={C.aizome}
        strokeWidth={1.6}
      />
      <ellipse cx={54} cy={104} rx={8} ry={28} fill={C.aizome} fillOpacity={0.14} stroke={C.aizome} strokeWidth={1.3} />
      <ellipse cx={142} cy={104} rx={10} ry={38} fill={C.aizome} fillOpacity={0.2} stroke={C.aizome} strokeWidth={1.4} />
      {/* Bold generator curve y = f(x) */}
      <path d="M 54,76 Q 94,48 142,66" fill="none" stroke={C.vermilion} strokeWidth={2.3} />
      {/* Rotation arrow around Ox */}
      <path d="M 156,92 A 7,14 0 1 1 156,116" fill="none" stroke={C.vermilion} strokeWidth={1.4} markerEnd={arrS} />
      <MText x={54} y={146} size={9.5}>a</MText>
      <MText x={142} y={154} size={9.5}>b</MText>
      <MText x={96} y={50} size={9.5} color={C.vermilion}>y = f(x)</MText>

      {/* Right: Around Oy */}
      <SubPanel x={188} y={6} w={174} h={172} title="Quay quanh Oy: π∫g²(y)dy" accent={C.pine} />
      <Axes2D ox={275} oy={152} xMin={202} xMax={348} yTop={30} yBot={166} showOrigin={false} />
      {/* Solid around Oy from y = 132 up to y = 58 */}
      <path
        d="M 244,134 Q 230,96 248,58 L 302,58 Q 320,96 306,134 Z"
        fill={gradE}
        stroke={C.pine}
        strokeWidth={1.6}
      />
      <ellipse cx={275} cy={58} rx={27} ry={8} fill={C.pine} fillOpacity={0.2} stroke={C.pine} strokeWidth={1.4} />
      <ellipse cx={275} cy={134} rx={31} ry={9} fill={C.pine} fillOpacity={0.12} stroke={C.pine} strokeWidth={1.3} />
      {/* Bold generator curve x = g(y) */}
      <path d="M 306,134 Q 320,96 302,58" fill="none" stroke={C.ochre} strokeWidth={2.3} />
      {/* Rotation arrow around Oy */}
      <path d="M 262,42 A 14,6 0 1 1 288,42" fill="none" stroke={C.pine} strokeWidth={1.4} markerEnd={arrE} />
      <MText x={324} y={96} size={9.2} color={C.ochre}>x = g(y)</MText>
      <MText x={228} y={136} size={9.5}>c</MText>
      <MText x={232} y={58} size={9.5}>d</MText>
    </DiagramSvg>
  );
};

export const SpecialVolumes6Diagram: React.FC = () => {
  const gradI = `url(#${useDefId('grad-aizome')})`;
  const gradE = `url(#${useDefId('grad-pine')})`;
  const gradS = `url(#${useDefId('grad-vermilion')})`;
  const gradA = `url(#${useDefId('grad-ochre')})`;

  return (
    <DiagramSvg viewBox="0 0 420 228" ariaLabel="6 công thức thể tích đặc biệt: chỏm cầu, chảo parabol, hình xuyến, nón cụt, nêm trụ">
      {/* 1. Chỏm cầu */}
      <SubPanel x={4} y={4} w={134} h={108} title="1. Chỏm cầu" accent={C.aizome} />
      <circle cx={71} cy={66} r={34} fill="none" stroke={C.muted} strokeWidth={1} strokeDasharray="3 2.5" />
      <path d="M 43,48 A 34,34 0 0 1 99,48 Z" fill={gradI} stroke={C.aizome} strokeWidth={1.6} />
      <ellipse cx={71} cy={48} rx={28} ry={6} fill={C.aizome} fillOpacity={0.22} stroke={C.aizome} strokeWidth={1.2} />
      <line x1={71} y1={32} x2={71} y2={48} stroke={C.vermilion} strokeWidth={1.4} />
      <MText x={77} y={40} size={8.8} color={C.vermilion} bold>h</MText>
      <line x1={71} y1={66} x2={99} y2={48} stroke={C.aizome} strokeWidth={1} strokeDasharray="2 2" />
      <MText x={89} y={63} size={8.5} color={C.aizome}>R</MText>
      <MText x={71} y={102} size={8.3} color={C.ink}>V = πh²(R − h/3)</MText>

      {/* 2. Chảo Parabol */}
      <SubPanel x={143} y={4} w={134} h={108} title="2. Chảo Parabol" accent={C.pine} />
      <path d="M 177,42 Q 210,124 243,42 Z" fill={gradE} stroke={C.pine} strokeWidth={1.6} />
      <ellipse cx={210} cy={42} rx={33} ry={8} fill={C.pine} fillOpacity={0.2} stroke={C.pine} strokeWidth={1.3} />
      <line x1={210} y1={42} x2={210} y2={83} stroke={C.vermilion} strokeWidth={1.3} strokeDasharray="2.5 2" />
      <line x1={210} y1={42} x2={243} y2={42} stroke={C.aizome} strokeWidth={1.3} />
      <MText x={216} y={66} size={8.8} color={C.vermilion}>h</MText>
      <MText x={227} y={35} size={8.8} color={C.aizome}>R</MText>
      <MText x={210} y={102} size={8.5} color={C.ink}>V = ½πR²h</MText>

      {/* 3. Hình xuyến (Torus) */}
      <SubPanel x={282} y={4} w={134} h={108} title="3. Khối hình xuyến" accent={C.vermilion} />
      <ellipse cx={349} cy={61} rx={42} ry={22} fill={gradS} stroke={C.vermilion} strokeWidth={1.6} />
      <ellipse cx={349} cy={61} rx={17} ry={8} fill={C.paper} stroke={C.vermilion} strokeWidth={1.3} />
      <line x1={349} y1={61} x2={379} y2={61} stroke={C.aizome} strokeWidth={1.3} />
      <MText x={364} y={54} size={8.2} color={C.aizome}>R</MText>
      <MText x={387} y={70} size={8.2} color={C.vermilion}>r</MText>
      <MText x={349} y={102} size={8.5} color={C.ink}>V = 2π²Rr²</MText>

      {/* 4. Nón cụt */}
      <SubPanel x={4} y={116} w={134} h={108} title="4. Hình nón cụt" accent={C.ochre} />
      <path d="M 52,148 L 90,148 L 106,196 L 36,196 Z" fill={gradA} stroke={C.ochre} strokeWidth={1.6} />
      <ellipse cx={71} cy={148} rx={19} ry={5} fill={C.ochre} fillOpacity={0.22} stroke={C.ochre} strokeWidth={1.2} />
      <ellipse cx={71} cy={196} rx={35} ry={8} fill={C.ochre} fillOpacity={0.14} stroke={C.ochre} strokeWidth={1.3} />
      <line x1={71} y1={148} x2={71} y2={196} stroke={C.ink} strokeWidth={1.1} strokeDasharray="2.5 2" />
      <MText x={76} y={172} size={8.5}>h</MText>
      <MText x={82} y={142} size={8.2} color={C.ochre}>r</MText>
      <MText x={90} y={191} size={8.2} color={C.ochre}>R</MText>
      <MText x={71} y={215} size={8} color={C.ink}>⅓πh(R²+r²+Rr)</MText>

      {/* 5. Nêm trụ dạng 1 */}
      <SubPanel x={143} y={116} w={134} h={108} title="5. Nêm trụ (dạng 1)" accent={C.pine} />
      <path d="M 174,192 A 36,11 0 0 0 246,192 L 246,154 Z" fill={C.pine} fillOpacity={0.2} stroke={C.pine} strokeWidth={1.6} />
      <line x1={174} y1={192} x2={246} y2={192} stroke={C.pine} strokeWidth={1.4} />
      <MText x={198} y={185} size={8.5} color={C.vermilion}>α</MText>
      <MText x={210} y={215} size={8.4} color={C.ink}>V = ⅔R³·tan α</MText>

      {/* 6. Nêm trụ dạng 2 */}
      <SubPanel x={282} y={116} w={134} h={108} title="6. Nêm trụ (dạng 2)" accent={C.aizome} />
      <path d="M 314,194 L 314,158 L 384,186 L 384,194 Z" fill={gradI} stroke={C.aizome} strokeWidth={1.5} />
      <ellipse cx={349} cy={194} rx={35} ry={8} fill={C.aizome} fillOpacity={0.14} stroke={C.aizome} strokeWidth={1.3} />
      <ellipse cx={349} cy={172} rx={36} ry={10} transform="rotate(21 349 172)" fill={C.aizome} fillOpacity={0.22} stroke={C.aizome} strokeWidth={1.4} />
      <MText x={305} y={175} size={8.5} color={C.vermilion}>h</MText>
      <MText x={349} y={215} size={8.4} color={C.ink}>V = (π/2 − ⅔)R²h</MText>
    </DiagramSvg>
  );
};

export const EllipseGardenDiagram: React.FC = () => {
  const hatchE = `url(#${useDefId('hatch-pine')})`;
  const cx = 170;
  const cy = 96;
  const rx = 112;
  const ry = 60;
  // Flower band from x = -46 to +46 -> y on ellipse = ry * sqrt(1 - (46/112)^2)
  const bandX = 46;
  const bandY = ry * Math.sqrt(1 - (bandX / rx) * (bandX / rx));
  const clipBand = `M${cx - bandX},${(cy - bandY).toFixed(1)} A${rx},${ry} 0 0 1 ${cx + bandX},${(cy - bandY).toFixed(1)} L${cx + bandX},${(cy + bandY).toFixed(1)} A${rx},${ry} 0 0 1 ${cx - bandX},${(cy + bandY).toFixed(1)} Z`;

  return (
    <DiagramSvg viewBox="0 0 340 184" ariaLabel="Bài toán thực tế mảnh vườn hình Elip bác Tô">
      <Axes2D ox={cx} oy={cy} xMin={26} xMax={318} yTop={16} yBot={174} />

      {/* Full ellipse garden */}
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={C.ochre} fillOpacity={0.12} stroke={C.aizome} strokeWidth={2} />

      {/* Shaded central flower band */}
      <path d={clipBand} fill={C.pine} fillOpacity={0.2} />
      <path d={clipBand} fill={hatchE} stroke={C.pine} strokeWidth={1.6} />

      {/* Markers */}
      <MText x={cx + rx + 8} y={cy + 11} size={10} color={C.aizome} bold>a</MText>
      <MText x={cx - rx - 11} y={cy + 11} size={10} color={C.aizome}>−a</MText>
      <MText x={cx - 10} y={cy - ry - 7} size={10} color={C.aizome} bold>b</MText>
      <MText x={cx - bandX} y={cy + bandY + 13} size={9.5} color={C.pine}>−c</MText>
      <MText x={cx + bandX} y={cy + bandY + 13} size={9.5} color={C.pine}>c</MText>

      <VLabel x={cx} y={cy - 18} size={9.5} color={C.pine}>Dải trồng hoa</VLabel>
      <VLabel x={cx + 80} y={cy - 12} size={8.8} color={C.ochre}>Cỏ</VLabel>
      <VLabel x={cx - 80} y={cy - 12} size={8.8} color={C.ochre}>Cỏ</VLabel>
    </DiagramSvg>
  );
};
