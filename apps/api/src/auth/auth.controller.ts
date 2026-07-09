import { Body, Controller, Get, Ip, Param, Post, UseGuards } from '@nestjs/common';
import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';
import { AuthService } from './auth.service';
import { CurrentUser } from './current-user.decorator';
import { JwtAuthGuard } from './jwt-auth.guard';

class LoginDto {
  @IsEmail() email: string;
  @IsNotEmpty() password: string;
}

class AcceptInviteDto {
  @IsNotEmpty() token: string;
  @IsNotEmpty() name: string;
  @MinLength(8) password: string;
}

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post('login')
  login(@Body() dto: LoginDto, @Ip() ip: string) {
    return this.auth.login(dto.email, dto.password, ip);
  }

  @Get('invitations/:token')
  getInvitation(@Param('token') token: string) {
    return this.auth.getInvitation(token);
  }

  @Post('invitations/accept')
  acceptInvitation(@Body() dto: AcceptInviteDto) {
    return this.auth.acceptInvitation(dto.token, dto.name, dto.password);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@CurrentUser() user: { id: string }) {
    return this.auth.me(user.id);
  }
}
