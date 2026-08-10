import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common'
import { RequirePermissions } from '../auth/require-permissions.decorator'
import { WorkflowConfigsService } from './workflow-configs.service'
import { CreateWorkflowConfigDto, UpdateWorkflowConfigDto } from './dto/workflow-config.dto'

@Controller('workflow-configs')
export class WorkflowConfigsController {
  constructor(private readonly workflowConfigs: WorkflowConfigsService) {}

  // Readable by anyone holding either admin capability: form-type admins
  // need this list to attach a workflow to a new form type.
  @Get()
  @RequirePermissions('form_types.manage', 'workflows.manage')
  findAll() {
    return this.workflowConfigs.findAll()
  }

  @Post()
  @RequirePermissions('workflows.manage')
  create(@Body() dto: CreateWorkflowConfigDto) {
    return this.workflowConfigs.create(dto)
  }

  @Patch(':id')
  @RequirePermissions('workflows.manage')
  update(@Param('id') id: string, @Body() dto: UpdateWorkflowConfigDto) {
    return this.workflowConfigs.update(id, dto)
  }

  @Delete(':id')
  @RequirePermissions('workflows.manage')
  remove(@Param('id') id: string) {
    return this.workflowConfigs.remove(id)
  }
}
