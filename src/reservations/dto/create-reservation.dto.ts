import { IsString, IsNumber, IsOptional, Min, IsEmail } from 'class-validator';

export class CreateReservationDto {
  @IsString()
  productId: string;

  @IsOptional()
  @IsString()
  variantId?: string;

  @IsNumber()
  @Min(1)
  quantity: number;

  @IsString()
  buyerName: string;

  @IsString()
  buyerPhone: string;

  @IsOptional()
  @IsEmail()
  buyerEmail?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
