import React from 'react';
import {
  C,
  DiagramSvg,
  Dot,
  MText,
  SubPanel,
  VLabel,
  useArrow,
  useArrowStart,
  useDefId,
} from './svgPrimitives';

export const StatsQuartilesRangeDiagram: React.FC = () => {
  const arrE = useArrow('pine');
  const arrEs = useArrowStart('pine');
  const arrI = useArrow('aizome');
  const arrIs = useArrowStart('aizome');

  // Histogram bars representing grouped data
  const bars = [
    { x: 52, h: 20 },
    { x: 84, h: 42 },
    { x: 116, h: 66 },
    { x: 148, h: 82 },
    { x: 180, h: 64 },
    { x: 212, h: 46 },
    { x: 244, h: 24 },
  ];

  const xMin = 52;
  const q1 = 118;
  const q2 = 164;
  const q3 = 216;
  const xMax = 276;
  const boxY = 128;

  return (
    <DiagramSvg viewBox="0 0 360 192" ariaLabel="Tứ phân vị Q1, Q2, Q3, khoảng biến thiên R và khoảng tứ phân vị">
      {/* Grouped histogram bars */}
      {bars.map((b, i) => (
        <rect
          key={i}
          x={b.x}
          y={104 - b.h}
          width={30}
          height={b.h}
          rx={2}
          fill={i === 3 ? C.vermilion : C.aizome}
          fillOpacity={i === 3 ? 0.25 : 0.14}
          stroke={i === 3 ? C.vermilion : C.aizome}
          strokeWidth={1.2}
        />
      ))}
      <VLabel x={163} y={14} size={8.8} color={C.vermilion}>Nhóm chứa Mốt (M₀)</VLabel>

      {/* Whisker & Boxplot below */}
      <line x1={xMin} y1={boxY} x2={q1} y2={boxY} stroke={C.ink} strokeWidth={1.6} />
      <line x1={q3} y1={boxY} x2={xMax} y2={boxY} stroke={C.ink} strokeWidth={1.6} />
      <line x1={xMin} y1={boxY - 9} x2={xMin} y2={boxY + 9} stroke={C.ink} strokeWidth={1.8} />
      <line x1={xMax} y1={boxY - 9} x2={xMax} y2={boxY + 9} stroke={C.ink} strokeWidth={1.8} />

      {/* IQR Box [Q1, Q3] */}
      <rect x={q1} y={boxY - 13} width={q3 - q1} height={26} rx={4} fill={C.pine} fillOpacity={0.22} stroke={C.pine} strokeWidth={1.8} />
      <line x1={q2} y1={boxY - 13} x2={q2} y2={boxY + 13} stroke={C.vermilion} strokeWidth={2.4} />

      {/* Outlier dot on far right */}
      <Dot cx={322} cy={boxY} r={3.6} color={C.ochre} />
      <VLabel x={322} y={boxY - 14} size={8.4} color={C.ochre}>Ngoại lệ</VLabel>

      {/* Quartile labels */}
      <MText x={xMin} y={boxY + 20} size={9} color={C.muted}>x_min</MText>
      <MText x={q1} y={boxY + 20} size={9.8} color={C.pine} bold>Q₁</MText>
      <MText x={q2} y={boxY + 20} size={9.8} color={C.vermilion} bold>Q₂=Mₑ</MText>
      <MText x={q3} y={boxY + 20} size={9.8} color={C.pine} bold>Q₃</MText>
      <MText x={xMax} y={boxY + 20} size={9} color={C.muted}>x_max</MText>

      {/* ΔQ bracket */}
      <line x1={q1 + 2} y1={164} x2={q3 - 2} y2={164} stroke={C.pine} strokeWidth={1.4} markerStart={arrEs} markerEnd={arrE} />
      <VLabel x={(q1 + q3) / 2} y={157} size={8.5} color={C.pine}>Δ_Q = Q₃ − Q₁ (50%)</VLabel>

      {/* R bracket */}
      <line x1={xMin + 2} y1={180} x2={xMax - 2} y2={180} stroke={C.aizome} strokeWidth={1.4} markerStart={arrIs} markerEnd={arrI} />
      <VLabel x={(xMin + xMax) / 2} y={187} size={8.5} color={C.aizome}>Khoảng biến thiên R = x_max − x_min</VLabel>
    </DiagramSvg>
  );
};

