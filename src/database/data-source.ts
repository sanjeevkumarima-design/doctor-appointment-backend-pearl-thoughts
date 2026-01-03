import { DataSource } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { Patient } from '../patients/entities/patient.entity';
import { Doctor } from '../doctors/entities/doctor.entity';
import { Service } from '../services/entities/service.entity';
import { DoctorAvailability } from '../availability/entities/doctor-availability.entity';
import { Appointment } from '../appointments/entities/appointment.entity';
import { Feedback } from '../feedback/entities/feedback.entity';
import { DoctorService } from '../doctors/doctor-service/doctor-service.entity';

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_NAME || 'doctor_appointment_db',
  entities: [
    User,
    Patient,
    Doctor,
    Service,
    DoctorAvailability,
    Appointment,
    Feedback,
    DoctorService,
  ],
  migrations: [__dirname + '/migrations/**/*{.ts,.js}'],
  synchronize: false, // Don't use synchronize in production
  logging: false,
});