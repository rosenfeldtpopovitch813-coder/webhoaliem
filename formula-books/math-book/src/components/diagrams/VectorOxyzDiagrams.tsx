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

export const VectorRulesDiagram: React.FC = () => {
  const arrI = useArrow('aizome');
  const arrE = useArrow('pine');
  const arrS = useArrow('vermilion');
  const arrA = useArrow('ochre');

  return (
    <DiagramSvg viewBox="0 0 420 176" ariaLabel="Các quy tắc vectơ: 3 điểm, hình bình hành và hình hộp">
      {/* 1. Triangle Rule */}
      <SubPanel x={4} y={6} w={130} h={164} title="Quy tắc 3 điểm" accent={C.aizome} />
      <line x1={26} y1={126} x2={68} y2={58} stroke={C.aizome} strokeWidth={2} markerEnd={arrI} />
      <line x1={68} y1={58} x2={116} y2={114} stroke={C.pine} strokeWidth={2} markerEnd={arrE} />
      <line x1={26} y1={126} x2={114} y2={115} stroke={C.vermilion} strokeWidth={2.2} markerEnd={arrS} />
      <MText x={19} y={132} size={10} bold>A</MText>
      <MText x={68} y={48} size={10} bold>B</MText>
      <MText x={123} y={118} size={10} bold>C</MText>
      <VLabel x={69} y={154} size={8.5} color={C.vermilion}>AB + BC = AC</VLabel>

      {/* 2. Parallelogram Rule */}
      <SubPanel x={144} y={6} w={132} h={164} title="Hình bình hành" accent={C.pine} />
      <line x1={164} y1={124} x2={192} y2={62} stroke={C.aizome} strokeWidth={2} markerEnd={arrI} />
      <line x1={164} y1={124} x2={236} y2={124} stroke={C.pine} strokeWidth={2} markerEnd={arrE} />
      <line x1={192} y1={62} x2={264} y2={62} stroke={C.muted} strokeWidth={1.1} strokeDasharray="3 2" />
      <line x1={236} y1={124} x2={264} y2={62} stroke={C.muted} strokeWidth={1.1} strokeDasharray="3 2" />
      <line x1={164} y1={124} x2={261} y2={64} stroke={C.vermilion} strokeWidth={2.2} markerEnd={arrS} />
      <MText x={156} y={130} size={10} bold>A</MText>
      <MText x={188} y={52} size={10}>B</MText>
      <MText x={267} y={55} size={10} color={C.vermilion} bold>C</MText>
      <MText x={242} y={132} size={10}>D</MText>
      <VLabel x={210} y={154} size={8.5} color={C.vermilion}>AB + AD = AC</VLabel>

      {/* 3. Parallelepiped Rule */}
      <SubPanel x={286} y={6} w={130} h={164} title="Quy tắc hình hộp" accent={C.ochre} />
      {/* Base A=(312,126), B=(300,140), D=(372,126), C=(360,140); Top shifted up by 56 */}
      <polygon points="312,70 372,70 360,84 300,84" fill={C.ochre} fillOpacity={0.1} stroke={C.muted} strokeWidth={1} />
      <line x1={372} y1={70} x2={372} y2={126} stroke={C.muted} strokeWidth={1} />
      <line x1={360} y1={84} x2={360} y2={140} stroke={C.muted} strokeWidth={1} />
      <line x1={300} y1={84} x2={300} y2={140} stroke={C.muted} strokeWidth={1} />
      <line x1={300} y1={140} x2={360} y2={140} stroke={C.muted} strokeWidth={1} />
      <line x1={360} y1={140} x2={372} y2={126} stroke={C.muted} strokeWidth={1} />

      {/* Three basis vectors from A */}
      <line x1={312} y1={126} x2={301} y2={139} stroke={C.aizome} strokeWidth={1.9} markerEnd={arrI} />
      <line x1={312} y1={126} x2={369} y2={126} stroke={C.pine} strokeWidth={1.9} markerEnd={arrE} />
      <line x1={312} y1={126} x2={312} y2={73} stroke={C.ochre} strokeWidth={1.9} markerEnd={arrA} />
      {/* Space diagonal AC' */}
      <line x1={312} y1={126} x2={359} y2={85} stroke={C.vermilion} strokeWidth={2.3} markerEnd={arrS} />
      <MText x={317} y={118} size={9}>A</MText>
      <MText x={368} y={82} size={9.5} color={C.vermilion} bold>C′</MText>
      <VLabel x={351} y={154} size={8.1} color={C.vermilion}>AB+AD+AA′=AC′</VLabel>
    </DiagramSvg>
  );
};

