import React from 'react';
import {
  AngleArc,
  C,
  DiagramSvg,
  Dot,
  MText,
  RightAngle,
  SubPanel,
  VLabel,
  useArrow,
  useDefId,
} from './svgPrimitives';

export const SpaceAngleLinesDiagram: React.FC = () => {
  const arrM = useArrow('muted');
  return (
    <DiagramSvg viewBox="0 0 340 182" ariaLabel="Góc giữa hai đường thẳng chéo nhau trong không gian">
      {/* Skew lines a & b above */}
      <line x1={26} y1={42} x2={136} y2={24} stroke={C.aizome} strokeWidth={1.8} strokeDasharray="4 2.5" />
      <MText x={36} y={28} size={10.5} color={C.aizome} bold>a</MText>
      <line x1={206} y1={22} x2={316} y2={62} stroke={C.vermilion} strokeWidth={1.8} strokeDasharray="4 2.5" />
      <MText x={306} y={44} size={10.5} color={C.vermilion} bold>b</MText>

      {/* Translation arrows */}
      <line x1={82} y1={38} x2={98} y2={92} stroke={C.muted} strokeWidth={1} strokeDasharray="2.5 2" markerEnd={arrM} />
      <line x1={258} y1={44} x2={236} y2={92} stroke={C.muted} strokeWidth={1} strokeDasharray="2.5 2" markerEnd={arrM} />

      {/* Reference plane (P) containing a' and b' */}
      <polygon
        points="24,158 82,82 316,82 262,158"
        fill={C.aizome}
        fillOpacity={0.07}
        stroke={C.border}
        strokeWidth={1.3}
      />

      {/* Translated lines a' and b' intersecting at O(168, 120) */}
      <line x1={74} y1={136} x2={266} y2={104} stroke={C.aizome} strokeWidth={2.2} />
      <line x1={96} y1={94} x2={246} y2={148} stroke={C.vermilion} strokeWidth={2.2} />

      <AngleArc cx={168} cy={120} r={26} startDeg={-20} endDeg={9.5} color={C.ochre} fillOpacity={0.28} />
      <Dot cx={168} cy={120} r={3.4} color={C.ink} />

      <MText x={165} y={135} size={10.5} bold>O</MText>
      <MText x={208} y={120} size={10.5} color={C.ochre} bold>φ</MText>
      <MText x={256} y={96} size={10.5} color={C.aizome} bold>a′ ∥ a</MText>
      <MText x={242} y={154} size={10.5} color={C.vermilion} bold>b′ ∥ b</MText>
      <VLabel x={170} y={172} size={9} color={C.ink} bold={false}>0° ≤ (a, b) = (a′, b′) ≤ 90°</VLabel>
    </DiagramSvg>
  );
};

export const SpaceAngleLinePlaneDiagram: React.FC = () => {
  const Ax = 104;
  const Ay = 128;
  const Hx = 236;
  const Hy = 128;
  const Mx = 236;
  const My = 36;

  return (
    <DiagramSvg viewBox="0 0 340 184" ariaLabel="Góc giữa đường thẳng và mặt phẳng">
      {/* Plane (P) */}
      <polygon
        points="22,162 76,94 318,94 268,162"
        fill={C.aizome}
        fillOpacity={0.08}
        stroke={C.aizome}
        strokeWidth={1.3}
      />
      <MText x={52} y={151} size={10.5} color={C.aizome} italic={false}>(P)</MText>

      {/* Projection line d' = AH */}
      <line x1={Ax} y1={Ay} x2={Hx + 26} y2={Hy} stroke={C.pine} strokeWidth={2} />

      {/* Vertical projection MH perpendicular to (P) */}
      <line x1={Mx} y1={My} x2={Hx} y2={Hy} stroke={C.vermilion} strokeWidth={1.6} strokeDasharray="4 2.5" />
      <RightAngle vx={Hx} vy={Hy} ux={0} uy={-1} wx={-1} wy={0} size={9} color={C.vermilion} />

      {/* Oblique line d = AM */}
      <line x1={Ax - 28} y1={Ay + 20} x2={Ax} y2={Ay} stroke={C.aizome} strokeWidth={1.4} strokeDasharray="3 2.5" />
      <line x1={Ax} y1={Ay} x2={Mx + 26} y2={My - 18} stroke={C.aizome} strokeWidth={2.3} />

      {/* Angle arc at A */}
      <AngleArc cx={Ax} cy={Ay} r={34} startDeg={0} endDeg={35} color={C.ochre} fillOpacity={0.25} />

      <Dot cx={Ax} cy={Ay} r={3.4} color={C.aizome} />
      <Dot cx={Hx} cy={Hy} r={3.4} color={C.pine} />
      <Dot cx={Mx} cy={My} r={3.4} color={C.vermilion} />

      <MText x={Ax - 10} y={Ay - 6} size={11} bold>A</MText>
      <MText x={Hx + 11} y={Hy + 10} size={11} color={C.pine} bold>H</MText>
      <MText x={Mx - 11} y={My - 8} size={11} color={C.vermilion} bold>M</MText>
      <MText x={Ax + 44} y={Ay - 11} size={11} color={C.ochre} bold>φ</MText>
      <MText x={162} y={76} size={10.5} color={C.aizome}>d</MText>
      <MText x={182} y={140} size={10} color={C.pine}>d′ (hình chiếu)</MText>
      <VLabel x={258} y={84} size={9} color={C.vermilion} bold={false}>MH ⊥ (P)</VLabel>
    </DiagramSvg>
  );
};

