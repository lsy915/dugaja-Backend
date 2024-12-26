import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { BaseTimeEntity } from '@root/common/entity/BaseTime.entity';
import { User } from '@root/user/entities/user.entity';

export enum NotificationType {
  FRIEND_REQUEST = 'friend_request',
  SCHEDULE_INVITE = 'schedule_invite',
}

@Entity('notification')
export class Notification extends BaseTimeEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'char', length: 36 })
  userId: string;

  @Column()
  message: string;

  @Column({
    type: 'enum',
    enum: NotificationType,
    default: NotificationType.FRIEND_REQUEST,
  })
  type: NotificationType;
}
