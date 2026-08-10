import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common'
import { Prisma } from '@prisma/client'
import * as bcrypt from 'bcryptjs'
import { PrismaService } from '../prisma/prisma.service'
import { CreateEmployeeDto } from './dto/create-employee.dto'
import { UpdateEmployeeDto } from './dto/update-employee.dto'

const INCLUDE = { rank: true, manager: true } satisfies Prisma.EmployeeInclude

@Injectable()
export class EmployeesService {
  constructor(private readonly prisma: PrismaService) {}

  serialize(e: any) {
    if (!e) return null
    return {
      id: e.id,
      code: e.code,
      name: e.name,
      email: e.email,
      phone: e.phone,
      dob: e.dob,
      gender: e.gender,
      maritalStatus: e.maritalStatus,
      title: e.title,
      department: e.department,
      status: e.status,
      rank: e.rank ? { id: e.rank.id, name: e.rank.name, level: e.rank.level } : null,
      manager: e.manager ? { id: e.manager.id, name: e.manager.name } : null,
      deletedAt: e.deletedAt,
    }
  }

  async ranks() {
    return this.prisma.rank.findMany({ orderBy: { level: 'desc' } })
  }

  async findAll(includeDeleted: boolean) {
    const employees = await this.prisma.employee.findMany({
      where: includeDeleted ? {} : { deletedAt: null },
      include: INCLUDE,
      orderBy: { createdAt: 'asc' },
    })
    return employees.map((e) => this.serialize(e))
  }

  async findOne(id: string) {
    const employee = await this.prisma.employee.findUnique({ where: { id }, include: INCLUDE })
    if (!employee) throw new NotFoundException('Không tìm thấy nhân viên')
    return this.serialize(employee)
  }

  async create(dto: CreateEmployeeDto) {
    try {
      const passwordHash = await bcrypt.hash(dto.password, 10)
      const employee = await this.prisma.employee.create({
        data: {
          code: dto.code,
          name: dto.name,
          email: dto.email,
          passwordHash,
          phone: dto.phone,
          gender: dto.gender,
          maritalStatus: dto.maritalStatus,
          title: dto.title,
          department: dto.department,
          dob: dto.dob ? new Date(dto.dob) : null,
          rankId: dto.rankId || null,
          managerId: dto.managerId || null,
        },
        include: INCLUDE,
      })
      return this.serialize(employee)
    } catch (err: any) {
      if (err.code === 'P2002') throw new ConflictException('Mã nhân viên hoặc email đã tồn tại')
      throw err
    }
  }

  async update(id: string, dto: UpdateEmployeeDto) {
    try {
      const employee = await this.prisma.employee.update({
        where: { id },
        data: {
          ...(dto.name !== undefined && { name: dto.name }),
          ...(dto.phone !== undefined && { phone: dto.phone }),
          ...(dto.dob !== undefined && { dob: dto.dob ? new Date(dto.dob) : null }),
          ...(dto.gender !== undefined && { gender: dto.gender }),
          ...(dto.maritalStatus !== undefined && { maritalStatus: dto.maritalStatus }),
          ...(dto.title !== undefined && { title: dto.title }),
          ...(dto.department !== undefined && { department: dto.department }),
          ...(dto.rankId !== undefined && { rankId: dto.rankId || null }),
          ...(dto.managerId !== undefined && { managerId: dto.managerId || null }),
          ...(dto.status !== undefined && { status: dto.status }),
        },
        include: INCLUDE,
      })
      return this.serialize(employee)
    } catch (err: any) {
      if (err.code === 'P2025') throw new NotFoundException('Không tìm thấy nhân viên')
      throw err
    }
  }

  // Soft delete: keep the row (and its attendance/salary/request history
  // intact) but hide it from normal listings and block it from acting as an
  // approver going forward.
  async softDelete(id: string, requesterId: string) {
    if (id === requesterId) throw new BadRequestException('Không thể tự xoá chính mình')
    try {
      const employee = await this.prisma.employee.update({
        where: { id },
        data: { deletedAt: new Date(), status: 'resigned' },
        include: INCLUDE,
      })
      return this.serialize(employee)
    } catch (err: any) {
      if (err.code === 'P2025') throw new NotFoundException('Không tìm thấy nhân viên')
      throw err
    }
  }

  async restore(id: string) {
    try {
      const employee = await this.prisma.employee.update({
        where: { id },
        data: { deletedAt: null, status: 'active' },
        include: INCLUDE,
      })
      return this.serialize(employee)
    } catch (err: any) {
      if (err.code === 'P2025') throw new NotFoundException('Không tìm thấy nhân viên')
      throw err
    }
  }
}
