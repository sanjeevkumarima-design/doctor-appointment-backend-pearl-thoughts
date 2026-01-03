import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Service } from './entities/service.entity';

@Injectable()
export class ServiceService {
  constructor(
    @InjectRepository(Service)
    private serviceRepository: Repository<Service>,
  ) {}

  async findAll() {
    return await this.serviceRepository.find();
  }

  async findById(id: string) {
    return await this.serviceRepository.findOne({ where: { service_id: id } });
  }

  async create(serviceName: string) {
    const service = new Service();
    service.service_name = serviceName;
    return await this.serviceRepository.save(service);
  }
}