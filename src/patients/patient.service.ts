import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Patient } from './entities/patient.entity';

@Injectable()
export class PatientService {
  constructor(
    @InjectRepository(Patient)
    private patientRepository: Repository<Patient>,
  ) {}

  async create(userId: string, medical_history?: string, allergies?: string) {
    const patient = new Patient();
    patient.user_id = userId;
    patient.medical_history = medical_history || null;
    patient.allergies = allergies || null;

    return await this.patientRepository.save(patient);
  }

  async findByUserId(userId: string) {
    return await this.patientRepository.findOne({ where: { user_id: userId } });
  }

  async findById(patientId: string) {
    return await this.patientRepository.findOne({ where: { patient_id: patientId } });
  }
}