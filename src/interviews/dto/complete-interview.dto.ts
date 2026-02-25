import { IsOptional, IsString, IsNumber, Min, Max } from 'class-validator';

export class CompleteInterviewDto {
  @IsOptional()
  @IsString()
  feedback?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(5)
  rating?: number;
}
