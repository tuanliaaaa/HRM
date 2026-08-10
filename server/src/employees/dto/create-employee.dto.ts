import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator'

export class CreateEmployeeDto {
  @IsString()
  code: string

  @IsString()
  name: string

  @IsEmail()
  email: string

  @IsString()
  @MinLength(6, { message: 'Mật khẩu ban đầu phải có ít nhất 6 ký tự' })
  password: string

  @IsOptional() @IsString() phone?: string
  @IsOptional() @IsString() dob?: string
  @IsOptional() @IsString() gender?: string
  @IsOptional() @IsString() maritalStatus?: string
  @IsOptional() @IsString() title?: string
  @IsOptional() @IsString() department?: string
  @IsOptional() @IsString() rankId?: string
  @IsOptional() @IsString() managerId?: string
}
