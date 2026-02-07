import { IsEmail, IsNotEmpty } from 'class-validator';

export class ForgotPasswordDto {
  @IsEmail({}, { message: 'Email invalido' })
  @IsNotEmpty({ message: 'El email es requerido' })
  email: string;
}
