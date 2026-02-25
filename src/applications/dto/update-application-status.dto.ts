import { IsNotEmpty, IsString, IsOptional } from 'class-validator';

export class UpdateApplicationStatusDto {
  @IsNotEmpty()
  @IsString()
  status: string;

  @IsOptional()
  @IsString()
  rejectionReason?: string;
}
