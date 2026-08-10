import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { JwtService } from '@nestjs/jwt'
import { PrismaService } from '../prisma/prisma.service'
import { IS_PUBLIC_KEY } from './public.decorator'

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [context.getHandler(), context.getClass()])
    const req = context.switchToHttp().getRequest()

    if (isPublic) return true

    const header = req.header('authorization') || ''
    const token = header.startsWith('Bearer ') ? header.slice(7) : null
    if (!token) throw new UnauthorizedException('Thiếu token đăng nhập')

    let payload: { sub: string }
    try {
      payload = this.jwt.verify(token)
    } catch {
      throw new UnauthorizedException('Token không hợp lệ hoặc đã hết hạn')
    }

    const employee = await this.prisma.employee.findUnique({
      where: { id: payload.sub },
      include: { permissions: true },
    })
    if (!employee || employee.deletedAt) throw new UnauthorizedException('Tài khoản không còn hoạt động')

    req.employee = { ...employee, permissions: employee.permissions.map((p) => p.permissionKey) }
    return true
  }
}
