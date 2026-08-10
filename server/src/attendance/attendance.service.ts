import { BadRequestException, Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { AdjustAttendanceDto } from './dto/adjust-attendance.dto'

function monthRange(month: string) {
  const [y, m] = month.split('-').map(Number)
  const start = new Date(Date.UTC(y, m - 1, 1))
  const end = new Date(Date.UTC(y, m, 1))
  return { start, end }
}

function dayKey(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
}

@Injectable()
export class AttendanceService {
  constructor(private readonly prisma: PrismaService) {}

  shifts() {
    return this.prisma.shift.findMany()
  }

  async monthlySheet(employeeId: string, month: string) {
    const { start, end } = monthRange(month)
    const records = await this.prisma.attendanceRecord.findMany({
      where: { employeeId, date: { gte: start, lt: end } },
      include: { shift: true },
      orderBy: { date: 'asc' },
    })

    const workedDays = records.reduce((sum, r) => sum + r.workedDays, 0)
    const workedHours = records.reduce((sum, r) => sum + r.workedHours, 0)
    const standardDays = records.filter((r) => r.status !== 'off').length
    const noReasonAbsences = records.filter((r) => r.status === 'absent').length

    return {
      month,
      employeeId,
      records,
      summary: {
        workedDays,
        workedHours,
        standardDays,
        noReasonAbsences,
        daytimeHours: workedHours,
        shiftDays: records.filter((r) => r.workedDays > 0).length,
      },
    }
  }

  async checkIn(employeeId: string) {
    const today = dayKey(new Date())
    const defaultShift = await this.prisma.shift.findFirst({ where: { name: 'HC' } })
    return this.prisma.attendanceRecord.upsert({
      where: { employeeId_date: { employeeId, date: today } },
      update: { checkIn: new Date(), shiftId: defaultShift?.id, status: 'normal' },
      create: { employeeId, date: today, checkIn: new Date(), shiftId: defaultShift?.id, status: 'normal' },
      include: { shift: true },
    })
  }

  async checkOut(employeeId: string) {
    const today = dayKey(new Date())
    const existing = await this.prisma.attendanceRecord.findUnique({ where: { employeeId_date: { employeeId, date: today } } })
    if (!existing || !existing.checkIn) throw new BadRequestException('Chưa check-in hôm nay')

    const checkOut = new Date()
    const workedHours = Math.max(0, (checkOut.getTime() - existing.checkIn.getTime()) / 3600000)
    return this.prisma.attendanceRecord.update({
      where: { id: existing.id },
      data: { checkOut, workedHours, workedDays: workedHours >= 4 ? 1 : 0.5 },
      include: { shift: true },
    })
  }

  // Admin adjustment of a specific day (e.g. HR correcting a record).
  async adjust(employeeId: string, dateStr: string, dto: AdjustAttendanceDto) {
    const date = dayKey(new Date(dateStr))
    return this.prisma.attendanceRecord.upsert({
      where: { employeeId_date: { employeeId, date } },
      update: {
        ...(dto.checkIn !== undefined && { checkIn: dto.checkIn ? new Date(dto.checkIn) : null }),
        ...(dto.checkOut !== undefined && { checkOut: dto.checkOut ? new Date(dto.checkOut) : null }),
        ...(dto.status !== undefined && { status: dto.status }),
        ...(dto.note !== undefined && { note: dto.note }),
        ...(dto.shiftId !== undefined && { shiftId: dto.shiftId }),
        ...(dto.workedHours !== undefined && { workedHours: dto.workedHours }),
        ...(dto.workedDays !== undefined && { workedDays: dto.workedDays }),
      },
      create: {
        employeeId,
        date,
        status: dto.status || 'normal',
        checkIn: dto.checkIn ? new Date(dto.checkIn) : null,
        checkOut: dto.checkOut ? new Date(dto.checkOut) : null,
        shiftId: dto.shiftId,
        workedHours: dto.workedHours || 0,
        workedDays: dto.workedDays || 0,
        note: dto.note,
      },
      include: { shift: true },
    })
  }
}
