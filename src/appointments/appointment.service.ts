import { Injectable, ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, MoreThanOrEqual, LessThanOrEqual } from 'typeorm';
import { Appointment } from './entities/appointment.entity';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { AppointmentStatus } from './entities/appointment.entity';
import { Doctor } from '../doctors/entities/doctor.entity';
import { Session } from '../common/enums/user-role.enum';

@Injectable()
export class AppointmentService {
  constructor(
    @InjectRepository(Appointment)
    private appointmentRepository: Repository<Appointment>,
    @InjectRepository(Doctor)
    private doctorRepository: Repository<Doctor>,
  ) {}

  async bookAppointment(createAppointmentDto: CreateAppointmentDto, patientId: string) {
    // Validate booking window
    const doctor = await this.doctorRepository.findOne({ where: { doctor_id: createAppointmentDto.doctor_id.toString() } });
    if (!doctor) {
      throw new NotFoundException(`Doctor with ID ${createAppointmentDto.doctor_id} not found`);
    }
    
    // Check if booking is within the allowed time window
    if (doctor.booking_start_time && doctor.booking_end_time) {
      const [startHour, startMin] = doctor.booking_start_time.split(':').map(Number);
      const [endHour, endMin] = doctor.booking_end_time.split(':').map(Number);
      
      const bookingStart = new Date();
      bookingStart.setHours(startHour, startMin, 0, 0);
      
      const bookingEnd = new Date();
      bookingEnd.setHours(endHour, endMin, 0, 0);
      
      const currentTime = new Date();
      
      if (currentTime < bookingStart || currentTime > bookingEnd) {
        throw new ForbiddenException('Booking is outside the allowed time window');
      }
    }
    
    // Check if patient already has an appointment with the same doctor in the same session on the same day
    const existingAppointment = await this.appointmentRepository.findOne({
      where: {
        patient_id: patientId,
        doctor_id: createAppointmentDto.doctor_id.toString(),
        date: createAppointmentDto.date,
        session: createAppointmentDto.session === 'morning' ? Session.MORNING_SHORT : 
                createAppointmentDto.session === 'afternoon' ? Session.AFTERNOON_SHORT : Session.EVENING_SHORT,
        status: AppointmentStatus.PENDING, // Only check pending appointments
      },
    });
    
    if (existingAppointment) {
      throw new ConflictException('Patient already has an appointment with this doctor for this session on this day');
    }
    
    // Check if slot is available based on schedule type
    if (doctor.schedule_type === 'stream') {
      // Stream: only one appointment per slot
      const existingSlotAppointment = await this.appointmentRepository.findOne({
        where: {
          doctor_id: createAppointmentDto.doctor_id.toString(),
          date: createAppointmentDto.date,
          session: createAppointmentDto.session === 'morning' ? Session.MORNING_SHORT : 
                  createAppointmentDto.session === 'afternoon' ? Session.AFTERNOON_SHORT : Session.EVENING_SHORT,
          start_time: createAppointmentDto.start_time,
          end_time: createAppointmentDto.end_time,
          status: AppointmentStatus.PENDING,
        },
      });
      
      if (existingSlotAppointment) {
        throw new ConflictException('This slot is already booked');
      }
    } else if (doctor.schedule_type === 'wave') {
      // Wave: allow multiple patients up to the limit
      if (!doctor.patients_per_slot) {
        throw new ConflictException('Doctor has not set patients per slot limit');
      }
      
      const currentSlotAppointments = await this.appointmentRepository.find({
        where: {
          doctor_id: createAppointmentDto.doctor_id.toString(),
          date: createAppointmentDto.date,
          session: createAppointmentDto.session === 'morning' ? Session.MORNING_SHORT : 
                  createAppointmentDto.session === 'afternoon' ? Session.AFTERNOON_SHORT : Session.EVENING_SHORT,
          start_time: createAppointmentDto.start_time,
          end_time: createAppointmentDto.end_time,
          status: AppointmentStatus.PENDING,
        },
      });
      
      if (currentSlotAppointments.length >= doctor.patients_per_slot) {
        throw new ConflictException('This slot is fully booked');
      }
    }
    
    // Create appointment
    const appointment = new Appointment();
    appointment.doctor_id = createAppointmentDto.doctor_id.toString();
    appointment.patient_id = patientId;
    appointment.date = createAppointmentDto.date;
    appointment.session = createAppointmentDto.session === 'morning' ? Session.MORNING_SHORT : 
                  createAppointmentDto.session === 'afternoon' ? Session.AFTERNOON_SHORT : Session.EVENING_SHORT;
    appointment.start_time = createAppointmentDto.start_time;
    appointment.end_time = createAppointmentDto.end_time;
    appointment.status = AppointmentStatus.PENDING;
    
    // Generate reporting time for wave scheduling
    if (doctor.schedule_type === 'wave') {
      if (doctor.slot_duration && doctor.patients_per_slot) {
        // Calculate reporting time based on current slot bookings
        const slotBookings = await this.appointmentRepository.find({
          where: {
            doctor_id: createAppointmentDto.doctor_id.toString(),
            date: createAppointmentDto.date,
            session: createAppointmentDto.session === 'morning' ? Session.MORNING_SHORT : 
                    createAppointmentDto.session === 'afternoon' ? Session.AFTERNOON_SHORT : Session.EVENING_SHORT,
            start_time: createAppointmentDto.start_time,
            end_time: createAppointmentDto.end_time,
            status: AppointmentStatus.PENDING,
          },
          order: { created_at: 'ASC' },
        });
        
        // Calculate sub-slot time: slot_duration / patients_per_slot
        const subSlotDuration = Math.floor(doctor.slot_duration / doctor.patients_per_slot);
        const slotStart = new Date(`1970-01-01T${createAppointmentDto.start_time}`);
        
        // Calculate reporting time for this patient
        const reportingTimeMinutes = slotStart.getMinutes() + (slotBookings.length * subSlotDuration);
        const reportingTime = new Date(slotStart);
        reportingTime.setMinutes(reportingTimeMinutes);
        
        appointment.reporting_time = reportingTime.toTimeString().substring(0, 5);
      }
    }
    
    return await this.appointmentRepository.save(appointment);
  }

