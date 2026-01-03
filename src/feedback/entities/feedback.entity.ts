import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn } from 'typeorm';

@Entity('feedback')
export class Feedback {
  @PrimaryGeneratedColumn('uuid')
  feedback_id: string;

  @Column({ unique: true })
  appointment_id: string;

  // Relation will be defined in the service layer to avoid circular dependencies
  // appointment: Appointment;

  @Column({ type: 'int' })
  rating_consulting: number;

  @Column({ type: 'int' })
  rating_hospital: number;

  @Column({ type: 'int' })
  rating_waiting_time: number;

  @Column({ type: 'text', nullable: true })
  comments: string | null;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updated_at: Date;
}