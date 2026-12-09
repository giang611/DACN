import { Injectable } from '@nestjs/common';
import * as Y from 'yjs';

export interface ConnectedUser {
  userId: string;
  email: string;
  fullName: string;
  socketId: string;
}

interface DocumentRoom {
  documentId: string;
  users: Map<string, ConnectedUser>;
  ydoc: Y.Doc;
}

@Injectable()
export class CollaborationService {
  private rooms: Map<string, DocumentRoom> = new Map();

  getOrCreateRoom(documentId: string): DocumentRoom {
    if (!this.rooms.has(documentId)) {
      const ydoc = new Y.Doc();
      this.rooms.set(documentId, {
        documentId,
        users: new Map(),
        ydoc,
      });
    }
    return this.rooms.get(documentId)!;
  }

  addUserToRoom(documentId: string, user: ConnectedUser): void {
    const room = this.getOrCreateRoom(documentId);
    room.users.set(user.socketId, user);
  }

  removeUserFromRoom(documentId: string, socketId: string): void {
    const room = this.rooms.get(documentId);
    if (!room) return;

    room.users.delete(socketId);

    if (room.users.size === 0) {
      room.ydoc.destroy();
      this.rooms.delete(documentId);
    }
  }

  removeUserFromAllRooms(socketId: string): string[] {
    const removedFromRooms: string[] = [];

    for (const [documentId, room] of this.rooms) {
      if (room.users.has(socketId)) {
        room.users.delete(socketId);
        removedFromRooms.push(documentId);

        if (room.users.size === 0) {
          room.ydoc.destroy();
          this.rooms.delete(documentId);
        }
      }
    }

    return removedFromRooms;
  }

  getRoomUsers(documentId: string): ConnectedUser[] {
    const room = this.rooms.get(documentId);
    if (!room) return [];
    return Array.from(room.users.values());
  }

  applyYjsUpdate(documentId: string, update: Uint8Array): void {
    const room = this.getOrCreateRoom(documentId);
    Y.applyUpdate(room.ydoc, update);
  }

  getYjsDocState(documentId: string): Uint8Array {
    const room = this.getOrCreateRoom(documentId);
    return Y.encodeStateAsUpdate(room.ydoc);
  }
}
