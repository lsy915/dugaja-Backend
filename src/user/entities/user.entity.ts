import { Entity, Column, OneToMany, PrimaryColumn } from 'typeorm';
import { BaseTimeEntity } from '@root/common/entity/BaseTime.entity';
import { v6 as uuidv6 } from 'uuid';
import { Bookmark } from '@root/bookmark/entity/bookmark.entity';

@Entity('user')
export class User extends BaseTimeEntity {
  @PrimaryColumn({ type: 'char', length: 36 })
  id: string = uuidv6();

  @Column()
  name: string;

  @Column()
  email: string;

  @Column()
  password: string;

  @Column({ default: false })
  admin: boolean;

  @OneToMany(() => Bookmark, (bookmark) => bookmark.user, { cascade: true })
  bookmarks: Bookmark;
}