export const SpaceAnglePlanesDiagram: React.FC = () => {
  // Two planes (P) horizontal-ish and (Q) tilted up, meeting along line Δ from (86,138) to (186,66)
  // Pick point I on Δ: (136, 102)
  const Ix = 136;
  const Iy = 102;
  // Direction of Δ: (100, -72)
  // Ray a in (P) going right: (136,102) -> (244,102)
  // Ray b in (Q) going up-right: (136,102) -> (210,38)

  return (
    <DiagramSvg viewBox="0 0 340 186" ariaLabel="Góc giữa hai mặt phẳng và góc nhị diện">
      {/* Plane (P) */}
      <polygon
        points="86,138 186,66 318,66 228,138"
        fill={C.aizome}
        fillOpacity={0.09}
        stroke={C.aizome}
        strokeWidth={1.35}
      />
      <MText x={282} y={124} size={10.5} color={C.aizome} italic={false}>(P)</MText>

      {/* Plane (Q) tilted */}
      <polygon
        points="86,138 186,66 266,18 162,88"
        fill={C.vermilion}
        fillOpacity={0.11}
        stroke={C.vermilion}
        strokeWidth={1.35}
      />
      <MText x={228} y={32} size={10.5} color={C.vermilion} italic={false}>(Q)</MText>

      {/* Intersection line Δ */}
      <line x1={62} y1={155} x2={206} y2={51} stroke={C.ink} strokeWidth={2.2} />
      <MText x={70} y={162} size={11} bold>Δ</MText>

      {/* Perpendicular rays a ⊂ (P) and b ⊂ (Q) from I */}
      <line x1={Ix} y1={Iy} x2={246} y2={Iy} stroke={C.aizome} strokeWidth={2} />
      <line x1={Ix} y1={Iy} x2={208} y2={48} stroke={C.vermilion} strokeWidth={2} />

      {/* Right angle marks to Δ */}
      <RightAngle vx={Ix} vy={Iy} ux={100} uy={-72} wx={1} wy={0} size={8} color={C.aizome} />
      <AngleArc cx={Ix} cy={Iy} r={34} startDeg={0} endDeg={37} color={C.ochre} fillOpacity={0.28} />

      <Dot cx={Ix} cy={Iy} r={3.4} color={C.ink} />
      <MText x={Ix - 11} y={Iy - 4} size={10.5} bold>I</MText>
      <MText x={Ix + 44} y={Iy - 13} size={11} color={C.ochre} bold>φ</MText>
      <MText x={232} y={Iy + 11} size={10} color={C.aizome}>a ⊥ Δ</MText>
      <MText x={200} y={62} size={10} color={C.vermilion}>b ⊥ Δ</MText>

      <VLabel x={170} y={174} size={8.8} color={C.ink} bold={false}>Góc nhị diện [P, Δ, Q] = ∠aIb (0° ≤ φ ≤ 180°)</VLabel>
    </DiagramSvg>
  );
};

