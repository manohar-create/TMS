import {
  WebSocketGateway, WebSocketServer, OnGatewayInit,
} from '@nestjs/websockets';
import { Server } from 'socket.io';
import { NotificationsService } from './notifications.service';

@WebSocketGateway({ cors: { origin: '*' } })
export class NotificationsGateway implements OnGatewayInit {
  @WebSocketServer() server: Server;
  private userSockets = new Map<string, Set<string>>();

  constructor(private notificationsService: NotificationsService) {}

  afterInit() {
    this.notificationsService.setGateway(this);
  }

  handleConnection(client: any) {
    const userId = client.handshake?.auth?.userId;
    if (userId) {
      if (!this.userSockets.has(userId)) {
        this.userSockets.set(userId, new Set());
      }
      this.userSockets.get(userId)!.add(client.id);
    }
  }

  handleDisconnect(client: any) {
    for (const [userId, sockets] of this.userSockets) {
      sockets.delete(client.id);
      if (!sockets.size) this.userSockets.delete(userId);
    }
  }

  sendToUser(userId: string, data: any) {
    const sockets = this.userSockets.get(userId);
    if (sockets) {
      for (const socketId of sockets) {
        this.server.to(socketId).emit('notification', data);
      }
    }
  }
}
