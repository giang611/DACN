export interface User {
  id: string;
  fullName: string;
  email: string;
  avatarUrl?: string | null;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Document {
  id: string;
  title: string;
  content: string;
  ownerId: string;
  owner?: User;
  folderId?: string | null;
  folder?: Folder;
  shares?: DocumentShare[];
  comments?: Comment[];
  createdAt: string;
  updatedAt: string;
}

export interface Folder {
  id: string;
  name: string;
  parentId?: string | null;
  ownerId: string;
  children?: Folder[];
  documents?: Document[];
  createdAt: string;
  updatedAt: string;
}

export interface DocumentShare {
  id: string;
  documentId: string;
  userId: string;
  user?: User;
  permission: 'viewer' | 'editor';
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  content: string;
  documentId: string;
  userId: string;
  user?: User;
  resolved: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentVersion {
  id: string;
  documentId: string;
  authorId: string;
  author?: User;
  versionNumber: number;
  type: 'snapshot' | 'delta';
  name?: string | null;
  sessionId?: string | null;
  content?: string | null;
  summary?: string;
  addedWords?: number;
  removedWords?: number;
  patchBytes?: number;
  fullBytes?: number;
  createdAt: string;
}

export interface VersionWordDiff {
  value: string;
  added?: boolean;
  removed?: boolean;
}

export interface VersionDetailResponse {
  content: string;
  previousContent: string;
  wordDiff: VersionWordDiff[];
  patch: string | null;
}

export interface AuthResponse {
  user: User;
  token: string;
}
