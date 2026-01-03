import { IsString, IsNumber, Min, Max, IsOptional } from 'class-validator';

export class CreateFeedbackDto {
  @IsString()
  appointment_id: string;

  @IsNumber()
  @Min(1)
  @Max(5)
  rating_consulting: number;

  @IsNumber()
  @Min(1)
  @Max(5)
  rating_hospital: number;

  @IsNumber()
  @Min(1)
  @Max(5)
  rating_waiting_time: number;

  @IsOptional()
  @IsString()
  comments?: string;
}