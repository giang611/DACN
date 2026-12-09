import { useState, useRef, useEffect } from 'react';
import type { Editor } from '@tiptap/react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Undo2,
  Redo2,
  Link as LinkIcon,
  Image as ImageIcon,
  Table as TableIcon,
  Highlighter,
  Quote,
  Code,
  Zap,
  Printer,
  RemoveFormatting,
  SeparatorHorizontal,
  Ruler,
  ChevronUp,
  ChevronDown,
  Maximize2,
  Eye,
  Calendar,
  Rows3,
  Columns3,
  Trash2,
  FileText,
  History,
  Download,
  FilePlus,
  Edit3,
  AlignVerticalSpaceAround,
  BookOpen,
  Search,
} from 'lucide-react';

export type PageMarginPreset = 'normal' | 'narrow' | 'wide';
export type PageOrientation = 'portrait' | 'landscape';
export type PagePaperTint = 'white' | 'cream' | 'eye-care';

interface ToolbarProps {
  editor: Editor | null;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  showRuler: boolean;
  onToggleRuler: () => void;
  marginPreset: PageMarginPreset;
  onMarginChange: (m: PageMarginPreset) => void;
  orientation: PageOrientation;
  onOrientationChange: (o: PageOrientation) => void;
  lineSpacing: number;
  onLineSpacingChange: (ls: number) => void;
  paperTint: PagePaperTint;
  onPaperTintChange: (t: PagePaperTint) => void;
  onOpenHistory: () => void;
  onExportPdf: () => void;
  onCreateNew: () => void;
  onRenameDoc: () => void;
  onDeleteDoc: () => void;
  onToggleFind: () => void;
  findOpen: boolean;
}

const FONT_SIZES = [9, 10, 11, 12, 13, 14, 16, 18, 20, 24, 28, 36];
const TEXT_COLOR_SWATCHES = ['#1e293b', '#dc2626', '#ea580c', '#16a34a', '#2563eb', '#7c3aed', '#64748b'];
const HIGHLIGHT_SWATCHES = ['#fef08a', '#bbf7d0', '#bfdbfe', '#fbcfe8', '#fed7aa'];

