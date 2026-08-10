import { Module } from '@nestjs/common'
import { FormRequestsController } from './form-requests.controller'
import { FormRequestsService } from './form-requests.service'
import { WorkflowEngineService } from './workflow-engine.service'

@Module({
  controllers: [FormRequestsController],
  providers: [FormRequestsService, WorkflowEngineService],
})
export class FormRequestsModule {}
