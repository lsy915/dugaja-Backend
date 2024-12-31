import { BaseTimeEntity } from "@root/common/entity/BaseTime.entity";
import { User } from "@root/user/entities/user.entity";
import { Column, Entity, Generated, ManyToOne, PrimaryColumn } from "typeorm";

@Entity()
export class Bookmark extends BaseTimeEntity {
  @Generated('increment')
  @PrimaryColumn()
  id: number;

  @Column()
  location: string;

  @Column()
  address: string;

  @Column()
  latitude: string;

  @Column()
  longitude: string;

  @Column()
  phone: string;

  @ManyToOne(() => User, (user) => user.bookmarks, { onDelete: 'CASCADE' })
  user: User;
  
}