import { CreateRaffleDto } from './create-raffle.dto';
declare const UpdateRaffleDto_base: import("@nestjs/mapped-types").MappedType<Partial<Omit<CreateRaffleDto, "totalNumbers">>>;
export declare class UpdateRaffleDto extends UpdateRaffleDto_base {
}
export {};