export const CombRulesFlowDiagram: React.FC = () => {
  const arrI = useArrow('aizome');
  const arrE = useArrow('pine');
  const arrS = useArrow('vermilion');
  const arrA = useArrow('ochre');

  const node = (x: number, y: number, w: number, h: number, title: string, sub: string, color: string) => (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={7} fill={color} fillOpacity={0.12} stroke={color} strokeWidth={1.5} />
      <VLabel x={x + w / 2} y={y + 13} size={9.2} color={color} halo={false}>{title}</VLabel>
      <MText x={x + w / 2} y={y + 28} size={9.2} color={C.ink} italic={false} halo={false}>{sub}</MText>
    </g>
  );

  return (
    <DiagramSvg viewBox="0 0 412 186" ariaLabel="Sơ đồ phân biệt Quy tắc đếm, Hoán vị, Chỉnh hợp và Tổ hợp">
      {/* Top root */}
      {node(122, 6, 168, 36, 'Chọn k phần tử từ n phần tử', 'Có quan tâm thứ tự không?', C.aizome)}

      {/* Left branch: Ordered */}
      <path d="M 164,42 L 106,72" fill="none" stroke={C.vermilion} strokeWidth={1.6} markerEnd={arrS} />
      <VLabel x={112} y={55} size={8.5} color={C.vermilion}>CÓ thứ tự</VLabel>

      {/* Right branch: Unordered */}
      <path d="M 248,42 L 322,72" fill="none" stroke={C.pine} strokeWidth={1.6} markerEnd={arrE} />
      <VLabel x={306} y={55} size={8.5} color={C.pine}>KHÔNG thứ tự</VLabel>

      {/* Ordered decision */}
      {node(44, 74, 126, 34, 'Sắp xếp bao nhiêu?', 'k = n hay k < n ?', C.vermilion)}

      {/* Split ordered into P_n and A_n^k */}
      <path d="M 78,108 L 56,136" fill="none" stroke={C.ochre} strokeWidth={1.5} markerEnd={arrA} />
      <path d="M 134,108 L 166,136" fill="none" stroke={C.vermilion} strokeWidth={1.5} markerEnd={arrS} />
      <MText x={50} y={122} size={8.5} color={C.ochre} bold>k = n</MText>
      <MText x={166} y={122} size={8.5} color={C.vermilion} bold>k &lt; n</MText>

      {node(8, 138, 108, 40, 'Hoán vị Pₙ', 'Pₙ = n!', C.ochre)}
      {node(124, 138, 118, 40, 'Chỉnh hợp Aₙᵏ', 'n! / (n − k)!', C.vermilion)}

      {/* Unordered -> C_n^k */}
      {node(260, 74, 144, 42, 'Tổ hợp Cₙᵏ', 'n! / [k!(n − k)!]', C.pine)}

      {/* Counting rules pill at bottom right */}
      <rect x={256} y={134} width={150} height={44} rx={7} fill={C.paperTint} stroke={C.border} strokeWidth={1.2} />
      <VLabel x={331} y={148} size={8.6} color={C.aizome} halo={false}>Quy tắc đếm:</VLabel>
      <VLabel x={331} y={164} size={8.2} color={C.ink} bold={false} halo={false}>Phương án → (+) | Bước → (×)</VLabel>
    </DiagramSvg>
  );
};

