import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common'
import { RequirePermissions } from '../auth/require-permissions.decorator'
import { FormTypesService } from './form-types.service'
import { CreateFormTypeDto } from './dto/create-form-type.dto'
import { UpdateFormTypeDto } from './dto/update-form-type.dto'

@Controller('form-types')
export class FormTypesController {
  constructor(private readonly formTypes: FormTypesService) {}

  @Get()
  findAll(@Query('includeInactive') includeInactive?: string) {
    return this.formTypes.findAll(includeInactive === 'true')
  }

  @Post()
  @RequirePermissions('form_types.manage')
  create(@Body() dto: CreateFormTypeDto) {
    return this.formTypes.create(dto)
  }

  @Patch(':id')
  @RequirePermissions('form_types.manage')
  update(@Param('id') id: string, @Body() dto: UpdateFormTypeDto) {
    return this.formTypes.update(id, dto)
  }

  @Delete(':id')
  @RequirePermissions('form_types.manage')
  remove(@Param('id') id: string) {
    return this.formTypes.remove(id)
  }
}