export const SpacePerpRelationsDiagram: React.FC = () => {
  return (
    <DiagramSvg viewBox="0 0 368 184" ariaLabel="Quan hệ vuông góc đường thẳng với mặt phẳng và định lí 3 đường vuông góc">
      {/* Left: d ⊥ (P) via a, b */}
      <SubPanel x={6} y={6} w={174} h={172} title="d ⊥ a, d ⊥ b ⇒ d ⊥ (P)" accent={C.aizome} />
      <polygon points="20,152 54,96 168,96 138,152" fill={C.aizome} fillOpacity={0.08} stroke={C.aizome} strokeWidth={1.2} />
      <line x1={48} y1={134} x2={140} y2={114} stroke={C.pine} strokeWidth={1.6} />
      <line x1={62} y1={108} x2={126} y2={140} stroke={C.ochre} strokeWidth={1.6} />
      <line x1={94} y1={34} x2={94} y2={124} stroke={C.vermilion} strokeWidth={2.2} />
      <line x1={94} y1={124} x2={94} y2={156} stroke={C.vermilion} strokeWidth={1.4} strokeDasharray="3 2.5" />
      <RightAngle vx={94} vy={124} ux={0} uy={-1} wx={46} wy={-10} size={7} color={C.pine} />
      <RightAngle vx={94} vy={124} ux={0} uy={-1} wx={-32} wy={-16} size={7} color={C.ochre} />
      <Dot cx={94} cy={124} r={3} color={C.ink} />
      <MText x={104} y={44} size={10.5} color={C.vermilion} bold>d</MText>
      <MText x={144} y={114} size={9.5} color={C.pine}>a</MText>
      <MText x={131} y={142} size={9.5} color={C.ochre}>b</MText>
      <MText x={38} y={144} size={9.5} color={C.aizome} italic={false}>(P)</MText>

      {/* Right: 3-Perpendiculars Theorem */}
      <SubPanel x={188} y={6} w={174} h={172} title="Định lí 3 đường vuông góc" accent={C.pine} />
      <polygon points="202,152 234,96 350,96 320,152" fill={C.pine} fillOpacity={0.08} stroke={C.pine} strokeWidth={1.2} />
      {/* Line a in (P) */}
      <line x1={276} y1={146} x2={326} y2={104} stroke={C.ink} strokeWidth={1.9} />
      <MText x={329} y={112} size={9.5} bold>a</MText>
      {/* M above H */}
      <line x1={236} y1={42} x2={236} y2={124} stroke={C.muted} strokeWidth={1.5} strokeDasharray="3.5 2.5" />
      <line x1={236} y1={124} x2={300} y2={126} stroke={C.pine} strokeWidth={1.8} />
      <line x1={236} y1={42} x2={300} y2={126} stroke={C.vermilion} strokeWidth={2} />
      <RightAngle vx={236} vy={124} ux={0} uy={-1} wx={1} wy={0} size={7} color={C.muted} />
      <RightAngle vx={300} vy={126} ux={-64} uy={-2} wx={26} wy={-22} size={7} color={C.pine} />
      <Dot cx={236} cy={42} r={3} color={C.vermilion} />
      <Dot cx={236} cy={124} r={3} color={C.pine} />
      <Dot cx={300} cy={126} r={3} color={C.ink} />
      <MText x={227} y={40} size={10} color={C.vermilion} bold>M</MText>
      <MText x={226} y={132} size={10} color={C.pine} bold>H</MText>
      <MText x={306} y={136} size={9.5}>K</MText>
      <VLabel x={275} y={166} size={8.3} color={C.pine} bold={false}>a ⊥ HK ⇔ a ⊥ MK</VLabel>
    </DiagramSvg>
  );
};

export const SpaceDistancesDiagram: React.FC = () => {
  return (
    <DiagramSvg viewBox="0 0 416 206" ariaLabel="Các dạng khoảng cách cơ bản trong không gian">
      {/* 1. Point to plane */}
      <SubPanel x={4} y={4} w={198} h={96} title="1. Điểm đến mặt: d(M,(P)) = MH" accent={C.aizome} />
      <polygon points="24,88 54,56 184,56 156,88" fill={C.aizome} fillOpacity={0.08} stroke={C.aizome} strokeWidth={1.1} />
      <line x1={104} y1={28} x2={104} y2={72} stroke={C.vermilion} strokeWidth={2} />
      <RightAngle vx={104} vy={72} ux={0} uy={-1} wx={1} wy={0} size={6.5} color={C.vermilion} />
      <Dot cx={104} cy={28} r={2.8} color={C.vermilion} />
      <Dot cx={104} cy={72} r={2.8} color={C.aizome} />
      <MText x={92} y={29} size={9.5} color={C.vermilion} bold>M</MText>
      <MText x={92} y={76} size={9.5} color={C.aizome} bold>H</MText>

      {/* 2. Parallel line to plane */}
      <SubPanel x={210} y={4} w={202} h={96} title="2. Đường // mặt: d(a,(P)) = MH" accent={C.pine} />
      <polygon points="230,88 260,56 392,56 364,88" fill={C.pine} fillOpacity={0.08} stroke={C.pine} strokeWidth={1.1} />
      <line x1={250} y1={32} x2={372} y2={32} stroke={C.pine} strokeWidth={1.8} />
      <line x1={312} y1={32} x2={312} y2={72} stroke={C.vermilion} strokeWidth={1.8} strokeDasharray="3 2" />
      <RightAngle vx={312} vy={72} ux={0} uy={-1} wx={1} wy={0} size={6.5} color={C.vermilion} />
      <Dot cx={312} cy={32} r={2.6} color={C.pine} />
      <Dot cx={312} cy={72} r={2.6} color={C.vermilion} />
      <MText x={378} y={32} size={9.5} color={C.pine}>a</MText>
      <MText x={324} y={53} size={9} color={C.vermilion}>h</MText>

      {/* 3. Parallel planes */}
      <SubPanel x={4} y={106} w={198} h={96} title="3. Hai mặt //: d((P),(Q)) = MH" accent={C.ochre} />
      <polygon points="24,148 54,126 184,126 156,148" fill={C.ochre} fillOpacity={0.1} stroke={C.ochre} strokeWidth={1.1} />
      <polygon points="24,192 54,170 184,170 156,192" fill={C.ochre} fillOpacity={0.1} stroke={C.ochre} strokeWidth={1.1} />
      <line x1={104} y1={137} x2={104} y2={181} stroke={C.vermilion} strokeWidth={1.9} />
      <RightAngle vx={104} vy={181} ux={0} uy={-1} wx={1} wy={0} size={6.5} color={C.vermilion} />
      <Dot cx={104} cy={137} r={2.6} color={C.ochre} />
      <Dot cx={104} cy={181} r={2.6} color={C.vermilion} />
      <MText x={116} y={160} size={9} color={C.vermilion}>d</MText>

      {/* 4. Skew lines common perpendicular */}
      <SubPanel x={210} y={106} w={202} h={96} title="4. Hai đt chéo nhau: Đoạn VG chung MN" accent={C.aizome} />
      <polygon points="230,192 260,162 392,162 364,192" fill={C.aizome} fillOpacity={0.07} stroke={C.aizome} strokeWidth={1} />
      <line x1={250} y1={134} x2={374} y2={128} stroke={C.aizome} strokeWidth={1.8} />
      <line x1={264} y1={184} x2={364} y2={168} stroke={C.pine} strokeWidth={1.8} />
      <line x1={312} y1={131} x2={312} y2={176} stroke={C.vermilion} strokeWidth={2} />
      <RightAngle vx={312} vy={131} ux={0} uy={1} wx={1} wy={-0.05} size={6} color={C.vermilion} />
      <RightAngle vx={312} vy={176} ux={0} uy={-1} wx={1} wy={-0.16} size={6} color={C.vermilion} />
      <Dot cx={312} cy={131} r={2.7} color={C.vermilion} />
      <Dot cx={312} cy={176} r={2.7} color={C.vermilion} />
      <MText x={300} y={131} size={9} color={C.aizome}>M</MText>
      <MText x={300} y={182} size={9} color={C.pine}>N</MText>
    </DiagramSvg>
  );
};

