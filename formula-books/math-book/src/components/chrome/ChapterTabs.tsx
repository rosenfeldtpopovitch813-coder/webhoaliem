import React from 'react';
import type { ChapterId } from '../../types/book';
import { RESOLVED_CHAPTERS } from '../../data';

export interface ChapterTabsProps {
  activeChapterId: ChapterId | null;
  onSelectChapter: (startPage: number) => void;
  variant: 'rail' | 'strip';
}

export const ChapterTabs: React.FC<ChapterTabsProps> = React.memo(
  ({ activeChapterId, onSelectChapter, variant }) => {
    return (
      <nav
        className={`kiseki-chapter-tabs is-${variant} chapter-tabs`}
        aria-label="Thẻ mục lục chương"
      >
        {RESOLVED_CHAPTERS.map((ch) => {
          const isActive = activeChapterId === ch.id;
          return (
            <button
              key={ch.id}
              type="button"
              data-chapter={ch.id}
              className={`kiseki-chapter-tab chapter-tab ${isActive ? 'is-active active' : ''}`}
              style={{ '--tab-accent': ch.accentHex } as React.CSSProperties}
              onClick={() => onSelectChapter(ch.startPage)}
              aria-current={isActive ? 'page' : undefined}
              title={`${ch.title} (tr. ${ch.startPage}${
                ch.endPage > ch.startPage ? `–${ch.endPage}` : ''
              })`}
            >
              <span className="kiseki-tab-swatch" aria-hidden="true" />
              <span className="kiseki-tab-label">{ch.shortLabel}</span>
              {variant === 'rail' && (
                <span className="kiseki-tab-tooltip" role="tooltip">
                  <strong>{ch.title}</strong>
                  <span>
                    Trang {ch.startPage}
                    {ch.endPage > ch.startPage ? `–${ch.endPage}` : ''}
                  </span>
                </span>
              )}
            </button>
          );
        })}
      </nav>
    );
  }
);

ChapterTabs.displayName = 'ChapterTabs';
