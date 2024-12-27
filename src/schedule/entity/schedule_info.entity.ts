import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Schedule } from "./schedule.entity";

@Entity()
export class ScheduleInfo {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'datetime', nullable: false })
  date: Date;

  @Column()
  start: string;

  @Column()
  arrive: string;

  @Column()
  vehicle: string;

  @Column({ nullable: true })
  etc: string;

  @Column({ type: 'enum', enum: ['start', 'arrive'], default: 'start' })
  type: string;

  @ManyToOne(() => Schedule, (schedule) => schedule.info)
  schedule: Schedule;
}