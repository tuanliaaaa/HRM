import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common'
import type { Employee, FormType, WorkflowStep } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class WorkflowEngineService {
  constructor(private readonly prisma: PrismaService) {}

  // Walks the manager hierarchy up from an employee, returning ancestors
  // (direct manager first) with their rank attached. Guards against cycles.
  private async getManagerChain(employeeId: string) {
    const chain: (Employee & { rank: { level: number } | null })[] = []
    const seen = new Set([employeeId])
    let current = await this.prisma.employee.findUnique({ where: { id: employeeId } })
    while (current?.managerId && !seen.has(current.managerId)) {
      const manager = await this.prisma.employee.findUnique({
        where: { id: current.managerId },
        include: { rank: true },
      })
      if (!manager) break
      chain.push(manager as any)
      seen.add(manager.id)
      current = manager
    }
    return chain
  }

  private priorManagerStepCount(steps: WorkflowStep[], uptoIndex: number) {
    return steps.slice(0, uptoIndex + 1).filter((s) => s.approverType === 'manager').length
  }

  // Resolves who should approve a given step for a given requester, based on
  // the step's configured rule. This is what makes the approval flow
  // "dynamic": changing a WorkflowStep's approverType/rankLevel/approverId
  // immediately changes who future requests route to, with no code change.
  async resolveApprover(steps: WorkflowStep[], index: number, requester: Employee): Promise<string | null> {
    const step = steps[index]
    if (step.approverType === 'specific') {
      return step.approverId ?? null
    }
    if (step.approverType === 'manager') {
      const depth = this.priorManagerStepCount(steps, index)
      const chain = await this.getManagerChain(requester.id)
      return chain[depth - 1]?.id ?? null
    }
    if (step.approverType === 'rank') {
      const chain = await this.getManagerChain(requester.id)
      const match = chain.find((e) => e.rank && step.rankLevel != null && e.rank.level >= step.rankLevel!)
      if (match) return match.id
      const fallback = await this.prisma.employee.findFirst({
        where: { deletedAt: null, id: { not: requester.id }, rank: { level: step.rankLevel ?? undefined } },
      })
      return fallback?.id ?? null
    }
    return null
  }

  // Creates a FormRequest plus its full ApprovalStep chain (all steps
  // pre-created so the whole route is visible up front). If the form type
  // has no workflow attached, the request is auto-approved (no gate configured).
  async createFormRequest({ formType, requester, data }: { formType: FormType; requester: Employee; data: unknown }) {
    const workflowSteps = formType.workflowId
      ? await this.prisma.workflowStep.findMany({ where: { workflowId: formType.workflowId }, orderBy: { order: 'asc' } })
      : []

    const request = await this.prisma.formRequest.create({
      data: {
        formTypeId: formType.id,
        requesterId: requester.id,
        data: JSON.stringify(data),
        status: workflowSteps.length ? 'pending' : 'approved',
        currentStep: 0,
      },
    })

    for (let i = 0; i < workflowSteps.length; i++) {
      const approverId = await this.resolveApprover(workflowSteps, i, requester)
      await this.prisma.approvalStep.create({
        data: { requestId: request.id, order: i, approverId, decision: 'pending' },
      })
    }

    return this.prisma.formRequest.findUnique({
      where: { id: request.id },
      include: { approvalSteps: { orderBy: { order: 'asc' }, include: { approver: true } }, formType: true, requester: true },
    })
  }

  // Advances (or terminates) a request after an approve/reject decision on
  // its currently-active step. Enforces that only the resolved approver for
  // that step may act on it.
  async decideOnRequest({
    requestId,
    deciderId,
    decision,
    comment,
  }: {
    requestId: string
    deciderId: string
    decision: 'approved' | 'rejected'
    comment?: string
  }) {
    const request = await this.prisma.formRequest.findUnique({
      where: { id: requestId },
      include: { approvalSteps: { orderBy: { order: 'asc' } } },
    })
    if (!request) throw new NotFoundException('Không tìm thấy đơn')
    if (request.status !== 'pending') {
      throw new ConflictException('Đơn đã được xử lý, không thể duyệt lại')
    }

    const step = request.approvalSteps.find((s) => s.order === request.currentStep)
    if (!step) throw new ConflictException('Không tìm thấy bước duyệt hiện tại')
    if (!step.approverId || step.approverId !== deciderId) {
      throw new ForbiddenException('Bạn không phải người duyệt của bước này')
    }

    await this.prisma.approvalStep.update({
      where: { id: step.id },
      data: { decision, comment, decidedAt: new Date() },
    })

    const isLastStep = request.currentStep >= request.approvalSteps.length - 1
    const nextStatus = decision === 'rejected' ? 'rejected' : isLastStep ? 'approved' : 'pending'
    const nextCurrentStep = decision === 'approved' && !isLastStep ? request.currentStep + 1 : request.currentStep

    return this.prisma.formRequest.update({
      where: { id: requestId },
      data: { status: nextStatus, currentStep: nextCurrentStep },
      include: { approvalSteps: { orderBy: { order: 'asc' }, include: { approver: true } }, formType: true, requester: true },
    })
  }
}
