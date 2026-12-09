import { useState } from 'react';
import {
  ChevronRight,
  ChevronDown,
  Folder,
  FolderOpen,
  FolderPlus,
  Plus,
  Trash2,
  Edit3,
} from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import type { Folder as FolderType } from '../../types';

interface FolderTreeProps {
  selectedFolderId: string | null;
  onSelectFolder: (folderId: string | null) => void;
}

interface FolderNodeProps {
  folder: FolderType;
  level: number;
  selectedFolderId: string | null;
  onSelectFolder: (folderId: string | null) => void;
  allFolders: FolderType[];
}

function FolderNode({ folder, level, selectedFolderId, onSelectFolder, allFolders }: FolderNodeProps) {
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(folder.name);
  const { updateFolder, deleteFolder } = useDocumentStore();

  const children = allFolders.filter((f) => f.parentId === folder.id);
  const isSelected = selectedFolderId === folder.id;

  const handleRename = async () => {
    if (editName.trim() && editName.trim() !== folder.name) {
      await updateFolder(folder.id, editName.trim());
    }
    setEditing(false);
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(`Delete folder "${folder.name}"?`)) {
      await deleteFolder(folder.id);
      if (selectedFolderId === folder.id) {
        onSelectFolder(null);
      }
    }
  };

  return (
    <div className="folder-node">
      <div
        className={`folder-item ${isSelected ? 'selected' : ''}`}
        style={{ paddingLeft: `${12 + level * 16}px` }}
        onClick={() => onSelectFolder(isSelected ? null : folder.id)}
      >
        <button
          className="folder-toggle"
          onClick={(e) => {
            e.stopPropagation();
            setExpanded(!expanded);
          }}
        >
          {children.length > 0 ? (
            expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />
          ) : (
            <span style={{ width: 14 }} />
          )}
        </button>
        {expanded ? (
          <FolderOpen size={16} className="folder-icon" />
        ) : (
          <Folder size={16} className="folder-icon" />
        )}
        {editing ? (
          <input
            className="folder-rename-input"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            onBlur={handleRename}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleRename();
              if (e.key === 'Escape') setEditing(false);
            }}
            onClick={(e) => e.stopPropagation()}
            autoFocus
          />
        ) : (
          <span className="folder-name">{folder.name}</span>
        )}
        <div className="folder-actions">
          <button
            className="folder-action-btn"
            onClick={(e) => {
              e.stopPropagation();
              setEditing(true);
              setEditName(folder.name);
            }}
            title="Rename"
          >
            <Edit3 size={12} />
          </button>
          <button
            className="folder-action-btn"
            onClick={handleDelete}
            title="Delete"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>
      {expanded && children.length > 0 && (
        <div className="folder-children">
          {children.map((child) => (
            <FolderNode
              key={child.id}
              folder={child}
              level={level + 1}
              selectedFolderId={selectedFolderId}
              onSelectFolder={onSelectFolder}
              allFolders={allFolders}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function FolderTree({ selectedFolderId, onSelectFolder }: FolderTreeProps) {
  const { folders, createFolder } = useDocumentStore();
  const [creating, setCreating] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  const rootFolders = folders.filter((f) => !f.parentId);

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) {
      setCreating(false);
      return;
    }
    try {
      await createFolder(newFolderName.trim(), selectedFolderId);
      setNewFolderName('');
      setCreating(false);
    } catch {
      // error
    }
  };

  return (
    <div className="folder-tree">
      <div className="folder-tree-header">
        <h3>Folders</h3>
        <button
          className="icon-btn"
          onClick={() => setCreating(true)}
          title="New Folder"
        >
          <FolderPlus size={18} />
        </button>
      </div>

      <div className="folder-tree-list">
        <div
          className={`folder-item all-docs ${selectedFolderId === null ? 'selected' : ''}`}
          onClick={() => onSelectFolder(null)}
        >
          <Folder size={16} className="folder-icon" />
          <span className="folder-name">All Documents</span>
        </div>

        {rootFolders.map((folder) => (
          <FolderNode
            key={folder.id}
            folder={folder}
            level={0}
            selectedFolderId={selectedFolderId}
            onSelectFolder={onSelectFolder}
            allFolders={folders}
          />
        ))}

        {creating && (
          <div className="folder-item new-folder-item">
            <Plus size={16} className="folder-icon" />
            <input
              className="folder-rename-input"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              onBlur={handleCreateFolder}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateFolder();
                if (e.key === 'Escape') { setCreating(false); setNewFolderName(''); }
              }}
              placeholder="Folder name"
              autoFocus
            />
          </div>
        )}
      </div>
    </div>
  );
}