export default function Toolbar({
  editor,
  zoom,
  onZoomChange,
  showRuler,
  onToggleRuler,
  marginPreset,
  onMarginChange,
  orientation,
  onOrientationChange,
  lineSpacing,
  onLineSpacingChange,
  paperTint,
  onPaperTintChange,
  onOpenHistory,
  onExportPdf,
  onCreateNew,
  onRenameDoc,
  onDeleteDoc,
  onToggleFind,
  findOpen,
}: ToolbarProps) {
  const [activeTab, setActiveTab] = useState<'home' | 'insert' | 'layout' | 'view'>('home');
  const [ribbonCollapsed, setRibbonCollapsed] = useState(false);
  const [fileMenuOpen, setFileMenuOpen] = useState(false);
  const [colorPopover, setColorPopover] = useState<'text' | 'highlight' | null>(null);
  const [isAutoTyping, setIsAutoTyping] = useState(false);
  const [, setEditorTick] = useState(0);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fileMenuRef = useRef<HTMLDivElement>(null);
  const colorWrapRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!editor) return;
    const syncToolbar = () => setEditorTick((t) => t + 1);
    editor.on('selectionUpdate', syncToolbar);
    editor.on('transaction', syncToolbar);
    return () => {
      editor.off('selectionUpdate', syncToolbar);
      editor.off('transaction', syncToolbar);
    };
  }, [editor]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (fileMenuRef.current && !fileMenuRef.current.contains(e.target as Node)) {
        setFileMenuOpen(false);
      }
      if (colorWrapRef.current && !colorWrapRef.current.contains(e.target as Node)) {
        setColorPopover(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  if (!editor) return null;

  const toggleAutoType = () => {
    if (isAutoTyping) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setIsAutoTyping(false);
      return;
    }

    const textToType = ' [Cộng tác viên B đang soạn thảo đồng thời bằng thuật toán CRDT...] ';
    let i = 0;
    setIsAutoTyping(true);

    intervalRef.current = setInterval(() => {
      if (i < textToType.length && editor) {
        editor.commands.insertContent(textToType[i]);
        i++;
      } else {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setIsAutoTyping(false);
      }
    }, 240);
  };

  const addImage = () => {
    imageInputRef.current?.click();
  };

  const handleImageFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !editor) return;
    if (!file.type.startsWith('image/')) {
      alert('Vui lòng chọn tệp hình ảnh (PNG, JPG, WebP, GIF...).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const rawDataUrl = reader.result as string;
      const img = new window.Image();
      img.onload = () => {
        const maxWidth = 1100;
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
          const compressed = canvas.toDataURL(outputType, 0.85);
          editor.chain().focus().setImage({ src: compressed }).run();
        } else {
          editor.chain().focus().setImage({ src: rawDataUrl }).run();
        }
      };
      img.onerror = () => {
        editor.chain().focus().setImage({ src: rawDataUrl }).run();
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  };

  const addLink = () => {
    const previousUrl = editor.getAttributes('link').href;
    const url = window.prompt('Nhập địa chỉ liên kết (URL):', previousUrl);
    if (url === null) return;
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  const addTable = () => {
    editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
  };

  const insertDateTime = () => {
    const now = new Date().toLocaleDateString('vi-VN', {
      weekday: 'long',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
    editor.chain().focus().insertContent(now).run();
  };

  const activeTextStyle = editor.getAttributes('textStyle');
  const selectedFont = activeTextStyle.fontFamily || "'Inter', sans-serif";
  const fontSize = activeTextStyle.fontSize
    ? parseInt(String(activeTextStyle.fontSize), 10) || 11
    : 11;

  const changeFont = (fontFamily: string) => {
    editor.chain().focus().setMark('textStyle', { fontFamily }).run();
  };

  const applyFontSize = (size: number) => {
    const clamped = Math.max(8, Math.min(72, size));
    editor.chain().focus().setMark('textStyle', { fontSize: `${clamped}pt` }).run();
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      document.documentElement.requestFullscreen();
    }
  };

  const handleSelectTab = (tab: 'home' | 'insert' | 'layout' | 'view') => {
    setActiveTab(tab);
    if (ribbonCollapsed) setRibbonCollapsed(false);
  };

  const inTable = editor.isActive('table');

  return (
    <div className="wps24-ribbon">
      {/* Hidden local image file picker */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleImageFileSelected}
      />
      {/* Row 1: WPS Ribbon Menu Strip (4 clean tabs) */}
      <div className="wps24-tabbar">
        <div className="wps24-tabbar-left">
          <div className="wps24-file-wrap" ref={fileMenuRef}>
            <button
              type="button"
              className={`wps24-file-btn ${fileMenuOpen ? 'open' : ''}`}
              onClick={() => setFileMenuOpen((v) => !v)}
            >
              <span>Tệp</span>
              <ChevronDown size={13} />
            </button>

            {fileMenuOpen && (
              <div className="wps24-file-menu">
                <button
                  type="button"
                  className="wps24-menu-row"
                  onClick={() => {
                    setFileMenuOpen(false);
                    onCreateNew();
                  }}
                >
                  <FilePlus size={15} />
                  <span>Tài liệu mới</span>
                </button>
                <button
                  type="button"
                  className="wps24-menu-row"
                  onClick={() => {
                    setFileMenuOpen(false);
                    onRenameDoc();
                  }}
                >
                  <Edit3 size={15} />
                  <span>Đổi tên tài liệu</span>
                </button>
                <div className="wps24-menu-sep" />
                <button
                  type="button"
                  className="wps24-menu-row"
                  onClick={() => {
                    setFileMenuOpen(false);
                    onExportPdf();
                  }}
                >
                  <Download size={15} />
                  <span>Xuất sang PDF (.pdf)</span>
                </button>
                <button
                  type="button"
                  className="wps24-menu-row"
                  onClick={() => {
                    setFileMenuOpen(false);
                    window.print();
                  }}
                >
                  <Printer size={15} />
                  <span>In tài liệu (Ctrl+P)</span>
                </button>
                <div className="wps24-menu-sep" />
                <button
                  type="button"
                  className="wps24-menu-row"
                  onClick={() => {
                    setFileMenuOpen(false);
                    onOpenHistory();
                  }}
                >
                  <History size={15} />
                  <span>Lịch sử phiên bản</span>
                </button>
                <div className="wps24-menu-sep" />
                <button
                  type="button"
                  className="wps24-menu-row danger"
                  onClick={() => {
                    setFileMenuOpen(false);
                    onDeleteDoc();
                  }}
                >
                  <Trash2 size={15} />
                  <span>Xóa tài liệu</span>
                </button>
              </div>
            )}
          </div>

          <div className="wps24-tabs">
            {(
              [
                ['home', 'Trang chủ'],
                ['insert', 'Chèn'],
                ['layout', 'Bố cục trang'],
                ['view', 'Xem'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`wps24-tab ${activeTab === key && !ribbonCollapsed ? 'active' : ''}`}
                onClick={() => handleSelectTab(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="wps24-tabbar-right">
          <button
            type="button"
            className={`wps24-demo-chip ${isAutoTyping ? 'active' : ''}`}
            onClick={toggleAutoType}
            title="Mô phỏng 2 người cùng soạn thảo trực tiếp (CRDT)"
          >
            <Zap size={13} className={isAutoTyping ? 'spin' : ''} />
            <span>{isAutoTyping ? 'Đang gõ CRDT...' : 'Demo gõ song song'}</span>
          </button>

          <button
            type="button"
            className="wps24-collapse-btn"
            onClick={() => setRibbonCollapsed((c) => !c)}
            title={ribbonCollapsed ? 'Mở rộng thanh công cụ' : 'Thu gọn thanh công cụ'}
          >
            {ribbonCollapsed ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
          </button>
        </div>
      </div>

      {/* Row 2: Rich WPS Command Tray */}
      {!ribbonCollapsed && (
        <div className="wps24-panel">
          {/* ============ TAB 1: TRANG CHỦ ============ */}
          {activeTab === 'home' && (
            <>
              <div className="wps24-group">
                <div className="wps24-group-row">
                  <button
                    type="button"
                    className="wps24-big-btn"
                    onClick={() => editor.chain().focus().undo().run()}
                    disabled={!editor.can().undo()}
                    title="Hoàn tác (Ctrl+Z)"
                  >
                    <Undo2 size={18} />
                    <span>Hoàn tác</span>
                  </button>
                  <button
                    type="button"
                    className="wps24-big-btn"
                    onClick={() => editor.chain().focus().redo().run()}
                    disabled={!editor.can().redo()}
                    title="Làm lại (Ctrl+Y)"
                  >
                    <Redo2 size={18} />
                    <span>Làm lại</span>
                  </button>
                </div>
              </div>

              <div className="wps24-sep" />

              {/* Phông chữ 2 tầng */}
              <div className="wps24-group wps24-stack-group" ref={colorWrapRef}>
                <div className="wps24-mini-row">
                  <select
                    value={selectedFont}
                    onChange={(e) => changeFont(e.target.value)}
                    className="wps24-select wps24-font-sel"
                    title="Phông chữ"
                  >
                    <option value="'Inter', sans-serif">Inter</option>
                    <option value="'Times New Roman', serif">Times New Roman</option>
                    <option value="Arial, sans-serif">Arial</option>
                    <option value="Roboto, sans-serif">Roboto</option>
                    <option value="Georgia, serif">Georgia</option>
                    <option value="'JetBrains Mono', monospace">JetBrains Mono</option>
                  </select>

                  <select
                    value={fontSize}
                    onChange={(e) => applyFontSize(Number(e.target.value))}
                    className="wps24-select wps24-size-sel"
                    title="Cỡ chữ (pt)"
                  >
                    {FONT_SIZES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    className="wps24-sm-btn wps24-bump-btn"
                    onClick={() => applyFontSize(fontSize + 1)}
                    title="Tăng cỡ chữ"
                  >
                    A<sup>+</sup>
                  </button>
                  <button
                    type="button"
                    className="wps24-sm-btn wps24-bump-btn"
                    onClick={() => applyFontSize(fontSize - 1)}
                    title="Giảm cỡ chữ"
                  >
                    A<sup>-</sup>
                  </button>
                </div>

                <div className="wps24-mini-row">
                  <button
                    type="button"
                    className={`wps24-sm-btn ${editor.isActive('bold') ? 'active' : ''}`}
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    title="In đậm (Ctrl+B)"
                  >
                    <Bold size={14} />
                  </button>
                  <button
                    type="button"
                    className={`wps24-sm-btn ${editor.isActive('italic') ? 'active' : ''}`}
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    title="In nghiêng (Ctrl+I)"
                  >
                    <Italic size={14} />
                  </button>
                  <button
                    type="button"
                    className={`wps24-sm-btn ${editor.isActive('underline') ? 'active' : ''}`}
                    onClick={() => editor.chain().focus().toggleUnderline().run()}
                    title="Gạch chân (Ctrl+U)"
                  >
                    <Underline size={14} />
                  </button>
                  <button
                    type="button"
                    className={`wps24-sm-btn ${editor.isActive('strike') ? 'active' : ''}`}
                    onClick={() => editor.chain().focus().toggleStrike().run()}
                    title="Gạch ngang"
                  >
                    <Strikethrough size={14} />
                  </button>

                  <div className="wps24-mini-sep" />

                  <div className="wps24-color-wrap">
                    <button
                      type="button"
                      className="wps24-sm-btn wps24-color-trigger"
                      onClick={() => setColorPopover(colorPopover === 'text' ? null : 'text')}
                      title="Màu chữ"
                    >
                      <span className="wps24-letter-a">A</span>
                      <span
                        className="wps24-color-bar"
                        style={{ background: editor.getAttributes('textStyle').color || '#1e293b' }}
                      />
                    </button>
                    {colorPopover === 'text' && (
                      <div className="wps24-color-popover">
                        <div className="swatch-row">
                          {TEXT_COLOR_SWATCHES.map((c) => (
                            <button
                              key={c}
                              type="button"
                              className="swatch-dot"
                              style={{ background: c }}
                              onClick={() => {
                                editor.chain().focus().setColor(c).run();
                                setColorPopover(null);
                              }}
                            />
                          ))}
                        </div>
                        <label className="custom-color-link">
                          <span>Màu tùy chỉnh...</span>
                          <input
                            type="color"
                            onChange={(e) => {
                              editor.chain().focus().setColor(e.target.value).run();
                            }}
                          />
                        </label>
                      </div>
                    )}
                  </div>

                  <div className="wps24-color-wrap">
                    <button
                      type="button"
                      className="wps24-sm-btn wps24-color-trigger"
                      onClick={() => setColorPopover(colorPopover === 'highlight' ? null : 'highlight')}
                      title="Màu tô sáng"
                    >
                      <Highlighter size={13} />
                      <span
                        className="wps24-color-bar"
                        style={{ background: editor.getAttributes('highlight').color || '#fef08a' }}
                      />
                    </button>
                    {colorPopover === 'highlight' && (
                      <div className="wps24-color-popover">
                        <div className="swatch-row">
                          {HIGHLIGHT_SWATCHES.map((c) => (
                            <button
                              key={c}
                              type="button"
                              className="swatch-dot"
                              style={{ background: c }}
                              onClick={() => {
                                editor.chain().focus().toggleHighlight({ color: c }).run();
                                setColorPopover(null);
                              }}
                            />
                          ))}
                        </div>
                        <button
                          type="button"
                          className="clear-swatch-btn"
                          onClick={() => {
                            editor.chain().focus().unsetHighlight().run();
                            setColorPopover(null);
                          }}
                        >
                          Bỏ tô sáng
                        </button>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    className="wps24-sm-btn"
                    onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
                    title="Xóa định dạng"
                  >
                    <RemoveFormatting size={14} />
                  </button>
                </div>
              </div>

              <div className="wps24-sep" />

              {/* Đoạn văn 2 tầng */}
              <div className="wps24-group wps24-stack-group">
                <div className="wps24-mini-row">
                  <button
                    type="button"
                    className={`wps24-sm-btn ${editor.isActive('bulletList') ? 'active' : ''}`}
                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                    title="Danh sách chấm"
                  >
                    <List size={14} />
                  </button>
                  <button
                    type="button"
                    className={`wps24-sm-btn ${editor.isActive('orderedList') ? 'active' : ''}`}
                    onClick={() => editor.chain().focus().toggleOrderedList().run()}
                    title="Danh sách đánh số"
                  >
                    <ListOrdered size={14} />
                  </button>
                  <div className="wps24-mini-sep" />
                  <button
                    type="button"
                    className={`wps24-sm-btn ${editor.isActive('blockquote') ? 'active' : ''}`}
                    onClick={() => editor.chain().focus().toggleBlockquote().run()}
                    title="Trích dẫn"
                  >
                    <Quote size={14} />
                  </button>
                  <div className="wps24-spacing-wrap" title="Giãn dòng">
                    <AlignVerticalSpaceAround size={13} />
                    <select
                      value={lineSpacing}
                      onChange={(e) => onLineSpacingChange(Number(e.target.value))}
                      className="wps24-inline-sel"
                    >
                      <option value={1.15}>1.15</option>
                      <option value={1.5}>1.5</option>
                      <option value={1.75}>1.75</option>
                      <option value={2}>2.0</option>
                    </select>
                  </div>
                </div>

                <div className="wps24-mini-row">
                  <button
                    type="button"
                    className={`wps24-sm-btn ${editor.isActive({ textAlign: 'left' }) ? 'active' : ''}`}
                    onClick={() => editor.chain().focus().setTextAlign('left').run()}
                    title="Căn trái"
                  >
                    <AlignLeft size={14} />
                  </button>
                  <button
                    type="button"
                    className={`wps24-sm-btn ${editor.isActive({ textAlign: 'center' }) ? 'active' : ''}`}
                    onClick={() => editor.chain().focus().setTextAlign('center').run()}
                    title="Căn giữa"
                  >
                    <AlignCenter size={14} />
                  </button>
                  <button
                    type="button"
                    className={`wps24-sm-btn ${editor.isActive({ textAlign: 'right' }) ? 'active' : ''}`}
                    onClick={() => editor.chain().focus().setTextAlign('right').run()}
                    title="Căn phải"
                  >
                    <AlignRight size={14} />
                  </button>
                  <button
                    type="button"
                    className={`wps24-sm-btn ${editor.isActive({ textAlign: 'justify' }) ? 'active' : ''}`}
                    onClick={() => editor.chain().focus().setTextAlign('justify').run()}
                    title="Căn đều"
                  >
                    <AlignJustify size={14} />
                  </button>
                </div>
              </div>

              <div className="wps24-sep" />

              {/* Thư viện Kiểu nhanh WPS */}
              <div className="wps24-styles-gallery">
                <button
                  type="button"
                  className={`wps24-style-card ${!editor.isActive('heading') ? 'active' : ''}`}
                  onClick={() => editor.chain().focus().setParagraph().run()}
                >
                  <span className="style-sample sample-normal">AaBbCc</span>
                  <span className="style-caption">Văn bản</span>
                </button>
                <button
                  type="button"
                  className={`wps24-style-card ${editor.isActive('heading', { level: 1 }) ? 'active' : ''}`}
                  onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                >
                  <span className="style-sample sample-h1">AaBb</span>
                  <span className="style-caption">Tiêu đề 1</span>
                </button>
                <button
                  type="button"
                  className={`wps24-style-card ${editor.isActive('heading', { level: 2 }) ? 'active' : ''}`}
                  onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                >
                  <span className="style-sample sample-h2">AaBb</span>
                  <span className="style-caption">Tiêu đề 2</span>
                </button>
                <button
                  type="button"
                  className={`wps24-style-card ${editor.isActive('heading', { level: 3 }) ? 'active' : ''}`}
                  onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                >
                  <span className="style-sample sample-h3">AaBb</span>
                  <span className="style-caption">Tiêu đề 3</span>
                </button>
              </div>

              <div className="wps24-sep" />

              {/* Tìm & Thay thế (Ctrl+F) */}
              <div className="wps24-group">
                <button
                  type="button"
                  className={`wps24-big-btn ${findOpen ? 'active' : ''}`}
                  onClick={onToggleFind}
                  title="Tìm và thay thế (Ctrl+F)"
                >
                  <Search size={18} />
                  <span>Tìm &amp; Thay</span>
                </button>
              </div>
            </>
          )}

          {/* ============ TAB 2: CHÈN ============ */}
          {activeTab === 'insert' && (
            <>
              <div className="wps24-group">
                <div className="wps24-group-row">
                  <button type="button" className="wps24-big-btn" onClick={addTable}>
                    <TableIcon size={18} />
                    <span>Bảng 3×3</span>
                  </button>
                  {inTable && (
                    <>
                      <button
                        type="button"
                        className="wps24-big-btn"
                        onClick={() => editor.chain().focus().addRowAfter().run()}
                      >
                        <Rows3 size={18} />
                        <span>Thêm dòng</span>
                      </button>
                      <button
                        type="button"
                        className="wps24-big-btn"
                        onClick={() => editor.chain().focus().addColumnAfter().run()}
                      >
                        <Columns3 size={18} />
                        <span>Thêm cột</span>
                      </button>
                      <button
                        type="button"
                        className="wps24-big-btn danger"
                        onClick={() => editor.chain().focus().deleteTable().run()}
                      >
                        <Trash2 size={18} />
                        <span>Xóa bảng</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="wps24-sep" />

              <div className="wps24-group">
                <div className="wps24-group-row">
                  <button type="button" className="wps24-big-btn" onClick={addImage}>
                    <ImageIcon size={18} />
                    <span>Hình ảnh</span>
                  </button>
                  <button
                    type="button"
                    className={`wps24-big-btn ${editor.isActive('link') ? 'active' : ''}`}
                    onClick={addLink}
                  >
                    <LinkIcon size={18} />
                    <span>Liên kết</span>
                  </button>
                  <button
                    type="button"
                    className="wps24-big-btn"
                    onClick={() => editor.chain().focus().setHorizontalRule().run()}
                  >
                    <SeparatorHorizontal size={18} />
                    <span>Kẻ ngang</span>
                  </button>
                </div>
              </div>

              <div className="wps24-sep" />

              <div className="wps24-group">
                <div className="wps24-group-row">
                  <button
                    type="button"
                    className={`wps24-big-btn ${editor.isActive('blockquote') ? 'active' : ''}`}
                    onClick={() => editor.chain().focus().toggleBlockquote().run()}
                  >
                    <Quote size={18} />
                    <span>Trích dẫn</span>
                  </button>
                  <button
                    type="button"
                    className={`wps24-big-btn ${editor.isActive('codeBlock') ? 'active' : ''}`}
                    onClick={() => editor.chain().focus().toggleCodeBlock().run()}
                  >
                    <Code size={18} />
                    <span>Khối Code</span>
                  </button>
                  <button type="button" className="wps24-big-btn" onClick={insertDateTime}>
                    <Calendar size={18} />
                    <span>Ngày giờ</span>
                  </button>
                </div>
              </div>
            </>
          )}

          {/* ============ TAB 3: BỐ CỤC TRANG ============ */}
          {activeTab === 'layout' && (
            <>
              <div className="wps24-group">
                <div className="wps24-group-row">
                  <button
                    type="button"
                    className={`wps24-big-btn ${marginPreset === 'normal' ? 'active' : ''}`}
                    onClick={() => onMarginChange('normal')}
                  >
                    <FileText size={18} />
                    <span>Lề chuẩn</span>
                  </button>
                  <button
                    type="button"
                    className={`wps24-big-btn ${marginPreset === 'narrow' ? 'active' : ''}`}
                    onClick={() => onMarginChange('narrow')}
                  >
                    <FileText size={18} />
                    <span>Lề hẹp</span>
                  </button>
                  <button
                    type="button"
                    className={`wps24-big-btn ${marginPreset === 'wide' ? 'active' : ''}`}
                    onClick={() => onMarginChange('wide')}
                  >
                    <FileText size={18} />
                    <span>Lề rộng</span>
                  </button>
                </div>
              </div>

              <div className="wps24-sep" />

              <div className="wps24-group">
                <div className="wps24-group-row">
                  <button
                    type="button"
                    className={`wps24-big-btn ${orientation === 'portrait' ? 'active' : ''}`}
                    onClick={() => onOrientationChange('portrait')}
                  >
                    <BookOpen size={18} />
                    <span>Khổ dọc</span>
                  </button>
                  <button
                    type="button"
                    className={`wps24-big-btn ${orientation === 'landscape' ? 'active' : ''}`}
                    onClick={() => onOrientationChange('landscape')}
                  >
                    <BookOpen size={18} style={{ transform: 'rotate(90deg)' }} />
                    <span>Khổ ngang</span>
                  </button>
                </div>
              </div>

              <div className="wps24-sep" />

              <div className="wps24-group">
                <div className="wps24-group-row">
                  <button
                    type="button"
                    className={`wps24-big-btn ${paperTint === 'white' ? 'active' : ''}`}
                    onClick={() => onPaperTintChange('white')}
                  >
                    <span className="tint-swatch tint-white" />
                    <span>Giấy trắng</span>
                  </button>
                  <button
                    type="button"
                    className={`wps24-big-btn ${paperTint === 'cream' ? 'active' : ''}`}
                    onClick={() => onPaperTintChange('cream')}
                  >
                    <span className="tint-swatch tint-cream" />
                    <span>Giấy kem</span>
                  </button>
                  <button
                    type="button"
                    className={`wps24-big-btn ${paperTint === 'eye-care' ? 'active' : ''}`}
                    onClick={() => onPaperTintChange('eye-care')}
                    title="Chế độ bảo vệ mắt WPS Office"
                  >
                    <span className="tint-swatch tint-eyecare" />
                    <span>Bảo vệ mắt</span>
                  </button>
                </div>
              </div>
            </>
          )}

          {/* ============ TAB 4: XEM ============ */}
          {activeTab === 'view' && (
            <>
              <div className="wps24-group">
                <div className="wps24-group-row">
                  <button
                    type="button"
                    className={`wps24-big-btn ${showRuler ? 'active' : ''}`}
                    onClick={onToggleRuler}
                  >
                    <Ruler size={18} />
                    <span>Thước kẻ</span>
                  </button>
                  <button type="button" className="wps24-big-btn" onClick={toggleFullscreen}>
                    <Maximize2 size={18} />
                    <span>Toàn màn hình</span>
                  </button>
                  <button
                    type="button"
                    className={`wps24-big-btn ${paperTint === 'eye-care' ? 'active' : ''}`}
                    onClick={() => onPaperTintChange(paperTint === 'eye-care' ? 'white' : 'eye-care')}
                  >
                    <Eye size={18} />
                    <span>Bảo vệ mắt</span>
                  </button>
                </div>
              </div>

              <div className="wps24-sep" />

              <div className="wps24-group">
                <div className="wps24-group-row">
                  {[75, 90, 100, 125, 150].map((z) => (
                    <button
                      key={z}
                      type="button"
                      className={`wps24-big-btn ${zoom === z ? 'active' : ''}`}
                      onClick={() => onZoomChange(z)}
                    >
                      <span className="zoom-num-big">{z}%</span>
                      <span>Thu phóng</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
