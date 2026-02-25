import {
  IsNotEmpty,
  IsString,
  IsOptional,
  IsEnum,
  IsArray,
  IsNumber,
  IsDateString,
  MinLength,
  MaxLength,
} from 'class-validator';
import { JobType } from 'src/common/enum/enums';

export class CreateJobDto {
  @IsNotEmpty()
  @IsString()
  @MinLength(10, {
    message: 'Title must be at least 10 characters long',
  })
  @MaxLength(80, {
    message: 'Title must be at most 80 characters long',
  })
  title: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(10, {
    message: 'Description must be at least 10 characters long',
  })
  @MaxLength(5000, {
    message: 'Description must be at most 5000 characters long',
  })
  description: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(10, {
    message: 'Location must be at least 10 characters long',
  })
  @MaxLength(80, {
    message: 'Location must be at most 80 characters long',
  })
  location: string;

  @IsNotEmpty()
  @IsString()
  @IsEnum(JobType, {
    message: 'Job type must be one of the following: full-time, part-time, remote, internship, contract',
  })
  jobType: JobType;

  @IsOptional()
  @IsString()
  workMode?: string;

  @IsNotEmpty()
  @IsString()
  category: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  requiredSkills?: string[];

  @IsOptional()
  @IsString()
  experienceLevel?: string;

  @IsOptional()
  @IsNumber()
  minExperience?: number;

  @IsOptional()
  @IsNumber()
  maxExperience?: number;

  @IsOptional()
  @IsNumber()
  salaryMin?: number;

  @IsOptional()
  @IsNumber()
  salaryMax?: number;

  @IsOptional()
  @IsString()
  salaryCurrency?: string;

  @IsOptional()
  @IsString()
  salaryPeriod?: string;

  @IsOptional()
  @IsString()
  responsibilities?: string;

  @IsOptional()
  @IsString()
  qualifications?: string;

  @IsOptional()
  @IsString()
  benefits?: string;

  @IsOptional()
  @IsDateString()
  deadline?: Date;
}
