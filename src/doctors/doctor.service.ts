import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Doctor } from './entities/doctor.entity';
import { User } from '../users/entities/user.entity';
import { UpdateScheduleTypeDto } from './dto/update-schedule-type.dto';

@Injectable()
export class DoctorService {
  constructor(
    @InjectRepository(Doctor)
    private doctorRepository: Repository<Doctor>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async findAll(search?: string, page: number = 1, limit: number = 10) {
    const whereCondition: any = {};
    
    if (search) {
      whereCondition.specialization = Like(`%${search}%`);
    }

    const [doctors, total] = await this.doctorRepository.findAndCount({
      where: whereCondition,
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      data: doctors,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id: string) {
    const doctor = await this.doctorRepository.findOne({
      where: { doctor_id: id },
      relations: ['user', 'services', 'availabilities'],
    });

    if (!doctor) {
      throw new NotFoundException(`Doctor with ID ${id} not found`);
    }

    return doctor;
  }

  async createDoctor(userId: string, specialization: string, experience_years: number, award?: string) {
    const user = await this.userRepository.findOne({ where: { user_id: userId } });
    
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    const doctor = new Doctor();
    doctor.user_id = userId;
    doctor.specialization = specialization;
    doctor.experience_years = experience_years;
    doctor.award = award || null;

    return await this.doctorRepository.save(doctor);
  }

  async updateScheduleType(id: string, updateScheduleTypeDto: UpdateScheduleTypeDto) {
    const doctor = await this.doctorRepository.findOne({ where: { doctor_id: id } });
    if (!doctor) {
      throw new NotFoundException(`Doctor with ID ${id} not found`);
    }

    // Update the schedule type and related fields
    doctor.schedule_type = updateScheduleTypeDto.schedule_type;
    
    if (updateScheduleTypeDto.patients_per_slot !== undefined) {
      doctor.patients_per_slot = updateScheduleTypeDto.patients_per_slot;
    }
    
    if (updateScheduleTypeDto.slot_duration !== undefined) {
      doctor.slot_duration = updateScheduleTypeDto.slot_duration;
    }
    
    if (updateScheduleTypeDto.booking_start_time !== undefined) {
      doctor.booking_start_time = updateScheduleTypeDto.booking_start_time;
    }
    
    if (updateScheduleTypeDto.booking_end_time !== undefined) {
      doctor.booking_end_time = updateScheduleTypeDto.booking_end_time;
    }
    
    return await this.doctorRepository.save(doctor);
  }
}