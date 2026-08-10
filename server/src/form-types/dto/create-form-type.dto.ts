import { IsArray, IsOptional, IsString } from 'class-validator'

export class FormFieldDto {
  key: string
  label: string
  type: 'text' | 'number' | 'date' | 'select' | 'textarea'
  required?: boolean
  options?: string[]
}

export class CreateFormTypeDto {
  @IsString()
  key: string

  @IsString()
  name: string

  @IsArray()
  fieldsSchema: FormFieldDto[]

  @IsOptional() @IsString() workflowId?: string
}
