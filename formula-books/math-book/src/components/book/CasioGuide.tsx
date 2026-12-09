import React from 'react';
import { Calculator } from 'lucide-react';
import type { CasioGuideBlock, CasioStep } from '../../types/book';
import { MathText } from './MathText';

function getCasioKeyVariant(key: string): string {
  const k = key.trim().toUpperCase();
  if (k === 'SHIFT') return 'key-shift';
  if (k === 'ALPHA') return 'key-alpha';
  if (k === 'AC' || k === 'DEL' || k === 'ON') return 'key-danger';
  if (
    k === 'MENU' ||
    k === 'SETUP' ||
    k === 'OPTN' ||
    k === 'CALC' ||
    k === 'STO' ||
    k === 'SOLVE' ||
    k === 'ENG' ||
    k === 'S⇔D' ||
    k === 'S<=>D' ||
    k === 'MODE'
  ) {
    return 'key-func';
  }
  if (k === '=' || k === 'EXE') return 'key-exec';
  if (/^[0-9.]$/.test(k)) return 'key-num';
  return 'key-std';
}

const KeySequence: React.FC<{ keys: string[] }> = ({ keys }) => (
  <div className="kiseki-casio-keys" aria-label={`Phím bấm: ${keys.join(' rồi ')}`}>
    {keys.map((key, i) => (
      <React.Fragment key={`${key}-${i}`}>
        <kbd className={`kiseki-casio-key casio-key ${getCasioKeyVariant(key)}`}>{key}</kbd>
        {i < keys.length - 1 && (
          <span className="kiseki-casio-arrow" aria-hidden="true">
            ›
          </span>
        )}
      </React.Fragment>
    ))}
  </div>
);

const StepList: React.FC<{ steps: CasioStep[] }> = ({ steps }) => (
  <ol className="kiseki-casio-steps">
    {steps.map((step, idx) => (
      <li key={idx} className="kiseki-casio-step">
        <span className="kiseki-casio-step-num">{idx + 1}</span>
        <div className="kiseki-casio-step-body">
          {step.label && (
            <div className="kiseki-casio-step-label">
              <MathText text={step.label} />
            </div>
          )}
          {step.keys && step.keys.length > 0 && <KeySequence keys={step.keys} />}
          {step.description && (
            <div className="kiseki-casio-step-desc">
              <MathText text={step.description} />
            </div>
          )}
          {(step.screen || (step.screenLines && step.screenLines.length > 0)) && (
            <div className="kiseki-casio-mini-lcd casio-lcd">
              {step.screen && <div className="kiseki-lcd-line">{step.screen}</div>}
              {step.screenLines?.map((line, li) => (
                <div key={li} className="kiseki-lcd-line">
                  {line}
                </div>
              ))}
            </div>
          )}
        </div>
      </li>
    ))}
  </ol>
);

export interface CasioGuideProps {
  block: CasioGuideBlock;
}

export const CasioGuide: React.FC<CasioGuideProps> = ({ block }) => {
  return (
    <div className="kiseki-casio-card casio-guide-block">
      <div className="kiseki-casio-header">
        <div className="kiseki-casio-brand">
          <span className="kiseki-casio-icon" aria-hidden="true">
            <Calculator size={14} />
          </span>
          <div className="kiseki-casio-title-wrap">
            <div className="kiseki-casio-eyebrow">
              <span>CASIO fx-580VN X</span>
              {block.badge && <span className="kiseki-casio-badge">{block.badge}</span>}
            </div>
            <h4 className="kiseki-casio-title">
              <MathText text={block.title} />
            </h4>
          </div>
        </div>
      </div>

      {block.purpose && (
        <p className="kiseki-casio-purpose">
          <MathText text={block.purpose} />
        </p>
      )}

      {block.keys && block.keys.length > 0 && (
        <div className="kiseki-casio-quick-combo">
          <span className="kiseki-casio-combo-label">Tổ hợp nhanh:</span>
          <KeySequence keys={block.keys} />
        </div>
      )}

      {block.lcdDisplay && (
        <div className="kiseki-casio-lcd casio-lcd" role="region" aria-label="Màn hình máy tính Casio">
          <div className="kiseki-lcd-statusbar">
            <span className="kiseki-lcd-indicator">S</span>
            <span className="kiseki-lcd-indicator">MATH</span>
            <span className="kiseki-lcd-indicator">D</span>
            {block.lcdDisplay.mode && (
              <span className="kiseki-lcd-mode">{block.lcdDisplay.mode}</span>
            )}
          </div>
          <div className="kiseki-lcd-body">
            {block.lcdDisplay.expression && (
              <div className="kiseki-lcd-expr">{block.lcdDisplay.expression}</div>
            )}
            {block.lcdDisplay.lines?.map((line, i) => (
              <div key={i} className="kiseki-lcd-line">
                {line}
              </div>
            ))}
            {block.lcdDisplay.result && (
              <div className="kiseki-lcd-result">{block.lcdDisplay.result}</div>
            )}
          </div>
        </div>
      )}

      {block.steps && block.steps.length > 0 && <StepList steps={block.steps} />}

      {block.example && (
        <div className="kiseki-casio-example">
          <div className="kiseki-casio-example-head">Ví dụ thực hành</div>
          <div className="kiseki-casio-example-prob">
            <MathText text={block.example.problem} />
          </div>
          {block.example.steps && block.example.steps.length > 0 && (
            <StepList steps={block.example.steps} />
          )}
          {block.example.result && (
            <div className="kiseki-casio-example-result">
              <span className="kiseki-casio-res-label">Kết quả:</span>
              <MathText text={block.example.result} />
            </div>
          )}
        </div>
      )}

      {block.note && (
        <div className="kiseki-casio-note">
          <MathText text={block.note} />
        </div>
      )}
    </div>
  );
};
