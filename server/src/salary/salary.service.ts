import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common'
import { parse } from 'csv-parse/sync'
import { PrismaService } from '../prisma/prisma.service'
import { SalaryRowDto } from './dto/import-salary.dto'

const KNOWN_COLUMNS = new Set(['employeeCode', 'month', 'baseSalary'])

@Injectable()
export class SalaryService {
  constructor(private readonly prisma: PrismaService) {}

  private present(r: any) {
    return { ...r, allowances: JSON.parse(r.allowances) }
  }

  async findByScope(scope: string, employeeId: string, year?: string) {
    const where: any = scope === 'mine' ? { employeeId } : {}
    if (year) where.month = { startsWith: year }
    const records = await this.prisma.salaryRecord.findMany({
      where,
      include: { employee: true },
      orderBy: { month: 'asc' },
    })
    return records.map((r) => this.present(r))
  }

  async detail(employeeId: string, month: string) {
    const record = await this.prisma.salaryRecord.findUnique({ where: { employeeId_month: { employeeId, month } } })
    if (!record) throw new NotFoundException('Không tìm thấy dữ liệu lương tháng này')
    return this.present(record)
  }

  // Core import routine shared by the CSV-file and JSON-rows endpoints.
  // Unknown employee codes are reported back as errors rather than failing
  // the whole batch, so one bad row doesn't block the rest of the import.
  async importRows(month: string, rows: SalaryRowDto[], fileName?: string) {
    if (!rows.length) throw new BadRequestException('Không có dòng dữ liệu nào để import')

    const batch = await this.prisma.salaryImportBatch.create({ data: { month, fileName } })
    const errors: { row: number; employeeCode: string; error: string }[] = []
    let imported = 0

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i]
      const employee = await this.prisma.employee.findUnique({ where: { code: row.employeeCode } })
      if (!employee) {
        errors.push({ row: i + 1, employeeCode: row.employeeCode, error: 'Không tìm thấy nhân viên với mã này' })
        continue
      }
      const allowances = row.allowances || {}
      const totalAmount = row.baseSalary + Object.values(allowances).reduce((a, b) => a + b, 0)
      await this.prisma.salaryRecord.upsert({
        where: { employeeId_month: { employeeId: employee.id, month } },
        update: { baseSalary: row.baseSalary, allowances: JSON.stringify(allowances), totalAmount, batchId: batch.id },
        create: {
          batchId: batch.id,
          employeeId: employee.id,
          month,
          baseSalary: row.baseSalary,
          allowances: JSON.stringify(allowances),
          totalAmount,
        },
      })
      imported++
    }

    return { batchId: batch.id, imported, errors }
  }

  // Parses a CSV buffer into SalaryRowDto[]. Expected header columns:
  // employeeCode, baseSalary, then any other columns are treated as
  // allowances (e.g. "Ăn trưa", "Điện thoại", "Khác").
  parseCsv(buffer: Buffer): SalaryRowDto[] {
    const records: Record<string, string>[] = parse(buffer, { columns: true, skip_empty_lines: true, trim: true })
    return records.map((r) => {
      const allowances: Record<string, number> = {}
      for (const [key, value] of Object.entries(r)) {
        if (!KNOWN_COLUMNS.has(key) && value !== '') allowances[key] = Number(value)
      }
      return {
        employeeCode: r.employeeCode,
        baseSalary: Number(r.baseSalary || 0),
        allowances,
      }
    })
  }
}
