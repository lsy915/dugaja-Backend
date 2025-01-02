import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { BaseTimeEntity } from '@root/common/entity/BaseTime.entity';
import { ChatMessage } from './chat-message.entity';
import { User } from '@root/user/entities/user.entity';
@Entity('chat_room')
export class ChatRoom extends BaseTimeEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userName: string;

  @OneToMany(() => ChatMessage, (message) => message.room, { cascade: true })
  messages: ChatMessage[];

  @ManyToOne(() => User, (user) => user.chatRooms)
  @JoinColumn({ name: 'userId' })
  user: User;
}