export const PyramidAnglesDistDiagram: React.FC = () => {
  // Classic pyramid S.ABC with SA ⊥ (ABC)
  // A=(100,136), B=(48,162), C=(214,158), S=(100,26)
  // M = foot of A onto BC: approx (134, 160)
  // H = foot of A onto SM: approx (122, 114)
  const A = { x: 96, y: 128 };
  const B = { x: 46, y: 162 };
  const Cpt = { x: 218, y: 156 };
  const S = { x: 96, y: 24 };
  const M = { x: 138, y: 159 };
  const H = { x: 118, y: 96 };

  return (
    <DiagramSvg viewBox="0 0 344 190" ariaLabel="Các góc và khoảng cách kinh điển trong hình chóp S.ABC vuông góc đáy">
      {/* Hidden base edges */}
      <line x1={A.x} y1={A.y} x2={Cpt.x} y2={Cpt.y} stroke={C.ink} strokeWidth={1.3} strokeDasharray="4 3" />
      <line x1={A.x} y1={A.y} x2={M.x} y2={M.y} stroke={C.pine} strokeWidth={1.5} strokeDasharray="3.5 2.5" />

      {/* Visible pyramid edges */}
      <line x1={S.x} y1={S.y} x2={A.x} y2={A.y} stroke={C.aizome} strokeWidth={2.2} />
      <line x1={S.x} y1={S.y} x2={B.x} y2={B.y} stroke={C.ink} strokeWidth={1.7} />
      <line x1={S.x} y1={S.y} x2={Cpt.x} y2={Cpt.y} stroke={C.ink} strokeWidth={1.7} />
      <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={C.ink} strokeWidth={1.7} />
      <line x1={B.x} y1={B.y} x2={Cpt.x} y2={Cpt.y} stroke={C.ink} strokeWidth={1.8} />

      {/* Key auxiliary lines SM and AH */}
      <line x1={S.x} y1={S.y} x2={M.x} y2={M.y} stroke={C.ochre} strokeWidth={1.7} />
      <line x1={A.x} y1={A.y} x2={H.x} y2={H.y} stroke={C.vermilion} strokeWidth={2.1} />

      {/* Right angles */}
      <RightAngle vx={A.x} vy={A.y} ux={0} uy={-1} wx={M.x - A.x} wy={M.y - A.y} size={8} color={C.aizome} />
      <RightAngle vx={M.x} vy={M.y} ux={A.x - M.x} uy={A.y - M.y} wx={Cpt.x - M.x} wy={Cpt.y - M.y} size={7.5} color={C.pine} />
      <RightAngle vx={H.x} vy={H.y} ux={A.x - H.x} uy={A.y - H.y} wx={S.x - H.x} wy={S.y - H.y} size={7} color={C.vermilion} />

      {/* Dots */}
      <Dot cx={S.x} cy={S.y} r={3.2} color={C.aizome} />
      <Dot cx={A.x} cy={A.y} r={3.2} color={C.aizome} />
      <Dot cx={M.x} cy={M.y} r={3} color={C.pine} />
      <Dot cx={H.x} cy={H.y} r={3.2} color={C.vermilion} />

      <MText x={S.x - 10} y={S.y - 4} size={11} color={C.aizome} bold>S</MText>
      <MText x={A.x - 11} y={A.y - 4} size={11} color={C.aizome} bold>A</MText>
      <MText x={B.x - 10} y={B.y + 6} size={11}>B</MText>
      <MText x={Cpt.x + 10} y={Cpt.y + 6} size={11}>C</MText>
      <MText x={M.x + 3} y={M.y + 13} size={10.5} color={C.pine} bold>M</MText>
      <MText x={H.x + 11} y={H.y - 4} size={10.5} color={C.vermilion} bold>H</MText>

      {/* Legend callout card */}
      <SubPanel x={228} y={14} w={110} h={160} title="Công thức vàng" accent={C.vermilion} />
      <VLabel x={283} y={44} size={8.4} color={C.aizome}>SA ⊥ (ABC)</VLabel>
      <VLabel x={283} y={66} size={8.2} color={C.pine}>1. Kẻ AM ⊥ BC</VLabel>
      <VLabel x={283} y={84} size={8.2} color={C.ochre}>∠(SBC,ABC)=∠SMA</VLabel>
      <VLabel x={283} y={108} size={8.2} color={C.vermilion}>2. Kẻ AH ⊥ SM</VLabel>
      <VLabel x={283} y={128} size={8.4} color={C.vermilion}>d(A,(SBC)) = AH</VLabel>
      <MText x={283} y={154} size={8.8} color={C.ink} bold>1/AH² = 1/SA²+1/AM²</MText>
    </DiagramSvg>
  );
};