export const VectorOxyzAxesDiagram: React.FC = () => {
  const arrS = useArrow('vermilion');
  const arrE = useArrow('pine');
  const arrI = useArrow('aizome');
  const arrA = useArrow('ochre');

  const O = { x: 146, y: 120 };
  // Point M with projections: mx along Ox (-42, 28), my along Oy (+96, 0), mz along Oz (0, -68)
  const Px = { x: O.x - 42, y: O.y + 28 };
  const Py = { x: O.x + 96, y: O.y };
  const Pz = { x: O.x, y: O.y - 68 };
  const Pxy = { x: O.x - 42 + 96, y: O.y + 28 };
  const M = { x: Pxy.x, y: Pxy.y - 68 };

  return (
    <DiagramSvg viewBox="0 0 340 188" ariaLabel="Hệ trục tọa độ không gian Oxyz và tọa độ điểm M(x; y; z)">
      {/* Axes */}
      <line x1={O.x} y1={O.y} x2={56} y2={180} stroke={C.ink} strokeWidth={1.4} markerEnd={useArrow('ink')} />
      <line x1={O.x} y1={O.y} x2={304} y2={O.y} stroke={C.ink} strokeWidth={1.4} markerEnd={useArrow('ink')} />
      <line x1={O.x} y1={O.y} x2={O.x} y2={18} stroke={C.ink} strokeWidth={1.4} markerEnd={useArrow('ink')} />

      {/* Unit vectors i, j, k */}
      <line x1={O.x} y1={O.y} x2={O.x - 24} y2={O.y + 16} stroke={C.vermilion} strokeWidth={2.4} markerEnd={arrS} />
      <line x1={O.x} y1={O.y} x2={O.x + 36} y2={O.y} stroke={C.pine} strokeWidth={2.4} markerEnd={arrE} />
      <line x1={O.x} y1={O.y} x2={O.x} y2={O.y - 32} stroke={C.aizome} strokeWidth={2.4} markerEnd={arrI} />

      {/* Dashed projection box for M */}
      <line x1={Px.x} y1={Px.y} x2={Pxy.x} y2={Pxy.y} stroke={C.muted} strokeWidth={1.1} strokeDasharray="3.5 2.5" />
      <line x1={Py.x} y1={Py.y} x2={Pxy.x} y2={Pxy.y} stroke={C.muted} strokeWidth={1.1} strokeDasharray="3.5 2.5" />
      <line x1={Pxy.x} y1={Pxy.y} x2={M.x} y2={M.y} stroke={C.muted} strokeWidth={1.1} strokeDasharray="3.5 2.5" />
      <line x1={Pz.x} y1={Pz.y} x2={M.x} y2={M.y} stroke={C.muted} strokeWidth={1.1} strokeDasharray="3.5 2.5" />

      {/* Position vector OM */}
      <line x1={O.x} y1={O.y} x2={M.x} y2={M.y} stroke={C.ochre} strokeWidth={2.2} markerEnd={arrA} />

      <Dot cx={O.x} cy={O.y} r={3} color={C.ink} />
      <Dot cx={M.x} cy={M.y} r={3.8} color={C.ochre} />

      <MText x={135} y={114} size={10.5} bold>O</MText>
      <MText x={54} y={170} size={11} bold>x</MText>
      <MText x={306} y={132} size={11} bold>y</MText>
      <MText x={134} y={24} size={11} bold>z</MText>

      <MText x={O.x - 16} y={O.y + 24} size={10} color={C.vermilion} bold>i</MText>
      <MText x={O.x + 22} y={O.y - 10} size={10} color={C.pine} bold>j</MText>
      <MText x={O.x - 10} y={O.y - 20} size={10} color={C.aizome} bold>k</MText>

      <MText x={Px.x - 12} y={Px.y - 4} size={9.5} color={C.vermilion}>x</MText>
      <MText x={Py.x} y={Py.y - 10} size={9.5} color={C.pine}>y</MText>
      <MText x={Pz.x - 10} y={Pz.y} size={9.5} color={C.aizome}>z</MText>
      <MText x={M.x + 30} y={M.y - 6} size={10.5} color={C.ochre} bold>M(x; y; z)</MText>
    </DiagramSvg>
  );
};

