import { Body, Controller, ForbiddenException, Get, Param, Post, Query } from '@nestjs/common'
import { CurrentEmployee, AuthenticatedEmployee } from '../auth/current-employee.decorator'
import { FormRequestsService } from './form-requests.service'
import { CreateFormRequestDto, DecideFormRequestDto } from './dto/form-request.dto'

@Controller('form-requests')
export class FormRequestsController {
  constructor(private readonly formRequests: FormRequestsService) {}

  @Get()
  findAll(@CurrentEmployee() me: AuthenticatedEmployee, @Query('scope') scope = 'mine') {
    if (scope === 'all' && !me.permissions.includes('requests.view_all')) {
      throw new ForbiddenException('Bạn không có quyền xem tất cả đơn từ trong công ty')
    }
    return this.formRequests.findByScope(scope, me)
  }

  @Post()
  create(@CurrentEmployee() me: AuthenticatedEmployee, @Body() dto: CreateFormRequestDto) {
    return this.formRequests.create(me, dto)
  }

  @Post(':id/decision')
  decide(@CurrentEmployee() me: AuthenticatedEmployee, @Param('id') id: string, @Body() dto: DecideFormRequestDto) {
    return this.formRequests.decide(me, id, dto)
  }
}
