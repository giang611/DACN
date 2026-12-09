import { useEffect, useState } from 'react';
import { MessageSquare, X, Send, Check, Trash2 } from 'lucide-react';
import * as api from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import type { Comment } from '../../types';

interface CommentsSidebarProps {
  documentId: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function CommentsSidebar({ documentId, isOpen, onClose }: CommentsSidebarProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuthStore();

  useEffect(() => {
    if (isOpen && documentId) {
      loadComments();
    }
  }, [isOpen, documentId]);

  const loadComments = async () => {
    try {
      const data = await api.getComments(documentId);
      setComments(data);
    } catch {
      // error
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    setLoading(true);
    try {
      await api.createComment(documentId, newComment.trim());
      setNewComment('');
      await loadComments();
    } catch {
      // error
    } finally {
      setLoading(false);
    }
  };

  const handleToggleResolved = async (comment: Comment) => {
    try {
      await api.updateComment(documentId, comment.id, { resolved: !comment.resolved });
      await loadComments();
    } catch {
      // error
    }
  };

  const handleDelete = async (commentId: string) => {
    try {
      await api.deleteComment(documentId, commentId);
      setComments(comments.filter((c) => c.id !== commentId));
    } catch {
      // error
    }
  };

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!isOpen) return null;

  return (
    <div className="comments-sidebar">
      <div className="comments-header">
        <div className="comments-title">
          <MessageSquare size={18} />
          <h3>Comments</h3>
          <span className="comments-count">{comments.length}</span>
        </div>
        <button className="icon-btn" onClick={onClose}>
          <X size={18} />
        </button>
      </div>

      <div className="comments-list">
        {comments.length === 0 ? (
          <div className="comments-empty">
            <MessageSquare size={32} strokeWidth={1} />
            <p>No comments yet</p>
          </div>
        ) : (
          comments.map((comment) => (
            <div
              key={comment.id}
              className={`comment-item ${comment.resolved ? 'resolved' : ''}`}
            >
              <div className="comment-header">
                <div className="comment-author">
                  <div className="comment-avatar">
                    {getInitials(comment.user?.fullName || 'U')}
                  </div>
                  <div>
                    <span className="comment-author-name">
                      {comment.user?.fullName || 'User'}
                    </span>
                    <span className="comment-date">{formatDate(comment.createdAt)}</span>
                  </div>
                </div>
                <div className="comment-actions">
                  <button
                    className="icon-btn small"
                    onClick={() => handleToggleResolved(comment)}
                    title={comment.resolved ? 'Unresolve' : 'Resolve'}
                  >
                    <Check size={14} />
                  </button>
                  {(comment.userId === user?.id || comment.user?.id === user?.id) && (
                    <button
                      className="icon-btn small danger"
                      onClick={() => handleDelete(comment.id)}
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
              <p className="comment-content">{comment.content}</p>
            </div>
          ))
        )}
      </div>

      <div className="comments-input">
        <input
          type="text"
          placeholder="Add a comment..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
        />
        <button
          className="btn-primary"
          onClick={handleAddComment}
          disabled={loading || !newComment.trim()}
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}

