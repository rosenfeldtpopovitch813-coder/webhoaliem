import React from 'react';
import type { DiagramId } from '../../types/book';
import {
  ExpDecayCurveDiagram,
  PendulumHarmonicDiagram,
  TrigComplementaryDiagram,
  TrigOppositeDiagram,
  TrigPlusPiDiagram,
  TrigSpecialCircleDiagram,
  TrigSupplementaryDiagram,
} from './TrigExpDiagrams';
import {
  AsymptotesHorizontalDiagram,
  AsymptotesObliqueDiagram,
  AsymptotesVerticalDiagram,
  ContinuityGraphDiagram,
  CubicShapesDiagram,
  ExtremaCurveDiagram,
  MinMaxSegmentDiagram,
  MonotonicityCurveDiagram,
  TangentLineDiagram,
} from './CalculusDiagramsPart1';
import {
  EpidemicCurveDiagram,
  OpenBox3DDiagram,
  Rational11Diagram,
  Rational21Diagram,
  TransformAbsFxDiagram,
  TransformFAbsXDiagram,
  TransformReflectDiagram,
  TransformTranslateDiagram,
} from './CalculusDiagramsPart2';
import {
  EllipseGardenDiagram,
  IntegralAreaBasicDiagram,
  IntegralAreaCasesDiagram,
  IntegralOddEvenDiagram,
  PhysicsSvaCycleDiagram,
  QuickParabolaEllipseDiagram,
  SpecialVolumes6Diagram,
  VolumeRevolutionOxOyDiagram,
  VolumeSliceSxDiagram,
} from './IntegralDiagrams';
import {
  Coord6ShapesDiagram,
  CoordMethodIntroDiagram,
  PlaneAreasShapesDiagram,
  PolyhedraVolumesDiagram,
  PyramidAnglesDistDiagram,
  SpaceAngleLinePlaneDiagram,
  SpaceAngleLinesDiagram,
  SpaceAnglePlanesDiagram,
  SpaceDistancesDiagram,
  SpacePerpRelationsDiagram,
} from './Geometry3DDiagrams';
import {
  CrossProductAreasVolsDiagram,
  Line3DRelationsDiagram,
  LinePositionsAnglesDiagram,
  PlaneDistRelDiagram,
  PlaneEquationInterceptDiagram,
  SpherePositionsDiagram,
  VectorOxyzAxesDiagram,
  VectorRulesDiagram,
} from './VectorOxyzDiagrams';
import {
  CombRulesFlowDiagram,
  ProbTotalBayesVennDiagram,
  ProbTreeDiagram,
  ProbVennEventsDiagram,
  StatsQuartilesRangeDiagram,
} from './StatsProbDiagrams';

/**
 * Exhaustive registry mapping every canonical DiagramId (56 total) to its
 * mathematically exact, dark-mode-friendly Japanese print ink SVG component.
 */
