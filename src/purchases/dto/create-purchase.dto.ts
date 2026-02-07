import {
  IsString,
  IsNotEmpty,
  IsEmail,
  IsArray,
  ArrayMinSize,
  IsOptional,
  Matches,
  MinLength,
  MaxLength,
} from 'class-validator';

export class CreatePurchaseDto {
  @IsString()
  @IsNotEmpty({ message: 'El ID de la rifa es requerido' })
  raffleId: string;

  @IsArray()
  @ArrayMinSize(1, { message: 'Debe seleccionar al menos un numero' })
  numbers: number[];

  @IsString()
  @IsNotEmpty({ message: 'El nombre es requerido' })
  @MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres' })
  @MaxLength(100, { message: 'El nombre no puede exceder 100 caracteres' })
  @Matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/, {
    message: 'El nombre solo puede contener letras',
  })
  buyerName: string;

  @IsEmail({}, { message: 'Email invalido' })
  @IsNotEmpty({ message: 'El email es requerido' })
  buyerEmail: string;

  @IsString()
  @IsOptional()
  @Matches(/^[0-9\s\-\+\(\)]*$/, {
    message: 'Telefono invalido',
  })
  buyerPhone?: string;

  @IsString()
  @IsOptional()
  userId?: string;
}
