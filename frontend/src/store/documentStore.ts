import { create } from 'zustand';
import type { Document, Folder } from '../types';
import * as api from '../services/api';

interface DocumentState {
  documents: Document[];
  currentDocument: Document | null;
  folders: Folder[];
  isLoading: boolean;
  error: string | null;
  fetchDocuments: (folderId?: string | null, search?: string) => Promise<void>;
  fetchFolders: () => Promise<void>;
  createDocument: (title: string, folderId?: string | null) => Promise<Document>;
  updateDocument: (
    id: string,
    updates: Partial<Pick<Document, 'title' | 'content' | 'folderId'>> & { sessionId?: string }
  ) => Promise<void>;
  deleteDocument: (id: string) => Promise<void>;
  setCurrentDocument: (doc: Document | null) => void;
  createFolder: (name: string, parentId?: string | null) => Promise<Folder>;
  updateFolder: (id: string, name: string) => Promise<void>;
  deleteFolder: (id: string) => Promise<void>;
}

export const useDocumentStore = create<DocumentState>((set, get) => ({
  documents: [],
  currentDocument: null,
  folders: [],
  isLoading: false,
  error: null,

  fetchDocuments: async (folderId?: string | null, search?: string) => {
    set({ isLoading: true, error: null });
    try {
      const documents = await api.getDocuments(folderId, search);
      set({ documents, isLoading: false });
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      set({ error: err.response?.data?.message || 'Failed to fetch documents', isLoading: false });
    }
  },

  fetchFolders: async () => {
    try {
      const folders = await api.getFolders();
      set({ folders });
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      set({ error: err.response?.data?.message || 'Failed to fetch folders' });
    }
  },

  createDocument: async (title: string, folderId?: string | null) => {
    const doc = await api.createDocument(title, folderId);
    set({ documents: [doc, ...get().documents] });
    return doc;
  },

  updateDocument: async (id: string, updates) => {
    const updated = await api.updateDocument(id, updates);
    set({
      documents: get().documents.map((d) => (d.id === id ? updated : d)),
      currentDocument: get().currentDocument?.id === id ? updated : get().currentDocument,
    });
  },

  deleteDocument: async (id: string) => {
    await api.deleteDocument(id);
    set({
      documents: get().documents.filter((d) => d.id !== id),
      currentDocument: get().currentDocument?.id === id ? null : get().currentDocument,
    });
  },

  setCurrentDocument: (doc: Document | null) => set({ currentDocument: doc }),

  createFolder: async (name: string, parentId?: string | null) => {
    const folder = await api.createFolder(name, parentId);
    set({ folders: [...get().folders, folder] });
    return folder;
  },

  updateFolder: async (id: string, name: string) => {
    const updated = await api.updateFolder(id, name);
    set({
      folders: get().folders.map((f) => (f.id === id ? updated : f)),
    });
  },

  deleteFolder: async (id: string) => {
    await api.deleteFolder(id);
    set({
      folders: get().folders.filter((f) => f.id !== id),
    });
  },
}));
