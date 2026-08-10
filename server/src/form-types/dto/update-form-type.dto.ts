import { IsArray, IsBoolean, IsOptional, IsString } from 'class-validator'
import { FormFieldDto } from './create-form-type.dto'

export class UpdateFormTypeDto {
  @IsOptional() @IsString() name?: string
  @IsOptional() @IsArray() fieldsSchema?: FormFieldDto[]
  @IsOptional() @IsString() workflowId?: string
  @IsOptional() @IsBoolean() active?: boolean
}
