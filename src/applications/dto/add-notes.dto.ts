import { IsNotEmpty, IsString } from 'class-validator';

export class AddNotesDto {
  @IsNotEmpty()
  @IsString()
  notes: string;
}
