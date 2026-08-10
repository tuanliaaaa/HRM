import { PartialType, OmitType } from '@nestjs/mapped-types'
import { IsOptional, IsString } from 'class-validator'
import { CreateEmployeeDto } from './create-employee.dto'

export class UpdateEmployeeDto extends PartialType(OmitType(CreateEmployeeDto, ['code', 'email'] as const)) {
  @IsOptional() @IsString() status?: string
}
