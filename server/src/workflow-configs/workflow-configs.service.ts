import { BadRequestException, ConflictException, Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreateWorkflowConfigDto, UpdateWorkflowConfigDto } from './dto/workflow-config.dto'

@Injectable()
export class WorkflowConfigsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.workflowConfig.findMany({
      include: { steps: { orderBy: { order: 'asc' } } },
      orderBy: { createdAt: 'asc' },
    })
  }

  create(dto: CreateWorkflowConfigDto) {
    if (!dto.steps?.length) throw new BadRequestException('Cần ít nhất một bước duyệt')
    return this.prisma.workflowConfig.create({
      data: {
        name: dto.name,
        steps: {
          create: dto.steps.map((s, i) => ({
            order: i,
            approverType: s.approverType,
            rankLevel: s.approverType === 'rank' ? s.rankLevel : null,
            approverId: s.approverType === 'specific' ? s.approverId : null,
          })),
        },
      },
      include: { steps: { orderBy: { order: 'asc' } } },
    })
  }

  async update(id: string, dto: UpdateWorkflowConfigDto) {
    return this.prisma.$transaction(async (tx) => {
      if (dto.name !== undefined) {
        await tx.workflowConfig.update({ where: { id }, data: { name: dto.name } })
      }
      if (dto.steps) {
        await tx.workflowStep.deleteMany({ where: { workflowId: id } })
        for (let i = 0; i < dto.steps.length; i++) {
          const s = dto.steps[i]
          await tx.workflowStep.create({
            data: {
              workflowId: id,
              order: i,
              approverType: s.approverType,
              rankLevel: s.approverType === 'rank' ? s.rankLevel : null,
              approverId: s.approverType === 'specific' ? s.approverId : null,
            },
          })
        }
      }
      return tx.workflowConfig.findUnique({ where: { id }, include: { steps: { orderBy: { order: 'asc' } } } })
    })
  }

  async remove(id: string) {
    const inUse = await this.prisma.formType.count({ where: { workflowId: id } })
    if (inUse > 0) throw new ConflictException('Quy trình đang được dùng bởi một loại đơn, không thể xoá')
    await this.prisma.workflowConfig.delete({ where: { id } })
    return { deleted: true }
  }
}
