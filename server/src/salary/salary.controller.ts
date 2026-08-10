import { BadRequestException, Body, Controller, ForbiddenException, Get, Param, Post, Query, UploadedFile, UseInterceptors } from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { CurrentEmployee, AuthenticatedEmployee } from '../auth/current-employee.decorator'
import { RequirePermissions } from '../auth/require-permissions.decorator'
import { SalaryService } from './salary.service'
import { ImportSalaryJsonDto } from './dto/import-salary.dto'

@Controller('salary')
export class SalaryController {
  constructor(private readonly salary: SalaryService) {}

  @Get()
  findAll(@CurrentEmployee() me: AuthenticatedEmployee, @Query('scope') scope = 'mine', @Query('year') year?: string) {
    if (scope === 'all' && !me.permissions.includes('salary.view_all')) {
      throw new ForbiddenException('Bạn không có quyền xem lương của toàn công ty')
    }
    return this.salary.findByScope(scope, me.id, year)
  }

  @Get(':employeeId/:month')
  detail(@Param('employeeId') employeeId: string, @Param('month') month: string, @CurrentEmployee() me: AuthenticatedEmployee) {
    if (employeeId !== me.id && !me.permissions.includes('salary.view_all')) {
      throw new ForbiddenException('Bạn không có quyền xem lương của nhân viên khác')
    }
    return this.salary.detail(employeeId, month)
  }

  @Post('import-json')
  @RequirePermissions('salary.import')
  importJson(@Body() dto: ImportSalaryJsonDto) {
    return this.salary.importRows(dto.month, dto.rows)
  }

  @Post('import')
  @RequirePermissions('salary.import')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 2 * 1024 * 1024 } }))
  importCsv(@UploadedFile() file: Express.Multer.File, @Body('month') month: string) {
    if (!file) throw new BadRequestException('Thiếu file CSV')
    if (!month) throw new BadRequestException('Thiếu tháng áp dụng (month)')
    const rows = this.salary.parseCsv(file.buffer)
    return this.salary.importRows(month, rows, file.originalname)
  }
}
