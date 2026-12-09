import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { CollaborationService } from './collaboration.service';
import { DocumentsService } from '../documents/documents.service';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class CollaborationGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(CollaborationGateway.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly collaborationService: CollaborationService,
    private readonly documentsService: DocumentsService,
  ) {}

  async handleConnection(client: Socket): Promise<void> {
    try {
      const token =
        (client.handshake.query?.token as string) ??
        client.handshake.auth?.token;

      if (!token) {
        this.logger.warn(`Client ${client.id} connected without token`);
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token);
      (client as any).user = {
        id: payload.sub,
        email: payload.email,
        fullName: payload.fullName,
      };

      this.logger.log(`Client connected: ${client.id} (user: ${payload.email})`);
    } catch {
      this.logger.warn(`Client ${client.id} failed authentication`);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket): void {
    const user = (client as any).user;
    if (!user) return;

    const removedFromRooms = this.collaborationService.removeUserFromAllRooms(
      client.id,
    );

    for (const documentId of removedFromRooms) {
      const roomUsers = this.collaborationService.getRoomUsers(documentId);
      this.server.to(documentId).emit('userLeft', {
        userId: user.id,
        users: roomUsers,
      });
    }

    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('joinDocument')
  async handleJoinDocument(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { documentId: string; clientState?: number[] },
  ): Promise<void> {
    const user = (client as any).user;
    if (!user) return;

    const { documentId, clientState } = data;

    try {
      // Verify user has access to the document
      const document = await this.documentsService.findOne(documentId, user.id);

      client.join(documentId);

      this.collaborationService.addUserToRoom(documentId, {
        userId: user.id,
        email: user.email,
        fullName: user.fullName,
        socketId: client.id,
      });

      // Nếu client có dữ liệu thay đổi lúc mất mạng (offline), merge ngay vào room và broadcast cho mọi người
      if (clientState && Array.isArray(clientState) && clientState.length > 0) {
        try {
          const clientUpdate = new Uint8Array(clientState);
          this.collaborationService.applyYjsUpdate(documentId, clientUpdate);

          // Bắn các thay đổi lúc offline của client này tới các thành viên khác
          client.to(documentId).emit('yjsUpdate', {
            update: clientState,
            userId: user.id,
            fullName: user.fullName,
          });
        } catch (err: any) {
          this.logger.error(`Error merging clientState on join: ${err.message}`);
        }
      }

      const roomUsers = this.collaborationService.getRoomUsers(documentId);
      const yjsState = this.collaborationService.getYjsDocState(documentId);

      // Send current document state + CRDT binary state vector to the joining user
      client.emit('documentState', {
        documentId,
        content: document.content,
        yjsState: yjsState ? Array.from(yjsState) : null,
        users: roomUsers,
      });

      // Notify others in the room
      client.to(documentId).emit('userJoined', {
        userId: user.id,
        email: user.email,
        fullName: user.fullName,
        users: roomUsers,
      });

      this.logger.log(`User ${user.email} joined document ${documentId} (CRDT enabled)`);
    } catch {
      client.emit('error', { message: 'Cannot access this document' });
    }
  }

  @SubscribeMessage('leaveDocument')
  handleLeaveDocument(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { documentId: string },
  ): void {
    const user = (client as any).user;
    if (!user) return;

    const { documentId } = data;

    client.leave(documentId);
    this.collaborationService.removeUserFromRoom(documentId, client.id);

    const roomUsers = this.collaborationService.getRoomUsers(documentId);
    this.server.to(documentId).emit('userLeft', {
      userId: user.id,
      users: roomUsers,
    });

    this.logger.log(`User ${user.email} left document ${documentId}`);
  }

  // --- CRDT (Yjs) Binary Update Handler ---
  @SubscribeMessage('yjsUpdate')
  handleYjsUpdate(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { documentId: string; update: number[] },
  ): void {
    const user = (client as any).user;
    if (!user) return;

    const { documentId, update } = data;
    if (!update || !Array.isArray(update)) return;

    try {
      const uint8Update = new Uint8Array(update);
      this.collaborationService.applyYjsUpdate(documentId, uint8Update);

      // Broadcast CRDT binary delta to all other peers in the room
      client.to(documentId).emit('yjsUpdate', {
        update,
        userId: user.id,
        fullName: user.fullName,
      });
    } catch (err: any) {
      this.logger.error(`Error processing Yjs CRDT update: ${err.message}`);
    }
  }

  @SubscribeMessage('awarenessUpdate')
  handleAwarenessUpdate(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { documentId: string; update: number[] },
  ): void {
    const user = (client as any).user;
    if (!user || !data?.documentId || !data?.update) return;

    // Relay awareness binary update to all other peers in the room
    client.to(data.documentId).emit('awarenessUpdate', {
      update: data.update,
      userId: user.id,
    });
  }

  @SubscribeMessage('docUpdate')
  handleDocUpdate(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { documentId: string; update?: any; content?: string },
  ): void {
    const user = (client as any).user;
    if (!user) return;

    const { documentId, update, content } = data;

    client.to(documentId).emit('docUpdate', {
      update,
      content,
      userId: user.id,
      fullName: user.fullName,
    });
  }

  @SubscribeMessage('cursorUpdate')
  handleCursorUpdate(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: {
      documentId: string;
      cursor: { index: number; length: number; name: string; color: string };
    },
  ): void {
    const user = (client as any).user;
    if (!user) return;

    const { documentId, cursor } = data;

    client.to(documentId).emit('cursorUpdate', {
      userId: user.id,
      fullName: user.fullName,
      cursor,
    });
  }
}
