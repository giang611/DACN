import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  FileText,
  MoreVertical,
  Trash2,
  Edit3,
  Share2,
  Clock,
  Menu,
  X,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useDocumentStore } from '../store/documentStore';
import FolderTree from '../components/Sidebar/FolderTree';
import ShareDialog from '../components/ShareDialog';
import UserMenu from '../components/UserMenu';
import { GoogleDocsLogo } from '../components/GoogleDocsLogo';
import type { Document } from '../types';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const {
    documents,
    fetchDocuments,
    fetchFolders,
    createDocument,
    deleteDocument,
    updateDocument,
    isLoading,
  } = useDocumentStore();

  const [search, setSearch] = useState('');
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; doc: Document } | null>(null);
  const [renameDoc, setRenameDoc] = useState<Document | null>(null);
  const [renameTitle, setRenameTitle] = useState('');
  const [shareDoc, setShareDoc] = useState<Document | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const contextMenuRef = useRef<HTMLDivElement>(null);
  const renameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchDocuments(selectedFolderId, search || undefined);
    fetchFolders();
  }, [fetchDocuments, fetchFolders, selectedFolderId, search]);

  useEffect(() => {
    const handleClick = () => setContextMenu(null);
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  useEffect(() => {
    if (renameDoc && renameInputRef.current) {
      renameInputRef.current.focus();
      renameInputRef.current.select();
    }
  }, [renameDoc]);

  const handleNewDocument = async () => {
    try {
      const doc = await createDocument('Tài liệu không có tiêu đề', selectedFolderId);
      navigate(`/document/${doc.id}`);
    } catch {
      // error handled in store
    }
  };

  const handleContextMenu = useCallback((e: React.MouseEvent, doc: Document) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({ x: e.clientX, y: e.clientY, doc });
  }, []);

  const handleRename = () => {
    if (!contextMenu) return;
    setRenameDoc(contextMenu.doc);
    setRenameTitle(contextMenu.doc.title);
    setContextMenu(null);
  };

  const handleRenameSubmit = async () => {
    if (!renameDoc || !renameTitle.trim()) return;
    try {
      await updateDocument(renameDoc.id, { title: renameTitle.trim() });
    } catch {
      // error
    }
    setRenameDoc(null);
    setRenameTitle('');
  };

  const handleDelete = async () => {
    if (!contextMenu) return;
    const doc = contextMenu.doc;
    setContextMenu(null);
    if (window.confirm(`Xóa tài liệu "${doc.title}"? Hành động này không thể hoàn tác.`)) {
      try {
        await deleteDocument(doc.id);
      } catch {
        // error
      }
    }
  };

  const handleShare = () => {
    if (!contextMenu) return;
    setShareDoc(contextMenu.doc);
    setContextMenu(null);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Vừa xong';
    if (minutes < 60) return `${minutes} phút trước`;
    if (hours < 24) return `${hours} giờ trước`;
    if (days < 7) return `${days} ngày trước`;
    return date.toLocaleDateString('vi-VN');
  };

  const getInitials = (name?: string) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="studio-dashboard">
      {/* Top Navbar */}
      <header className="studio-navbar">
        <div className="studio-navbar-left">
          <button
            type="button"
            className="studio-icon-btn"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            title="Ẩn / hiện thanh thư mục"
          >
            <Menu size={20} />
          </button>
          <div
            className="studio-brand"
            onClick={() => {
              setSelectedFolderId(null);
              setSearch('');
            }}
          >
            <GoogleDocsLogo size={32} />
            <span className="studio-brand-name">Google Docs</span>
          </div>
        </div>

        <div className="studio-navbar-center">
          <div className="studio-search-box">
            <Search size={16} className="studio-search-icon" />
            <input
              type="text"
              placeholder="Tìm kiếm tài liệu..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setSearch('')}
                title="Xóa tìm kiếm"
              >
                <X size={15} />
              </button>
            )}
          </div>
        </div>

        <div className="studio-navbar-right">
          <button type="button" className="studio-create-btn" onClick={handleNewDocument}>
            <Plus size={16} />
            <span>Tạo tài liệu</span>
          </button>
          <UserMenu />
        </div>
      </header>

      <div className="studio-body">
        {/* Persistent Collapsible Folder Sidebar (like original, refined) */}
        <aside className={`studio-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
          <FolderTree
            selectedFolderId={selectedFolderId}
            onSelectFolder={setSelectedFolderId}
          />
        </aside>

        {/* Main Card Grid */}
        <main className="studio-main">
          <div className="studio-main-header">
            <div>
              <h2>
                {selectedFolderId
                  ? 'Tài liệu trong thư mục'
                  : search
                  ? `Kết quả tìm kiếm "${search}"`
                  : 'Tất cả tài liệu'}
              </h2>
              <span className="studio-doc-count">{documents.length} tài liệu</span>
            </div>
            {selectedFolderId && (
              <button
                type="button"
                className="studio-reset-btn"
                onClick={() => setSelectedFolderId(null)}
              >
                Xem tất cả
              </button>
            )}
          </div>

          {isLoading ? (
            <div className="dashboard-loading">
              <div className="loading-spinner" />
              <p>Đang tải tài liệu...</p>
            </div>
          ) : documents.length === 0 ? (
            <div className="dashboard-empty">
              <FileText size={54} strokeWidth={1.2} />
              <h3>Chưa có tài liệu nào</h3>
              <p>Nhấn nút tạo tài liệu mới để bắt đầu soạn thảo</p>
              <button type="button" className="studio-create-btn" onClick={handleNewDocument}>
                <Plus size={16} />
                <span>Tạo tài liệu mới</span>
              </button>
            </div>
          ) : (
            <div className="studio-doc-grid">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className={`studio-doc-card ${renameDoc?.id === doc.id ? 'renaming' : ''}`}
                  onClick={() => renameDoc?.id !== doc.id && navigate(`/document/${doc.id}`)}
                  onContextMenu={(e) => handleContextMenu(e, doc)}
                >
                  <div className="studio-card-preview">
                    <div className="studio-mini-page">
                      <span className="mp-line mp-head" />
                      <span className="mp-line mp-full" />
                      <span className="mp-line mp-full" />
                      <span className="mp-line mp-med" />
                      <span className="mp-line mp-short" />
                    </div>
                  </div>
                  <div className="studio-card-info">
                    {renameDoc?.id === doc.id ? (
                      <input
                        ref={renameInputRef}
                        className="rename-input"
                        value={renameTitle}
                        onChange={(e) => setRenameTitle(e.target.value)}
                        onBlur={handleRenameSubmit}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleRenameSubmit();
                          if (e.key === 'Escape') {
                            setRenameDoc(null);
                            setRenameTitle('');
                          }
                        }}
                        onClick={(e) => e.stopPropagation()}
                      />
                    ) : (
                      <h4 className="studio-card-title" title={doc.title}>
                        {doc.title}
                      </h4>
                    )}
                    <div className="studio-card-meta">
                      <div className="studio-mini-avatar" title={doc.owner?.fullName || user?.fullName}>
                        {getInitials(doc.owner?.fullName || user?.fullName || 'U')}
                      </div>
                      <span className="studio-card-date">
                        <Clock size={12} />
                        {formatDate(doc.updatedAt)}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="studio-card-menu"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleContextMenu(e, doc);
                    }}
                    title="Tùy chọn"
                  >
                    <MoreVertical size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Floating Action Button */}
      <button type="button" className="studio-fab" onClick={handleNewDocument} title="Tạo tài liệu mới">
        <Plus size={22} />
      </button>

      {/* Context Menu */}
      {contextMenu && (
        <div
          ref={contextMenuRef}
          className="gdocs-context-menu"
          style={{ top: contextMenu.y, left: contextMenu.x }}
          onClick={(e) => e.stopPropagation()}
        >
          <button className="context-menu-row" onClick={handleRename}>
            <Edit3 size={15} />
            <span>Đổi tên</span>
          </button>
          <button className="context-menu-row" onClick={handleShare}>
            <Share2 size={15} />
            <span>Chia sẻ</span>
          </button>
          <div className="context-menu-divider" />
          <button className="context-menu-row danger" onClick={handleDelete}>
            <Trash2 size={15} />
            <span>Xóa tài liệu</span>
          </button>
        </div>
      )}

      {shareDoc && (
        <ShareDialog
          documentId={shareDoc.id}
          documentTitle={shareDoc.title}
          onClose={() => setShareDoc(null)}
        />
      )}
    </div>
  );
}
