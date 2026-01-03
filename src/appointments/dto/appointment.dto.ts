import { IsString, IsEnum, IsDateString, IsNumber, IsOptional } from 'class-validator';
import { ConsultingType } from '../../common/enums/user-role.enum';

export class CreateAppointmentDto {
  @IsString()
  doctor_id: string;

  @IsString()
  patient_id: string;

  @IsDateString()
  date: string;

  @IsString()
  time_slot: string;

  @IsEnum(ConsultingType)
  consulting_type: ConsultingType;

  @IsOptional()
  @IsNumber()
  expected_consulting_time_minutes?: number;

  @IsOptional()
  @IsString()
  patient_complaint?: string;
}