import { IsString, IsNumber, IsEnum, IsDateString, IsIn } from 'class-validator';

export class CreateAppointmentDto {
  @IsNumber()
  doctor_id: number;

  @IsDateString()
  date: string;

  @IsString()
  weekday: string;

  @IsEnum(['morning', 'afternoon', 'evening'])
  session: 'morning' | 'afternoon' | 'evening';

  @IsString()
  start_time: string; // HH:MM format

  @IsString()
  end_time: string; // HH:MM format
}