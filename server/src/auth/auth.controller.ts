import { Body, Controller, Get, Post } from '@nestjs/common'
import { AuthService } from './auth.service'
import { LoginDto } from './dto/login.dto'
import { ChangePasswordDto } from './dto/change-password.dto'
import { Public } from './public.decorator'
import { CurrentEmployee, AuthenticatedEmployee } from './current-employee.decorator'

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto)
  }

  @Get('me')
  me(@CurrentEmployee() employee: AuthenticatedEmployee) {
    return this.auth.me(employee)
  }

  @Post('change-password')
  changePassword(@CurrentEmployee() employee: AuthenticatedEmployee, @Body() dto: ChangePasswordDto) {
    return this.auth.changePassword(employee, dto)
  }
}
