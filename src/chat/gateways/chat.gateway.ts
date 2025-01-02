import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from '../chat.service';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException, Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
})
export class ChatGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly connectedUsers: Map<string, string> = new Map();
  private readonly logger = new Logger(ChatGateway.name);

  constructor(
    private readonly chatService: ChatService,
    private readonly jwtService: JwtService,
  ) {}

  afterInit(server: Server) {
    this.logger.log('Socket.IO server initialized');
  }

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth?.token;
      if (!token) {
        throw new UnauthorizedException('No token provided');
      }

      const userInfo = this.jwtService.verify(token);
      const userId = userInfo.id;

      if (userId) {
        this.connectedUsers.set(userId, client.id);
        client.data.user = userInfo;
        this.logger.log(
          `Client connected: ${client.id}, User ID: ${userId}, Email: ${userInfo.email}`,
        );
      } else {
        this.logger.warn(`Connection attempt without userId: ${client.id}`);
        client.disconnect();
      }
    } catch (error) {
      this.logger.error(
        `Connection failed for client: ${client.id}. Error: ${error.message}`,
      );
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const userId = [...this.connectedUsers.entries()].find(
      ([, socketId]) => socketId === client.id,
    )?.[0];

    if (userId) {
      this.connectedUsers.delete(userId);
      this.logger.log(`Client disconnected: ${client.id}, User ID: ${userId}`);
    } else {
      this.logger.warn(
        `Disconnected client not found in connected users: ${client.id}`,
      );
    }
  }

  @SubscribeMessage('joinRoom')
  async handleJoinRoom(
    @MessageBody('roomId') roomId: string,
    @ConnectedSocket() client: Socket,
  ) {
    try {
      client.join(roomId);
      this.logger.log(
        `Client ${client.id} (User ID: ${client.data.user.id}) joined room ${roomId}`,
      );
      client.emit('joinedRoom', { roomId });
    } catch (error) {
      this.logger.error(
        `joinRoom failed for client: ${client.id}. Error: ${error.message}`,
      );
      client.emit('error', { message: 'Failed to join room' });
    }
  }

  @SubscribeMessage('sendMessage')
  async handleSendMessage(
    @MessageBody() data: { roomId: string; message: string },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      this.logger.log(
        `sendMessage event received from Client ID: ${client.id}, Data: ${JSON.stringify(data)}`,
      );

      const chatMessage = await this.chatService.saveMessage(
        Number(data.roomId),
        client.data.user.id,
        client.data.user.email, // sender name or email
        data.message,
      );

      this.server.to(data.roomId).emit('newMessage', chatMessage);
      this.logger.log(
        `Message sent to room ${data.roomId} by Client ${client.id}`,
      );
    } catch (error) {
      this.logger.error(
        `sendMessage failed for client: ${client.id}. Error: ${error.message}`,
      );
      client.emit('error', { message: 'Failed to send message' });
    }
  }

  @SubscribeMessage('leaveRoom')
  async handleLeaveRoom(
    @MessageBody('roomId') roomId: string,
    @ConnectedSocket() client: Socket,
  ) {
    try {
      client.leave(roomId);
      this.logger.log(
        `Client ${client.id} (User ID: ${client.data.user.id}) left room ${roomId}`,
      );
      client.emit('leftRoom', { roomId });
    } catch (error) {
      this.logger.error(
        `leaveRoom failed for client: ${client.id}. Error: ${error.message}`,
      );
      client.emit('error', { message: 'Failed to leave room' });
    }
  }

  @SubscribeMessage('getAllRooms')
  async handleGetAllRooms(@ConnectedSocket() client: Socket) {
    try {
      const userId = client.data.user.id;
      const rooms = await this.chatService.getAllRooms(userId);
      client.emit('allRooms', rooms);
      this.logger.log(`All rooms sent to Client ${client.id}`);
    } catch (error) {
      this.logger.error(
        `getAllRooms failed for client: ${client.id}. Error: ${error.message}`,
      );
      client.emit('error', { message: 'Failed to retrieve rooms' });
    }
  }
}
