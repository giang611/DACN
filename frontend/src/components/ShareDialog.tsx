import { useEffect, useState } from 'react';
import { X, UserPlus, Trash2, Loader2 } from 'lucide-react';
import * as api from '../services/api';
import type { DocumentShare } from '../types';

interface ShareDialogProps {
  documentId: string;
  documentTitle: string;
  onClose: () => void;
}

export default function ShareDialog({ documentId, documentTitle, onClose }: ShareDialogProps) {
  const [email, setEmail] = useState('');
  const [permission, setPermission] = useState<'viewer' | 'editor'>('viewer');
  const [shares, setShares] = useState<DocumentShare[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadShares();
  }, [documentId]);

  const loadShares = async () => {
    try {
      const data = await api.getShares(documentId);
      setShares(data);
    } catch {
      // error
    }
  };

  const handleShare = async () => {
    if (!email.trim()) return;
    setLoading(true);
    setError('');
    try {
      await api.shareDocument(documentId, email.trim(), permission);
      setEmail('');
      await loadShares();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Failed to share document');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveShare = async (shareId: string) => {
    try {
      await api.removeShare(documentId, shareId);
      setShares(shares.filter((s) => s.id !== shareId));
    } catch {
      // error
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="dialog-overlay" onClick={onClose}>
      <div className="dialog" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <h3>Share "{documentTitle}"</h3>
          <button className="icon-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="dialog-body">
          {error && <div className="dialog-error">{error}</div>}

          <div className="share-form">
            <div className="share-input-row">
              <input
                type="email"
                placeholder="Add people by email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleShare()}
              />
              <select
                value={permission}
                onChange={(e) => setPermission(e.target.value as 'viewer' | 'editor')}
              >
                <option value="viewer">Viewer</option>
                <option value="editor">Editor</option>
              </select>
              <button className="btn-primary" onClick={handleShare} disabled={loading}>
                {loading ? <Loader2 size={16} className="spin" /> : <UserPlus size={16} />}
              </button>
            </div>
          </div>

          <div className="share-list">
            <h4>People with access</h4>
            {shares.length === 0 ? (
              <p className="share-empty">No one else has access</p>
            ) : (
              shares.map((share) => (
                <div key={share.id} className="share-item">
                  <div className="share-user">
                    <div className="share-avatar">
                      {getInitials(share.user?.fullName || share.user?.email || 'U')}
                    </div>
                    <div className="share-user-info">
                      <span className="share-user-name">{share.user?.fullName || 'User'}</span>
                      <span className="share-user-email">{share.user?.email}</span>
                    </div>
                  </div>
                  <div className="share-actions">
                    <span className={`share-badge ${share.permission}`}>
                      {share.permission}
                    </span>
                    <button
                      className="icon-btn danger"
                      onClick={() => handleRemoveShare(share.id)}
                      title="Remove access"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
