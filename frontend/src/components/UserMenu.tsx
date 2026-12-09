import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User as UserIcon,
  Lock,
  LogOut,
  ChevronDown,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import AccountSettingsModal from './AccountSettingsModal';

export default function UserMenu() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<'profile' | 'password'>('profile');

  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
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

  const avatarSrc = user?.avatar || (user as any)?.avatarUrl;

  const openSettings = (tab: 'profile' | 'password') => {
    setModalTab(tab);
    setModalOpen(true);
    setDropdownOpen(false);
  };

  return (
    <div className="user-menu-container" ref={menuRef}>
      <button
        type="button"
        className="user-menu-trigger"
        onClick={() => setDropdownOpen(!dropdownOpen)}
        title={user?.fullName || 'Tài khoản'}
        aria-expanded={dropdownOpen}
      >
        <div className="user-avatar">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt={user?.fullName}
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  'https://api.dicebear.com/7.x/identicon/svg?seed=' + encodeURIComponent(user?.email || 'user');
              }}
            />
          ) : (
            <span>{getInitials(user?.fullName)}</span>
          )}
        </div>
        <span className="user-name-label">{user?.fullName || 'Tài khoản'}</span>
        <ChevronDown size={14} className={`dropdown-arrow ${dropdownOpen ? 'open' : ''}`} />
      </button>

      {dropdownOpen && (
        <div className="user-dropdown-menu">
          <div className="dropdown-user-header">
            <div className="dropdown-user-avatar">
              {avatarSrc ? (
                <img src={avatarSrc} alt={user?.fullName} />
              ) : (
                <span>{getInitials(user?.fullName)}</span>
              )}
            </div>
            <div className="dropdown-user-info">
              <div className="dropdown-user-name">{user?.fullName}</div>
              <div className="dropdown-user-email">{user?.email}</div>
            </div>
          </div>

          <div className="dropdown-divider" />

          <button
            type="button"
            className="dropdown-item"
            onClick={() => openSettings('profile')}
          >
            <UserIcon size={16} />
            <span>Thông tin cá nhân</span>
          </button>

          <button
            type="button"
            className="dropdown-item"
            onClick={() => openSettings('password')}
          >
            <Lock size={16} />
            <span>Đổi mật khẩu</span>
          </button>

          <div className="dropdown-divider" />

          <button
            type="button"
            className="dropdown-item text-danger"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            <span>Đăng xuất</span>
          </button>
        </div>
      )}

      {/* Account Settings & Change Password Modal */}
      <AccountSettingsModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialTab={modalTab}
      />
    </div>
  );
}