export const CrossProductAreasVolsDiagram: React.FC = () => {
  const arrI = useArrow('aizome');
  const arrE = useArrow('pine');
  const arrS = useArrow('vermilion');
  const arrA = useArrow('ochre');

  return (
    <DiagramSvg viewBox="0 0 368 184" ariaLabel="Ứng dụng tích có hướng tính diện tích và thể tích">
      {/* Left: Area of parallelogram & triangle */}
      <SubPanel x={6} y={6} w={174} h={172} title="S_HBH = |[u,v]|, S_△ = ½|[u,v]|" accent={C.aizome} />
      {/* Base parallelogram */}
      <polygon points="48,136 124,136 154,104 78,104" fill={C.aizome} fillOpacity={0.18} stroke={C.aizome} strokeWidth={1.3} />
      <line x1={78} y1={104} x2={124} y2={136} stroke={C.aizome} strokeWidth={1} strokeDasharray="3 2" />
      {/* u, v, and [u,v] */}
      <line x1={48} y1={136} x2={122} y2={136} stroke={C.pine} strokeWidth={2.2} markerEnd={arrE} />
      <line x1={48} y1={136} x2={76} y2={106} stroke={C.aizome} strokeWidth={2.2} markerEnd={arrI} />
      <line x1={48} y1={136} x2={48} y2={46} stroke={C.vermilion} strokeWidth={2.3} markerEnd={arrS} />
      <RightAngle vx={48} vy={136} ux={0} uy={-1} wx={1} wy={0} size={7.5} color={C.vermilion} />
      <MText x={92} y={148} size={10} color={C.pine} bold>u</MText>
      <MText x={58} y={114} size={10} color={C.aizome} bold>v</MText>
      <MText x={76} y={56} size={10} color={C.vermilion} bold>[u, v]</MText>

      {/* Right: Volume of parallelepiped & tetrahedron */}
      <SubPanel x={188} y={6} w={174} h={172} title="V_hộp = |[u,v]·w|, V_tứ = ⅙|…|" accent={C.ochre} />
      {/* Slanted parallelepiped */}
      <polygon points="222,142 302,142 326,116 246,116" fill={C.pine} fillOpacity={0.14} stroke={C.muted} strokeWidth={1} />
      <polygon points="244,74 324,74 348,48 268,48" fill={C.ochre} fillOpacity={0.14} stroke={C.ink} strokeWidth={1.2} />
      <line x1={302} y1={142} x2={324} y2={74} stroke={C.ink} strokeWidth={1.2} />
      <line x1={326} y1={116} x2={348} y2={48} stroke={C.ink} strokeWidth={1.2} />
      <line x1={246} y1={116} x2={268} y2={48} stroke={C.muted} strokeWidth={1} strokeDasharray="3 2" />

      <line x1={222} y1={142} x2={300} y2={142} stroke={C.pine} strokeWidth={2} markerEnd={arrE} />
      <line x1={222} y1={142} x2={245} y2={118} stroke={C.aizome} strokeWidth={2} markerEnd={arrI} />
      <line x1={222} y1={142} x2={243} y2={76} stroke={C.ochre} strokeWidth={2.2} markerEnd={arrA} />
      <MText x={264} y={154} size={9.5} color={C.pine} bold>u</MText>
      <MText x={224} y={124} size={9.5} color={C.aizome} bold>v</MText>
      <MText x={222} y={98} size={9.5} color={C.ochre} bold>w</MText>
    </DiagramSvg>
  );
};

