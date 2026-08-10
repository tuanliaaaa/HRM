import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class PermissionsService {
  constructor(private readonly prisma: PrismaService) {}

  catalog() {
    return this.prisma.permission.findMany({ orderBy: [{ group: 'asc' }, { key: 'asc' }] })
  }

  async forEmployee(employeeId: string) {
    const grants = await this.prisma.employeePermission.findMany({ where: { employeeId } })
    return grants.map((g) => g.permissionKey)
  }

  // Replaces the full permission set for an employee with exactly `keys`.
  // Simpler and less error-prone for an admin UI (checkbox grid + save) than
  // incremental grant/revoke calls.
  async setForEmployee(employeeId: string, keys: string[], grantedById: string) {
    await this.prisma.$transaction(async (tx) => {
      await tx.employeePermission.deleteMany({ where: { employeeId } })
      for (const key of keys) {
        await tx.employeePermission.create({ data: { employeeId, permissionKey: key, grantedById } })
      }
    })
    return this.forEmployee(employeeId)
  }
}
