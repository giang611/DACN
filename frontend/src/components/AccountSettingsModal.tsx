import { useState, useRef, useEffect, type FormEvent } from 'react';
import {
  X,
  User as UserIcon,
  Lock,
  Mail,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
  Camera,
  ShieldCheck,
  Upload,
  Trash2,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';

interface AccountSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'profile' | 'password';
}

export default function AccountSettingsModal({
  isOpen,
  onClose,
  initialTab = 'profile',
}: AccountSettingsModalProps) {
  const { user, updateUserProfile, changeUserPassword } = useAuthStore();

  const [activeTab, setActiveTab] = useState<'profile' | 'password'>(initialTab);

  // Profile Form States
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar || (user as any)?.avatarUrl || '');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setProfileError('Vui lòng chọn tệp hình ảnh hợp lệ (PNG, JPG, WebP...).');
      return;
    }
    setProfileError(null);

    const reader = new FileReader();
    reader.onload = () => {
      const rawUrl = reader.result as string;
      const img = new window.Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          // Center-crop square avatar
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          setAvatarUrl(canvas.toDataURL('image/jpeg', 0.85));
        } else {
          setAvatarUrl(rawUrl);
        }
      };
      img.onerror = () => setAvatarUrl(rawUrl);
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  };

  // Password Form States
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [pwdFieldErrors, setPwdFieldErrors] = useState<{
    current?: string;
    new?: string;
    confirm?: string;
  }>({});

  const modalRef = useRef<HTMLDivElement>(null);

  // Sync state when user changes or modal opens
  useEffect(() => {
    if (isOpen) {
      setFullName(user?.fullName || '');
      setAvatarUrl(user?.avatar || (user as any)?.avatarUrl || '');
      setActiveTab(initialTab);
      setProfileSuccess(null);
      setProfileError(null);
      setPasswordSuccess(null);
      setPasswordError(null);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPwdFieldErrors({});
    }
  }, [isOpen, user, initialTab]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleUpdateProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setProfileSuccess(null);

    if (!fullName.trim()) {
      setProfileError('Vui lòng nhập họ và tên.');
      return;
    }

    setProfileLoading(true);
    try {
      await updateUserProfile({
        fullName: fullName.trim(),
        avatarUrl: avatarUrl.trim(),
      });
      setProfileSuccess('Cập nhật thông tin cá nhân thành công!');
      setTimeout(() => setProfileSuccess(null), 3000);
    } catch (err: any) {
      setProfileError(err.message || 'Cập nhật thất bại. Vui lòng thử lại.');
    } finally {
      setProfileLoading(false);
    }
  };

  const validatePasswordForm = () => {
    const errors: { current?: string; new?: string; confirm?: string } = {};

    if (!currentPassword) {
      errors.current = 'Vui lòng nhập mật khẩu hiện tại.';
    }

    if (!newPassword) {
      errors.new = 'Vui lòng nhập mật khẩu mới.';
    } else if (newPassword.length < 6) {
      errors.new = 'Mật khẩu mới phải có ít nhất 6 ký tự.';
    } else if (newPassword === currentPassword) {
      errors.new = 'Mật khẩu mới không được trùng với mật khẩu hiện tại.';
    }

    if (!confirmPassword) {
      errors.confirm = 'Vui lòng xác nhận mật khẩu mới.';
    } else if (newPassword !== confirmPassword) {
      errors.confirm = 'Mật khẩu xác nhận không trùng khớp.';
    }

    setPwdFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (!validatePasswordForm()) {
      return;
    }

    setPasswordLoading(true);
    try {
      const msg = await changeUserPassword(currentPassword, newPassword);
      setPasswordSuccess(msg || 'Đổi mật khẩu thành công!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPwdFieldErrors({});
      setTimeout(() => setPasswordSuccess(null), 4000);
    } catch (err: any) {
      setPasswordError(err.message || 'Đổi mật khẩu thất bại. Vui lòng thử lại.');
    } finally {
      setPasswordLoading(false);
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'Gần đây';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card account-settings-modal"
        ref={modalRef}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="modal-card-header">
          <div className="modal-title-wrap">
            <ShieldCheck size={22} className="modal-title-icon" />
            <div>
              <h3>Cài đặt tài khoản</h3>
              <p className="modal-subtitle">Quản lý thông tin cá nhân và bảo mật tài khoản</p>
            </div>
          </div>
          <button className="icon-btn modal-close-btn" onClick={onClose} title="Đóng">
            <X size={18} />
          </button>
        </div>

        {/* Settings Navigation Tabs */}
        <div className="settings-tabs">
          <button
            type="button"
            className={`settings-tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('profile');
              setProfileError(null);
              setProfileSuccess(null);
            }}
          >
            <UserIcon size={16} />
            <span>Thông tin cá nhân</span>
          </button>
          <button
            type="button"
            className={`settings-tab-btn ${activeTab === 'password' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('password');
              setPasswordError(null);
              setPasswordSuccess(null);
            }}
          >
            <Lock size={16} />
            <span>Đổi mật khẩu</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="modal-card-body">
          {/* TAB 1: PROFILE TAB */}
          {activeTab === 'profile' && (
            <form onSubmit={handleUpdateProfile} className="settings-form">
              {profileSuccess && (
                <div className="auth-alert auth-success">
                  <CheckCircle2 size={16} className="auth-alert-icon" />
                  <div className="auth-alert-text">{profileSuccess}</div>
                </div>
              )}

              {profileError && (
                <div className="auth-alert auth-error">
                  <AlertCircle size={16} className="auth-alert-icon" />
                  <div className="auth-alert-text">{profileError}</div>
                </div>
              )}

              {/* Avatar Preview & Local File Picker */}
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleAvatarFileChange}
              />
              <div className="profile-avatar-section">
                <div
                  className="profile-avatar-preview"
                  onClick={() => avatarInputRef.current?.click()}
                  style={{ cursor: 'pointer' }}
                  title="Nhấp để chọn ảnh đại diện từ máy tính"
                >
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={fullName || 'Avatar'}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          'https://api.dicebear.com/7.x/identicon/svg?seed=' + encodeURIComponent(user?.email || 'docs');
                      }}
                    />
                  ) : (
                    <div className="avatar-placeholder">{getInitials(fullName || 'U')}</div>
                  )}
                  <div className="avatar-badge" title="Đổi ảnh đại diện">
                    <Camera size={13} />
                  </div>
                </div>
                <div className="profile-avatar-info">
                  <h4>{user?.fullName || 'Người dùng Google Docs'}</h4>
                  <p className="profile-email-badge">
                    <Mail size={13} />
                    <span>{user?.email}</span>
                  </p>
                  <p className="profile-joined-date">
                    <Calendar size={13} />
                    <span>Tham gia ngày {formatDate(user?.createdAt)}</span>
                  </p>
                </div>
              </div>

              {/* Full Name */}
              <div className="form-group">
                <label htmlFor="settings-fullname">
                  Họ và tên <span className="required-star">*</span>
                </label>
                <div className="input-with-icon">
                  <UserIcon size={16} className="input-leading-icon" />
                  <input
                    id="settings-fullname"
                    type="text"
                    placeholder="Nhập họ và tên đầy đủ"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (profileError) setProfileError(null);
                    }}
                    disabled={profileLoading}
                  />
                </div>
              </div>

              {/* Email (Read only) */}
              <div className="form-group">
                <label htmlFor="settings-email">
                  Địa chỉ Email <span className="readonly-badge">Không thể sửa</span>
                </label>
                <div className="input-with-icon">
                  <Mail size={16} className="input-leading-icon" />
                  <input
                    id="settings-email"
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="input-disabled"
                  />
                </div>
              </div>

              {/* Avatar Upload from Computer */}
              <div className="form-group">
                <label>Ảnh đại diện</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    type="button"
                    className="auth-btn btn-secondary"
                    style={{ width: 'auto', padding: '8px 14px', fontSize: '13px' }}
                    onClick={() => avatarInputRef.current?.click()}
                    disabled={profileLoading}
                  >
                    <Upload size={15} />
                    <span>Chọn ảnh từ máy tính</span>
                  </button>
                  {avatarUrl && (
                    <button
                      type="button"
                      className="auth-btn btn-secondary"
                      style={{ width: 'auto', padding: '8px 12px', fontSize: '13px', color: '#dc2626' }}
                      onClick={() => setAvatarUrl('')}
                      disabled={profileLoading}
                    >
                      <Trash2 size={15} />
                      <span>Xóa ảnh</span>
                    </button>
                  )}
                </div>
                <span className="input-hint">
                  Hỗ trợ PNG, JPG, WebP. Ảnh sẽ tự động căn giữa và tối ưu dung lượng.
                </span>
              </div>

              <div className="modal-card-footer">
                <button
                  type="button"
                  className="auth-btn btn-secondary"
                  onClick={onClose}
                  disabled={profileLoading}
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  className="auth-btn btn-primary"
                  disabled={profileLoading}
                >
                  {profileLoading ? (
                    <>
                      <Loader2 size={16} className="spin" />
                      <span>Đang lưu...</span>
                    </>
                  ) : (
                    'Lưu thay đổi'
                  )}
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: PASSWORD TAB */}
          {activeTab === 'password' && (
            <form onSubmit={handleChangePassword} className="settings-form" noValidate>
              {passwordSuccess && (
                <div className="auth-alert auth-success">
                  <CheckCircle2 size={16} className="auth-alert-icon" />
                  <div className="auth-alert-text">{passwordSuccess}</div>
                </div>
              )}

              {passwordError && (
                <div className="auth-alert auth-error">
                  <AlertCircle size={16} className="auth-alert-icon" />
                  <div className="auth-alert-text">{passwordError}</div>
                </div>
              )}

              {/* Current Password */}
              <div className={`form-group ${pwdFieldErrors.current ? 'has-error' : ''}`}>
                <label htmlFor="settings-current-pwd">
                  Mật khẩu hiện tại <span className="required-star">*</span>
                </label>
                <div className="input-with-icon">
                  <Lock size={16} className="input-leading-icon" />
                  <input
                    id="settings-current-pwd"
                    type={showCurrent ? 'text' : 'password'}
                    className={pwdFieldErrors.current ? 'input-error' : ''}
                    placeholder="Nhập mật khẩu bạn đang dùng"
                    value={currentPassword}
                    onChange={(e) => {
                      setCurrentPassword(e.target.value);
                      if (pwdFieldErrors.current) {
                        setPwdFieldErrors((p) => ({ ...p, current: undefined }));
                      }
                      if (passwordError) setPasswordError(null);
                    }}
                    disabled={passwordLoading}
                  />
                  <button
                    type="button"
                    className="input-trailing-btn"
                    onClick={() => setShowCurrent(!showCurrent)}
                    tabIndex={-1}
                  >
                    {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {pwdFieldErrors.current && (
                  <div className="field-error">
                    <AlertCircle size={13} />
                    <span>{pwdFieldErrors.current}</span>
                  </div>
                )}
              </div>

              {/* New Password */}
              <div className={`form-group ${pwdFieldErrors.new ? 'has-error' : ''}`}>
                <label htmlFor="settings-new-pwd">
                  Mật khẩu mới <span className="required-star">*</span>
                </label>
                <div className="input-with-icon">
                  <Lock size={16} className="input-leading-icon" />
                  <input
                    id="settings-new-pwd"
                    type={showNew ? 'text' : 'password'}
                    className={pwdFieldErrors.new ? 'input-error' : ''}
                    placeholder="Tối thiểu 6 ký tự"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (pwdFieldErrors.new) {
                        setPwdFieldErrors((p) => ({ ...p, new: undefined }));
                      }
                      if (passwordError) setPasswordError(null);
                    }}
                    disabled={passwordLoading}
                  />
                  <button
                    type="button"
                    className="input-trailing-btn"
                    onClick={() => setShowNew(!showNew)}
                    tabIndex={-1}
                  >
                    {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {pwdFieldErrors.new && (
                  <div className="field-error">
                    <AlertCircle size={13} />
                    <span>{pwdFieldErrors.new}</span>
                  </div>
                )}
              </div>

              {/* Confirm New Password */}
              <div className={`form-group ${pwdFieldErrors.confirm ? 'has-error' : ''}`}>
                <label htmlFor="settings-confirm-pwd">
                  Xác nhận mật khẩu mới <span className="required-star">*</span>
                </label>
                <div className="input-with-icon">
                  <Lock size={16} className="input-leading-icon" />
                  <input
                    id="settings-confirm-pwd"
                    type={showConfirm ? 'text' : 'password'}
                    className={pwdFieldErrors.confirm ? 'input-error' : ''}
                    placeholder="Nhập lại mật khẩu mới vừa đặt"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (pwdFieldErrors.confirm) {
                        setPwdFieldErrors((p) => ({ ...p, confirm: undefined }));
                      }
                      if (passwordError) setPasswordError(null);
                    }}
                    disabled={passwordLoading}
                  />
                  <button
                    type="button"
                    className="input-trailing-btn"
                    onClick={() => setShowConfirm(!showConfirm)}
                    tabIndex={-1}
                  >
                    {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {pwdFieldErrors.confirm && (
                  <div className="field-error">
                    <AlertCircle size={13} />
                    <span>{pwdFieldErrors.confirm}</span>
                  </div>
                )}
              </div>

              <div className="modal-card-footer">
                <button
                  type="button"
                  className="auth-btn btn-secondary"
                  onClick={onClose}
                  disabled={passwordLoading}
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  className="auth-btn btn-primary"
                  disabled={passwordLoading}
                >
                  {passwordLoading ? (
                    <>
                      <Loader2 size={16} className="spin" />
                      <span>Đang cập nhật...</span>
                    </>
                  ) : (
                    'Cập nhật mật khẩu'
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