export const DIAGRAM_REGISTRY: Record<DiagramId, React.FC> = {
  // Trig & Exp (7)
  'trig-opposite': TrigOppositeDiagram,
  'trig-complementary': TrigComplementaryDiagram,
  'trig-supplementary': TrigSupplementaryDiagram,
  'trig-plus-pi': TrigPlusPiDiagram,
  'trig-special-circle': TrigSpecialCircleDiagram,
  'pendulum-harmonic': PendulumHarmonicDiagram,
  'exp-decay-curve': ExpDecayCurveDiagram,

  // Limits, Derivatives & Graphs (17)
  'continuity-graph': ContinuityGraphDiagram,
  'tangent-line': TangentLineDiagram,
  'monotonicity-curve': MonotonicityCurveDiagram,
  'extrema-curve': ExtremaCurveDiagram,
  'minmax-segment': MinMaxSegmentDiagram,
  'asymptotes-horizontal': AsymptotesHorizontalDiagram,
  'asymptotes-vertical': AsymptotesVerticalDiagram,
  'asymptotes-oblique': AsymptotesObliqueDiagram,
  'cubic-shapes': CubicShapesDiagram,
  'rational-1-1': Rational11Diagram,
  'rational-2-1': Rational21Diagram,
  'transform-translate': TransformTranslateDiagram,
  'transform-reflect': TransformReflectDiagram,
  'transform-abs-fx': TransformAbsFxDiagram,
  'transform-f-absx': TransformFAbsXDiagram,
  'open-box-3d': OpenBox3DDiagram,
  'epidemic-curve': EpidemicCurveDiagram,

  // Integrals & Volumes (9)
  'physics-sva-cycle': PhysicsSvaCycleDiagram,
  'integral-area-basic': IntegralAreaBasicDiagram,
  'integral-odd-even': IntegralOddEvenDiagram,
  'integral-area-cases': IntegralAreaCasesDiagram,
  'quick-parabola-ellipse': QuickParabolaEllipseDiagram,
  'volume-slice-sx': VolumeSliceSxDiagram,
  'volume-revolution-ox-oy': VolumeRevolutionOxOyDiagram,
  'special-volumes-6': SpecialVolumes6Diagram,
  'ellipse-garden': EllipseGardenDiagram,

  // 3D Geometry (10)
  'space-angle-lines': SpaceAngleLinesDiagram,
  'space-angle-line-plane': SpaceAngleLinePlaneDiagram,
  'space-angle-planes': SpaceAnglePlanesDiagram,
  'space-perp-relations': SpacePerpRelationsDiagram,
  'space-distances': SpaceDistancesDiagram,
  'pyramid-angles-dist': PyramidAnglesDistDiagram,
  'plane-areas-shapes': PlaneAreasShapesDiagram,
  'polyhedra-volumes': PolyhedraVolumesDiagram,
  'coord-method-intro': CoordMethodIntroDiagram,
  'coord-6-shapes': Coord6ShapesDiagram,

  // Vectors & Oxyz (8)
  'vector-rules': VectorRulesDiagram,
  'vector-oxyz-axes': VectorOxyzAxesDiagram,
  'cross-product-areas-vols': CrossProductAreasVolsDiagram,
  'plane-equation-intercept': PlaneEquationInterceptDiagram,
  'plane-dist-rel': PlaneDistRelDiagram,
  'line-3d-relations': Line3DRelationsDiagram,
  'line-positions-angles': LinePositionsAnglesDiagram,
  'sphere-positions': SpherePositionsDiagram,

  // Stats & Prob (5)
  'stats-quartiles-range': StatsQuartilesRangeDiagram,
  'comb-rules-flow': CombRulesFlowDiagram,
  'prob-venn-events': ProbVennEventsDiagram,
  'prob-tree-diagram': ProbTreeDiagram,
  'prob-total-bayes-venn': ProbTotalBayesVennDiagram,
};

/** Calibrated default heights (142px–182px) tuned for crisp zero-scroll editorial spreads. */
const TALL_DIAGRAMS = new Set<DiagramId>([
  'trig-special-circle',
  'cubic-shapes',
  'special-volumes-6',
  'coord-6-shapes',
  'space-distances',
  'plane-areas-shapes',
  'line-positions-angles',
  'prob-venn-events',
  'prob-tree-diagram',
]);

const COMPACT_DIAGRAMS = new Set<DiagramId>([
  'physics-sva-cycle',
  'integral-area-cases',
  'vector-rules',
  'sphere-positions',
]);

function getDiagramHeight(diagramId: DiagramId, requested?: number): number {
  if (typeof requested === 'number' && Number.isFinite(requested)) {
    return Math.min(Math.max(requested, 120), 190);
  }
  if (TALL_DIAGRAMS.has(diagramId)) return 178;
  if (COMPACT_DIAGRAMS.has(diagramId)) return 144;
  return 156;
}

export interface MathDiagramProps {
  diagramId: DiagramId;
  caption?: string;
  height?: number;
}

export const MathDiagram: React.FC<MathDiagramProps> = ({
  diagramId,
  caption,
  height,
}) => {
  const DiagramComponent = DIAGRAM_REGISTRY[diagramId];

  if (!DiagramComponent) {
    return null;
  }

  const resolvedHeight = getDiagramHeight(diagramId, height);

  return (
    <figure
      className="math-diagram-figure"
      data-diagram-id={diagramId}
      style={{
        margin: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: '100%',
      }}
    >
      <div
        className="math-diagram-canvas"
        style={{
          width: '100%',
          height: `${resolvedHeight}px`,
          maxHeight: `${resolvedHeight}px`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2px 0',
        }}
      >
        <DiagramComponent />
      </div>
      {caption && (
        <figcaption
          className="math-diagram-caption"
          style={{
            marginTop: '3px',
            fontSize: '0.73rem',
            lineHeight: 1.35,
            color: 'var(--ink-muted, #5C574F)',
            textAlign: 'center',
            fontStyle: 'italic',
          }}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
};

export default MathDiagram;
