import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { BaseTimeEntity } from '@root/common/entity/BaseTime.entity';
import { v6 as uuidv6 } from 'uuid';

@Entity('user')
export class User extends BaseTimeEntity {
  @PrimaryGeneratedColumn()
  id: string = uuidv6();

  @Column()
  name: string;

  @Column()
  email: string;

  @Column()
  password: string;

  @Column({ default: false })
  admin: boolean;
}
