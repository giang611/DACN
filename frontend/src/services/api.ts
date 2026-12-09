import axios from 'axios';
import type {
  AuthResponse,
  Comment,
  Document,
  DocumentShare,
  DocumentVersion,
  Folder,
  User,
  VersionDetailResponse,
} from '../types';

const api = axios.create({
  baseURL: 'http://localhost:3000',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || '';
    const isAuthEndpoint = requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

    if (error.response?.status === 401 && !isAuthEndpoint) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth
export const login = async (email: string, password: string): Promise<AuthResponse> => {
  const { data } = await api.post<AuthResponse>('/api/auth/login', { email, password });
  return data;
};

export const register = async (fullName: string, email: string, password: string): Promise<AuthResponse> => {
  const { data } = await api.post<AuthResponse>('/api/auth/register', { fullName, email, password });
  return data;
};

export const getProfile = async (): Promise<User> => {
  const { data } = await api.get<User>('/api/auth/profile');
  return data;
};

export const updateProfile = async (profileData: { fullName?: string; avatarUrl?: string }): Promise<User> => {
  const { data } = await api.put<User>('/api/auth/profile', profileData);
  return data;
};

export const changePassword = async (currentPassword: string, newPassword: string): Promise<{ message: string }> => {
  const { data } = await api.post<{ message: string }>('/api/auth/change-password', {
    currentPassword,
    newPassword,
  });
  return data;
};

// Documents
export const getDocuments = async (folderId?: string | null, search?: string): Promise<Document[]> => {
  const params: Record<string, string> = {};
  if (folderId) params.folderId = folderId;
  if (search) params.search = search;
  const { data } = await api.get<Document[]>('/api/documents', { params });
  return data;
};

export const createDocument = async (title: string, folderId?: string | null): Promise<Document> => {
  const body: Record<string, string> = { title };
  if (folderId) body.folderId = folderId;
  const { data } = await api.post<Document>('/api/documents', body);
  return data;
};

export const getDocument = async (id: string): Promise<Document> => {
  const { data } = await api.get<Document>(`/api/documents/${id}`);
  return data;
};

export const updateDocument = async (
  id: string,
  updates: Partial<Pick<Document, 'title' | 'content' | 'folderId'>> & { sessionId?: string }
): Promise<Document> => {
  const { data } = await api.put<Document>(`/api/documents/${id}`, updates);
  return data;
};

export const deleteDocument = async (id: string): Promise<void> => {
  await api.delete(`/api/documents/${id}`);
};

// Folders
export const getFolders = async (): Promise<Folder[]> => {
  const { data } = await api.get<Folder[]>('/api/folders');
  return data;
};

export const createFolder = async (name: string, parentId?: string | null): Promise<Folder> => {
  const body: Record<string, string> = { name };
  if (parentId) body.parentId = parentId;
  const { data } = await api.post<Folder>('/api/folders', body);
  return data;
};

export const updateFolder = async (id: string, name: string): Promise<Folder> => {
  const { data } = await api.put<Folder>(`/api/folders/${id}`, { name });
  return data;
};

export const deleteFolder = async (id: string): Promise<void> => {
  await api.delete(`/api/folders/${id}`);
};

// Sharing
export const shareDocument = async (documentId: string, email: string, permission: 'viewer' | 'editor'): Promise<DocumentShare> => {
  const { data } = await api.post<DocumentShare>('/api/shares', { documentId, email, permission });
  return data;
};

export const getShares = async (documentId: string): Promise<DocumentShare[]> => {
  const { data } = await api.get<DocumentShare[]>(`/api/shares/${documentId}`);
  return data;
};

export const removeShare = async (_documentId: string, shareId: string): Promise<void> => {
  await api.delete(`/api/shares/${shareId}`);
};

// Comments
export const getComments = async (documentId: string): Promise<Comment[]> => {
  const { data } = await api.get<Comment[]>('/api/comments', { params: { documentId } });
  return data;
};

export const createComment = async (documentId: string, content: string): Promise<Comment> => {
  const { data } = await api.post<Comment>('/api/comments', { documentId, content });
  return data;
};

export const updateComment = async (_documentId: string, commentId: string, updates: Partial<Pick<Comment, 'content' | 'resolved'>>): Promise<Comment> => {
  const { data } = await api.put<Comment>(`/api/comments/${commentId}`, updates);
  return data;
};

export const deleteComment = async (_documentId: string, commentId: string): Promise<void> => {
  await api.delete(`/api/comments/${commentId}`);
};

// Export
export const exportPdf = async (documentId: string): Promise<Blob> => {
  const { data } = await api.get(`/api/export/${documentId}/pdf`, {
    responseType: 'blob',
  });
  return data;
};

// Version History
export const getVersions = async (documentId: string): Promise<DocumentVersion[]> => {
  const { data } = await api.get<DocumentVersion[]>(`/api/documents/${documentId}/versions`);
  return data;
};

export const getVersionContent = async (
  documentId: string,
  versionId: string
): Promise<VersionDetailResponse> => {
  const { data } = await api.get<VersionDetailResponse>(
    `/api/documents/${documentId}/versions/${versionId}`
  );
  return data;
};

export const renameVersion = async (
  documentId: string,
  versionId: string,
  name: string
): Promise<DocumentVersion> => {
  const { data } = await api.patch<DocumentVersion>(
    `/api/documents/${documentId}/versions/${versionId}/name`,
    { name }
  );
  return data;
};

export const restoreVersion = async (documentId: string, versionId: string): Promise<{ content: string }> => {
  const { data } = await api.post<{ content: string }>(`/api/documents/${documentId}/versions/${versionId}/restore`);
  return data;
};

export default api;
