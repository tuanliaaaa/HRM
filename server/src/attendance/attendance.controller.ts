import { Body, Controller, ForbiddenException, Get, Param, Post, Put, Query } from '@nestjs/common'
import { CurrentEmployee, AuthenticatedEmployee } from '../auth/current-employee.decorator'
import { RequirePermissions } from '../auth/require-permissions.decorator'
import { AttendanceService } from './attendance.service'
import { AdjustAttendanceDto } from './dto/adjust-attendance.dto'

@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendance: AttendanceService) {}

  @Get('shifts')
  shifts() {
    return this.attendance.shifts()
  }

  @Get()
  monthlySheet(@CurrentEmployee() me: AuthenticatedEmployee, @Query('month') month?: string, @Query('employeeId') employeeId?: string) {
    if (employeeId && employeeId !== me.id && !me.permissions.includes('attendance.manage_all')) {
      throw new ForbiddenException('Bạn không có quyền xem chấm công của nhân viên khác')
    }
    return this.attendance.monthlySheet(employeeId || me.id, month || new Date().toISOString().slice(0, 7))
  }

  @Post('check-in')
  checkIn(@CurrentEmployee() me: AuthenticatedEmployee) {
    return this.attendance.checkIn(me.id)
  }

  @Post('check-out')
  checkOut(@CurrentEmployee() me: AuthenticatedEmployee) {
    return this.attendance.checkOut(me.id)
  }

  @Put(':employeeId/:date')
  @RequirePermissions('attendance.manage_all')
  adjust(@Param('employeeId') employeeId: string, @Param('date') date: string, @Body() dto: AdjustAttendanceDto) {
    return this.attendance.adjust(employeeId, date, dto)
  }
}
