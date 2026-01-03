import { Entity, Column, ManyToOne, JoinColumn, PrimaryColumn } from 'typeorm';
import { Doctor } from '../entities/doctor.entity';
import { Service } from '../../services/entities/service.entity';

@Entity('doctor_service')
export class DoctorService {
  @PrimaryColumn({ name: 'doctor_id' })
  doctor_id: string;

  @PrimaryColumn({ name: 'service_id' })
  service_id: string;

  @ManyToOne(() => Doctor, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'doctor_id', referencedColumnName: 'doctor_id' })
  doctor: Doctor;

  @ManyToOne(() => Service, service => service.doctors, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'service_id', referencedColumnName: 'service_id' })
  service: Service;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;
}