import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io, Socket } from 'socket.io-client';
import * as Y from 'yjs';
import {
  Download,
  MessageSquare,
  History,
  Loader2,
  Cloud,
  CloudOff,
  Star,
  Share2,
  Home,
  Undo2,
  Redo2,
  Printer,
} from 'lucide-react';
import { useDocumentStore } from '../store/documentStore';
import { useAuthStore } from '../store/authStore';
import TipTapEditor from '../components/Editor/TipTapEditor';
import ShareDialog from '../components/ShareDialog';
import CommentsSidebar from '../components/Comments/CommentsSidebar';
import VersionHistorySidebar from '../components/Versions/VersionHistorySidebar';
import UserMenu from '../components/UserMenu';
import { GoogleDocsLogo } from '../components/GoogleDocsLogo';
import * as api from '../services/api';

interface ConnectedUser {
  userId: string;
  email: string;
  fullName: string;
  socketId?: string;
}

export default function DocumentEditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentDocument, setCurrentDocument, updateDocument, deleteDocument, createDocument } = useDocumentStore();
  const { user } = useAuthStore();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editingTitle, setEditingTitle] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(true);
  const [isStarred, setIsStarred] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [collaborators, setCollaborators] = useState<ConnectedUser[]>([]);
  const [ydoc, setYdoc] = useState<Y.Doc | null>(null);
  const [isSynced, setIsSynced] = useState(false);
  const [versionRefreshKey, setVersionRefreshKey] = useState(0);

  const socketRef = useRef<Socket | null>(null);
  const sessionIdRef = useRef<string>('');

  useEffect(() => {
    if (id) {
      sessionIdRef.current =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `visit-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      loadDocument(id);
    }
    return () => {
      setCurrentDocument(null);
    };
  }, [id]);

  // Real-time WebSocket + CRDT (Yjs) connection
  useEffect(() => {
    if (!id) return;

    const doc = new Y.Doc();
    const token = localStorage.getItem('token');
    const socket = io('http://localhost:3000', {
      auth: { token },
      query: { token },
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;
    (window as any).socket = socket;
    (window as any).ydoc = doc;

    const handleYjsDocUpdate = (update: Uint8Array, origin: any) => {
      if (origin !== 'socket' && socket.connected) {
        socket.emit('yjsUpdate', {
          documentId: id,
          update: Array.from(update),
        });
      }
    };
    doc.on('update', handleYjsDocUpdate);

    socket.on('connect', () => {
      let clientState: number[] | undefined;
      try {
        const localUpdate = Y.encodeStateAsUpdate(doc);
        if (localUpdate && localUpdate.length > 2) {
          clientState = Array.from(localUpdate);
        }
      } catch {
        // ignore
      }
      socket.emit('joinDocument', { documentId: id, clientState });
    });

    socket.on('documentState', (data: { users?: ConnectedUser[]; yjsState?: number[]; content?: string }) => {
      if (data.users) setCollaborators(data.users);
      if (data.yjsState && data.yjsState.length > 0) {
        const updateUint8 = new Uint8Array(data.yjsState);
        Y.applyUpdate(doc, updateUint8, 'socket');
      }
      setIsSynced(true);
    });

    socket.on('yjsUpdate', (data: { update: number[]; userId?: string }) => {
      if (data.update && data.userId !== user?.id) {
        const updateUint8 = new Uint8Array(data.update);
        Y.applyUpdate(doc, updateUint8, 'socket');
      }
    });

    socket.on('userJoined', (data: { users?: ConnectedUser[] }) => {
      if (data.users) setCollaborators(data.users);
    });

    socket.on('userLeft', (data: { users?: ConnectedUser[] }) => {
      if (data.users) setCollaborators(data.users);
    });

    setYdoc(doc);

    return () => {
      setIsSynced(false);
      doc.off('update', handleYjsDocUpdate);
      doc.destroy();
      socket.emit('leaveDocument', { documentId: id });
      socket.disconnect();
      socketRef.current = null;
      setYdoc(null);
    };
  }, [id, user?.id]);

  const loadDocument = async (docId: string) => {
    setLoading(true);
    try {
      const doc = await api.getDocument(docId);
      setCurrentDocument(doc);
      setTitle(doc.title);
      setContent(doc.content || '');
    } catch {
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleContentUpdate = useCallback(
    async (newContent: string) => {
      if (!id) return;
      setContent(newContent);
      setSaving(true);
      setSaved(false);

      try {
        if (!sessionIdRef.current) {
          sessionIdRef.current =
            typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
              ? crypto.randomUUID()
              : `visit-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
        }
        await updateDocument(id, {
          content: newContent,
          sessionId: sessionIdRef.current,
        });
        setSaved(true);
        setVersionRefreshKey((k) => k + 1);
      } catch {
        // error
      } finally {
        setSaving(false);
      }
    },
    [id, updateDocument]
  );

  const handleTitleBlur = async () => {
    setEditingTitle(false);
    if (!id || !title.trim() || title === currentDocument?.title) return;
    try {
      await updateDocument(id, { title: title.trim() });
    } catch {
      setTitle(currentDocument?.title || '');
    }
  };

  const handleExportPdf = async () => {
    if (!id) return;
    setExporting(true);
    try {
      const blob = await api.exportPdf(id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${title || 'document'}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch {
      alert('Không thể xuất PDF. Vui lòng kiểm tra lại kết nối đến máy chủ.');
    } finally {
      setExporting(false);
    }
  };

  const handleCreateNew = async () => {
    try {
      const newDoc = await createDocument('Tài liệu không có tiêu đề');
      navigate(`/document/${newDoc.id}`);
    } catch {
      // error
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    if (window.confirm(`Xóa tài liệu "${title}"?`)) {
      try {
        await deleteDocument(id);
        navigate('/dashboard');
      } catch {
        // error
      }
    }
  };

  const handleRestoreVersion = (restoredContent: string) => {
    setContent(restoredContent);
    if (id) {
      updateDocument(id, { content: restoredContent });
    }
    setTimeout(() => {
      window.location.reload();
    }, 350);
  };

  const getInitials = (name: string) =>
    name
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

  if (loading) {
    return (
      <div className="wps24-loading">
        <GoogleDocsLogo size={46} />
        <Loader2 size={22} className="spin" />
        <p>Đang mở tài liệu...</p>
      </div>
    );
  }

  return (
    <div className="wps24-page">
      {/* Iconic WPS Office 2024 Top Window & Document Tab Strip */}
      <header className="wps24-topbar">
        <div className="wps24-topbar-left">
          {/* Home Button (WPS Start Center) */}
          <button
            type="button"
            className="wps24-home-btn"
            onClick={() => navigate('/dashboard')}
            title="Về danh sách tài liệu"
          >
            <Home size={16} />
          </button>

          {/* Iconic WPS Browser-style Active Document Tab */}
          <div className="wps24-doc-tab">
            <GoogleDocsLogo size={18} />
            {editingTitle ? (
              <input
                className="wps24-tab-title-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={handleTitleBlur}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleTitleBlur();
                  if (e.key === 'Escape') {
                    setTitle(currentDocument?.title || '');
                    setEditingTitle(false);
                  }
                }}
                autoFocus
              />
            ) : (
              <span
                className="wps24-tab-title"
                onClick={() => setEditingTitle(true)}
                title="Nhấp để đổi tên tài liệu"
              >
                {title || 'Tài liệu không có tiêu đề'}
              </span>
            )}
            <button
              type="button"
              className="wps24-tab-star"
              onClick={() => setIsStarred((s) => !s)}
              title={isStarred ? 'Bỏ gắn dấu sao' : 'Gắn dấu sao'}
            >
              <Star
                size={13}
                fill={isStarred ? '#f59e0b' : 'none'}
                stroke={isStarred ? '#f59e0b' : '#94a3b8'}
              />
            </button>
          </div>

          {/* WPS Quick Access Icons */}
          <div className="wps24-qat">
            <div className="wps24-cloud-pill" title="Trạng thái đồng bộ đám mây">
              {saving ? (
                <>
                  <Loader2 size={13} className="spin" />
                  <span>Đang lưu...</span>
                </>
              ) : saved ? (
                <>
                  <Cloud size={13} className="cloud-ok" />
                  <span>Đã lưu</span>
                </>
              ) : (
                <>
                  <CloudOff size={13} />
                  <span>Chưa lưu</span>
                </>
              )}
            </div>

            <button
              type="button"
              className="wps24-qat-btn"
              onClick={() => (window as any).tiptapEditor?.chain().focus().undo().run()}
              title="Hoàn tác (Ctrl+Z)"
            >
              <Undo2 size={14} />
            </button>
            <button
              type="button"
              className="wps24-qat-btn"
              onClick={() => (window as any).tiptapEditor?.chain().focus().redo().run()}
              title="Làm lại (Ctrl+Y)"
            >
              <Redo2 size={14} />
            </button>
            <button
              type="button"
              className="wps24-qat-btn"
              onClick={() => window.print()}
              title="In nhanh (Ctrl+P)"
            >
              <Printer size={14} />
            </button>
          </div>
        </div>

        <div className="wps24-topbar-right">
          {/* Active Collaborators with Online Dots */}
          {collaborators.length > 0 && (
            <div
              className="doc-collab-bar"
              title={`${collaborators.length} người đang trực tuyến`}
            >
              <div className="doc-collab-avatars">
                {collaborators.slice(0, 4).map((c, i) => (
                  <div
                    key={c.socketId || c.userId || i}
                    className="doc-collab-avatar"
                    title={`${c.fullName || c.email} • Đang trực tuyến`}
                    style={{
                      backgroundColor: ['#2563eb', '#db2777', '#7c3aed', '#059669', '#d97706'][i % 5],
                    }}
                  >
                    {getInitials(c.fullName || c.email || 'U')}
                    <span className="collab-online-dot" />
                  </div>
                ))}
                {collaborators.length > 4 && (
                  <div className="doc-collab-more">+{collaborators.length - 4}</div>
                )}
              </div>
            </div>
          )}

          <button
            type="button"
            className={`wps24-top-icon ${historyOpen ? 'active' : ''}`}
            onClick={() => {
              setHistoryOpen(!historyOpen);
              if (!historyOpen) setCommentsOpen(false);
            }}
            title="Lịch sử phiên bản"
          >
            <History size={17} />
          </button>

          <button
            type="button"
            className={`wps24-top-icon ${commentsOpen ? 'active' : ''}`}
            onClick={() => {
              setCommentsOpen(!commentsOpen);
              if (!commentsOpen) setHistoryOpen(false);
            }}
            title="Bình luận"
          >
            <MessageSquare size={17} />
          </button>

          <button
            type="button"
            className="wps24-top-icon"
            onClick={handleExportPdf}
            disabled={exporting}
            title="Xuất PDF"
          >
            {exporting ? <Loader2 size={16} className="spin" /> : <Download size={17} />}
          </button>

          <button
            type="button"
            className="wps24-share-btn"
            onClick={() => setShareOpen(true)}
            title="Chia sẻ tài liệu"
          >
            <Share2 size={14} />
            <span>Chia sẻ</span>
          </button>

          <UserMenu />
        </div>
      </header>

      {/* Editor Body */}
      <div className="doc-editor-body">
        <div className="doc-editor-primary">
          <TipTapEditor
            content={content}
            onUpdate={handleContentUpdate}
            ydoc={ydoc}
            isSynced={isSynced}
            currentUser={user}
            onOpenHistory={() => {
              setHistoryOpen(true);
              setCommentsOpen(false);
            }}
            onExportPdf={handleExportPdf}
            onCreateNew={handleCreateNew}
            onRenameDoc={() => setEditingTitle(true)}
            onDeleteDoc={handleDelete}
          />
        </div>

        {id && (
          <CommentsSidebar
            documentId={id}
            isOpen={commentsOpen}
            onClose={() => setCommentsOpen(false)}
          />
        )}

        {id && (
          <VersionHistorySidebar
            documentId={id}
            isOpen={historyOpen}
            onClose={() => setHistoryOpen(false)}
            onRestore={handleRestoreVersion}
            refreshKey={versionRefreshKey}
          />
        )}
      </div>

      {id && shareOpen && (
        <ShareDialog
          documentId={id}
          documentTitle={title}
          onClose={() => setShareOpen(false)}
        />
      )}
    </div>
  );
}
