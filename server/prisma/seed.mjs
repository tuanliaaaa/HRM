import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

const DEMO_PASSWORD = 'matkhau123'

const PERMISSIONS = [
  { key: 'employees.manage', label: 'Quản lý nhân viên (thêm/sửa/xoá)', group: 'Nhân sự' },
  { key: 'permissions.manage', label: 'Cấp quyền cho nhân viên', group: 'Hệ thống' },
  { key: 'form_types.manage', label: 'Cấu hình loại đơn từ', group: 'Đơn từ' },
  { key: 'workflows.manage', label: 'Cấu hình quy trình duyệt', group: 'Đơn từ' },
  { key: 'requests.view_all', label: 'Xem tất cả đơn từ trong công ty', group: 'Đơn từ' },
  { key: 'salary.import', label: 'Import bảng lương', group: 'Lương' },
  { key: 'salary.view_all', label: 'Xem lương của toàn công ty', group: 'Lương' },
  { key: 'attendance.manage_all', label: 'Chỉnh sửa chấm công cho nhân viên khác', group: 'Chấm công' },
]

async function main() {
  await prisma.employeePermission.deleteMany()
  await prisma.permission.deleteMany()
  await prisma.approvalStep.deleteMany()
  await prisma.formRequest.deleteMany()
  await prisma.formType.deleteMany()
  await prisma.workflowStep.deleteMany()
  await prisma.workflowConfig.deleteMany()
  await prisma.salaryRecord.deleteMany()
  await prisma.salaryImportBatch.deleteMany()
  await prisma.attendanceRecord.deleteMany()
  await prisma.employee.deleteMany()
  await prisma.rank.deleteMany()
  await prisma.shift.deleteMany()

  for (const p of PERMISSIONS) await prisma.permission.create({ data: p })

  const ranks = await Promise.all([
    prisma.rank.create({ data: { name: 'Nhân viên', level: 1 } }),
    prisma.rank.create({ data: { name: 'Trưởng nhóm', level: 2 } }),
    prisma.rank.create({ data: { name: 'Quản lý', level: 3 } }),
    prisma.rank.create({ data: { name: 'Giám đốc', level: 4 } }),
  ])
  const [rankStaff, rankLead, rankManager, rankDirector] = ranks

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10)

  const director = await prisma.employee.create({
    data: {
      code: '20200101/00001', name: 'Trần Văn Giám', email: 'giamdoc@nhsv.vn', passwordHash,
      title: 'Giám đốc điều hành', department: 'Ban điều hành', rankId: rankDirector.id,
    },
  })
  const manager = await prisma.employee.create({
    data: {
      code: '20210101/00002', name: 'Nguyễn Văn Quản', email: 'quanly@nhsv.vn', passwordHash,
      title: 'Quản lý Khối CNTT', department: 'Khối CNTT', rankId: rankManager.id, managerId: director.id,
    },
  })
  const lead = await prisma.employee.create({
    data: {
      code: '20220101/00003', name: 'Lê Thị Trưởng', email: 'truongnhom@nhsv.vn', passwordHash,
      title: 'Trưởng phòng phát triển phần mềm', department: 'Phòng phát triển phần mềm',
      rankId: rankLead.id, managerId: manager.id,
    },
  })
  const tuan = await prisma.employee.create({
    data: {
      code: '20251103/00047', name: 'Lương Nhật Tuấn', email: 'tuanln@nhsv.vn', passwordHash, phone: '0379230864',
      dob: new Date('2002-12-22'), gender: 'Nam', maritalStatus: 'Độc thân',
      title: 'Lập trình viên Backend', department: 'Phòng phát triển phần mềm',
      rankId: rankStaff.id, managerId: lead.id,
    },
  })
  const colleague = await prisma.employee.create({
    data: {
      code: '20240601/00030', name: 'Nguyễn Xuân Anh Trung', email: 'trungnxa@nhsv.vn', passwordHash,
      dob: new Date('1998-08-06'), title: 'Lập trình viên Frontend', department: 'Phòng phát triển phần mềm',
      rankId: rankStaff.id, managerId: lead.id,
    },
  })

  // ---------- Permission grants ----------
  // Director = bootstrap super-admin (holds every permission, so there is
  // always at least one account able to grant permissions to everyone else).
  for (const p of PERMISSIONS) {
    await prisma.employeePermission.create({ data: { employeeId: director.id, permissionKey: p.key, grantedById: director.id } })
  }
  // Department manager: oversight across the whole department (view-only
  // scopes), not system configuration.
  for (const key of ['requests.view_all', 'salary.view_all']) {
    await prisma.employeePermission.create({ data: { employeeId: manager.id, permissionKey: key, grantedById: director.id } })
  }
  // Team lead: manages her own team's attendance corrections.
  await prisma.employeePermission.create({ data: { employeeId: lead.id, permissionKey: 'attendance.manage_all', grantedById: director.id } })
  // tuan and colleague: no elevated permissions — self-service only.

  const shift = await prisma.shift.create({ data: { name: 'HC', label: 'Hành chính', startTime: '08:30', endTime: '17:30' } })

  // ---------- Attendance: the week containing "today" (2026-08-06) ----------
  const day = (d) => new Date(`2026-08-${d}T00:00:00.000Z`)
  const at = (d, hm) => new Date(`2026-08-${d}T${hm}:00.000Z`)

  await prisma.attendanceRecord.createMany({
    data: [
      { employeeId: tuan.id, date: day('01'), status: 'off' },
      { employeeId: tuan.id, date: day('02'), status: 'off' },
      { employeeId: tuan.id, date: day('03'), shiftId: shift.id, checkIn: at('03', '08:24'), checkOut: at('03', '17:55'), workedHours: 9.5, workedDays: 1, status: 'normal' },
      { employeeId: tuan.id, date: day('04'), shiftId: shift.id, checkIn: at('04', '08:30'), checkOut: at('04', '20:12'), workedHours: 11.7, workedDays: 1, status: 'normal' },
      { employeeId: tuan.id, date: day('05'), shiftId: shift.id, checkIn: at('05', '08:27'), checkOut: at('05', '20:03'), workedHours: 11.6, workedDays: 1, status: 'normal' },
      // 06/08 = "today" in the demo: scheduled but not checked in yet.
      { employeeId: tuan.id, date: day('06'), shiftId: shift.id, status: 'normal' },
    ],
  })

  // ---------- Dynamic form types + approval workflows ----------
  const directManagerWorkflow = await prisma.workflowConfig.create({
    data: { name: 'Duyệt qua quản lý trực tiếp', steps: { create: [{ order: 0, approverType: 'manager' }] } },
  })
  const twoLevelWorkflow = await prisma.workflowConfig.create({
    data: {
      name: 'Duyệt qua 2 cấp quản lý',
      steps: { create: [{ order: 0, approverType: 'manager' }, { order: 1, approverType: 'manager' }] },
    },
  })

  const leaveType = await prisma.formType.create({
    data: {
      key: 'leave', name: 'Đơn xin nghỉ', workflowId: directManagerWorkflow.id,
      fieldsSchema: JSON.stringify([
        { key: 'reason', label: 'Lý do', type: 'select', required: true, options: ['Nghỉ phép năm', 'Nghỉ không lương', 'Nghỉ ốm'] },
        { key: 'days', label: 'Số ngày', type: 'number', required: true },
        { key: 'fromDate', label: 'Từ ngày', type: 'date', required: true },
      ]),
    },
  })
  const overtimeType = await prisma.formType.create({
    data: {
      key: 'overtime', name: 'Đơn làm thêm', workflowId: twoLevelWorkflow.id,
      fieldsSchema: JSON.stringify([
        { key: 'date', label: 'Ngày làm thêm', type: 'date', required: true },
        { key: 'hours', label: 'Số giờ', type: 'number', required: true },
        { key: 'reason', label: 'Lý do', type: 'textarea', required: false },
      ]),
    },
  })

  // ---------- Sample requests matching the dashboard mock ----------
  const leaveRequest = await prisma.formRequest.create({
    data: {
      formTypeId: leaveType.id, requesterId: tuan.id, status: 'pending', currentStep: 0,
      data: JSON.stringify({ reason: 'Nghỉ phép năm', days: 1.5, fromDate: '2026-08-04' }),
      createdAt: at('04', '10:43'),
    },
  })
  await prisma.approvalStep.create({ data: { requestId: leaveRequest.id, order: 0, approverId: lead.id, decision: 'pending' } })

  for (const [dateStr, createdAt] of [['2026-08-05', at('05', '20:03')], ['2026-08-04', at('04', '20:15')]]) {
    const req = await prisma.formRequest.create({
      data: {
        formTypeId: overtimeType.id, requesterId: tuan.id, status: 'pending', currentStep: 0,
        data: JSON.stringify({ date: dateStr, hours: 3, reason: 'Hỗ trợ release' }),
        createdAt,
      },
    })
    await prisma.approvalStep.create({ data: { requestId: req.id, order: 0, approverId: lead.id, decision: 'pending' } })
    await prisma.approvalStep.create({ data: { requestId: req.id, order: 1, approverId: manager.id, decision: 'pending' } })
  }

  // ---------- Salary history: paid Jan-Jul 2026, August not run yet ----------
  const allowances = { 'Ăn trưa': 700000, 'Điện thoại': 600000, Khác: 10060000 }
  const baseSalary = 12140000
  const totalAmount = baseSalary + Object.values(allowances).reduce((a, b) => a + b, 0)

  for (const m of ['01', '02', '03', '04', '05', '06', '07']) {
    const month = `2026-${m}`
    const batch = await prisma.salaryImportBatch.create({ data: { month, fileName: 'seed' } })
    await prisma.salaryRecord.create({
      data: { batchId: batch.id, employeeId: tuan.id, month, baseSalary, allowances: JSON.stringify(allowances), totalAmount },
    })
  }

  console.log('Seed complete. Demo password for every account:', DEMO_PASSWORD)
  console.log('Accounts: giamdoc@nhsv.vn (super-admin), quanly@nhsv.vn (manager oversight),')
  console.log('          truongnhom@nhsv.vn (team lead, attendance admin), tuanln@nhsv.vn (employee)')
}

main()
  .catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
