import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  ManyToMany,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { Schedule } from '@root/schedule/entity/schedule.entity';
import { BaseTimeEntity } from '@root/common/entity/BaseTime.entity';

@Entity('friend')
export class Friend extends BaseTimeEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'char', length: 36 })
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'char', length: 36 })
  friendId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'friendId' })
  friend: User;

  @Column({ default: 'pending' })
  status: string;

  @ManyToMany(() => Schedule, (schedule) => schedule.friends)
  schedule: Schedule[];
}