export const PlaneEquationInterceptDiagram: React.FC = () => {
  const arrS = useArrow('vermilion');
  const arrInk = useArrow('ink');

  return (
    <DiagramSvg viewBox="0 0 368 184" ariaLabel="Phương trình mặt phẳng tổng quát và phương trình đoạn chắn">
      {/* Left: General plane with normal vector n */}
      <SubPanel x={6} y={6} w={174} h={172} title="VTPT n = (A; B; C) ⊥ (P)" accent={C.aizome} />
      <polygon points="22,146 58,92 168,92 136,146" fill={C.aizome} fillOpacity={0.11} stroke={C.aizome} strokeWidth={1.5} />
      <line x1={94} y1={118} x2={94} y2={46} stroke={C.vermilion} strokeWidth={2.3} markerEnd={arrS} />
      <RightAngle vx={94} vy={118} ux={0} uy={-1} wx={1} wy={0} size={8} color={C.vermilion} />
      <Dot cx={94} cy={118} r={3.4} color={C.aizome} />
      <MText x={110} y={60} size={10.5} color={C.vermilion} bold>n(A;B;C)</MText>
      <MText x={114} y={124} size={9.5} color={C.aizome}>M₀(x₀;y₀;z₀)</MText>
      <MText x={44} y={138} size={9.5} color={C.aizome} italic={false}>(P)</MText>
      <VLabel x={93} y={165} size={8.1} color={C.ink} bold={false}>Ax + By + Cz + D = 0</VLabel>

      {/* Right: Intercept form x/a + y/b + z/c = 1 */}
      <SubPanel x={188} y={6} w={174} h={172} title="Đoạn chắn: x/a+y/b+z/c=1" accent={C.pine} />
      {/* Origin O=(256,120) */}
      <line x1={256} y1={120} x2={208} y2={156} stroke={C.ink} strokeWidth={1.3} markerEnd={arrInk} />
      <line x1={256} y1={120} x2={350} y2={120} stroke={C.ink} strokeWidth={1.3} markerEnd={arrInk} />
      <line x1={256} y1={120} x2={256} y2={34} stroke={C.ink} strokeWidth={1.3} markerEnd={arrInk} />

      {/* Intercept triangle A(222,146), B(328,120), C(256,54) */}
      <polygon points="222,146 328,120 256,54" fill={C.pine} fillOpacity={0.2} stroke={C.pine} strokeWidth={1.8} />
      <Dot cx={222} cy={146} r={3} color={C.vermilion} />
      <Dot cx={328} cy={120} r={3} color={C.pine} />
      <Dot cx={256} cy={54} r={3} color={C.aizome} />
      <MText x={228} y={158} size={9} color={C.vermilion} bold>A(a;0;0)</MText>
      <MText x={332} y={133} size={9} color={C.pine} bold>B(0;b;0)</MText>
      <MText x={284} y={50} size={9} color={C.aizome} bold>C(0;0;c)</MText>
      <MText x={246} y={114} size={9}>O</MText>
    </DiagramSvg>
  );
};

