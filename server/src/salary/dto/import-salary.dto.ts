import { IsArray, IsNumber, IsObject, IsOptional, IsString } from 'class-validator'

export class SalaryRowDto {
  @IsString()
  employeeCode: string

  @IsNumber()
  baseSalary: number

  @IsOptional() @IsObject()
  allowances?: Record<string, number>
}

export class ImportSalaryJsonDto {
  @IsString()
  month: string

  @IsArray()
  rows: SalaryRowDto[]
}
