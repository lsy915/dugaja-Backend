import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChatRoom } from './entities/chat-room.entity';
import { ChatMessage } from './entities/chat-message.entity';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(ChatRoom)
    private readonly chatRoomRepository: Repository<ChatRoom>,
    @InjectRepository(ChatMessage)
    private readonly messageRepository: Repository<ChatMessage>,
  ) {}

  async getOrCreateRoom(userId: string): Promise<ChatRoom> {
    console.log('[DEBUG] getOrCreateRoom - User ID:', userId);

    let room = await this.chatRoomRepository.findOne({
      where: { user: { id: userId } },
      relations: ['user', 'admin', 'messages'],
    });

    if (!room) {
      console.log(
        '[DEBUG] Room not found. Creating new room for User:',
        userId,
      );

      room = this.chatRoomRepository.create({
        user: { id: userId },
      });
      room = await this.chatRoomRepository.save(room);

      console.log('[DEBUG] New Room Created:', room);
    } else {
      console.log('[DEBUG] Room Found:', room);
    }

    return room;
  }

  async joinRoom(
    roomId: number,
    userId: string,
  ): Promise<{ room: ChatRoom; messages: any[] }> {
    const room = await this.getChatRoomById(roomId);

    if (!room) {
      throw new Error('해당 채팅방이 존재하지 않습니다.');
    }

    if (room.admin?.id !== userId && room.user.id !== userId) {
      throw new Error('해당 채팅방에 접근할 권한이 없습니다.');
    }

    const messages = await this.getMessagesByChatRoom(roomId);

    return { room, messages };
  }

  async getChatRoomById(roomId: number): Promise<ChatRoom | null> {
    return await this.chatRoomRepository.findOne({
      where: { id: roomId },
      relations: ['user', 'admin', 'messages'],
    });
  }

  async getMessagesByChatRoom(roomId: number): Promise<any[]> {
    const messages = await this.messageRepository.find({
      where: { chatRoom: { id: roomId } },
      relations: ['sender'],
    });

    return messages.map((message) => ({
      messageId: message.id,
      content: message.content,
      senderName: message.sender.name,
    }));
  }

  async saveMessage(
    roomId: number,
    userId: string,
    content: string,
  ): Promise<ChatMessage> {
    console.log('[DEBUG] saveMessage Input:', { roomId, userId, content });
    const room = await this.chatRoomRepository.findOne({
      where: { id: roomId },
      relations: ['user', 'admin'],
    });

    if (!room) {
      console.error('[ERROR] Room not found:', roomId);
      throw new Error(`채팅방 ID ${roomId}이(가) 존재하지 않습니다.`);
    }

    if (
      room.user.id !== userId &&
      room.admin?.id !== userId &&
      room.admin !== null
    ) {
      console.error('[ERROR] Unauthorized user for this room:', {
        userId,
        room,
      });
      throw new Error('해당 채팅방에 메시지를 보낼 권한이 없습니다.');
    }

    const message = this.messageRepository.create({
      chatRoom: { id: roomId },
      sender: { id: userId },
      content,
    });
    return await this.messageRepository.save(message);
  }

  async getAllChatRooms(): Promise<any[]> {
    const chatRooms = await this.chatRoomRepository.find({
      relations: ['user', 'admin', 'messages'],
      order: { createdAt: 'DESC' },
    });

    return chatRooms.map((room) => ({
      roomId: room.id,
      userName: room.user.name,
      adminName: room.admin?.name || '미배정',
      createdAt: room.createdAt,
      recentMessage:
        room.messages?.[room.messages.length - 1]?.content || 'No messages yet',
    }));
  }
}
