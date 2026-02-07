import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsEnum,
  Min,
  Max,
  MinLength,
  MaxLength,
} from 'class-validator';

export enum RaffleStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export class CreateRaffleDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre es requerido' })
  @MinLength(3, { message: 'El nombre debe tener al menos 3 caracteres' })
  @MaxLength(100, { message: 'El nombre no puede exceder 100 caracteres' })
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsNotEmpty({ message: 'El premio es requerido' })
  prize: string;

  @IsString()
  @IsOptional()
  prizeImage?: string;

  @IsNumber()
  @Min(1, { message: 'El precio debe ser mayor a 0' })
  @Max(100000, { message: 'El precio no puede exceder 100,000' })
  price: number;

  @IsString()
  @IsOptional()
  currency?: string;

  @IsNumber()
  @Min(10, { message: 'Debe haber al menos 10 numeros' })
  @Max(1000, { message: 'No puede haber mas de 1000 numeros' })
  totalNumbers: number;

  @IsNumber()
  @Min(1, { message: 'El maximo por usuario debe ser al menos 1' })
  @Max(100, { message: 'El maximo por usuario no puede exceder 100' })
  maxPerUser: number;

  @IsEnum(RaffleStatus)
  @IsOptional()
  status?: RaffleStatus;

  @IsOptional()
  drawDate?: string;
}
