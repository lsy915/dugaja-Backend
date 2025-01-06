import { Entity, Column, OneToMany, PrimaryColumn } from 'typeorm';
import { BaseTimeEntity } from '@root/common/entity/BaseTime.entity';
import { v6 as uuidv6 } from 'uuid';
import { Bookmark } from '@root/bookmark/entity/bookmark.entity';
import { Post } from '@root/post/entity/post.entity';
import { Comment } from '@root/comment/entity/comment.entity';
import { Report } from '@root/report/entity/report.entity';
import { Friend } from '@root/friend/entities/friend.entity';
import { Schedule } from '@root/schedule/entity/schedule.entity';
import { ChatRoom } from '@root/chat/entities/chat-room.entity';

@Entity('user')
export class User extends BaseTimeEntity {
  @PrimaryColumn({ type: 'char', length: 36 })
  id: string = uuidv6();

  @Column({ unique: true })
  name: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column({ default: false })
  admin: boolean;

  @OneToMany(() => Bookmark, (bookmark) => bookmark.user, { cascade: true })
  bookmarks: Bookmark;

  @OneToMany(() => Post, (post) => post.user, { cascade: true })
  posts: Post;

  @OneToMany(() => Comment, (comment) => comment.user, { cascade: true })
  comments: Comment;

  @OneToMany(() => Report, (report) => report.user)
  reports: Report;

  @OneToMany(() => Friend, (friend) => friend.user, { cascade: true })
  friends: Friend[];

  @OneToMany(() => Friend, (friend) => friend.friend, { cascade: true })
  friendRequests: Friend[];

  @OneToMany(() => Schedule, (schedule) => schedule.user)
  schedules: Schedule;

  @OneToMany(() => ChatRoom, (chatRoom) => chatRoom.user)
  chatRooms: ChatRoom[];

  @OneToMany(() => ChatRoom, (chatRoom) => chatRoom.admin)
  managedChatRooms: ChatRoom[];
}
