import { Comment } from "@root/comment/entity/comment.entity";
import { BaseTimeEntity } from "@root/common/entity/BaseTime.entity";
import { Column, Entity, Generated, ManyToOne, OneToMany, PrimaryColumn } from "typeorm";
import { PostIMG } from "./postImg.entity";
import { User } from "@root/user/entities/user.entity";
import { Report } from "@root/report/entity/report.entity";

@Entity()
export class Post extends BaseTimeEntity {
  @Generated('increment')
  @PrimaryColumn()
  id: number;

  @Column()
  title: string;

  @Column({ type: 'text' })
  content: string;
  
  @Column({type: 'enum', enum: ['friend', 'ask', 'review', 'with'], default: 'friend' })
  type: string;

  @Column({ default: false })
  img: boolean;

  @OneToMany(() => PostIMG, (postIMG) => postIMG.posts, {
    cascade: true,
    eager: true,
  })
  postIMGs: PostIMG[];

  @OneToMany(() => Comment, (comment) => comment.posts, { cascade: true })
  comments: Comment;

  @ManyToOne(() => User, (user) => user.posts, { onDelete: 'CASCADE' })
  user: User;

  @OneToMany(() => Report, (report) => report.posts)
  reports: Report;
}