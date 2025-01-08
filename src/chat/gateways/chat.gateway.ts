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
import { WsAuthGuard } from '../guards/WsAuthGuard';
import { UseGuards } from '@nestjs/common';
import { UnauthorizedException, ForbiddenException } from '@nestjs/common';

@WebSocketGateway({
  namespace: '/chat',
  cors: {
    origin: ['http://localhost:3000', 'https://kdt-react-node-1-team02.elicecoding.com']
  }
})
@UseGuards(WsAuthGuard)
export class ChatGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  constructor(private readonly chatService: ChatService) {}

  afterInit(server: Server) {
    console.log('WebSocket Gateway Initialized');
  }

  handleConnection(@ConnectedSocket() client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(@ConnectedSocket() client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('createOrJoinRoom')
  async handleCreateOrJoinRoom(@ConnectedSocket() client: Socket) {
    const user = client.data.user;

    if (!user || !user.id) {
      throw new UnauthorizedException('유효하지 않은 사용자입니다.');
    }

    try {
      const room = await this.chatService.getOrCreateRoom(user.id);

      client.join(`room-${room.id}`);

      const messages = await this.chatService.getMessagesByChatRoom(room.id);

      client.emit('roomJoined', {
        success: true,
        roomId: room.id,
        messages: messages,
        message: `Room with ID ${room.id} joined successfully.`,
      });

      const enterMessage = `${user.name}님이 상담채팅에 입장했습니다.`;
      this.server.to(`room-${room.id}`).emit('message', {
        senderName: 'System',
        content: enterMessage,
      });
    } catch (error) {
      client.emit('roomJoined', {
        success: false,
        message: `Failed to join room: ${error.message}`,
      });
    }
  }

  @SubscribeMessage('joinRoom')
  async handleJoinRoom(
    @MessageBody() roomId: number,
    @ConnectedSocket() client: Socket,
  ) {
    const user = client.data.user;

    if (!user || !user.id) {
      throw new UnauthorizedException('유효하지 않은 사용자입니다.');
    }

    try {
      const { room, messages } = await this.chatService.joinRoom(
        roomId,
        user.id,
        user.admin,
      );

      client.join(`room-${room.id}`);
      client.emit('roomMessages', messages);

      if (user.admin) {
        const enterMessage = `관리자 ${user.name}님이 상담채팅에 입장했습니다.`;
        this.server.to(`room-${room.id}`).emit('message', {
          senderName: 'System',
          content: enterMessage,
        });
      }
    } catch (error) {
      console.error('[ERROR] joinRoom failed:', error.message);
      throw new ForbiddenException(error.message);
    }
  }

  // 메시지 전송
  @SubscribeMessage('sendMessage')
  async handleSendMessage(
    @MessageBody()
    data: { roomId: number; message: string; senderName: string },
    @ConnectedSocket() client: Socket,
  ) {
    const user = client.data.user;

    if (!user || !user.id) {
      console.error('유저 정보가 누락되었습니다:', client.data);
      throw new UnauthorizedException('유효하지 않은 사용자입니다.');
    }

    const { roomId, message, senderName } = data;
    if (!roomId || !message || !senderName) {
      console.error('[ERROR] Invalid data provided:', data);
      throw new Error('roomId, message 또는 senderName이 제공되지 않았습니다.');
    }
    if (user.name !== senderName) {
      throw new ForbiddenException(
        '전송자 이름이 로그인한 유저와 일치하지 않습니다.',
      );
    }

    const isMemberOfRoom = client.rooms.has(`room-${roomId}`);
    if (!isMemberOfRoom) {
      console.error(`[ERROR] User ${user.id} is not in Room ${roomId}`);
      throw new ForbiddenException(
        '해당 채팅방에 메시지를 보낼 권한이 없습니다.',
      );
    }

    try {
      const newMessage = await this.chatService.saveMessage(
        roomId,
        user.id,
        message,
      );

      this.server.to(`room-${roomId}`).emit('message', {
        content: newMessage.content,
        senderName: senderName,
      });
    } catch (error) {
      console.error('[ERROR] Message saving failed:', error.message);
      throw new Error('메시지 전송 중 오류가 발생했습니다.');
    }
  }

  @SubscribeMessage('leaveRoom')
  async handleLeaveRoom(
    @MessageBody() roomId: number,
    @ConnectedSocket() client: Socket,
  ) {
    const user = client.data.user;

    if (!user || !user.id) {
      console.error('유저 정보가 누락되었습니다:', client.data);
      throw new UnauthorizedException('유효하지 않은 사용자입니다.');
    }

    client.leave(`room-${roomId}`);

    this.server.to(`room-${roomId}`).emit('userLeft', {
      message: `${user.name}님이 채팅을 종료했습니다.`,
    });
  }
}
