import { useState, useRef, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Loader2,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Mail,
  Lock,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { GoogleDocsLogo } from '../components/GoogleDocsLogo';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const { login, isLoading, error, clearError } = useAuthStore();
  const navigate = useNavigate();

  const emailInputRef = useRef<HTMLInputElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);

  const isValidEmail = (val: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
  };

  const validateEmail = (val: string): string | undefined => {
    const trimmed = val.trim();
    if (!trimmed) {
      return 'Vui lòng nhập email.';
    }
    if (!isValidEmail(trimmed)) {
      return 'Email không đúng định dạng.';
    }
    return undefined;
  };

  const validatePassword = (val: string): string | undefined => {
    if (!val) {
      return 'Vui lòng nhập mật khẩu.';
    }
    if (val.length < 6) {
      return 'Mật khẩu phải có ít nhất 6 ký tự.';
    }
    return undefined;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clearError();
    setSuccessMessage(null);

    const emailErr = validateEmail(email);
    const passwordErr = validatePassword(password);

    if (emailErr || passwordErr) {
      setFieldErrors({
        email: emailErr,
        password: passwordErr,
      });

      // Focus vào trường lỗi đầu tiên
      if (emailErr) {
        emailInputRef.current?.focus();
      } else if (passwordErr) {
        passwordInputRef.current?.focus();
      }
      return; // Không gửi request lên server nếu frontend validation không hợp lệ
    }

    try {
      await login(email.trim(), password);
      setSuccessMessage('Đăng nhập thành công! Đang chuyển hướng...');
      setTimeout(() => {
        navigate('/dashboard');
      }, 600);
    } catch {
      // Giữ nguyên email, bôi đen mật khẩu để người dùng dễ nhập lại
      passwordInputRef.current?.focus();
      passwordInputRef.current?.select();
    }
  };

  const handleEmailChange = (val: string) => {
    setEmail(val);
    if (fieldErrors.email) {
      // Khi người dùng sửa dữ liệu, tự động validate lại hoặc xóa lỗi
      const err = validateEmail(val);
      setFieldErrors((prev) => ({ ...prev, email: err }));
    }
    if (error) clearError();
  };

  const handleEmailBlur = () => {
    // Validate ngay khi blur khỏi trường email
    if (email) {
      const err = validateEmail(email);
      setFieldErrors((prev) => ({ ...prev, email: err }));
    }
  };

  const handlePasswordChange = (val: string) => {
    setPassword(val);
    if (fieldErrors.password) {
      const err = validatePassword(val);
      setFieldErrors((prev) => ({ ...prev, password: err }));
    }
    if (error) clearError();
  };

  const handlePasswordBlur = () => {
    if (password) {
      const err = validatePassword(password);
      setFieldErrors((prev) => ({ ...prev, password: err }));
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
          <p className="auth-subtitle">Đăng nhập vào tài khoản của bạn</p>
        </div>

        {/* Success Alert Banner */}
        {successMessage && (
          <div className="auth-alert auth-success">
            <CheckCircle2 size={18} className="auth-alert-icon" />
            <div className="auth-alert-text">{successMessage}</div>
          </div>
        )}

        {/* Global Error Alert Banner */}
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
          {/* Email field */}
          <div className={`form-group ${fieldErrors.email ? 'has-error' : ''}`}>
            <label htmlFor="email">
              Địa chỉ Email <span className="required-star">*</span>
            </label>
            <div className="input-with-icon">
              <Mail size={16} className="input-leading-icon" />
              <input
                ref={emailInputRef}
                id="email"
                type="email"
                className={fieldErrors.email ? 'input-error' : ''}
                placeholder="Nhập địa chỉ email của bạn"
                value={email}
                onChange={(e) => handleEmailChange(e.target.value)}
                onBlur={handleEmailBlur}
                disabled={isLoading || !!successMessage}
                autoFocus
              />
            </div>
            {fieldErrors.email && (
              <div className="field-error">
                <AlertCircle size={13} />
                <span>{fieldErrors.email}</span>
              </div>
            )}
          </div>

          {/* Password field */}
          <div className={`form-group ${fieldErrors.password ? 'has-error' : ''}`}>
            <label htmlFor="password">
              Mật khẩu <span className="required-star">*</span>
            </label>
            <div className="input-with-icon">
              <Lock size={16} className="input-leading-icon" />
              <input
                ref={passwordInputRef}
                id="password"
                type={showPassword ? 'text' : 'password'}
                className={fieldErrors.password ? 'input-error' : ''}
                placeholder="Nhập mật khẩu (tối thiểu 6 ký tự)"
                value={password}
                onChange={(e) => handlePasswordChange(e.target.value)}
                onBlur={handlePasswordBlur}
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
            {fieldErrors.password && (
              <div className="field-error">
                <AlertCircle size={13} />
                <span>{fieldErrors.password}</span>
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
                <span>Đang đăng nhập...</span>
              </>
            ) : (
              'Đăng nhập'
            )}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Chưa có tài khoản?{' '}
            <Link to="/register">Tạo tài khoản mới</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