export const ProbVennEventsDiagram: React.FC = () => {
  const hatch = `url(#${useDefId('hatch-vermilion')})`;
  return (
    <DiagramSvg viewBox="0 0 416 196" ariaLabel="Biểu đồ Ven cho biến cố hợp, giao, xung khắc và biến cố đối">
      {/* 1. Union A U B */}
      <SubPanel x={4} y={4} w={198} h={90} title="1. Biến cố hợp: A ∪ B" accent={C.aizome} />
      <circle cx={82} cy={56} r={24} fill={C.aizome} fillOpacity={0.24} stroke={C.aizome} strokeWidth={1.5} />
      <circle cx={116} cy={56} r={24} fill={C.aizome} fillOpacity={0.24} stroke={C.aizome} strokeWidth={1.5} />
      <MText x={72} y={56} size={10} color={C.aizome} bold>A</MText>
      <MText x={126} y={56} size={10} color={C.aizome} bold>B</MText>
      <MText x={184} y={82} size={9.5} color={C.muted}>Ω</MText>

      {/* 2. Intersection A ∩ B */}
      <SubPanel x={212} y={4} w={200} h={90} title="2. Biến cố giao: A ∩ B" accent={C.vermilion} />
      <circle cx={292} cy={56} r={24} fill={C.aizome} fillOpacity={0.07} stroke={C.aizome} strokeWidth={1.4} />
      <circle cx={324} cy={56} r={24} fill={C.pine} fillOpacity={0.07} stroke={C.pine} strokeWidth={1.4} />
      {/* Exact lens intersection of r=24 centers 32 apart -> x=308, dy=sqrt(24^2-16^2)=17.89 */}
      <path d="M 308,38.1 A 24,24 0 0 1 308,73.9 A 24,24 0 0 1 308,38.1 Z" fill={C.vermilion} fillOpacity={0.38} stroke={C.vermilion} strokeWidth={1.4} />
      <MText x={282} y={56} size={10} color={C.aizome} bold>A</MText>
      <MText x={334} y={56} size={10} color={C.pine} bold>B</MText>
      <MText x={396} y={82} size={9.5} color={C.muted}>Ω</MText>

      {/* 3. Mutually exclusive A ∩ B = ∅ */}
      <SubPanel x={4} y={100} w={198} h={92} title="3. Xung khắc: A ∩ B = ∅" accent={C.pine} />
      <circle cx={68} cy={152} r={22} fill={C.aizome} fillOpacity={0.18} stroke={C.aizome} strokeWidth={1.5} />
      <circle cx={136} cy={152} r={22} fill={C.pine} fillOpacity={0.18} stroke={C.pine} strokeWidth={1.5} />
      <MText x={68} y={152} size={10} color={C.aizome} bold>A</MText>
      <MText x={136} y={152} size={10} color={C.pine} bold>B</MText>
      <MText x={184} y={180} size={9.5} color={C.muted}>Ω</MText>

      {/* 4. Complement Ā */}
      <SubPanel x={212} y={100} w={200} h={92} title="4. Biến cố đối: P(Ā) = 1 − P(A)" accent={C.ochre} />
      <rect x={236} y={122} width={152} height={60} rx={6} fill={hatch} stroke={C.ochre} strokeWidth={1.3} />
      <circle cx={292} cy={152} r={21} fill={C.paper} stroke={C.aizome} strokeWidth={1.7} />
      <MText x={292} y={152} size={10.5} color={C.aizome} bold>A</MText>
      <MText x={354} y={152} size={11} color={C.vermilion} bold>Ā</MText>
    </DiagramSvg>
  );
};

export const ProbTreeDiagram: React.FC = () => {
  const arrI = useArrow('aizome');
  const arrS = useArrow('vermilion');

  const root = { x: 26, y: 98 };
  const A = { x: 122, y: 52 };
  const nA = { x: 122, y: 144 };
  const AB = { x: 244, y: 26 };
  const AnB = { x: 244, y: 76 };
  const nAB = { x: 244, y: 120 };
  const nAnB = { x: 244, y: 170 };

  return (
    <DiagramSvg viewBox="0 0 388 194" ariaLabel="Sơ đồ hình cây tính xác suất có điều kiện và công thức nhân">
      {/* Stage 1 edges */}
      <line x1={root.x} y1={root.y} x2={A.x - 14} y2={A.y + 6} stroke={C.aizome} strokeWidth={1.9} markerEnd={arrI} />
      <line x1={root.x} y1={root.y} x2={nA.x - 14} y2={nA.y - 6} stroke={C.vermilion} strokeWidth={1.9} markerEnd={arrS} />

      {/* Stage 2 edges */}
      <line x1={A.x + 14} y1={A.y} x2={AB.x - 14} y2={AB.y + 3} stroke={C.pine} strokeWidth={1.6} markerEnd={useArrow('pine')} />
      <line x1={A.x + 14} y1={A.y} x2={AnB.x - 14} y2={AnB.y - 3} stroke={C.muted} strokeWidth={1.5} markerEnd={useArrow('muted')} />
      <line x1={nA.x + 14} y1={nA.y} x2={nAB.x - 14} y2={nAB.y + 3} stroke={C.pine} strokeWidth={1.6} markerEnd={useArrow('pine')} />
      <line x1={nA.x + 14} y1={nA.y} x2={nAnB.x - 14} y2={nAnB.y - 3} stroke={C.muted} strokeWidth={1.5} markerEnd={useArrow('muted')} />

      {/* Nodes */}
      <Dot cx={root.x} cy={root.y} r={4} color={C.ink} />
      {[
        { pt: A, lbl: 'A', col: C.aizome },
        { pt: nA, lbl: 'Ā', col: C.vermilion },
        { pt: AB, lbl: 'B', col: C.pine },
        { pt: AnB, lbl: 'B̄', col: C.muted },
        { pt: nAB, lbl: 'B', col: C.pine },
        { pt: nAnB, lbl: 'B̄', col: C.muted },
      ].map(({ pt, lbl, col }, i) => (
        <g key={i}>
          <circle cx={pt.x} cy={pt.y} r={12} fill={C.paper} stroke={col} strokeWidth={1.7} />
          <MText x={pt.x} y={pt.y + 0.5} size={10.5} color={col} bold halo={false}>{lbl}</MText>
        </g>
      ))}

      {/* Branch probability labels */}
      <MText x={64} y={62} size={9.5} color={C.aizome} bold>P(A)</MText>
      <MText x={64} y={134} size={9.5} color={C.vermilion} bold>P(Ā)</MText>
      <MText x={182} y={29} size={9} color={C.pine}>P(B|A)</MText>
      <MText x={182} y={76} size={9} color={C.muted}>P(B̄|A)</MText>
      <MText x={182} y={120} size={9} color={C.pine}>P(B|Ā)</MText>
      <MText x={182} y={168} size={9} color={C.muted}>P(B̄|Ā)</MText>

      {/* Leaf joint probability results */}
      <MText x={264} y={AB.y} size={9.2} color={C.aizome} anchor="start" bold>P(A∩B) = P(A)·P(B|A)</MText>
      <MText x={264} y={AnB.y} size={9.2} color={C.muted} anchor="start">P(A∩B̄) = P(A)·P(B̄|A)</MText>
      <MText x={264} y={nAB.y} size={9.2} color={C.vermilion} anchor="start" bold>P(Ā∩B) = P(Ā)·P(B|Ā)</MText>
      <MText x={264} y={nAnB.y} size={9.2} color={C.muted} anchor="start">P(Ā∩B̄) = P(Ā)·P(B̄|Ā)</MText>
    </DiagramSvg>
  );
};