export const PlaneAreasShapesDiagram: React.FC = () => {
  return (
    <DiagramSvg viewBox="0 0 420 202" ariaLabel="Diện tích các hình phẳng thường gặp làm đáy hình chóp và lăng trụ">
      {/* 1. Triangle */}
      <SubPanel x={4} y={4} w={134} h={94} title="Tam giác" accent={C.aizome} />
      <polygon points="32,76 112,76 68,30" fill={C.aizome} fillOpacity={0.14} stroke={C.aizome} strokeWidth={1.6} />
      <line x1={68} y1={30} x2={68} y2={76} stroke={C.vermilion} strokeWidth={1.2} strokeDasharray="3 2" />
      <RightAngle vx={68} vy={76} ux={0} uy={-1} wx={1} wy={0} size={6} color={C.vermilion} />
      <MText x={74} y={56} size={8.5} color={C.vermilion}>h</MText>
      <MText x={71} y={89} size={8.5}>S = ½a·h = ½ab sin C</MText>

      {/* 2. Equilateral triangle */}
      <SubPanel x={143} y={4} w={134} h={94} title="Tam giác đều cạnh a" accent={C.pine} />
      <polygon points="178,76 242,76 210,26" fill={C.pine} fillOpacity={0.14} stroke={C.pine} strokeWidth={1.6} />
      <MText x={184} y={50} size={8.5} color={C.pine}>a</MText>
      <MText x={236} y={50} size={8.5} color={C.pine}>a</MText>
      <MText x={210} y={89} size={8.5}>S = a²√3 / 4</MText>

      {/* 3. Rectangle / Square */}
      <SubPanel x={282} y={4} w={134} h={94} title="HCN / Hình vuông" accent={C.ochre} />
      <rect x={312} y={32} width={74} height={42} fill={C.ochre} fillOpacity={0.14} stroke={C.ochre} strokeWidth={1.6} />
      <MText x={349} y={82} size={8.2} color={C.ochre}>a</MText>
      <MText x={304} y={53} size={8.2} color={C.ochre}>b</MText>
      <MText x={349} y={91} size={8.2}>S = a·b (Vuông: a²)</MText>

      {/* 4. Rhombus */}
      <SubPanel x={4} y={104} w={134} h={94} title="Hình thoi" accent={C.vermilion} />
      <polygon points="71,126 116,154 71,180 26,154" fill={C.vermilion} fillOpacity={0.14} stroke={C.vermilion} strokeWidth={1.6} />
      <line x1={26} y1={154} x2={116} y2={154} stroke={C.ink} strokeWidth={1} strokeDasharray="3 2" />
      <line x1={71} y1={126} x2={71} y2={180} stroke={C.ink} strokeWidth={1} strokeDasharray="3 2" />
      <RightAngle vx={71} vy={154} ux={0} uy={-1} wx={1} wy={0} size={5.5} color={C.ink} />
      <MText x={71} y={190} size={8.5}>S = ½ d₁·d₂</MText>

      {/* 5. Trapezoid */}
      <SubPanel x={143} y={104} w={134} h={94} title="Hình thang" accent={C.ochre} />
      <polygon points="184,132 236,132 254,176 168,176" fill={C.ochre} fillOpacity={0.14} stroke={C.ochre} strokeWidth={1.6} />
      <line x1={188} y1={132} x2={188} y2={176} stroke={C.vermilion} strokeWidth={1.2} strokeDasharray="2.5 2" />
      <MText x={210} y={125} size={8}>b</MText>
      <MText x={210} y={183} size={8}>a</MText>
      <MText x={210} y={192} size={8.3}>S = ½(a + b)·h</MText>

      {/* 6. Circle */}
      <SubPanel x={282} y={104} w={134} h={94} title="Hình tròn" accent={C.aizome} />
      <circle cx={349} cy={154} r={25} fill={C.aizome} fillOpacity={0.14} stroke={C.aizome} strokeWidth={1.6} />
      <line x1={349} y1={154} x2={374} y2={154} stroke={C.vermilion} strokeWidth={1.5} />
      <Dot cx={349} cy={154} r={2.2} color={C.ink} />
      <MText x={361} y={147} size={8.5} color={C.vermilion}>R</MText>
      <MText x={349} y={190} size={8.5}>S = πR²  |  C = 2πR</MText>
    </DiagramSvg>
  );
};

