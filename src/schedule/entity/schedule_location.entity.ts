import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Schedule } from "./schedule.entity";

@Entity()
export class ScheduleLocation {
  @PrimaryGeneratedColumn()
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

  @ManyToOne(() => Schedule, (schedule) => schedule.locations)
  schedule: Schedule;
}