export const ProbTotalBayesVennDiagram: React.FC = () => {
  const hatchI = `url(#${useDefId('hatch-aizome')})`;
  return (
    <DiagramSvg viewBox="0 0 364 186" ariaLabel="Sơ đồ phân hoạch không gian mẫu cho công thức xác suất toàn phần và Bayes">
      {/* Sample space Ω rectangle partitioned into B1, B2, B3 */}
      <rect x={22} y={24} width={104} height={120} rx={0} fill={C.aizome} fillOpacity={0.09} stroke={C.aizome} strokeWidth={1.3} />
      <rect x={126} y={24} width={110} height={120} rx={0} fill={C.pine} fillOpacity={0.09} stroke={C.pine} strokeWidth={1.3} />
      <rect x={236} y={24} width={104} height={120} rx={0} fill={C.ochre} fillOpacity={0.09} stroke={C.ochre} strokeWidth={1.3} />

      {/* Outer frame Ω */}
      <rect x={22} y={24} width={318} height={120} rx={8} fill="none" stroke={C.ink} strokeWidth={1.7} />

      {/* Event A oval spanning across the partition */}
      <ellipse cx={182} cy={88} rx={118} ry={38} fill={C.vermilion} fillOpacity={0.18} />
      <ellipse cx={182} cy={88} rx={118} ry={38} fill={hatchI} stroke={C.vermilion} strokeWidth={2.2} />

      {/* Partition labels */}
      <MText x={74} y={38} size={10.5} color={C.aizome} bold>B₁</MText>
      <MText x={181} y={38} size={10.5} color={C.pine} bold>B₂ (hoặc B̄)</MText>
      <MText x={288} y={38} size={10.5} color={C.ochre} bold>B₃</MText>
      <MText x={328} y={136} size={10} color={C.ink} bold>Ω</MText>

      {/* Intersection labels inside A */}
      <MText x={94} y={88} size={10} color={C.vermilion} bold>A ∩ B₁</MText>
      <MText x={181} y={88} size={10} color={C.vermilion} bold>A ∩ B₂</MText>
      <MText x={266} y={88} size={10} color={C.vermilion} bold>A ∩ B₃</MText>

      <MText x={182} y={134} size={9.5} color={C.vermilion} bold>Biến cố A</MText>
      <VLabel x={182} y={162} size={8.8} color={C.ink}>Toàn phần: P(A) = Σ P(Bᵢ)·P(A|Bᵢ)</VLabel>
      <VLabel x={182} y={176} size={8.6} color={C.aizome}>Bayes: P(Bₖ|A) = P(Bₖ)·P(A|Bₖ) / P(A)</VLabel>
    </DiagramSvg>
  );
};