export const PolyhedraVolumesDiagram: React.FC = () => {
  const gradI = `url(#${useDefId('grad-aizome')})`;
  const gradE = `url(#${useDefId('grad-pine')})`;

  return (
    <DiagramSvg viewBox="0 0 420 184" ariaLabel="Thể tích khối chóp, khối lăng trụ và tỉ số thể tích tứ diện">
      {/* 1. Pyramid V = 1/3 Bh */}
      <SubPanel x={4} y={6} w={132} h={172} title="Khối chóp: ⅓ B·h" accent={C.aizome} />
      <polygon points="24,142 62,122 118,136 82,158" fill={gradI} stroke={C.aizome} strokeWidth={1.4} />
      <line x1={70} y1={40} x2={62} y2={122} stroke={C.aizome} strokeWidth={1.1} strokeDasharray="3 2.5" />
      <line x1={70} y1={40} x2={24} y2={142} stroke={C.aizome} strokeWidth={1.6} />
      <line x1={70} y1={40} x2={82} y2={158} stroke={C.aizome} strokeWidth={1.6} />
      <line x1={70} y1={40} x2={118} y2={136} stroke={C.aizome} strokeWidth={1.6} />
      <line x1={70} y1={40} x2={70} y2={140} stroke={C.vermilion} strokeWidth={1.5} strokeDasharray="3 2" />
      <RightAngle vx={70} vy={140} ux={0} uy={-1} wx={1} wy={0} size={6} color={C.vermilion} />
      <MText x={78} y={96} size={9.5} color={C.vermilion} bold>h</MText>
      <MText x={86} y={145} size={9.5} color={C.aizome} bold>B</MText>

      {/* 2. Prism V = Bh */}
      <SubPanel x={144} y={6} w={132} h={172} title="Lăng trụ: V = B·h" accent={C.pine} />
      <polygon points="172,54 226,42 252,62" fill={C.pine} fillOpacity={0.22} stroke={C.pine} strokeWidth={1.5} />
      <polygon points="164,144 218,132 244,152" fill={gradE} stroke={C.pine} strokeWidth={1.4} />
      <line x1={172} y1={54} x2={164} y2={144} stroke={C.pine} strokeWidth={1.6} />
      <line x1={252} y1={62} x2={244} y2={152} stroke={C.pine} strokeWidth={1.6} />
      <line x1={226} y1={42} x2={218} y2={132} stroke={C.pine} strokeWidth={1.1} strokeDasharray="3 2.5" />
      <line x1={212} y1={54} x2={212} y2={144} stroke={C.vermilion} strokeWidth={1.5} strokeDasharray="3 2" />
      <MText x={221} y={102} size={9.5} color={C.vermilion} bold>h</MText>
      <MText x={200} y={146} size={9.5} color={C.pine} bold>B</MText>

      {/* 3. Tetrahedron volume ratio */}
      <SubPanel x={284} y={6} w={132} h={172} title="Tỉ số V (Simson)" accent={C.ochre} />
      {/* S=(350,36), A=(302,148), B=(358,162), C=(402,138) */}
      <line x1={302} y1={148} x2={402} y2={138} stroke={C.ink} strokeWidth={1} strokeDasharray="3 2.5" />
      <polygon points="350,36 302,148 358,162 402,138" fill="none" stroke={C.ink} strokeWidth={1.4} />
      <line x1={350} y1={36} x2={358} y2={162} stroke={C.ink} strokeWidth={1.5} />
      {/* Slice A'B'C' */}
      <polygon points="325,94 355,112 384,102" fill={C.ochre} fillOpacity={0.28} stroke={C.ochre} strokeWidth={1.6} />
      <MText x={350} y={28} size={9.5} bold>S</MText>
      <MText x={315} y={94} size={8.8} color={C.ochre} bold>A′</MText>
      <MText x={365} y={118} size={8.8} color={C.ochre} bold>B′</MText>
      <MText x={394} y={100} size={8.8} color={C.ochre} bold>C′</MText>
      <MText x={296} y={154} size={8.8}>A</MText>
      <MText x={358} y={171} size={8.8}>B</MText>
      <MText x={407} y={142} size={8.8}>C</MText>
    </DiagramSvg>
  );
};