export const PlaneDistRelDiagram: React.FC = () => {
  const arrS = useArrow('vermilion');
  const arrE = useArrow('pine');

  return (
    <DiagramSvg viewBox="0 0 368 184" ariaLabel="Khoảng cách đến mặt phẳng và vị trí tương đối hai mặt phẳng">
      {/* Left: Distance from M0 to (P) */}
      <SubPanel x={6} y={6} w={174} h={172} title="d(M₀,(P)) = |Ax₀+By₀+Cz₀+D|/√…" accent={C.aizome} />
      <polygon points="22,148 56,102 168,102 138,148" fill={C.aizome} fillOpacity={0.1} stroke={C.aizome} strokeWidth={1.4} />
      <line x1={94} y1={46} x2={94} y2={122} stroke={C.vermilion} strokeWidth={2.1} />
      <RightAngle vx={94} vy={122} ux={0} uy={-1} wx={1} wy={0} size={7.5} color={C.vermilion} />
      <Dot cx={94} cy={46} r={3.4} color={C.vermilion} />
      <Dot cx={94} cy={122} r={3.2} color={C.aizome} />
      <MText x={80} y={44} size={10} color={C.vermilion} bold>M₀</MText>
      <MText x={82} y={128} size={10} color={C.aizome} bold>H</MText>
      <MText x={106} y={84} size={10} color={C.vermilion} bold>d</MText>

      {/* Right: Parallel vs Perpendicular planes */}
      <SubPanel x={188} y={6} w={174} h={172} title="(P) ∥ (Q)  &  (P) ⊥ (Q)" accent={C.pine} />
      {/* Parallel top */}
      <polygon points="204,64 226,42 294,42 274,64" fill={C.pine} fillOpacity={0.12} stroke={C.pine} strokeWidth={1.2} />
      <polygon points="204,96 226,74 294,74 274,96" fill={C.pine} fillOpacity={0.12} stroke={C.pine} strokeWidth={1.2} />
      <line x1={250} y1={52} x2={250} y2={30} stroke={C.pine} strokeWidth={1.6} markerEnd={arrE} />
      <VLabel x={324} y={64} size={8.8} color={C.pine}>n₁ ∥ n₂</VLabel>
      <VLabel x={324} y={76} size={8.2} color={C.muted} bold={false}>(P) ∥ (Q)</VLabel>

      {/* Perpendicular bottom */}
      <polygon points="204,162 228,136 300,136 276,162" fill={C.vermilion} fillOpacity={0.11} stroke={C.vermilion} strokeWidth={1.2} />
      <polygon points="244,104 268,104 268,148 244,148" fill={C.aizome} fillOpacity={0.13} stroke={C.aizome} strokeWidth={1.2} />
      <line x1={268} y1={124} x2={292} y2={124} stroke={C.aizome} strokeWidth={1.6} markerEnd={arrS} />
      <RightAngle vx={268} vy={148} ux={0} uy={-1} wx={1} wy={0} size={6} color={C.ink} />
      <VLabel x={328} y={136} size={8.8} color={C.vermilion}>n₁·n₂ = 0</VLabel>
      <VLabel x={328} y={148} size={8.2} color={C.muted} bold={false}>(P) ⊥ (Q)</VLabel>
    </DiagramSvg>
  );
};

export const Line3DRelationsDiagram: React.FC = () => {
  const arrE = useArrow('pine');
  const arrS = useArrow('vermilion');
  const arrI = useArrow('aizome');

  return (
    <DiagramSvg viewBox="0 0 368 184" ariaLabel="Đường thẳng trong không gian: VTCP, giao điểm và giao tuyến">
      {/* Left: Line d piercing plane (P) */}
      <SubPanel x={6} y={6} w={174} h={172} title="Đường d (M₀, u) ∩ (P) = I" accent={C.aizome} />
      <polygon points="20,148 56,96 168,96 136,148" fill={C.aizome} fillOpacity={0.09} stroke={C.aizome} strokeWidth={1.3} />
      <line x1={48} y1={164} x2={92} y2={122} stroke={C.aizome} strokeWidth={1.4} strokeDasharray="3.5 2.5" />
      <line x1={92} y1={122} x2={148} y2={42} stroke={C.aizome} strokeWidth={2.2} />
      {/* Direction vector u */}
      <line x1={108} y1={72} x2={136} y2={32} stroke={C.pine} strokeWidth={2.2} markerEnd={arrE} />
      <Dot cx={92} cy={122} r={3.6} color={C.vermilion} />
      <Dot cx={124} cy={76} r={3} color={C.aizome} />
      <MText x={106} y={128} size={10} color={C.vermilion} bold>I</MText>
      <MText x={138} y={80} size={9.5} color={C.aizome}>M₀</MText>
      <MText x={112} y={48} size={10} color={C.pine} bold>u</MText>

      {/* Right: Intersection line of two planes */}
      <SubPanel x={188} y={6} w={174} h={172} title="Giao tuyến: u_Δ = [n_P, n_Q]" accent={C.ochre} />
      <polygon points="204,148 250,104 352,104 308,148" fill={C.aizome} fillOpacity={0.1} stroke={C.aizome} strokeWidth={1.2} />
      <polygon points="204,148 250,104 294,42 248,86" fill={C.vermilion} fillOpacity={0.12} stroke={C.vermilion} strokeWidth={1.2} />
      {/* Intersection line Δ */}
      <line x1={196} y1={156} x2={266} y2={88} stroke={C.ochre} strokeWidth={2.4} markerEnd={useArrow('ochre')} />
      {/* Normal vectors */}
      <line x1={304} y1={124} x2={304} y2={82} stroke={C.aizome} strokeWidth={1.8} markerEnd={arrI} />
      <line x1={258} y1={80} x2={288} y2={98} stroke={C.vermilion} strokeWidth={1.8} markerEnd={arrS} />
      <MText x={316} y={90} size={9.5} color={C.aizome} bold>n_P</MText>
      <MText x={294} y={92} size={9.5} color={C.vermilion} bold>n_Q</MText>
      <MText x={222} y={150} size={10} color={C.ochre} bold>u_Δ</MText>
    </DiagramSvg>
  );
};

