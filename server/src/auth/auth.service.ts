import { Injectable, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import * as bcrypt from 'bcryptjs'
import { PrismaService } from '../prisma/prisma.service'
import { LoginDto } from './dto/login.dto'
import { ChangePasswordDto } from './dto/change-password.dto'
import type { AuthenticatedEmployee } from './current-employee.decorator'

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  private serialize(e: any) {
    return {
      id: e.id,
      code: e.code,
      name: e.name,
      email: e.email,
      title: e.title,
      department: e.department,
      rank: e.rank ? { id: e.rank.id, name: e.rank.name, level: e.rank.level } : null,
      permissions: e.permissions || [],
    }
  }

  async login(dto: LoginDto) {
    const employee = await this.prisma.employee.findUnique({
      where: { email: dto.email },
      include: { rank: true, permissions: true },
    })
    if (!employee || employee.deletedAt) throw new UnauthorizedException('Email hoặc mật khẩu không đúng')

    const valid = await bcrypt.compare(dto.password, employee.passwordHash)
    if (!valid) throw new UnauthorizedException('Email hoặc mật khẩu không đúng')

    const token = this.jwt.sign({ sub: employee.id })
    const permissions = employee.permissions.map((p) => p.permissionKey)
    return { token, employee: this.serialize({ ...employee, permissions }) }
  }

  async me(current: AuthenticatedEmployee) {
    const employee = await this.prisma.employee.findUnique({ where: { id: current.id }, include: { rank: true } })
    return this.serialize({ ...employee, permissions: current.permissions })
  }

  async changePassword(current: AuthenticatedEmployee, dto: ChangePasswordDto) {
    const employee = await this.prisma.employee.findUnique({ where: { id: current.id } })
    const valid = await bcrypt.compare(dto.currentPassword, employee!.passwordHash)
    if (!valid) throw new UnauthorizedException('Mật khẩu hiện tại không đúng')

    const passwordHash = await bcrypt.hash(dto.newPassword, 10)
    await this.prisma.employee.update({ where: { id: current.id }, data: { passwordHash } })
    return { ok: true }
  }
}
