import {
  WebSocketGateway,
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Injectable } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
@Injectable()
export class NotificationGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private connectedUsers: Map<string, string> = new Map();

  handleConnection(client: Socket): void {
    console.log(`Client connected: ${client.id}`);
    console.log('Query Parameters:', client.handshake.query);
    const userId = client.handshake.query.userId as string;
    if (userId) {
      this.connectedUsers.set(userId, client.id);
      console.log(`Connected userId: ${userId}`);
    } else {
      console.log(`Connection attempt without userId: ${client.id}`);
    }
    console.log('Connected users:', this.connectedUsers);
  }

  handleDisconnect(client: Socket): void {
    console.log(`Client disconnected: ${client.id}`);
    const userId = [...this.connectedUsers.entries()].find(
      ([_, socketId]) => socketId === client.id,
    )?.[0];
    if (userId) {
      this.connectedUsers.delete(userId);
    }
    console.log('Connected users:', this.connectedUsers);
  }

  sendNotification(userId: string, message: string, type: string): void {
    const socketId = this.connectedUsers.get(userId);
    console.log(`Sending notification to socketId: ${socketId}`);
    if (socketId) {
      console.log(`Sending notification to socketId: ${socketId}`);
      this.server.to(socketId).emit('notification', { message, type });
    } else {
      console.log(`No active socket connection for userId: ${userId}`);
      console.log('Current connected users:', this.connectedUsers);
    }
  }
}
