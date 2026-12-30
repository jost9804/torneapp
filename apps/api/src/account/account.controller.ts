import { Body, Controller, Delete, Get, HttpCode } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Authenticated, CurrentUser, type AuthUser } from '../auth/auth.guard';
import { AccountService } from './account.service';
import { DeleteAccountDto } from './dto/delete-account.dto';

@Controller('account')
@Authenticated()
export class AccountController {
  constructor(private readonly account: AccountService) {}

  @Get('deletion')
  deletionPreview(@CurrentUser() user: AuthUser) {
    return this.account.deletionPreview(user.id);
  }

  @Delete()
  @HttpCode(204)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  remove(@CurrentUser() user: AuthUser, @Body() dto: DeleteAccountDto) {
    return this.account.remove(user.id, dto?.password);
  }
}
