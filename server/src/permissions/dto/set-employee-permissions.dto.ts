import { IsArray, IsString } from 'class-validator'

export class SetEmployeePermissionsDto {
  @IsArray()
  @IsString({ each: true })
  keys: string[]
}
