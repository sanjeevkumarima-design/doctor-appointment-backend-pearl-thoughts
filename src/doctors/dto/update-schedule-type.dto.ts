import { IsEnum, IsNumber, IsString, IsOptional } from 'class-validator';

export class UpdateScheduleTypeDto {
  @IsEnum(['stream', 'wave'])
  schedule_type: 'stream' | 'wave';

  @IsOptional()
  @IsNumber()
  patients_per_slot?: number;

  @IsOptional()
  @IsNumber()
  slot_duration?: number; // in minutes

  @IsOptional()
  @IsString()
  booking_start_time?: string; // HH:MM format

  @IsOptional()
  @IsString()
  booking_end_time?: string; // HH:MM format
}