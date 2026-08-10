import { IsIn, IsNumber, IsOptional, IsString } from 'class-validator'

export class AdjustAttendanceDto {
  @IsOptional() @IsString() checkIn?: string | null
  @IsOptional() @IsString() checkOut?: string | null
  @IsOptional() @IsIn(['normal', 'off', 'leave', 'holiday', 'absent']) status?: string
  @IsOptional() @IsString() note?: string
  @IsOptional() @IsString() shiftId?: string
  @IsOptional() @IsNumber() workedHours?: number
  @IsOptional() @IsNumber() workedDays?: number
}