export const LinePositionsAnglesDiagram: React.FC = () => {
  return (
    <DiagramSvg viewBox="0 0 416 196" ariaLabel="4 vị trí tương đối của hai đường thẳng và góc trong không gian">
      {/* 1. Parallel */}
      <SubPanel x={4} y={4} w={198} h={90} title="1. Song song (u₁ ∥ u₂, M₁ ∉ d₂)" accent={C.pine} />
      <line x1={32} y1={44} x2={176} y2={44} stroke={C.aizome} strokeWidth={2} />
      <line x1={32} y1={72} x2={176} y2={72} stroke={C.pine} strokeWidth={2} />
      <MText x={24} y={44} size={9.5} color={C.aizome}>d₁</MText>
      <MText x={24} y={72} size={9.5} color={C.pine}>d₂</MText>

      {/* 2. Coincident */}
      <SubPanel x={212} y={4} w={200} h={90} title="2. Trùng nhau (u₁ ∥ u₂, M₁ ∈ d₂)" accent={C.aizome} />
      <line x1={240} y1={58} x2={384} y2={58} stroke={C.aizome} strokeWidth={3.5} strokeOpacity={0.35} />
      <line x1={240} y1={58} x2={384} y2={58} stroke={C.aizome} strokeWidth={1.8} strokeDasharray="6 3" />
      <MText x={312} y={44} size={9.5} color={C.aizome} bold>d₁ ≡ d₂</MText>

      {/* 3. Intersecting + angle */}
      <SubPanel x={4} y={100} w={198} h={92} title="3. Cắt nhau & Góc φ = (d₁, d₂)" accent={C.vermilion} />
      <line x1={32} y1={174} x2={174} y2={126} stroke={C.aizome} strokeWidth={2} />
      <line x1={36} y1={130} x2={172} y2={172} stroke={C.vermilion} strokeWidth={2} />
      <AngleArc cx={104} cy={150} r={24} startDeg={-17} endDeg={18} color={C.ochre} fillOpacity={0.28} />
      <Dot cx={104} cy={150} r={3} color={C.ink} />
      <MText x={136} y={150} size={10} color={C.ochre} bold>φ</MText>

      {/* 4. Skew */}
      <SubPanel x={212} y={100} w={200} h={92} title="4. Chéo nhau ([u₁,u₂]·M₁M₂ ≠ 0)" accent={C.ochre} />
      <line x1={236} y1={172} x2={384} y2={132} stroke={C.aizome} strokeWidth={2} />
      {/* Broken crossing to show over/under */}
      <line x1={248} y1={132} x2={302} y2={148} stroke={C.ochre} strokeWidth={2} />
      <line x1={322} y1={154} x2={376} y2={170} stroke={C.ochre} strokeWidth={2} />
      <VLabel x={312} y={182} size={8} color={C.muted} bold={false}>Không đồng phẳng</VLabel>
    </DiagramSvg>
  );
};

