import { IsOptional, IsString, MaxLength } from 'class-validator';

export class DeleteAccountDto {
  /** Required for accounts that sign in with a password */
  @IsOptional()
  @IsString()
  @MaxLength(128)
  password?: string;
}
