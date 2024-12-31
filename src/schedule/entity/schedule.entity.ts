import { Column, Entity, JoinTable, ManyToMany, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { ScheduleInfo } from "./schedule_info.entity";
import { BaseTimeEntity } from "@root/common/entity/BaseTime.entity";
import { ScheduleLists } from "./schedule_lists.entity";
import { User } from "@root/user/entities/user.entity";
import { Friend } from "@root/friend/entities/friend.entity";
import { ScheduleLocation } from "./schedule_location.entity";


@Entity()
export class Schedule extends BaseTimeEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column()
  period: string;

  @Column({ nullable: true })
  image: string;

  @Column({ nullable: true })
  review: string;

  @ManyToOne(() => User, (user) => user.schedules)
  user: User;

  @OneToMany(() => ScheduleInfo, (info) => info.schedule)
  info: ScheduleInfo;

  @OneToMany(() => ScheduleLists, (lists) => lists.schedule)
  lists: ScheduleLists;

  @OneToMany(() => ScheduleLocation, (location) => location.schedule)
  locations: ScheduleLocation;

  @ManyToMany(() => Friend)
  @JoinTable()
  friends: Friend[];
}
