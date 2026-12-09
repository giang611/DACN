import { IsString, IsOptional } from 'class-validator';

export class CreateVersionDto {
  @IsString()
  documentId: string;

  @IsString()
  authorId: string;

  @IsString()
  newContent: string;

  @IsString()
  @IsOptional()
  oldContent?: string;
}
