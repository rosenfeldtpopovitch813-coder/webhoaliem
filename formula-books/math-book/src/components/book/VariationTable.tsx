import React from 'react';
import katex from 'katex';
import type { VariationTableBlock, VariationYCell } from '../../types/book';
import { MathText } from './MathText';

function renderMathCell(raw?: string): string {
  if (!raw) return '';
  const cleaned = raw.trim().replace(/^\$+|\$+$/g, '');
  if (!cleaned) return '';
  try {
    return katex.renderToString(cleaned, {
      displayMode: false,
      throwOnError: false,
      strict: false,
    });
  } catch {
    return cleaned;
  }
}

const SlopeArrow: React.FC<{ direction: 'up' | 'down' }> = ({ direction }) => {
  const isUp = direction === 'up';
  return (
    <svg
      className={`kiseki-bbt-arrow ${isUp ? 'is-up' : 'is-down'}`}
      viewBox="0 0 80 64"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <marker
          id={`kiseki-bbt-head-${direction}`}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="currentColor" />
        </marker>
      </defs>
      <line
        x1="8"
        y1={isUp ? '54' : '10'}
        x2="72"
        y2={isUp ? '10' : '54'}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        markerEnd={`url(#kiseki-bbt-head-${direction})`}
      />
    </svg>
  );
};

const renderFunctionCell = (cell: VariationYCell | undefined, idx: number) => {
  if (!cell) {
    return <td key={idx} className="kiseki-bbt-y-cell" />;
  }

  if (cell.discontinuity) {
    const leftVal = cell.leftLimit ?? '';
    const rightVal = cell.rightLimit ?? '';
    const leftTop = leftVal.includes('+') || leftVal.includes('+\\infty');
    const rightTop = rightVal.includes('+') || rightVal.includes('+\\infty');
    return (
      <td key={idx} className="kiseki-bbt-y-cell is-discontinuity">
        <div className="kiseki-bbt-disc-wrap">
          {leftVal && (
            <span
              className={`kiseki-bbt-limit is-left ${leftTop ? 'is-top' : 'is-bottom'}`}
              dangerouslySetInnerHTML={{ __html: renderMathCell(leftVal) }}
            />
          )}
          <span className="kiseki-bbt-double-bar" aria-label="Không xác định" />
          {rightVal && (
            <span
              className={`kiseki-bbt-limit is-right ${rightTop ? 'is-top' : 'is-bottom'}`}
              dangerouslySetInnerHTML={{ __html: renderMathCell(rightVal) }}
            />
          )}
        </div>
      </td>
    );
  }

  if (cell.arrow === 'up' || cell.arrow === 'down') {
    return (
      <td key={idx} className="kiseki-bbt-y-cell is-arrow">
        <SlopeArrow direction={cell.arrow} />
      </td>
    );
  }

  const pos = cell.position ?? 'middle';
  return (
    <td key={idx} className={`kiseki-bbt-y-cell is-point pos-${pos}`}>
      <div className={`kiseki-bbt-point-inner pos-${pos}`}>
        {cell.label && <span className="kiseki-bbt-extrema-badge">{cell.label}</span>}
        {cell.value && (
          <span
            className="kiseki-bbt-value"
            dangerouslySetInnerHTML={{ __html: renderMathCell(cell.value) }}
          />
        )}
      </div>
    </td>
  );
};

export interface VariationTableProps {
  block: VariationTableBlock;
}

export const VariationTable: React.FC<VariationTableProps> = ({ block }) => {
  const xLabel = block.xLabel ?? 'x';
  const dLabel = block.derivativeLabel ?? "y'";
  const fLabel = block.functionLabel ?? 'y';
  const colCount = Math.max(
    block.xValues.length,
    block.derivativeRow.length,
    block.functionRow.length
  );

  return (
    <div className="kiseki-bbt-card variation-table-block">
      {block.title && (
        <div className="kiseki-bbt-header">
          <span className="kiseki-bbt-tag">BBT</span>
          <span className="kiseki-bbt-title">
            <MathText text={block.title} />
          </span>
        </div>
      )}

      <div className="kiseki-bbt-scroll">
        <table className="kiseki-bbt-table variation-table" role="table">
          <tbody>
            <tr className="kiseki-bbt-row-x">
              <th scope="row" className="kiseki-bbt-label">
                <span dangerouslySetInnerHTML={{ __html: renderMathCell(xLabel) }} />
              </th>
              {Array.from({ length: colCount }).map((_, idx) => {
                const val = block.xValues[idx] ?? '';
                const isInterval = val.trim() === '';
                return (
                  <td
                    key={idx}
                    className={`kiseki-bbt-x-cell ${isInterval ? 'is-interval' : 'is-point'}`}
                  >
                    {val && <span dangerouslySetInnerHTML={{ __html: renderMathCell(val) }} />}
                  </td>
                );
              })}
            </tr>

            <tr className="kiseki-bbt-row-d">
              <th scope="row" className="kiseki-bbt-label">
                <span dangerouslySetInnerHTML={{ __html: renderMathCell(dLabel) }} />
              </th>
              {Array.from({ length: colCount }).map((_, idx) => {
                const raw = (block.derivativeRow[idx] ?? '').trim();
                const isDisc = raw === '||' || raw === '\\parallel';
                const isPlus = raw === '+';
                const isMinus = raw === '-';
                const isZero = raw === '0';
                return (
                  <td
                    key={idx}
                    className={`kiseki-bbt-d-cell ${isDisc ? 'is-discontinuity' : ''} ${
                      isPlus ? 'is-plus' : ''
                    } ${isMinus ? 'is-minus' : ''} ${isZero ? 'is-zero' : ''}`}
                  >
                    {isDisc ? (
                      <span className="kiseki-bbt-double-bar is-short" aria-label="Không xác định" />
                    ) : isPlus ? (
                      <span className="kiseki-bbt-sign is-plus">+</span>
                    ) : isMinus ? (
                      <span className="kiseki-bbt-sign is-minus">−</span>
                    ) : isZero ? (
                      <span className="kiseki-bbt-zero">0</span>
                    ) : raw ? (
                      <span dangerouslySetInnerHTML={{ __html: renderMathCell(raw) }} />
                    ) : null}
                  </td>
                );
              })}
            </tr>

            <tr className="kiseki-bbt-row-y">
              <th scope="row" className="kiseki-bbt-label">
                <span dangerouslySetInnerHTML={{ __html: renderMathCell(fLabel) }} />
              </th>
              {Array.from({ length: colCount }).map((_, idx) =>
                renderFunctionCell(block.functionRow[idx], idx)
              )}
            </tr>
          </tbody>
        </table>
      </div>

      {block.conclusion && (
        <div className="kiseki-bbt-conclusion">
          <MathText text={block.conclusion} />
        </div>
      )}
    </div>
  );
};
