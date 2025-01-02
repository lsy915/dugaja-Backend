import { Entity, Column, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';
import { BaseTimeEntity } from '@root/common/entity/BaseTime.entity';
import { ChatRoom } from './chat-room.entity';

@Entity('chat_message')
export class ChatMessage extends BaseTimeEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  sender: string;

  @Column()
  message: string;

  @ManyToOne(() => ChatRoom, (room) => room.messages)
  room: ChatRoom;
}