export const SpherePositionsDiagram: React.FC = () => {
  const sphereGrad = `url(#${useDefId('sphere')})`;
  return (
    <DiagramSvg viewBox="0 0 420 182" ariaLabel="Vị trí tương đối của mặt cầu (I, R) và mặt phẳng (P)">
      {/* Case 1: d < R (intersects in circle radius r) */}
      <SubPanel x={4} y={6} w={134} h={170} title="d < R (Cắt nhau)" accent={C.pine} />
      <circle cx={71} cy={78} r={40} fill={sphereGrad} stroke={C.aizome} strokeWidth={1.6} />
      <polygon points="16,118 36,92 126,92 108,118" fill={C.pine} fillOpacity={0.14} stroke={C.pine} strokeWidth={1.2} />
      <ellipse cx={71} cy={104} rx={30} ry={7.5} fill={C.pine} fillOpacity={0.26} stroke={C.pine} strokeWidth={1.6} />
      <line x1={71} y1={78} x2={71} y2={104} stroke={C.vermilion} strokeWidth={1.5} />
      <line x1={71} y1={104} x2={101} y2={104} stroke={C.pine} strokeWidth={1.5} />
      <line x1={71} y1={78} x2={101} y2={104} stroke={C.aizome} strokeWidth={1.2} strokeDasharray="2.5 2" />
      <RightAngle vx={71} vy={104} ux={0} uy={-1} wx={1} wy={0} size={5.5} color={C.vermilion} />
      <Dot cx={71} cy={78} r={2.8} color={C.aizome} />
      <MText x={62} y={76} size={9.5} bold>I</MText>
      <MText x={64} y={92} size={8.5} color={C.vermilion}>d</MText>
      <MText x={86} y={112} size={8.5} color={C.pine}>r</MText>
      <MText x={92} y={86} size={8.5} color={C.aizome}>R</MText>
      <VLabel x={71} y={160} size={8.4} color={C.pine}>r = √(R² − d²)</VLabel>

      {/* Case 2: d = R (tangent) */}
      <SubPanel x={143} y={6} w={134} h={170} title="d = R (Tiếp xúc)" accent={C.ochre} />
      <circle cx={210} cy={74} r={38} fill={sphereGrad} stroke={C.aizome} strokeWidth={1.6} />
      <polygon points="154,126 174,104 266,104 248,126" fill={C.ochre} fillOpacity={0.14} stroke={C.ochre} strokeWidth={1.2} />
      <line x1={210} y1={74} x2={210} y2={112} stroke={C.ochre} strokeWidth={1.8} />
      <RightAngle vx={210} vy={112} ux={0} uy={-1} wx={1} wy={0} size={6} color={C.ochre} />
      <Dot cx={210} cy={74} r={2.8} color={C.aizome} />
      <Dot cx={210} cy={112} r={3.2} color={C.vermilion} />
      <MText x={200} y={72} size={9.5} bold>I</MText>
      <MText x={220} y={119} size={9} color={C.vermilion} bold>H</MText>
      <VLabel x={210} y={160} size={8.4} color={C.ochre}>(P) là tiếp diện</VLabel>

      {/* Case 3: d > R (disjoint) */}
      <SubPanel x={282} y={6} w={134} h={170} title="d > R (Không cắt)" accent={C.vermilion} />
      <circle cx={349} cy={66} r={32} fill={sphereGrad} stroke={C.aizome} strokeWidth={1.6} />
      <polygon points="294,136 314,116 404,116 386,136" fill={C.vermilion} fillOpacity={0.1} stroke={C.vermilion} strokeWidth={1.2} />
      <line x1={349} y1={66} x2={349} y2={125} stroke={C.vermilion} strokeWidth={1.5} strokeDasharray="3 2" />
      <Dot cx={349} cy={66} r={2.8} color={C.aizome} />
      <MText x={339} y={64} size={9.5} bold>I</MText>
      <MText x={358} y={106} size={8.8} color={C.vermilion}>d &gt; R</MText>
      <VLabel x={349} y={160} size={8.4} color={C.vermilion}>(S) ∩ (P) = ∅</VLabel>
    </DiagramSvg>
  );
};
