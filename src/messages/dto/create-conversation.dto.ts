import { IsNotEmpty, IsString, IsOptional } from 'class-validator';

export class CreateConversationDto {
  @IsNotEmpty()
  @IsString()
  userId: string;

  @IsNotEmpty()
  @IsString()
  companyId: string;

  @IsOptional()
  @IsString()
  jobId?: string;

  @IsOptional()
  @IsString()
  applicationId?: string;
}
