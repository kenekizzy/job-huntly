import { IsNotEmpty, IsString, IsOptional, IsArray } from 'class-validator';

export class CreateApplicationDto {
  @IsNotEmpty()
  @IsString()
  jobId: string;

  @IsNotEmpty()
  @IsString()
  resumeUrl: string;

  @IsOptional()
  @IsString()
  coverLetter?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  attachments?: string[];
}
