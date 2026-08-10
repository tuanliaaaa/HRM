import { IsArray, IsIn, IsOptional, IsString } from 'class-validator'

export class WorkflowStepDto {
  @IsIn(['manager', 'rank', 'specific'])
  approverType: 'manager' | 'rank' | 'specific'

  @IsOptional() rankLevel?: number
  @IsOptional() @IsString() approverId?: string
}

export class CreateWorkflowConfigDto {
  @IsString()
  name: string

  @IsArray()
  steps: WorkflowStepDto[]
}

export class UpdateWorkflowConfigDto {
  @IsOptional() @IsString() name?: string
  @IsOptional() @IsArray() steps?: WorkflowStepDto[]
}
