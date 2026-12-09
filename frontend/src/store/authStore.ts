import { create } from 'zustand';
import type { User } from '../types';
import * as api from '../services/api';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  loadUser: () => Promise<void>;
  updateUserProfile: (data: { fullName?: string; avatarUrl?: string }) => Promise<void>;
  changeUserPassword: (currentPassword: string, newPassword: string) => Promise<string>;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  token: localStorage.getItem('token'),
  isAuthenticated: !!localStorage.getItem('token'),
  isLoading: false,
  error: null,

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.login(email, password);
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      set({
        user: response.user,
        token: response.token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (error: any) {
      let errorMessage = 'Đã xảy ra lỗi khi đăng nhập. Vui lòng thử lại sau.';

      if (!error.response) {
        // Lỗi mất mạng, timeout hoặc máy chủ backend chưa bật
        errorMessage = 'Không thể kết nối đến máy chủ. Vui lòng thử lại.';
      } else {
        const status = error.response.status;
        const resData = error.response.data;
        const rawMsg = Array.isArray(resData?.message) ? resData.message[0] : resData?.message;

        if (status === 401) {
          errorMessage = 'Email hoặc mật khẩu không chính xác.';
        } else if (status === 400) {
          errorMessage = rawMsg || 'Dữ liệu đăng nhập không hợp lệ.';
        } else if (status === 404) {
          errorMessage = 'Tài khoản không tồn tại.';
        } else if (status === 403) {
          errorMessage = 'Tài khoản của bạn đã bị khóa hoặc không có quyền truy cập.';
        } else if (status >= 500) {
          errorMessage = 'Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.';
        } else if (rawMsg) {
          errorMessage = rawMsg;
        }
      }

      set({
        error: errorMessage,
        isLoading: false,
      });
      throw new Error(errorMessage);
    }
  },

  register: async (fullName: string, email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.register(fullName, email, password);
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      set({
        user: response.user,
        token: response.token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (error: any) {
      let errorMessage = 'Đã xảy ra lỗi khi đăng ký. Vui lòng thử lại sau.';

      if (!error.response) {
        errorMessage = 'Không thể kết nối đến máy chủ. Vui lòng thử lại.';
      } else {
        const status = error.response.status;
        const resData = error.response.data;
        const rawMsg = Array.isArray(resData?.message) ? resData.message[0] : resData?.message;

        if (status === 409) {
          errorMessage = 'Email này đã được sử dụng. Vui lòng chọn email khác.';
        } else if (status === 400) {
          errorMessage = rawMsg || 'Thông tin đăng ký không hợp lệ.';
        } else if (status >= 500) {
          errorMessage = 'Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.';
        } else if (rawMsg) {
          errorMessage = rawMsg;
        }
      }

      set({
        error: errorMessage,
        isLoading: false,
      });
      throw new Error(errorMessage);
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      error: null,
    });
  },

  loadUser: async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    set({ isLoading: true });
    try {
      const user = await api.getProfile();
      localStorage.setItem('user', JSON.stringify(user));
      set({ user, isAuthenticated: true, isLoading: false });
    } catch {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      set({ user: null, token: null, isAuthenticated: false, isLoading: false });
    }
  },

  updateUserProfile: async (data: { fullName?: string; avatarUrl?: string }) => {
    set({ isLoading: true, error: null });
    try {
      const updatedUser = await api.updateProfile(data);
      const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
      const mergedUser = { ...currentUser, ...updatedUser };
      localStorage.setItem('user', JSON.stringify(mergedUser));
      set({ user: mergedUser, isLoading: false, error: null });
    } catch (error: any) {
      const resMsg = error.response?.data?.message;
      const message = Array.isArray(resMsg) ? resMsg[0] : resMsg || 'Cập nhật thông tin thất bại.';
      set({ isLoading: false, error: message });
      throw new Error(message);
    }
  },

  changeUserPassword: async (currentPassword: string, newPassword: string) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.changePassword(currentPassword, newPassword);
      set({ isLoading: false, error: null });
      return res.message;
    } catch (error: any) {
      const resMsg = error.response?.data?.message;
      const message = Array.isArray(resMsg) ? resMsg[0] : resMsg || 'Đổi mật khẩu thất bại.';
      set({ isLoading: false, error: message });
      throw new Error(message);
    }
  },

  setError: (error: string | null) => set({ error }),
  clearError: () => set({ error: null }),
}));
