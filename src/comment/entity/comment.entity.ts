import { BaseTimeEntity } from "@root/common/entity/BaseTime.entity";
import { Post } from "@root/post/entity/post.entity";
import { User } from "@root/user/entities/user.entity";
import { Column, Entity, Generated, ManyToOne, PrimaryColumn } from "typeorm";

@Entity()
export class Comment extends BaseTimeEntity {
  @Generated('increment')
  @PrimaryColumn()
  id: number;

  @Column()
  content: string;

  @ManyToOne(() => Post, (post) => post.comments, { onDelete: 'CASCADE' })
  posts: Post;

  @ManyToOne(() => User, (user) => user.comments, { onDelete: 'CASCADE' })
  user: User;
}