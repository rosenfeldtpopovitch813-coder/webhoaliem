import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit3, Check, X, PenLine } from 'lucide-react';
import type { NotesPadBlock } from '../../types/book';
import { storage, type PersonalNote } from '../../utils/storage';
import { MathText } from './MathText';

const QUICK_SNIPPETS = [
  { label: 'Phân số', code: '$\\frac{a}{b}$' },
  { label: 'Căn bậc 2', code: '$\\sqrt{x}$' },
  { label: 'Tích phân', code: '$$\\int_a^b f(x)\\,dx$$' },
  { label: 'Giới hạn', code: '$\\lim_{x \\to x_0} f(x)$' },
  { label: 'Vectơ', code: '$\\vec{u} = (a; b; c)$' },
  { label: 'Hệ PT', code: '$$\\begin{cases} a_1x + b_1y = c_1 \\\\ a_2x + b_2y = c_2 \\end{cases}$$' },
];

const NOTE_TAGS = ['Giải tích', 'Lượng giác', 'Oxyz', 'Hình không gian', 'Xác suất', 'Casio', 'Ghi chú'];

export interface NotesPadProps {
  block: NotesPadBlock;
  onNotesChange?: (count: number) => void;
}

export const NotesPad: React.FC<NotesPadProps> = ({ block, onNotesChange }) => {
  const [notes, setNotes] = useState<PersonalNote[]>(() => storage.getNotes());
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tag, setTag] = useState('Ghi chú');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showComposer, setShowComposer] = useState(true);

  useEffect(() => {
    storage.setNotes(notes);
    onNotesChange?.(notes.length);
  }, [notes, onNotesChange]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanContent = content.trim();
    if (!cleanContent) return;

    const cleanTitle = title.trim() || 'Công thức tự ghi';
    if (editingId) {
      setNotes((prev) =>
        prev.map((n) =>
          n.id === editingId
            ? { ...n, title: cleanTitle, content: cleanContent, tag, updatedAt: Date.now() }
            : n
        )
      );
      setEditingId(null);
    } else {
      const next: PersonalNote = {
        id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: cleanTitle,
        content: cleanContent,
        tag,
        updatedAt: Date.now(),
      };
      setNotes((prev) => [next, ...prev]);
    }
    setTitle('');
    setContent('');
  };

  const handleEdit = (note: PersonalNote) => {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setTag(note.tag);
    setShowComposer(true);
  };

  const handleDelete = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setTitle('');
      setContent('');
    }
  };

  const insertSnippet = (code: string) => {
    setContent((prev) => (prev ? `${prev} ${code}` : code));
  };

  return (
    <div className="kiseki-notes-pad" onClick={(e) => e.stopPropagation()}>
      <div className="kiseki-notes-head">
        <div>
          <h3 className="kiseki-notes-title">
            <PenLine size={15} />
            <span>{block.title || 'Sổ tay ghi chú & công thức cá nhân'}</span>
          </h3>
          {block.subtitle && <p className="kiseki-notes-subtitle">{block.subtitle}</p>}
        </div>
        <button
          type="button"
          className="kiseki-notes-toggle-btn"
          onClick={() => setShowComposer((s) => !s)}
        >
          {showComposer ? <X size={13} /> : <Plus size={13} />}
          <span>{showComposer ? 'Thu gọn' : 'Thêm mới'}</span>
        </button>
      </div>

      {block.prompts && block.prompts.length > 0 && (
        <div className="kiseki-notes-prompts">
          {block.prompts.map((p, idx) => (
            <button
              key={idx}
              type="button"
              className="kiseki-notes-prompt-chip"
              onClick={() => {
                setShowComposer(true);
                setTitle(p);
              }}
            >
              + {p}
            </button>
          ))}
        </div>
      )}

      {showComposer && (
        <form className="kiseki-notes-composer" onSubmit={handleSave}>
          <div className="kiseki-notes-row">
            <input
              type="text"
              className="kiseki-notes-input"
              placeholder="Tiêu đề công thức hoặc ghi chú..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <select
              className="kiseki-notes-select"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              aria-label="Phân loại ghi chú"
            >
              {NOTE_TAGS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="kiseki-notes-snippets">
            <span className="kiseki-notes-snippets-label">Chèn KaTeX:</span>
            {QUICK_SNIPPETS.map((s) => (
              <button
                key={s.label}
                type="button"
                className="kiseki-notes-snippet-btn"
                onClick={() => insertSnippet(s.code)}
              >
                {s.label}
              </button>
            ))}
          </div>

          <textarea
            className="kiseki-notes-textarea"
            rows={2}
            placeholder={
              block.placeholder ||
              'Nhập công thức bằng $...$ hoặc $$...$$ (VD: $\\sin^2 x + \\cos^2 x = 1$). Tự động lưu cục bộ.'
            }
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />

          {content.trim() && (
            <div className="kiseki-notes-preview">
              <span className="kiseki-notes-preview-label">Xem trước</span>
              <div className="kiseki-notes-preview-body">
                <MathText text={content} />
              </div>
            </div>
          )}

          <div className="kiseki-notes-actions">
            {editingId && (
              <button
                type="button"
                className="kiseki-notes-cancel-btn"
                onClick={() => {
                  setEditingId(null);
                  setTitle('');
                  setContent('');
                }}
              >
                Hủy sửa
              </button>
            )}
            <button type="submit" className="kiseki-notes-save-btn" disabled={!content.trim()}>
              {editingId ? <Check size={13} /> : <Plus size={13} />}
              <span>{editingId ? 'Cập nhật' : 'Lưu ghi chú'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="kiseki-notes-list">
        {notes.length === 0 ? (
          <div className="kiseki-notes-empty">
            Chưa có công thức tự ghi nào. Lưu lại mẹo tính nhanh hoặc phần hay nhầm của riêng bạn.
          </div>
        ) : (
          notes.map((note) => (
            <article key={note.id} className="kiseki-note-card">
              <div className="kiseki-note-card-head">
                <div className="kiseki-note-card-title-wrap">
                  <span className="kiseki-note-tag">{note.tag}</span>
                  <h4 className="kiseki-note-card-title">{note.title}</h4>
                </div>
                <div className="kiseki-note-card-actions">
                  <button
                    type="button"
                    className="kiseki-note-icon-btn"
                    onClick={() => handleEdit(note)}
                    aria-label="Chỉnh sửa ghi chú"
                    title="Chỉnh sửa"
                  >
                    <Edit3 size={12} />
                  </button>
                  <button
                    type="button"
                    className="kiseki-note-icon-btn is-danger"
                    onClick={() => handleDelete(note.id)}
                    aria-label="Xóa ghi chú"
                    title="Xóa"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
              <div className="kiseki-note-card-body">
                <MathText text={note.content} />
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
};
