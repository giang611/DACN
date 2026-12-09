import { useEffect, useRef, useCallback, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Collaboration } from '@tiptap/extension-collaboration';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import Highlight from '@tiptap/extension-highlight';
import Color from '@tiptap/extension-color';
import { CustomTextStyle } from './FontExtensions';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import { Table } from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import { Eye, Minus, Plus, Search, X, Replace } from 'lucide-react';
import * as Y from 'yjs';
import Toolbar, {
  type PageMarginPreset,
  type PageOrientation,
  type PagePaperTint,
} from './Toolbar';

interface TipTapEditorProps {
  content: string;
  onUpdate: (content: string) => void;
  editable?: boolean;
  ydoc: Y.Doc | null;
  isSynced?: boolean;
  currentUser?: { id?: string; fullName?: string; email?: string } | null;
  onOpenHistory: () => void;
  onExportPdf: () => void;
  onCreateNew: () => void;
  onRenameDoc: () => void;
  onDeleteDoc: () => void;
}

export default function TipTapEditor({
  content,
  onUpdate,
  editable = true,
  ydoc,
  isSynced,
  onOpenHistory,
  onExportPdf,
  onCreateNew,
  onRenameDoc,
  onDeleteDoc,
}: TipTapEditorProps) {
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [zoom, setZoom] = useState(100);
  const [showRuler, setShowRuler] = useState(true);
  const [marginPreset, setMarginPreset] = useState<PageMarginPreset>('normal');
  const [orientation, setOrientation] = useState<PageOrientation>('portrait');
  const [lineSpacing, setLineSpacing] = useState(1.7);
  const [paperTint, setPaperTint] = useState<PagePaperTint>('white');

  // Floating Find & Replace (Ctrl+F) + Word Count Popover
  const [findOpen, setFindOpen] = useState(false);
  const [findQuery, setFindQuery] = useState('');
  const [replaceQuery, setReplaceQuery] = useState('');
  const [findFeedback, setFindFeedback] = useState<string | null>(null);
  const [statsOpen, setStatsOpen] = useState(false);

  const handleUpdate = useCallback(
    (html: string) => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      saveTimeoutRef.current = setTimeout(() => {
        onUpdate(html);
      }, 1500);
    },
    [onUpdate]
  );

  const editor = useEditor(
    {
      extensions: [
        StarterKit.configure({
          undoRedo: ydoc ? false : undefined,
          heading: { levels: [1, 2, 3] },
        }),
        ...(ydoc
          ? [
              Collaboration.configure({
                document: ydoc,
              }),
            ]
          : []),
        Underline,
        TextAlign.configure({
          types: ['heading', 'paragraph'],
        }),
        Highlight.configure({ multicolor: true }),
        CustomTextStyle,
        Color,
        Link.configure({
          openOnClick: false,
          HTMLAttributes: {
            class: 'editor-link',
          },
        }),
        Image.configure({
          HTMLAttributes: {
            class: 'editor-image',
          },
        }),
        Placeholder.configure({
          placeholder: 'Bắt đầu soạn thảo tài liệu của bạn tại đây...',
        }),
        Table.configure({
          resizable: true,
        }),
        TableRow,
        TableCell,
        TableHeader,
      ],
      content: ydoc ? undefined : content || '<p></p>',
      editable,
      onUpdate: ({ editor: ed }) => {
        handleUpdate(ed.getHTML());
      },
      editorProps: {
        attributes: {
          class: 'tiptap-editor-content',
        },
      },
    },
    [ydoc]
  );

  useEffect(() => {
    if (editor) {
      (window as any).tiptapEditor = editor;
    }
    return () => {
      (window as any).tiptapEditor = null;
    };
  }, [editor]);

  // Keyboard shortcuts: Ctrl+F (Find & Replace), Ctrl+S (Immediate Save)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setFindOpen(true);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (editor) {
          if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
          onUpdate(editor.getHTML());
        }
      }
      if (e.key === 'Escape' && findOpen) {
        setFindOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editor, onUpdate, findOpen]);

  useEffect(() => {
    if (editor && ydoc && isSynced) {
      const fragment = ydoc.getXmlFragment('default');
      if (fragment.length === 0 && editor.isEmpty) {
        const initial = content && content.trim() ? content : '<p></p>';
        editor.commands.setContent(initial, { emitUpdate: false });
      }
    }
  }, [editor, ydoc, isSynced, content]);

  useEffect(() => {
    if (editor) {
      editor.setEditable(editable);
    }
  }, [editable, editor]);

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  const handleReplaceAll = () => {
    if (!editor || !findQuery.trim()) return;
    const html = editor.getHTML();
    const escaped = findQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'gi');
    const matches = (editor.getText().match(regex) || []).length;
    if (matches === 0) {
      setFindFeedback('Không tìm thấy kết quả nào.');
      return;
    }
    // Replace only text outside HTML tags
    const updatedHtml = html.replace(/(<[^>]+>)|([^<]+)/g, (_m, tag, textPart) => {
      if (tag) return tag;
      return textPart.replace(regex, replaceQuery);
    });
    editor.commands.setContent(updatedHtml);
    setFindFeedback(`Đã thay thế ${matches} vị trí.`);
  };

  const text = editor?.getText() || '';
  const wordCount = text.trim() ? text.trim().split(/\s+/).filter(Boolean).length : 0;
  const charCount = text.length;
  const charNoSpaceCount = text.replace(/\s+/g, '').length;
  const paragraphCount = text.trim() ? text.split(/\n+/).filter((p) => p.trim()).length : 0;
  const readMinutes = Math.max(1, Math.ceil(wordCount / 200));

  const matchCount =
    findQuery.trim().length > 0
      ? (text.match(new RegExp(findQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')) || []).length
      : 0;

  const paperWidth = orientation === 'landscape' ? 1056 : 816;
  const inchMarks = orientation === 'landscape' ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : [1, 2, 3, 4, 5, 6, 7];

  return (
    <div className="wps24-editor-shell">
      {editable && (
        <Toolbar
          editor={editor}
          zoom={zoom}
          onZoomChange={setZoom}
          showRuler={showRuler}
          onToggleRuler={() => setShowRuler((prev) => !prev)}
          marginPreset={marginPreset}
          onMarginChange={setMarginPreset}
          orientation={orientation}
          onOrientationChange={setOrientation}
          lineSpacing={lineSpacing}
          onLineSpacingChange={setLineSpacing}
          paperTint={paperTint}
          onPaperTintChange={setPaperTint}
          onOpenHistory={onOpenHistory}
          onExportPdf={onExportPdf}
          onCreateNew={onCreateNew}
          onRenameDoc={onRenameDoc}
          onDeleteDoc={onDeleteDoc}
          onToggleFind={() => {
            setFindOpen((o) => !o);
            setFindFeedback(null);
          }}
          findOpen={findOpen}
        />
      )}

      {/* Main Center Workspace (Full width, no left outline sidebar) */}
      <div className="wps24-center-col" style={{ position: 'relative' }}>
        {/* Floating WPS Find & Replace Bar (Ctrl+F) */}
        {findOpen && (
          <div className="wps24-find-bar">
            <div className="find-row">
              <Search size={14} className="find-icon" />
              <input
                type="text"
                value={findQuery}
                onChange={(e) => {
                  setFindQuery(e.target.value);
                  setFindFeedback(null);
                }}
                placeholder="Tìm trong tài liệu..."
                autoFocus
              />
              {findQuery.trim() && (
                <span className="find-count">{matchCount} kết quả</span>
              )}
              <button
                type="button"
                className="find-close-btn"
                onClick={() => setFindOpen(false)}
                title="Đóng (Esc)"
              >
                <X size={14} />
              </button>
            </div>
            <div className="find-row">
              <Replace size={14} className="find-icon" />
              <input
                type="text"
                value={replaceQuery}
                onChange={(e) => setReplaceQuery(e.target.value)}
                placeholder="Thay thế bằng..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleReplaceAll();
                }}
              />
              <button
                type="button"
                className="find-replace-btn"
                onClick={handleReplaceAll}
                disabled={!findQuery.trim()}
              >
                Thay tất cả
              </button>
            </div>
            {findFeedback && <div className="find-feedback">{findFeedback}</div>}
          </div>
        )}

        {/* WPS Crisp Horizontal Ruler */}
        {showRuler && (
          <div className="wps24-ruler-bar">
            <div className="wps24-ruler-track" style={{ width: `${paperWidth}px` }}>
              <div className={`wps24-ruler-margin margin-${marginPreset}`} />
              <div className="wps24-ruler-scale">
                {inchMarks.map((inch) => (
                  <div key={inch} className="doc-ruler-inch">
                    <span className="r-tick r-sm" />
                    <span className="r-tick r-md" />
                    <span className="r-tick r-sm" />
                    <span className="r-tick r-half" />
                    <span className="r-tick r-sm" />
                    <span className="r-tick r-md" />
                    <span className="r-tick r-sm" />
                    <span className="r-num">{inch}</span>
                  </div>
                ))}
              </div>
              <div className={`wps24-ruler-margin margin-${marginPreset}`} />
            </div>
          </div>
        )}

        {/* Single-Scrollbar Spacious Paper Canvas */}
        <div className="wps24-canvas-scroll">
          <div
            className={`wps24-a4-paper orientation-${orientation} margin-${marginPreset} tint-${paperTint}`}
            style={{
              transform: zoom !== 100 ? `scale(${zoom / 100})` : undefined,
              transformOrigin: 'top center',
              ['--doc-line-height' as string]: lineSpacing,
            }}
          >
            <EditorContent editor={editor} />
          </div>
        </div>

        {/* Word Count Detailed Popover */}
        {statsOpen && (
          <div className="wps24-stats-popover">
            <div className="stats-pop-header">
              <span>Thống kê tài liệu</span>
              <button type="button" onClick={() => setStatsOpen(false)}>
                <X size={13} />
              </button>
            </div>
            <div className="stats-pop-row">
              <span>Số từ</span>
              <strong>{wordCount}</strong>
            </div>
            <div className="stats-pop-row">
              <span>Ký tự (có khoảng trắng)</span>
              <strong>{charCount}</strong>
            </div>
            <div className="stats-pop-row">
              <span>Ký tự (không khoảng trắng)</span>
              <strong>{charNoSpaceCount}</strong>
            </div>
            <div className="stats-pop-row">
              <span>Số đoạn văn</span>
              <strong>{paragraphCount}</strong>
            </div>
            <div className="stats-pop-row">
              <span>Thời gian đọc ước tính</span>
              <strong>~{readMinutes} phút</strong>
            </div>
          </div>
        )}

        {/* WPS Writer Bottom Status Bar */}
        <footer className="wps24-statusbar">
          <div className="wps24-status-left">
            <span>Trang 1 / 1</span>
            <span className="wps24-status-sep">|</span>
            <button
              type="button"
              className="wps24-status-clickable"
              onClick={() => setStatsOpen((s) => !s)}
              title="Nhấn để xem thống kê chi tiết"
            >
              {wordCount} từ · {charCount} ký tự
            </button>
            <span className="wps24-status-sep">|</span>
            <span>A4 {orientation === 'portrait' ? 'Dọc' : 'Ngang'}</span>
            <span className="wps24-status-sep">|</span>
            <span>Tiếng Việt</span>
          </div>

          <div className="wps24-status-right">
            <button
              type="button"
              className={`wps24-eyecare-toggle ${paperTint === 'eye-care' ? 'active' : ''}`}
              onClick={() => setPaperTint((t) => (t === 'eye-care' ? 'white' : 'eye-care'))}
              title="Bật/tắt chế độ bảo vệ mắt WPS"
            >
              <Eye size={13} />
              <span>Bảo vệ mắt</span>
            </button>
            <span className="wps24-status-sep">|</span>
            <div className="wps24-zoom-slider-wrap">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(50, z - 10))}
                title="Thu nhỏ"
              >
                <Minus size={11} />
              </button>
              <input
                type="range"
                min={50}
                max={180}
                step={5}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="wps24-zoom-range"
                title="Kéo để thu phóng"
              />
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(180, z + 10))}
                title="Phóng to"
              >
                <Plus size={11} />
              </button>
              <span className="wps24-zoom-pct">{zoom}%</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
