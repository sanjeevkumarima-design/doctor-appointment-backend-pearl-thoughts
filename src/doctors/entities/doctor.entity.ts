import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn, ManyToMany, JoinTable } from 'typeorm';

@Entity('doctors')
export class Doctor {
  @PrimaryGeneratedColumn('uuid')
  doctor_id: string;

  @Column({ unique: true })
  user_id: string;

  // Relation will be defined in the service layer to avoid circular dependencies
  // user: User;

  @Column()
  specialization: string;

  @Column({ type: 'int' })
  experience_years: number;

  @Column({ type: 'varchar', nullable: true })
  award: string | null;

  @Column({
    type: 'enum',
    enum: ['stream', 'wave'],
    default: 'stream',
  })
  schedule_type: 'stream' | 'wave';

  @Column({ type: 'int', nullable: true })
  patients_per_slot: number;

  @Column({ type: 'int', nullable: true })
  slot_duration: number; // in minutes

  @Column({ type: 'time', nullable: true })
  booking_start_time: string;

  @Column({ type: 'time', nullable: true })
  booking_end_time: string;

  // Relation will be defined in the service layer to avoid circular dependencies
  // services: Service[];

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updated_at: Date;

  // Relations will be defined in the service layer to avoid circular dependencies
  // services: Service[];
  // availabilities: DoctorAvailability[];
}