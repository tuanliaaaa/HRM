import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common'
import { CurrentEmployee, AuthenticatedEmployee } from '../auth/current-employee.decorator'
import { RequirePermissions } from '../auth/require-permissions.decorator'
import { EmployeesService } from './employees.service'
import { CreateEmployeeDto } from './dto/create-employee.dto'
import { UpdateEmployeeDto } from './dto/update-employee.dto'

@Controller('employees')
export class EmployeesController {
  constructor(private readonly employees: EmployeesService) {}

  @Get('ranks')
  ranks() {
    return this.employees.ranks()
  }

  @Get()
  findAll(@Query('includeDeleted') includeDeleted?: string) {
    return this.employees.findAll(includeDeleted === 'true')
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.employees.findOne(id)
  }

  @Post()
  @RequirePermissions('employees.manage')
  create(@Body() dto: CreateEmployeeDto) {
    return this.employees.create(dto)
  }

  @Patch(':id')
  @RequirePermissions('employees.manage')
  update(@Param('id') id: string, @Body() dto: UpdateEmployeeDto) {
    return this.employees.update(id, dto)
  }

  @Delete(':id')
  @RequirePermissions('employees.manage')
  softDelete(@Param('id') id: string, @CurrentEmployee() me: AuthenticatedEmployee) {
    return this.employees.softDelete(id, me.id)
  }

  @Post(':id/restore')
  @RequirePermissions('employees.manage')
  restore(@Param('id') id: string) {
    return this.employees.restore(id)
  }
}
