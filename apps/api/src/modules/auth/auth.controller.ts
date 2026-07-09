import { Body, Controller, Post } from "@nestjs/common";
import { IsEmail, IsString } from "class-validator";

class LoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  password!: string;
}

@Controller("auth")
export class AuthController {
  @Post("login")
  login(@Body() dto: LoginDto) {
    return {
      accessToken: "jwt-placeholder-token",
      user: {
        id: "u-1",
        name: "Enterprise User",
        email: dto.email,
        role: "MANAGER"
      }
    };
  }
}
