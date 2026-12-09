import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()
  @IsString({ message: 'Họ và tên phải là chuỗi ký tự.' })
  @MaxLength(100, { message: 'Họ và tên không được vượt quá 100 ký tự.' })
  fullName?: string;

  @IsOptional()
  @IsString({ message: 'Ảnh đại diện phải là chuỗi ký tự hợp lệ.' })
  avatarUrl?: string;
}

