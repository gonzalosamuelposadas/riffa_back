"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateRaffleDto = exports.RaffleStatus = void 0;
const class_validator_1 = require("class-validator");
var RaffleStatus;
(function (RaffleStatus) {
    RaffleStatus["DRAFT"] = "DRAFT";
    RaffleStatus["ACTIVE"] = "ACTIVE";
    RaffleStatus["COMPLETED"] = "COMPLETED";
    RaffleStatus["CANCELLED"] = "CANCELLED";
})(RaffleStatus || (exports.RaffleStatus = RaffleStatus = {}));
class CreateRaffleDto {
    name;
    description;
    prize;
    prizeImage;
    price;
    currency;
    totalNumbers;
    maxPerUser;
    status;
    drawDate;
}
exports.CreateRaffleDto = CreateRaffleDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'El nombre es requerido' }),
    (0, class_validator_1.MinLength)(3, { message: 'El nombre debe tener al menos 3 caracteres' }),
    (0, class_validator_1.MaxLength)(100, { message: 'El nombre no puede exceder 100 caracteres' }),
    __metadata("design:type", String)
], CreateRaffleDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateRaffleDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'El premio es requerido' }),
    __metadata("design:type", String)
], CreateRaffleDto.prototype, "prize", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateRaffleDto.prototype, "prizeImage", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1, { message: 'El precio debe ser mayor a 0' }),
    (0, class_validator_1.Max)(100000, { message: 'El precio no puede exceder 100,000' }),
    __metadata("design:type", Number)
], CreateRaffleDto.prototype, "price", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateRaffleDto.prototype, "currency", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(10, { message: 'Debe haber al menos 10 numeros' }),
    (0, class_validator_1.Max)(1000, { message: 'No puede haber mas de 1000 numeros' }),
    __metadata("design:type", Number)
], CreateRaffleDto.prototype, "totalNumbers", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1, { message: 'El maximo por usuario debe ser al menos 1' }),
    (0, class_validator_1.Max)(100, { message: 'El maximo por usuario no puede exceder 100' }),
    __metadata("design:type", Number)
], CreateRaffleDto.prototype, "maxPerUser", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(RaffleStatus),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateRaffleDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateRaffleDto.prototype, "drawDate", void 0);
//# sourceMappingURL=create-raffle.dto.js.map