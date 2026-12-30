import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Put,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { imageUploadOptions } from '../images/images';
import { Authenticated, CurrentUser, type AuthUser } from './auth.guard';
import { AuthService } from './auth.service';
import { EmailVerificationService } from './email-verification.service';
import {
  FacebookLoginDto,
  GoogleLoginDto,
  LoginDto,
  RegisterDto,
  VerifyEmailDto,
} from './dto/auth.dto';

/** Slows down password guessing without locking out a team that shares the field's WiFi */
const SIGN_IN_LIMIT = { default: { limit: 20, ttl: 60_000 } };

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly verification: EmailVerificationService,
  ) {}

  @Post('register')
  @Throttle({ default: { limit: 30, ttl: 60 * 60_000 } })
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Post('login')
  @Throttle(SIGN_IN_LIMIT)
  @HttpCode(200)
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Post('google')
  @Throttle(SIGN_IN_LIMIT)
  @HttpCode(200)
  google(@Body() dto: GoogleLoginDto) {
    return this.auth.loginWithGoogle(dto.idToken);
  }

  @Post('facebook')
  @Throttle(SIGN_IN_LIMIT)
  @HttpCode(200)
  facebook(@Body() dto: FacebookLoginDto) {
    return this.auth.loginWithFacebook(dto.accessToken);
  }

  @Post('email/send')
  @Authenticated()
  @HttpCode(200)
  sendCode(@CurrentUser() user: AuthUser) {
    return this.verification.send(user.id);
  }

  @Post('email/verify')
  @Authenticated()
  @HttpCode(200)
  async verifyCode(@CurrentUser() user: AuthUser, @Body() dto: VerifyEmailDto) {
    await this.verification.verify(user.id, dto.code);
    return this.auth.me(user.id);
  }

  /** Profile photo from the phone or the browser; replaces the previous one */
  @Put('me/avatar')
  @Authenticated()
  @UseInterceptors(FileInterceptor('file', imageUploadOptions))
  setAvatar(
    @CurrentUser() user: AuthUser,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.auth.setAvatar(user.id, file);
  }

  @Get('me')
  @Authenticated()
  me(@CurrentUser() user: AuthUser) {
    return this.auth.me(user.id);
  }
}
