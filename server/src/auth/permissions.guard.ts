import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { PERMISSIONS_KEY } from './require-permissions.decorator'

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [context.getHandler(), context.getClass()])
    if (!required || required.length === 0) return true

    const req = context.switchToHttp().getRequest()
    const granted: string[] = req.employee?.permissions || []
    const allowed = required.some((key) => granted.includes(key))
    if (!allowed) throw new ForbiddenException('Bạn không có quyền thực hiện hành động này')
    return true
  }
}
