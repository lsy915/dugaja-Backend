import { Column, Entity, Generated, ManyToOne, PrimaryColumn } from "typeorm";
import { Post } from "./post.entity";

@Entity()
export class PostIMG {
  @Generated('increment')
  @PrimaryColumn()
  id: number;

  @Column()
  image: string;

  @ManyToOne(() => Post, (post) => post.postIMGs, { onDelete: 'CASCADE'})
  posts: Post;
}