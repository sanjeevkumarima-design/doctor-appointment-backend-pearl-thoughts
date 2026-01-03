import { Injectable, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DoctorAvailability } from './entities/doctor-availability.entity';
import { CreateAvailabilityDto } from './dto/availability.dto';
import { Appointment } from '../appointments/entities/appointment.entity';
import { AppointmentStatus } from '../appointments/entities/appointment.entity';

@Injectable()
export class AvailabilityService {
  constructor(
    @InjectRepository(DoctorAvailability)
    private availabilityRepository: Repository<DoctorAvailability>,
  ) {}

  async create(createAvailabilityDto: CreateAvailabilityDto) {
    // Check for overlapping availability slots
    const existingAvailability = await this.availabilityRepository.findOne({
      where: {
        doctor_id: createAvailabilityDto.doctor_id,
        day_of_week: createAvailabilityDto.day_of_week,
        session: createAvailabilityDto.session,
      },
    });

    if (existingAvailability) {
      throw new ConflictException('Availability slot already exists for this doctor on this day/session');
    }

    const availability = new DoctorAvailability();
    availability.doctor_id = createAvailabilityDto.doctor_id;
    availability.day_of_week = createAvailabilityDto.day_of_week;
    availability.session = createAvailabilityDto.session;
    availability.start_time = createAvailabilityDto.start_time;
    availability.end_time = createAvailabilityDto.end_time;
    availability.status = createAvailabilityDto.status;

    return await this.availabilityRepository.save(availability);
  }

  async update(id: string, updateAvailabilityDto: CreateAvailabilityDto) {
    // Check if any appointments exist in this availability slot
    const existingAvailability = await this.availabilityRepository.findOne({ where: { availability_id: id } });
    if (!existingAvailability) {
      throw new ConflictException('Availability slot not found');
    }
    
    // Check if appointments exist for this slot
    const appointmentRepo = this.availabilityRepository.manager.getRepository(Appointment);
    const existingAppointment = await appointmentRepo.findOne({
      where: {
        doctor_id: existingAvailability.doctor_id,
        session: existingAvailability.session,
        start_time: existingAvailability.start_time,
        end_time: existingAvailability.end_time,
        status: AppointmentStatus.PENDING,
      },
    });
    
    if (existingAppointment) {
      throw new ConflictException('You cannot modify this slot because an appointment is already booked in this session.');
    }
    
    return await this.availabilityRepository.update(id, updateAvailabilityDto);
  }
  
  async remove(id: string) {
    // Check if any appointments exist in this availability slot
    const existingAvailability = await this.availabilityRepository.findOne({ where: { availability_id: id } });
    if (!existingAvailability) {
      throw new ConflictException('Availability slot not found');
    }
    
    // Check if appointments exist for this slot
    const appointmentRepo = this.availabilityRepository.manager.getRepository(Appointment);
    const existingAppointment = await appointmentRepo.findOne({
      where: {
        doctor_id: existingAvailability.doctor_id,
        session: existingAvailability.session,
        start_time: existingAvailability.start_time,
        end_time: existingAvailability.end_time,
        status: AppointmentStatus.PENDING,
      },
    });
    
    if (existingAppointment) {
      throw new ConflictException('You cannot delete this slot because an appointment is already booked in this session.');
    }
    
    return await this.availabilityRepository.delete(id);
  }

  async findByDoctorId(doctorId: string) {
    return await this.availabilityRepository.find({
      where: { doctor_id: doctorId },
    });
  }

  async findAll() {
    return await this.availabilityRepository.find();
  }

  async getDoctorAvailabilityGrouped(doctorId: string) {
    const availabilities = await this.availabilityRepository.find({
      where: { doctor_id: doctorId },
      order: {
        day_of_week: 'ASC',
        session: 'ASC',
        start_time: 'ASC',
      },
    });

    // Group by day_of_week, session, and time
    const groupedAvailability = {};
    
    for (const availability of availabilities) {
      const day = availability.day_of_week;
      const session = availability.session;
      
      if (!groupedAvailability[day]) {
        groupedAvailability[day] = {};
      }
      
      if (!groupedAvailability[day][session]) {
        groupedAvailability[day][session] = [];
      }
      
      groupedAvailability[day][session].push(availability);
    }
    
    return groupedAvailability;
  }
}