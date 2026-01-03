import { IsString, IsEnum, IsDateString, IsNumber } from 'class-validator';
import { DayOfWeek, AvailabilityStatus } from '../entities/doctor-availability.entity';
import { Session } from '../entities/doctor-availability.entity';

export class CreateAvailabilityDto {
  @IsString()
  doctor_id: string;

  @IsEnum(DayOfWeek)
  day_of_week: DayOfWeek;

  @IsEnum(Session)
  session: Session;

  @IsString()
  start_time: string;

  @IsString()
  end_time: string;

  @IsEnum(AvailabilityStatus)
  status: AvailabilityStatus;
}