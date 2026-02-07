import { PartialType, OmitType } from '@nestjs/mapped-types';
import { CreateRaffleDto } from './create-raffle.dto';

export class UpdateRaffleDto extends PartialType(
  OmitType(CreateRaffleDto, ['totalNumbers'] as const),
) {}
