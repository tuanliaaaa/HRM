import { Body, Controller, Get, Param, Put } from '@nestjs/common'
import type { AuthenticatedEmployee } from '../auth/current-employee.decorator'
import { CurrentEmployee } from '../auth/current-employee.decorator'
import { RequirePermissions } from '../auth/require-permissions.decorator'
import { PermissionsService } from './permissions.service'
import { SetEmployeePermissionsDto } from './dto/set-employee-permissions.dto'

@Controller()
@RequirePermissions('permissions.manage')
export class PermissionsController {
  constructor(private readonly permissions: PermissionsService) {}

  @Get('permissions')
  catalog() {
    return this.permissions.catalog()
  }

  @Get('employees/:id/permissions')
  forEmployee(@Param('id') id: string) {
    return this.permissions.forEmployee(id)
  }

  @Put('employees/:id/permissions')
  setForEmployee(@Param('id') id: string, @Body() dto: SetEmployeePermissionsDto, @CurrentEmployee() me: AuthenticatedEmployee) {
    return this.permissions.setForEmployee(id, dto.keys, me.id)
  }
}
