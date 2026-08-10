import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { APP_GUARD } from '@nestjs/core'
import { PrismaModule } from './prisma/prisma.module'
import { AuthModule } from './auth/auth.module'
import { JwtAuthGuard } from './auth/jwt-auth.guard'
import { PermissionsGuard } from './auth/permissions.guard'
import { PermissionsModule } from './permissions/permissions.module'
import { EmployeesModule } from './employees/employees.module'
import { AttendanceModule } from './attendance/attendance.module'
import { FormTypesModule } from './form-types/form-types.module'
import { WorkflowConfigsModule } from './workflow-configs/workflow-configs.module'
import { FormRequestsModule } from './form-requests/form-requests.module'
import { SalaryModule } from './salary/salary.module'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    PermissionsModule,
    EmployeesModule,
    AttendanceModule,
    FormTypesModule,
    WorkflowConfigsModule,
    FormRequestsModule,
    SalaryModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: PermissionsGuard },
  ],
})
export class AppModule {}
