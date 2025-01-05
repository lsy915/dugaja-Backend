import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  Column,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { User } from '@root/user/entities/user.entity';
import { ChatMessage } from './chat-message.entity';
import { BaseTimeEntity } from '@root/common/entity/BaseTime.entity';

@Entity('chat_room')
export class ChatRoom extends BaseTimeEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'char', length: 36 })
  userId: string;

  @Column({ type: 'char', length: 36 })
  adminId: string;

  @ManyToOne(() => User, (user) => user.chatRooms, { nullable: false })
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => User, (user) => user.managedChatRooms, { nullable: true })
  @JoinColumn({ name: 'adminId' })
  admin: User | null;

  @Column({ default: false })
  isClosed: boolean;

  @OneToMany(() => ChatMessage, (message) => message.chatRoom)
  messages: ChatMessage[];
}