export const CoordMethodIntroDiagram: React.FC = () => {
  const arrS = useArrow('vermilion');
  const arrE = useArrow('pine');
  const arrI = useArrow('aizome');

  // Origin O=(120, 128), Ox down-left (-54, 34), Oy right (+124, 0), Oz up (0, -96)
  const O = { x: 120, y: 128 };
  const A = { x: 74, y: 158 }; // (a,0,0)
  const B = { x: 224, y: 128 }; // (0,b,0)
  const D = { x: 178, y: 158 }; // (a,b,0)
  const h = 76;

  return (
    <DiagramSvg viewBox="0 0 340 186" ariaLabel="Phương pháp tọa độ hóa hình học không gian bằng hệ trục Oxyz">
      {/* Hidden edges of box */}
      <line x1={O.x} y1={O.y} x2={A.x} y2={A.y} stroke={C.vermilion} strokeWidth={1.6} strokeDasharray="3.5 2.5" />
      <line x1={O.x} y1={O.y} x2={B.x} y2={B.y} stroke={C.pine} strokeWidth={1.6} strokeDasharray="3.5 2.5" />
      <line x1={O.x} y1={O.y} x2={O.x} y2={O.y - h} stroke={C.aizome} strokeWidth={1.6} strokeDasharray="3.5 2.5" />

      {/* Axes extensions */}
      <line x1={A.x} y1={A.y} x2={46} y2={176} stroke={C.vermilion} strokeWidth={1.8} markerEnd={arrS} />
      <line x1={B.x} y1={B.y} x2={288} y2={128} stroke={C.pine} strokeWidth={1.8} markerEnd={arrE} />
      <line x1={O.x} y1={O.y - h} x2={O.x} y2={18} stroke={C.aizome} strokeWidth={1.8} markerEnd={arrI} />

      {/* Visible faces of rectangular prism */}
      <polygon
        points={`${A.x},${A.y - h} ${D.x},${D.y - h} ${D.x},${D.y} ${A.x},${A.y}`}
        fill={C.aizome}
        fillOpacity={0.1}
        stroke={C.ink}
        strokeWidth={1.5}
      />
      <polygon
        points={`${D.x},${D.y - h} ${B.x},${B.y - h} ${B.x},${B.y} ${D.x},${D.y}`}
        fill={C.pine}
        fillOpacity={0.1}
        stroke={C.ink}
        strokeWidth={1.5}
      />
      <polygon
        points={`${O.x},${O.y - h} ${B.x},${B.y - h} ${D.x},${D.y - h} ${A.x},${A.y - h}`}
        fill={C.ochre}
        fillOpacity={0.1}
        stroke={C.ink}
        strokeWidth={1.5}
      />

      <Dot cx={O.x} cy={O.y} r={3} color={C.ink} />
      <Dot cx={D.x} cy={D.y - h} r={3.5} color={C.ochre} />

      <MText x={108} y={120} size={9.5}>O(0;0;0)</MText>
      <MText x={44} y={166} size={10.5} color={C.vermilion} bold>x</MText>
      <MText x={294} y={128} size={10.5} color={C.pine} bold>y</MText>
      <MText x={110} y={24} size={10.5} color={C.aizome} bold>z</MText>
      <MText x={86} y={172} size={8.8} color={C.vermilion}>A(a;0;0)</MText>
      <MText x={246} y={142} size={8.8} color={C.pine}>B(0;b;0)</MText>
      <MText x={156} y={44} size={8.8} color={C.aizome}>C′(0;0;c)</MText>
      <MText x={226} y={76} size={9.5} color={C.ochre} bold>M(a;b;c)</MText>
    </DiagramSvg>
  );
};

