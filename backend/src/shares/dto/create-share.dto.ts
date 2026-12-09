import { IsEmail, IsEnum, IsNotEmpty, IsUUID } from 'class-validator';
import { SharePermission } from '../entities/document-share.entity';

export class CreateShareDto {
  @IsUUID()
  @IsNotEmpty()
  documentId: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsEnum(SharePermission)
  @IsNotEmpty()
  permission: SharePermission;
}
