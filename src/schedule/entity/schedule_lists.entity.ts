import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Schedule } from "./schedule.entity";

@Entity()
export class ScheduleLists {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  content: string;

  @Column({ default: false })
  checked: boolean;

  @Column({ type: 'enum', enum: ['bucket', 'check'], default: 'bucket' })
  type: string;

  @ManyToOne(() => Schedule, (schedule) => schedule.lists)
  schedule: Schedule;
}