import { ListTree, PanelLeftClose, PanelLeftOpen, FileText } from 'lucide-react';

export interface OutlineHeading {
  id: string;
  level: number;
  text: string;
  pos: number;
}

interface OutlineSidebarProps {
  headings: OutlineHeading[];
  activeId: string | null;
  isOpen: boolean;
  onToggle: () => void;
  onSelectHeading: (heading: OutlineHeading) => void;
}

export default function OutlineSidebar({
  headings,
  activeId,
  isOpen,
  onToggle,
  onSelectHeading,
}: OutlineSidebarProps) {
  if (!isOpen) {
    return (
      <div className="outline-collapsed-rail">
        <button
          type="button"
          className="outline-expand-btn"
          onClick={onToggle}
          title="Mở mục lục tài liệu"
        >
          <PanelLeftOpen size={18} />
        </button>
      </div>
    );
  }

  return (
    <aside className="outline-sidebar" aria-label="Mục lục tài liệu">
      <div className="outline-header">
        <div className="outline-header-title">
          <ListTree size={16} />
          <span>Mục lục</span>
        </div>
        <button
          type="button"
          className="outline-close-btn"
          onClick={onToggle}
          title="Thu gọn mục lục"
        >
          <PanelLeftClose size={16} />
        </button>
      </div>

      <div className="outline-body">
        {headings.length === 0 ? (
          <div className="outline-empty">
            <FileText size={26} strokeWidth={1.4} />
            <p>Các tiêu đề (Heading 1, 2, 3) bạn thêm vào tài liệu sẽ tự động hiển thị tại đây để điều hướng nhanh.</p>
          </div>
        ) : (
          <nav className="outline-list">
            {headings.map((h) => (
              <button
                key={h.id}
                type="button"
                className={`outline-item level-${h.level} ${activeId === h.id ? 'active' : ''}`}
                onClick={() => onSelectHeading(h)}
                title={h.text}
              >
                <span className="outline-item-text">{h.text}</span>
              </button>
            ))}
          </nav>
        )}
      </div>
    </aside>
  );
}

