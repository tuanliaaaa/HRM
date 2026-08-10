import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common'
import type { Employee } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'
import { WorkflowEngineService } from './workflow-engine.service'
import { CreateFormRequestDto, DecideFormRequestDto } from './dto/form-request.dto'

const REQUEST_INCLUDE = {
  formType: true,
  requester: true,
  approvalSteps: { orderBy: { order: 'asc' as const }, include: { approver: true } },
}

@Injectable()
export class FormRequestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly workflow: WorkflowEngineService,
  ) {}

  private serialize(r: any) {
    return {
      id: r.id,
      status: r.status,
      currentStep: r.currentStep,
      data: JSON.parse(r.data),
      createdAt: r.createdAt,
      formType: r.formType && { id: r.formType.id, key: r.formType.key, name: r.formType.name },
      requester: r.requester && { id: r.requester.id, name: r.requester.name, code: r.requester.code },
      approvalSteps: (r.approvalSteps || []).map((s: any) => ({
        order: s.order,
        decision: s.decision,
        comment: s.comment,
        decidedAt: s.decidedAt,
        approver: s.approver && { id: s.approver.id, name: s.approver.name },
      })),
    }
  }

  async findByScope(scope: string, me: Employee) {
    if (scope === 'mine') {
      const requests = await this.prisma.formRequest.findMany({
        where: { requesterId: me.id },
        include: REQUEST_INCLUDE,
        orderBy: { createdAt: 'desc' },
      })
      return requests.map((r) => this.serialize(r))
    }
    if (scope === 'pending-my-approval') {
      const pending = await this.prisma.formRequest.findMany({ where: { status: 'pending' }, include: REQUEST_INCLUDE })
      const mine = pending.filter((r) => {
        const step = r.approvalSteps.find((s) => s.order === r.currentStep)
        return step && step.approverId === me.id && step.decision === 'pending'
      })
      return mine.map((r) => this.serialize(r))
    }
    // "all": admin/global view
    const requests = await this.prisma.formRequest.findMany({ include: REQUEST_INCLUDE, orderBy: { createdAt: 'desc' } })
    return requests.map((r) => this.serialize(r))
  }

  async create(me: Employee, dto: CreateFormRequestDto) {
    const formType = await this.prisma.formType.findUnique({ where: { id: dto.formTypeId } })
    if (!formType || !formType.active) throw new NotFoundException('Không tìm thấy loại đơn')

    const schema = JSON.parse(formType.fieldsSchema) as Array<{ key: string; label: string; required?: boolean }>
    for (const field of schema) {
      const value = (dto.data as any)?.[field.key]
      if (field.required && (value === undefined || value === '')) {
        throw new BadRequestException(`Thiếu trường bắt buộc: ${field.label}`)
      }
    }

    const request = await this.workflow.createFormRequest({ formType, requester: me, data: dto.data })
    return this.serialize(request)
  }

  async decide(me: Employee, requestId: string, dto: DecideFormRequestDto) {
    const request = await this.workflow.decideOnRequest({
      requestId,
      deciderId: me.id,
      decision: dto.decision,
      comment: dto.comment,
    })
    return this.serialize(request)
  }
}
