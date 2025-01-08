import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { User } from '@root/user/entities/user.entity';
import { ChatRoom } from './chat-room.entity';
import { BaseTimeEntity } from '@root/common/entity/BaseTime.entity';

@Entity('chat_message')
export class ChatMessage extends BaseTimeEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('text')
  content: string;

  @ManyToOne(() => User, { nullable: false })
  sender: User;

  @ManyToOne(() => ChatRoom, (chatRoom) => chatRoom.messages, {
    nullable: false,
  })
  chatRoom: ChatRoom;
}
