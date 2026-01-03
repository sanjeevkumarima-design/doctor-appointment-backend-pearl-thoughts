import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Session } from '../../common/enums/user-role.enum';

export enum AppointmentStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED',
}

export enum ConsultingType {
  PHYSICAL = 'PHYSICAL',
  ONLINE = 'ONLINE',
}

@Entity('appointments')
export class Appointment {
  @PrimaryGeneratedColumn('uuid')
  appointment_id: string;

  @Column({ unique: true })
  doctor_id: string;

  @Column({ unique: true })
  patient_id: string;

  @Column({ unique: true })
  token_number: number;

  @Column({ type: 'date' })
  date: string;

  @Column()
  time_slot: string;

  @Column({
    type: 'enum',
    enum: ConsultingType,
  })
  consulting_type: ConsultingType;

  @Column({
    type: 'enum',
    enum: Session,
  })
  session: Session;

  @Column({ type: 'time' })
  start_time: string;

  @Column({ type: 'time' })
  end_time: string;

  @Column({
    type: 'enum',
    enum: AppointmentStatus,
    default: AppointmentStatus.PENDING,
  })
  status: AppointmentStatus;

  @Column({ type: 'int', nullable: true })
  expected_consulting_time_minutes: number | null;

  @Column({ type: 'text', nullable: true })
  patient_complaint: string | null;

  @Column({ type: 'time', nullable: true })
  reporting_time: string;

  // Relations will be defined in the service layer to avoid circular dependencies
  // doctor: Doctor;
  // patient: Patient;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updated_at: Date;
}