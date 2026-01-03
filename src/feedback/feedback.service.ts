import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Feedback } from './entities/feedback.entity';
import { CreateFeedbackDto } from './dto/feedback.dto';

@Injectable()
export class FeedbackService {
  constructor(
    @InjectRepository(Feedback)
    private feedbackRepository: Repository<Feedback>,
  ) {}

  async create(createFeedbackDto: CreateFeedbackDto) {
    const feedback = new Feedback();
    feedback.appointment_id = createFeedbackDto.appointment_id;
    feedback.rating_consulting = createFeedbackDto.rating_consulting;
    feedback.rating_hospital = createFeedbackDto.rating_hospital;
    feedback.rating_waiting_time = createFeedbackDto.rating_waiting_time;
    feedback.comments = createFeedbackDto.comments || null;

    return await this.feedbackRepository.save(feedback);
  }

  async findByAppointmentId(appointmentId: string) {
    return await this.feedbackRepository.findOne({ 
      where: { appointment_id: appointmentId } 
    });
  }

  async findById(id: string) {
    return await this.feedbackRepository.findOne({ where: { feedback_id: id } });
  }
}