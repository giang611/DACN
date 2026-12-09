import { useEffect, useState, useRef } from 'react';
import {
  History,
  X,
  RotateCcw,
  Loader2,
  Pencil,
  Check,
  ChevronRight,
  MoreVertical,
} from 'lucide-react';
import * as api from '../../services/api';
import type { DocumentVersion, VersionWordDiff } from '../../types';

interface VersionHistorySidebarProps {
  documentId: string;
  isOpen: boolean;
  onClose: () => void;
  onRestore: (restoredContent: string) => void;
  refreshKey?: number;
}

interface GroupedVersionNode {
  version: DocumentVersion;
  children: DocumentVersion[];
}

const SESSION_WINDOW_MS = 15 * 60 * 1000; // Gom các bản lưu chi tiết trong cùng 15 phút

const AUTHOR_COLORS = ['#1ea383', '#1a73e8', '#e37400', '#9334e6', '#d93025'];

export default function VersionHistorySidebar({
  documentId,
  isOpen,
  onClose,
  onRestore,
  refreshKey = 0,
}: VersionHistorySidebarProps) {
  const [versions, setVersions] = useState<DocumentVersion[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(null);
  const [previewContent, setPreviewContent] = useState<string | null>(null);
  const [wordDiff, setWordDiff] = useState<VersionWordDiff[]>([]);
  const [showChanges, setShowChanges] = useState(true);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [onlyNamed, setOnlyNamed] = useState(false);

  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [nameDraft, setNameDraft] = useState('');

  const sidebarRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen && documentId) {
      loadVersions();
    } else {
      setSelectedVersionId(null);
      setPreviewContent(null);
      setWordDiff([]);
      setOpenMenuId(null);
      setRenamingId(null);
    }
  }, [isOpen, documentId, refreshKey]);

  useEffect(() => {
    if (!openMenuId) return;
    const handleOutsideClick = () => setOpenMenuId(null);
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, [openMenuId]);

  const loadVersions = async () => {
    setLoading(true);
    try {
      const data = await api.getVersions(documentId);
      setVersions(data);
      if (data.length > 0) {
        handleSelectVersion(data[0]);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  const handleSelectVersion = async (version: DocumentVersion) => {
    setSelectedVersionId(version.id);
    setOpenMenuId(null);
    setPreviewLoading(true);
    try {
      const res = await api.getVersionContent(documentId, version.id);
      setPreviewContent(res.content || '');
      setWordDiff(res.wordDiff || []);
    } catch {
      setPreviewContent('(Không thể tải bản xem trước)');
      setWordDiff([]);
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleStartRename = (v: DocumentVersion, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setOpenMenuId(null);
    setRenamingId(v.id);
    setNameDraft(v.name || '');
  };

  const handleSaveRename = async (versionId: string) => {
    try {
      const updated = await api.renameVersion(documentId, versionId, nameDraft);
      setVersions((prev) =>
        prev.map((v) => (v.id === versionId ? { ...v, name: updated.name } : v))
      );
    } catch {
      // ignore
    } finally {
      setRenamingId(null);
    }
  };

  const handleRestore = async (version: DocumentVersion) => {
    setOpenMenuId(null);
    if (!window.confirm('Khôi phục tài liệu về phiên bản này?')) {
      return;
    }
    setRestoring(true);
    try {
      const res = await api.restoreVersion(documentId, version.id);
      onRestore(res.content);
      onClose();
    } catch {
      alert('Không thể khôi phục phiên bản. Vui lòng thử lại.');
    } finally {
      setRestoring(false);
    }
  };

  const toggleGroupExpand = (groupId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  const getAuthorColor = (authorId?: string) => {
    if (!authorId) return AUTHOR_COLORS[0];
    let hash = 0;
    for (let i = 0; i < authorId.length; i++) {
      hash = (hash * 31 + authorId.charCodeAt(i)) % AUTHOR_COLORS.length;
    }
    return AUTHOR_COLORS[Math.abs(hash) % AUTHOR_COLORS.length];
  };

  const formatDateGroup = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return 'Hôm nay';
    if (date.toDateString() === yesterday.toDateString()) return 'Hôm qua';
    return `${date.getDate()} tháng ${date.getMonth() + 1}, ${date.getFullYear()}`;
  };

  const formatGoogleDateTime = (dateStr: string, includeSeconds = false) => {
    try {
      const d = new Date(dateStr);
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      const ss = String(d.getSeconds()).padStart(2, '0');
      const timeStr = includeSeconds ? `${hh}:${mm}:${ss}` : `${hh}:${mm}`;
      return `${timeStr}, ${d.getDate()} tháng ${d.getMonth() + 1}`;
    } catch {
      return '';
    }
  };

  if (!isOpen) return null;

  const filteredVersions = onlyNamed ? versions.filter((v) => !!v.name) : versions;
  const selectedVersion = versions.find((v) => v.id === selectedVersionId);
  const latestVersionId = versions[0]?.id;
  const isSelectedLatest = selectedVersion?.id === latestVersionId;

  // Group all edits from the same visit (sessionId) into a single collapsible history item;
  // fallback to 15-minute same-author grouping for legacy records without sessionId.
  const allNodes: GroupedVersionNode[] = [];
  if (onlyNamed) {
    for (const v of filteredVersions) {
      allNodes.push({ version: v, children: [] });
    }
  } else {
    const sessionNodeMap = new Map<string, GroupedVersionNode>();

    for (const v of filteredVersions) {
      if (v.sessionId) {
        const existingNode = sessionNodeMap.get(v.sessionId);
        if (existingNode) {
          existingNode.children.push(v);
        } else {
          const newNode: GroupedVersionNode = { version: v, children: [] };
          sessionNodeMap.set(v.sessionId, newNode);
          allNodes.push(newNode);
        }
      } else {
        const lastNode = allNodes[allNodes.length - 1];
        const canAttachLegacy =
          lastNode &&
          !lastNode.version.sessionId &&
          lastNode.version.authorId === v.authorId &&
          !v.name &&
          !lastNode.version.name &&
          formatDateGroup(lastNode.version.createdAt) === formatDateGroup(v.createdAt) &&
          Math.abs(
            new Date(lastNode.version.createdAt).getTime() - new Date(v.createdAt).getTime()
          ) <= SESSION_WINDOW_MS;

        if (canAttachLegacy) {
          lastNode.children.push(v);
        } else {
          allNodes.push({ version: v, children: [] });
        }
      }
    }
  }

  const groupedByDate: { dateLabel: string; nodes: GroupedVersionNode[] }[] = [];
  for (const node of allNodes) {
    const label = formatDateGroup(node.version.createdAt);
    const existing = groupedByDate.find((g) => g.dateLabel === label);
    if (existing) existing.nodes.push(node);
    else groupedByDate.push({ dateLabel: label, nodes: [node] });
  }

  const renderVersionCard = (
    v: DocumentVersion,
    options: {
      hasChildren?: boolean;
      isExpanded?: boolean;
      childCount?: number;
      isChild?: boolean;
      onToggleExpand?: (e: React.MouseEvent) => void;
    } = {}
  ) => {
    const { hasChildren, isExpanded, childCount, isChild, onToggleExpand } = options;
    const isSelected = v.id === selectedVersionId;
    const isLatest = v.id === latestVersionId;
    const isMenuOpen = openMenuId === v.id;
    const authorName = v.author?.fullName || v.author?.email || 'Người dùng';

    return (
      <div
        key={v.id}
        className={`gd-vh-card ${isSelected ? 'selected' : ''} ${isChild ? 'is-child' : ''}`}
        onClick={() => handleSelectVersion(v)}
      >
        {/* Left chevron slot (aligned vertically across all items) */}
        {!isChild && (
          <div className="gd-vh-left-slot">
            {hasChildren && (
              <button
                type="button"
                className={`gd-vh-expand-btn ${isExpanded ? 'expanded' : ''}`}
                onClick={onToggleExpand}
                data-tooltip={
                  isExpanded
                    ? 'Thu gọn phiên bản chi tiết'
                    : `Mở rộng phiên bản chi tiết (${childCount})`
                }
                aria-label="Mở rộng phiên bản chi tiết"
              >
                <ChevronRight size={17} strokeWidth={2.2} />
              </button>
            )}
          </div>
        )}

        {/* Center main info */}
        <div className="gd-vh-main">
          <div className="gd-vh-datetime">
            {formatGoogleDateTime(v.createdAt, !!isChild)}
          </div>

          {renamingId === v.id ? (
            <div className="gd-vh-rename-row" onClick={(e) => e.stopPropagation()}>
              <input
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                placeholder="Đặt tên phiên bản..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveRename(v.id);
                  if (e.key === 'Escape') setRenamingId(null);
                }}
                autoFocus
              />
              <button
                type="button"
                className="gd-vh-rename-save"
                onClick={() => handleSaveRename(v.id)}
                title="Lưu tên"
              >
                <Check size={14} />
              </button>
            </div>
          ) : (
            <>
              {isLatest && <div className="gd-vh-subtitle">Phiên bản hiện tại</div>}
              {v.name && <div className="gd-vh-named-label">{v.name}</div>}
            </>
          )}

          <div className="gd-vh-author-row">
            <span
              className="gd-vh-author-dot"
              style={{ backgroundColor: getAuthorColor(v.authorId) }}
            />
            <span className="gd-vh-author-name">{authorName}</span>
          </div>
        </div>

        {/* Right 3-dot action menu */}
        <div className="gd-vh-menu-wrap" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className={`gd-vh-more-btn ${isMenuOpen ? 'active' : ''}`}
            onClick={() => setOpenMenuId(isMenuOpen ? null : v.id)}
            title="Tùy chọn khác"
          >
            <MoreVertical size={17} />
          </button>

          {isMenuOpen && (
            <div className="gd-vh-dropdown">
              <button
                type="button"
                className="gd-vh-dropdown-item"
                onClick={(e) => handleStartRename(v, e)}
              >
                <Pencil size={14} />
                <span>{v.name ? 'Đổi tên phiên bản' : 'Đặt tên phiên bản này'}</span>
              </button>
              {!isLatest && (
                <button
                  type="button"
                  className="gd-vh-dropdown-item"
                  onClick={() => handleRestore(v)}
                  disabled={restoring}
                >
                  <RotateCcw size={14} />
                  <span>Khôi phục phiên bản này</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <aside ref={sidebarRef} className="versions-sidebar gd-vh-sidebar">
      {/* Header */}
      <div className="gd-vh-header">
        <div className="gd-vh-header-title">
          <History size={18} />
          <h3>Lịch sử phiên bản</h3>
        </div>
        <button type="button" className="gd-vh-close-btn" onClick={onClose} title="Đóng">
          <X size={18} />
        </button>
      </div>

      {/* Filter Bar */}
      <div className="gd-vh-filter">
        <label className="gd-vh-filter-check">
          <input
            type="checkbox"
            checked={onlyNamed}
            onChange={(e) => setOnlyNamed(e.target.checked)}
          />
          <span>Chỉ hiện phiên bản đã đặt tên</span>
        </label>
      </div>

      {/* Body */}
      <div className="versions-body">
        {loading ? (
          <div className="versions-loading">
            <Loader2 size={24} className="spin" />
            <p>Đang tải lịch sử...</p>
          </div>
        ) : filteredVersions.length === 0 ? (
          <div className="versions-empty">
            <History size={32} strokeWidth={1.4} />
            <p>
              {onlyNamed
                ? 'Chưa có phiên bản nào được đặt tên'
                : 'Chưa có lịch sử chỉnh sửa'}
            </p>
          </div>
        ) : (
          <>
            <div className="gd-vh-list">
              {groupedByDate.map((group) => (
                <div key={group.dateLabel} className="gd-vh-date-group">
                  <div className="gd-vh-date-heading">{group.dateLabel}</div>

                  {group.nodes.map((node) => {
                    const hasChildren = node.children.length > 0;
                    const isExpanded = !!expandedGroups[node.version.id];

                    return (
                      <div key={node.version.id} className="gd-vh-node">
                        {renderVersionCard(node.version, {
                          hasChildren,
                          isExpanded,
                          childCount: node.children.length,
                          onToggleExpand: (e) => toggleGroupExpand(node.version.id, e),
                        })}

                        {hasChildren && isExpanded && (
                          <div className="gd-vh-children">
                            {node.children.map((child) =>
                              renderVersionCard(child, { isChild: true })
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Clean Preview Footer */}
            {selectedVersion && (
              <div className="gd-vh-preview">
                <div className="gd-vh-preview-bar">
                  <label className="gd-vh-show-changes">
                    <input
                      type="checkbox"
                      checked={showChanges}
                      onChange={(e) => setShowChanges(e.target.checked)}
                    />
                    <span>Hiển thị thay đổi</span>
                  </label>

                  {!isSelectedLatest && (
                    <button
                      type="button"
                      className="gd-vh-restore-pill"
                      onClick={() => handleRestore(selectedVersion)}
                      disabled={restoring}
                    >
                      {restoring ? (
                        <Loader2 size={13} className="spin" />
                      ) : (
                        <RotateCcw size={13} />
                      )}
                      <span>Khôi phục</span>
                    </button>
                  )}
                </div>

                <div className="version-preview-content">
                  {previewLoading ? (
                    <div className="preview-loading">
                      <Loader2 size={18} className="spin" />
                      <span>Đang tải...</span>
                    </div>
                  ) : showChanges ? (
                    <div className="version-diff-view">
                      {wordDiff.length > 0 ? (
                        wordDiff.map((part, i) => (
                          <span
                            key={i}
                            className={
                              part.added
                                ? 'diff-added'
                                : part.removed
                                ? 'diff-removed'
                                : 'diff-unchanged'
                            }
                          >
                            {part.value}
                          </span>
                        ))
                      ) : (
                        <div className="preview-empty">(Không có thay đổi)</div>
                      )}
                    </div>
                  ) : previewContent ? (
                    <div
                      className="preview-html-view"
                      dangerouslySetInnerHTML={{ __html: previewContent }}
                    />
                  ) : (
                    <div className="preview-empty">(Tài liệu trống)</div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
}
