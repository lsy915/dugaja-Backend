import { BaseTimeEntity } from "@root/common/entity/BaseTime.entity";
import { Post } from "@root/post/entity/post.entity";
import { User } from "@root/user/entities/user.entity";
import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Report extends BaseTimeEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  reason: string;

  @Column({ default: false })
  checked: boolean;

  @ManyToOne(() => User, (user) => user.reports)
  user: User;

  @ManyToOne(() => Post, (post) => post.reports)
  posts: Post;
}