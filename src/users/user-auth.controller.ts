import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Request,
  Param,
} from '@nestjs/common';
import { UserAuthService } from './user-auth.service';
import { RegisterUserDto } from './dto/register-user.dto';
import { OAuthUserDto } from './dto/oauth-user.dto';
import { LoginDto } from '../auth/dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { UserJwtAuthGuard } from './guards/user-jwt-auth.guard';

@Controller('user-auth')
export class UserAuthController {
  constructor(private userAuthService: UserAuthService) {}

  @Post('register')
  async register(@Body() registerDto: RegisterUserDto) {
    return this.userAuthService.register(registerDto);
  }

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    return this.userAuthService.login(loginDto.email, loginDto.password);
  }

  @UseGuards(UserJwtAuthGuard)
  @Get('session')
  async getSession(@Request() req) {
    return this.userAuthService.getSession(req.user.id);
  }

  @Post('forgot-password')
  async forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto) {
    return this.userAuthService.forgotPassword(forgotPasswordDto.email);
  }

  @Post('reset-password')
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return this.userAuthService.resetPassword(
      resetPasswordDto.token,
      resetPasswordDto.password,
    );
  }

  @Get('validate-reset-token/:token')
  async validateResetToken(@Param('token') token: string) {
    return this.userAuthService.validateResetToken(token);
  }

  @Post('oauth')
  async oauthLogin(@Body() oauthDto: OAuthUserDto) {
    return this.userAuthService.oauthLogin(oauthDto);
  }
}