export const Coord6ShapesDiagram: React.FC = () => {
  const arrS = useArrow('vermilion');
  const arrE = useArrow('pine');
  const arrI = useArrow('aizome');

  const MiniAxes: React.FC<{ ox: number; oy: number; len?: number }> = ({ ox, oy, len = 34 }) => (
    <g>
      <line x1={ox} y1={oy} x2={ox - len * 0.72} y2={oy + len * 0.45} stroke={C.vermilion} strokeWidth={1.3} markerEnd={arrS} />
      <line x1={ox} y1={oy} x2={ox + len * 1.1} y2={oy} stroke={C.pine} strokeWidth={1.3} markerEnd={arrE} />
      <line x1={ox} y1={oy} x2={ox} y2={oy - len * 1.15} stroke={C.aizome} strokeWidth={1.3} markerEnd={arrI} />
    </g>
  );

  return (
    <DiagramSvg viewBox="0 0 420 226" ariaLabel="6 cách chọn hệ trục tọa độ Oxyz thường gặp trong hình học không gian">
      {/* 1. Chóp SA ⊥ đáy */}
      <SubPanel x={4} y={4} w={134} h={106} title="1. Chóp SA ⊥ đáy" accent={C.aizome} />
      <polygon points="36,92 64,74 114,74 90,92" fill={C.aizome} fillOpacity={0.09} stroke={C.ink} strokeWidth={1.2} />
      <line x1={64} y1={34} x2={36} y2={92} stroke={C.ink} strokeWidth={1.2} />
      <line x1={64} y1={34} x2={90} y2={92} stroke={C.ink} strokeWidth={1.2} />
      <line x1={64} y1={34} x2={114} y2={74} stroke={C.ink} strokeWidth={1.2} />
      <MiniAxes ox={64} oy={74} len={32} />
      <MText x={54} y={36} size={8.5} color={C.aizome}>S</MText>
      <MText x={55} y={71} size={8.5}>A≡O</MText>

      {/* 2. Chóp đều S.ABCD */}
      <SubPanel x={143} y={4} w={134} h={106} title="2. Chóp đều S.ABCD" accent={C.vermilion} />
      <polygon points="164,88 192,68 258,68 232,88" fill={C.vermilion} fillOpacity={0.09} stroke={C.ink} strokeWidth={1.2} />
      <line x1={211} y1={34} x2={164} y2={88} stroke={C.ink} strokeWidth={1.2} />
      <line x1={211} y1={34} x2={232} y2={88} stroke={C.ink} strokeWidth={1.2} />
      <line x1={211} y1={34} x2={258} y2={68} stroke={C.ink} strokeWidth={1.2} />
      <MiniAxes ox={211} oy={78} len={30} />
      <MText x={221} y={36} size={8.5} color={C.aizome}>S</MText>

      {/* 3. Hình lập phương / Hộp */}
      <SubPanel x={282} y={4} w={134} h={106} title="3. Hộp chữ nhật" accent={C.pine} />
      <rect x={320} y={44} width={52} height={36} fill={C.pine} fillOpacity={0.08} stroke={C.ink} strokeWidth={1.1} />
      <rect x={304} y={56} width={52} height={36} fill={C.pine} fillOpacity={0.11} stroke={C.ink} strokeWidth={1.3} />
      <line x1={320} y1={44} x2={304} y2={56} stroke={C.ink} strokeWidth={1.1} />
      <line x1={372} y1={44} x2={356} y2={56} stroke={C.ink} strokeWidth={1.1} />
      <line x1={372} y1={80} x2={356} y2={92} stroke={C.ink} strokeWidth={1.1} />
      <MiniAxes ox={320} oy={80} len={32} />

      {/* 4. Lăng trụ đứng đáy tam giác vuông */}
      <SubPanel x={4} y={116} w={134} h={106} title="4. Lăng trụ △ vuông" accent={C.ochre} />
      <polygon points="38,200 62,182 108,182" fill={C.ochre} fillOpacity={0.12} stroke={C.ink} strokeWidth={1.2} />
      <polygon points="38,158 62,140 108,140" fill={C.ochre} fillOpacity={0.16} stroke={C.ink} strokeWidth={1.2} />
      <line x1={38} y1={158} x2={38} y2={200} stroke={C.ink} strokeWidth={1.2} />
      <line x1={108} y1={140} x2={108} y2={182} stroke={C.ink} strokeWidth={1.2} />
      <MiniAxes ox={62} oy={182} len={34} />

      {/* 5. Lăng trụ đứng đáy đều */}
      <SubPanel x={143} y={116} w={134} h={106} title="5. Lăng trụ △ đều" accent={C.pine} />
      <polygon points="172,198 206,180 246,198" fill={C.pine} fillOpacity={0.12} stroke={C.ink} strokeWidth={1.2} />
      <polygon points="172,156 206,138 246,156" fill={C.pine} fillOpacity={0.16} stroke={C.ink} strokeWidth={1.2} />
      <line x1={172} y1={156} x2={172} y2={198} stroke={C.ink} strokeWidth={1.2} />
      <line x1={246} y1={156} x2={246} y2={198} stroke={C.ink} strokeWidth={1.2} />
      <MiniAxes ox={209} oy={198} len={32} />
      <MText x={198} y={208} size={8}>M≡O</MText>

      {/* 6. Tứ diện vuông O.ABC */}
      <SubPanel x={282} y={116} w={134} h={106} title="6. Tứ diện vuông" accent={C.aizome} />
      <polygon points="344,148 318,200 388,186" fill={C.aizome} fillOpacity={0.14} stroke={C.aizome} strokeWidth={1.3} />
      <MiniAxes ox={344} oy={186} len={36} />
      <MText x={312} y={204} size={8.2} color={C.vermilion}>A</MText>
      <MText x={394} y={192} size={8.2} color={C.pine}>B</MText>
      <MText x={352} y={145} size={8.2} color={C.aizome}>C</MText>
    </DiagramSvg>
  );
};
