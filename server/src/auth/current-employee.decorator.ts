import { createParamDecorator, ExecutionContext } from '@nestjs/common'
import type { Employee } from '@prisma/client'

export type AuthenticatedEmployee = Employee & { permissions: string[] }

export const CurrentEmployee = createParamDecorator((_: unknown, ctx: ExecutionContext): AuthenticatedEmployee => {
  const req = ctx.switchToHttp().getRequest()
  return req.employee
})
