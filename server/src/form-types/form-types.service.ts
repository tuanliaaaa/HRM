import { ConflictException, Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreateFormTypeDto } from './dto/create-form-type.dto'
import { UpdateFormTypeDto } from './dto/update-form-type.dto'

@Injectable()
export class FormTypesService {
  constructor(private readonly prisma: PrismaService) {}

  private present(t: any) {
    return { ...t, fieldsSchema: JSON.parse(t.fieldsSchema) }
  }

  async findAll(includeInactive: boolean) {
    const types = await this.prisma.formType.findMany({
      where: includeInactive ? {} : { active: true },
      include: { workflow: { include: { steps: { orderBy: { order: 'asc' } } } } },
      orderBy: { createdAt: 'asc' },
    })
    return types.map((t) => this.present(t))
  }

  async create(dto: CreateFormTypeDto) {
    try {
      const type = await this.prisma.formType.create({
        data: { key: dto.key, name: dto.name, fieldsSchema: JSON.stringify(dto.fieldsSchema), workflowId: dto.workflowId || null },
      })
      return this.present(type)
    } catch (err: any) {
      if (err.code === 'P2002') throw new ConflictException('Key loại đơn đã tồn tại')
      throw err
    }
  }

  async update(id: string, dto: UpdateFormTypeDto) {
    try {
      const type = await this.prisma.formType.update({
        where: { id },
        data: {
          ...(dto.name !== undefined && { name: dto.name }),
          ...(dto.fieldsSchema !== undefined && { fieldsSchema: JSON.stringify(dto.fieldsSchema) }),
          ...(dto.workflowId !== undefined && { workflowId: dto.workflowId || null }),
          ...(dto.active !== undefined && { active: dto.active }),
        },
      })
      return this.present(type)
    } catch (err: any) {
      if (err.code === 'P2025') throw new NotFoundException('Không tìm thấy loại đơn')
      throw err
    }
  }

  async remove(id: string) {
    const inUse = await this.prisma.formRequest.count({ where: { formTypeId: id } })
    if (inUse > 0) {
      await this.prisma.formType.update({ where: { id }, data: { active: false } })
      return { deactivated: true }
    }
    await this.prisma.formType.delete({ where: { id } })
    return { deleted: true }
  }
}
