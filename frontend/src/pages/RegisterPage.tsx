import { useState, useRef, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Loader2,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  User as UserIcon,
  Mail,
  Lock,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { GoogleDocsLogo } from '../components/GoogleDocsLogo';

export default function RegisterPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const { register, isLoading, error, clearError } = useAuthStore();
  const navigate = useNavigate();

  const fullNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);

  const isValidEmail = (val: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
  };

  const validateFullName = (val: string): string | undefined => {
    if (!val.trim() || val.trim().length < 2) return 'Vui lòng nhập họ và tên (ít nhất 2 ký tự).';
    return undefined;
  };

  const getPasswordStrength = (pwd: string): { level: number; label: string } => {
    if (!pwd) return { level: 0, label: '' };
    if (pwd.length < 6) return { level: 1, label: 'Yếu' };
    if (pwd.length < 10) return { level: 2, label: 'Trung bình' };
    return { level: 3, label: 'Mạnh' };
  };

  const validateEmail = (val: string): string | undefined => {
    const trimmed = val.trim();
    if (!trimmed) return 'Vui lòng nhập email.';
    if (!isValidEmail(trimmed)) return 'Email không đúng định dạng.';
    return undefined;
  };

  const validatePassword = (val: string): string | undefined => {
    if (!val) return 'Vui lòng nhập mật khẩu.';
    if (val.length < 6) return 'Mật khẩu phải có ít nhất 6 ký tự.';
    return undefined;
  };

  const validateConfirmPassword = (val: string, pwd = password): string | undefined => {
    if (!val) return 'Vui lòng xác nhận mật khẩu.';
    if (val !== pwd) return 'Mật khẩu xác nhận không trùng khớp.';
    return undefined;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clearError();
    setSuccessMessage(null);

    const nameErr = validateFullName(fullName);
    const emailErr = validateEmail(email);
    const pwdErr = validatePassword(password);
    const confirmErr = validateConfirmPassword(confirmPassword, password);

    if (nameErr || emailErr || pwdErr || confirmErr) {
      setFieldErrors({
        fullName: nameErr,
        email: emailErr,
        password: pwdErr,
        confirmPassword: confirmErr,
      });

      if (nameErr) fullNameRef.current?.focus();
      else if (emailErr) emailRef.current?.focus();
      else if (pwdErr) passwordRef.current?.focus();
      else if (confirmErr) confirmPasswordRef.current?.focus();
      return;
    }

    try {
      await register(fullName.trim(), email.trim(), password);
      setSuccessMessage('Đăng ký tài khoản thành công! Đang chuyển hướng...');
      setTimeout(() => {
        navigate('/dashboard');
      }, 600);
    } catch {
      // Error is set in store
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-header">
          <div className="auth-logo">
            <GoogleDocsLogo size={42} />
            <h1>Google Docs</h1>
          </div>
          <p className="auth-subtitle">Tạo tài khoản mới</p>
        </div>

        {/* Success Alert */}
        {successMessage && (
          <div className="auth-alert auth-success">
            <CheckCircle2 size={18} className="auth-alert-icon" />
            <div className="auth-alert-text">{successMessage}</div>
          </div>
        )}

        {/* Error Alert */}
        {error && !successMessage && (
          <div className="auth-alert auth-error">
            <AlertCircle size={18} className="auth-alert-icon" />
            <div className="auth-alert-text">{error}</div>
            <button
              type="button"
              className="auth-error-close"
              onClick={clearError}
              title="Đóng thông báo"
            >
              ×
            </button>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {/* Full Name */}
          <div className={`form-group ${fieldErrors.fullName ? 'has-error' : ''}`}>
            <label htmlFor="fullName">
              Họ và tên <span className="required-star">*</span>
            </label>
            <div className="input-with-icon">
              <UserIcon size={16} className="input-leading-icon" />
              <input
                ref={fullNameRef}
                id="fullName"
                type="text"
                className={fieldErrors.fullName ? 'input-error' : ''}
                placeholder="Ví dụ: Nguyễn Văn A"
                value={fullName}
                onChange={(e) => {
                  const val = e.target.value;
                  setFullName(val);
                  if (fieldErrors.fullName) {
                    setFieldErrors((p) => ({ ...p, fullName: validateFullName(val) }));
                  }
                  if (error) clearError();
                }}
                onBlur={() => {
                  if (fullName) {
                    setFieldErrors((p) => ({ ...p, fullName: validateFullName(fullName) }));
                  }
                }}
                disabled={isLoading || !!successMessage}
                autoFocus
              />
            </div>
            {fieldErrors.fullName && (
              <div className="field-error">
                <AlertCircle size={13} />
                <span>{fieldErrors.fullName}</span>
              </div>
            )}
          </div>

          {/* Email */}
          <div className={`form-group ${fieldErrors.email ? 'has-error' : ''}`}>
            <label htmlFor="email">
              Địa chỉ Email <span className="required-star">*</span>
            </label>
            <div className="input-with-icon">
              <Mail size={16} className="input-leading-icon" />
              <input
                ref={emailRef}
                id="email"
                type="email"
                className={fieldErrors.email ? 'input-error' : ''}
                placeholder="Nhập địa chỉ email của bạn"
                value={email}
                onChange={(e) => {
                  const val = e.target.value;
                  setEmail(val);
                  if (fieldErrors.email) {
                    setFieldErrors((p) => ({ ...p, email: validateEmail(val) }));
                  }
                  if (error) clearError();
                }}
                onBlur={() => {
                  if (email) {
                    setFieldErrors((p) => ({ ...p, email: validateEmail(email) }));
                  }
                }}
                disabled={isLoading || !!successMessage}
              />
            </div>
            {fieldErrors.email && (
              <div className="field-error">
                <AlertCircle size={13} />
                <span>{fieldErrors.email}</span>
              </div>
            )}
          </div>

          {/* Password */}
          <div className={`form-group ${fieldErrors.password ? 'has-error' : ''}`}>
            <label htmlFor="password">
              Mật khẩu <span className="required-star">*</span>
            </label>
            <div className="input-with-icon">
              <Lock size={16} className="input-leading-icon" />
              <input
                ref={passwordRef}
                id="password"
                type={showPassword ? 'text' : 'password'}
                className={fieldErrors.password ? 'input-error' : ''}
                placeholder="Nhập mật khẩu (tối thiểu 6 ký tự)"
                value={password}
                onChange={(e) => {
                  const val = e.target.value;
                  setPassword(val);
                  if (fieldErrors.password) {
                    setFieldErrors((p) => ({ ...p, password: validatePassword(val) }));
                  }
                  if (confirmPassword && fieldErrors.confirmPassword) {
                    setFieldErrors((p) => ({ ...p, confirmPassword: validateConfirmPassword(confirmPassword, val) }));
                  }
                  if (error) clearError();
                }}
                onBlur={() => {
                  if (password) {
                    setFieldErrors((p) => ({ ...p, password: validatePassword(password) }));
                  }
                }}
                disabled={isLoading || !!successMessage}
              />
              <button
                type="button"
                className="input-trailing-btn"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
                title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {/* Password Strength Meter */}
            {password && (() => {
              const { level, label } = getPasswordStrength(password);
              const colors = ['#e74c3c', '#e67e22', '#27ae60'];
              const segmentColors = [
                level >= 1 ? colors[0] : '#e0e0e0',
                level >= 2 ? colors[1] : '#e0e0e0',
                level >= 3 ? colors[2] : '#e0e0e0',
              ];
              const labelColor = level === 1 ? '#e74c3c' : level === 2 ? '#e67e22' : '#27ae60';
              return (
                <div style={{ marginTop: '6px', marginBottom: '2px' }}>
                  <div style={{ display: 'flex', gap: '4px', marginBottom: '3px' }}>
                    {segmentColors.map((color, i) => (
                      <div key={i} style={{ flex: 1, height: '4px', borderRadius: '2px', backgroundColor: color, transition: 'background-color 0.2s' }} />
                    ))}
                  </div>
                  <span style={{ fontSize: '12px', color: labelColor, fontWeight: 500 }}>
                    Độ mạnh mật khẩu: <strong>{label}</strong>
                  </span>
                </div>
              );
            })()}
            {fieldErrors.password && (
              <div className="field-error">
                <AlertCircle size={13} />
                <span>{fieldErrors.password}</span>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div className={`form-group ${fieldErrors.confirmPassword ? 'has-error' : ''}`}>
            <label htmlFor="confirmPassword">
              Xác nhận mật khẩu <span className="required-star">*</span>
            </label>
            <div className="input-with-icon">
              <Lock size={16} className="input-leading-icon" />
              <input
                ref={confirmPasswordRef}
                id="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                className={fieldErrors.confirmPassword ? 'input-error' : ''}
                placeholder="Nhập lại mật khẩu vừa đặt"
                value={confirmPassword}
                onChange={(e) => {
                  const val = e.target.value;
                  setConfirmPassword(val);
                  if (fieldErrors.confirmPassword) {
                    setFieldErrors((p) => ({ ...p, confirmPassword: validateConfirmPassword(val, password) }));
                  }
                  if (error) clearError();
                }}
                onBlur={() => {
                  if (confirmPassword) {
                    setFieldErrors((p) => ({ ...p, confirmPassword: validateConfirmPassword(confirmPassword, password) }));
                  }
                }}
                disabled={isLoading || !!successMessage}
              />
            </div>
            {fieldErrors.confirmPassword && (
              <div className="field-error">
                <AlertCircle size={13} />
                <span>{fieldErrors.confirmPassword}</span>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="auth-btn"
            disabled={isLoading || !!successMessage}
          >
            {isLoading ? (
              <>
                <Loader2 size={18} className="spin" />
                <span>Đang tạo tài khoản...</span>
              </>
            ) : (
              'Tạo tài khoản'
            )}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Đã có tài khoản?{' '}
            <Link to="/login">Đăng nhập ngay</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
