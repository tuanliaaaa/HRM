import { IsIn, IsObject, IsOptional, IsString } from 'class-validator'

export class CreateFormRequestDto {
  @IsString()
  formTypeId: string

  @IsObject()
  data: Record<string, unknown>
}

export class DecideFormRequestDto {
  @IsIn(['approved', 'rejected'])
  decision: 'approved' | 'rejected'

  @IsOptional() @IsString() comment?: string
}
