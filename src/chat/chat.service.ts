import { Injectable, NotFoundException } from '@nestjs/common';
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
    private readonly chatMessageRepository: Repository<ChatMessage>,
  ) {}

  /**
   * 1:1 채팅방 생성 또는 기존 채팅방 반환
   * @param userId 사용자 ID
   * @returns 생성된 채팅방 또는 기존 채팅방
   */
  async createOrGetRoom(userId: string): Promise<ChatRoom> {
    // 기존 채팅방 조회
    let room = await this.chatRoomRepository.findOne({
      where: { user: { id: userId } },
    });

    // 채팅방이 없으면 새로 생성
    if (!room) {
      room = this.chatRoomRepository.create({
        user: { id: userId },
        userName: '1:1 Chat with Admin', // 기본 채팅방 이름
      });
      await this.chatRoomRepository.save(room);
    }

    return room;
  }

  /**
   * 사용자용 채팅방 조회
   * @param userId 사용자 ID
   * @returns 사용자가 생성한 채팅방 목록
   */
  async getAllRooms(userId: string): Promise<ChatRoom[]> {
    return this.chatRoomRepository.find({
      where: { user: { id: userId } }, // 특정 사용자가 생성한 채팅방만 조회
      relations: ['messages'], // 메시지 관계 포함
    });
  }

  /**
   * 관리자용 채팅방 조회
   * @returns 모든 채팅방 목록
   */
  async getAllRoomsForAdmin(): Promise<ChatRoom[]> {
    return this.chatRoomRepository.find({
      relations: ['messages'], // 메시지 관계 포함
    });
  }

  /**
   * 메시지 저장
   * @param roomId 채팅방 ID
   * @param userId 사용자 ID
   * @param sender 메시지 보낸 사람
   * @param message 메시지 내용
   * @returns 저장된 메시지
   */
  async saveMessage(
    roomId: number,
    userId: string,
    sender: string,
    message: string,
  ): Promise<ChatMessage> {
    // 채팅방 존재 확인 및 권한 검증
    const room = await this.chatRoomRepository.findOne({
      where: { id: roomId, user: { id: userId } },
    });
    if (!room) {
      throw new NotFoundException(
        `${roomId}번 채팅방을 찾을 수 없거나 접근 권한이 없습니다.`,
      );
    }

    // 메시지 생성 및 저장
    const chatMessage = this.chatMessageRepository.create({
      room,
      sender,
      message,
    });
    return this.chatMessageRepository.save(chatMessage);
  }

  /**
   * 사용자용 메시지 조회
   * @param roomId 채팅방 ID
   * @param userId 사용자 ID
   * @returns 특정 채팅방의 메시지 목록
   */
  async getMessages(roomId: number, userId: string): Promise<ChatMessage[]> {
    // 채팅방 존재 확인 및 권한 검증
    const room = await this.chatRoomRepository.findOne({
      where: { id: roomId, user: { id: userId } },
    });
    if (!room) {
      throw new NotFoundException(
        `${roomId}번 채팅방을 찾을 수 없거나 접근 권한이 없습니다.`,
      );
    }

    // 메시지 조회
    return this.chatMessageRepository.find({
      where: { room: { id: roomId } },
      order: { createdAt: 'ASC' }, // 생성 시간 순서 정렬
    });
  }

  /**
   * 관리자용 메시지 조회
   * @param roomId 채팅방 ID
   * @returns 특정 채팅방의 모든 메시지 목록
   */
  async getMessagesForAdmin(roomId: number): Promise<ChatMessage[]> {
    const room = await this.chatRoomRepository.findOne({
      where: { id: roomId },
    });
    if (!room) {
      throw new NotFoundException(`${roomId}번 채팅방을 찾을 수 없습니다.`);
    }

    // 메시지 조회
    return this.chatMessageRepository.find({
      where: { room: { id: roomId } },
      order: { createdAt: 'ASC' }, // 생성 시간 순서 정렬
    });
  }
}