  private async generateTokenNumber(): Promise<number> {
    // Generate a unique token number for the appointment
    const lastAppointment = await this.appointmentRepository
      .createQueryBuilder('appointment')
      .orderBy('appointment.token_number', 'DESC')
      .getOne();
    
    return lastAppointment ? lastAppointment.token_number + 1 : 1;
  }

  async findAll() {
    return await this.appointmentRepository.find();
  }

  async findById(id: string) {
    return await this.appointmentRepository.findOne({ where: { appointment_id: id } });
  }

  async findByDoctorId(doctorId: string) {
    return await this.appointmentRepository.find({ where: { doctor_id: doctorId } });
  }

  async findByPatientId(patientId: string) {
    return await this.appointmentRepository.find({ where: { patient_id: patientId } });
  }

  async cancelAppointment(id: string, userId: string, userRole: string) {
    const appointment = await this.appointmentRepository.findOne({ where: { appointment_id: id } });
    if (!appointment) {
      throw new NotFoundException(`Appointment with ID ${id} not found`);
    }

    // Check if the user is authorized to cancel the appointment
    if (userRole === 'PATIENT' && appointment.patient_id !== userId) {
      throw new ForbiddenException('Patient can only cancel their own appointments');
    }

    if (userRole === 'DOCTOR' && appointment.doctor_id !== userId) {
      throw new ForbiddenException('Doctor can only cancel appointments for their patients');
    }

    appointment.status = AppointmentStatus.CANCELLED;
    return await this.appointmentRepository.save(appointment);
  }

  async viewAppointments(userId: string, userRole: string, viewType?: string) {
    const today = new Date().toISOString().split('T')[0];
    
    if (userRole === 'PATIENT') {
      // Patient can view upcoming, past, and cancelled appointments
      const whereCondition: any = { patient_id: userId };
      
      if (viewType === 'upcoming') {
        return await this.appointmentRepository.find({
          where: {
            patient_id: userId,
            status: AppointmentStatus.PENDING,
            date: MoreThanOrEqual(today),
          },
        });
      } else if (viewType === 'past') {
        return await this.appointmentRepository.find({
          where: {
            patient_id: userId,
            status: AppointmentStatus.PENDING,
            date: LessThanOrEqual(today),
          },
        });
      } else if (viewType === 'cancelled') {
        return await this.appointmentRepository.find({
          where: {
            patient_id: userId,
            status: AppointmentStatus.CANCELLED,
          },
        });
      }
      
      return await this.appointmentRepository.find({ where: whereCondition });
    } else if (userRole === 'DOCTOR') {
      // Doctor can view upcoming appointments only
      return await this.appointmentRepository.find({
        where: {
          doctor_id: userId,
          status: AppointmentStatus.PENDING,
          date: MoreThanOrEqual(today),
        },
      });
    }
    
    throw new ForbiddenException('Invalid user role');
  }
}