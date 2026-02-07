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
exports.PurchasesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let PurchasesService = class PurchasesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(createPurchaseDto) {
        const { raffleId, numbers, buyerName, buyerEmail, buyerPhone, userId } = createPurchaseDto;
        const raffle = await this.prisma.raffle.findUnique({
            where: { id: raffleId },
            include: {
                numbers: {
                    where: { number: { in: numbers } },
                },
            },
        });
        if (!raffle) {
            throw new common_1.NotFoundException('Rifa no encontrada');
        }
        if (raffle.status !== 'ACTIVE') {
            throw new common_1.BadRequestException('Esta rifa no esta disponible para compra');
        }
        const existingNumbers = await this.prisma.raffleNumber.count({
            where: {
                raffleId,
                status: { in: ['RESERVED', 'SOLD'] },
                purchase: {
                    buyerEmail: buyerEmail.toLowerCase(),
                    status: { in: ['PENDING', 'COMPLETED'] },
                },
            },
        });
        const totalAfterPurchase = existingNumbers + numbers.length;
        if (totalAfterPurchase > raffle.maxPerUser) {
            const available = raffle.maxPerUser - existingNumbers;
            if (available <= 0) {
                throw new common_1.BadRequestException(`Ya tienes ${existingNumbers} numeros en esta rifa. Has alcanzado el limite de ${raffle.maxPerUser} numeros por persona.`);
            }
            throw new common_1.BadRequestException(`Ya tienes ${existingNumbers} numeros en esta rifa. Solo puedes reservar ${available} mas (limite: ${raffle.maxPerUser} por persona).`);
        }
        const unavailableNumbers = raffle.numbers.filter((n) => n.status !== 'AVAILABLE');
        if (unavailableNumbers.length > 0) {
            throw new common_1.BadRequestException({
                message: 'Algunos numeros ya no estan disponibles',
                unavailable: unavailableNumbers.map((n) => n.number),
            });
        }
        const totalAmount = numbers.length * raffle.price;
        const purchase = await this.prisma.$transaction(async (tx) => {
            const newPurchase = await tx.purchase.create({
                data: {
                    buyerName,
                    buyerEmail: buyerEmail.toLowerCase(),
                    buyerPhone: buyerPhone || null,
                    totalAmount,
                    status: 'PENDING',
                    raffleId,
                    userId: userId || null,
                    storeId: raffle.storeId,
                },
            });
            await tx.raffleNumber.updateMany({
                where: {
                    raffleId,
                    number: { in: numbers },
                },
                data: {
                    status: 'RESERVED',
                    purchaseId: newPurchase.id,
                    reservedAt: new Date(),
                },
            });
            return newPurchase;
        });
        return {
            success: true,
            purchaseId: purchase.id,
            message: 'Reserva realizada exitosamente',
        };
    }
    async confirm(id, user) {
        const purchase = await this.prisma.purchase.findUnique({
            where: { id },
            include: { numbers: true, raffle: true },
        });
        if (!purchase) {
            throw new common_1.NotFoundException('Reserva no encontrada');
        }
        if (user && user.role === 'ADMIN' && purchase.storeId !== user.storeId) {
            throw new common_1.ForbiddenException('No tienes permiso para confirmar esta reserva');
        }
        if (purchase.status !== 'PENDING') {
            throw new common_1.BadRequestException('Esta reserva ya fue procesada');
        }
        await this.prisma.$transaction(async (tx) => {
            await tx.purchase.update({
                where: { id },
                data: { status: 'COMPLETED' },
            });
            await tx.raffleNumber.updateMany({
                where: { purchaseId: id },
                data: {
                    status: 'SOLD',
                    reservedAt: null,
                },
            });
            if (purchase.storeId) {
                const commissionRate = 0.05;
                const commissionAmount = purchase.totalAmount * commissionRate;
                const currentPeriod = new Date().toISOString().slice(0, 7);
                await tx.commission.create({
                    data: {
                        storeId: purchase.storeId,
                        purchaseId: purchase.id,
                        saleAmount: purchase.totalAmount,
                        rate: commissionRate,
                        amount: commissionAmount,
                        status: 'PENDING',
                        billingPeriod: currentPeriod,
                    },
                });
                await tx.billingPeriod.upsert({
                    where: {
                        storeId_period: {
                            storeId: purchase.storeId,
                            period: currentPeriod,
                        },
                    },
                    create: {
                        storeId: purchase.storeId,
                        period: currentPeriod,
                        totalSales: purchase.totalAmount,
                        totalCommission: commissionAmount,
                        status: 'OPEN',
                    },
                    update: {
                        totalSales: { increment: purchase.totalAmount },
                        totalCommission: { increment: commissionAmount },
                    },
                });
            }
        });
        return {
            success: true,
            message: 'Reserva confirmada - Numeros marcados como vendidos',
        };
    }
    async cancel(id, user) {
        const purchase = await this.prisma.purchase.findUnique({
            where: { id },
            include: { numbers: true },
        });
        if (!purchase) {
            throw new common_1.NotFoundException('Reserva no encontrada');
        }
        if (user && user.role === 'ADMIN' && purchase.storeId !== user.storeId) {
            throw new common_1.ForbiddenException('No tienes permiso para cancelar esta reserva');
        }
        if (purchase.status !== 'PENDING') {
            throw new common_1.BadRequestException('Esta reserva ya fue procesada');
        }
        await this.prisma.$transaction(async (tx) => {
            await tx.purchase.update({
                where: { id },
                data: { status: 'CANCELLED' },
            });
            await tx.raffleNumber.updateMany({
                where: { purchaseId: id },
                data: {
                    status: 'AVAILABLE',
                    purchaseId: null,
                    reservedAt: null,
                },
            });
        });
        return {
            success: true,
            message: 'Reserva cancelada - Numeros liberados',
        };
    }
    async findPendingByStore(storeId) {
        return this.prisma.purchase.findMany({
            where: {
                status: 'PENDING',
                storeId,
            },
            include: {
                raffle: {
                    select: { name: true, price: true },
                },
                numbers: {
                    select: { number: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findPending() {
        return this.prisma.purchase.findMany({
            where: { status: 'PENDING' },
            include: {
                raffle: {
                    select: { name: true, price: true },
                },
                numbers: {
                    select: { number: true },
                },
                store: {
                    select: { id: true, name: true, slug: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findAllByStore(storeId) {
        return this.prisma.purchase.findMany({
            where: { storeId },
            include: {
                raffle: {
                    select: { name: true },
                },
                numbers: {
                    select: { number: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findAll() {
        return this.prisma.purchase.findMany({
            include: {
                raffle: {
                    select: { name: true },
                },
                numbers: {
                    select: { number: true },
                },
                store: {
                    select: { id: true, name: true, slug: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findByRaffle(raffleId, user) {
        const raffle = await this.prisma.raffle.findUnique({
            where: { id: raffleId },
        });
        if (!raffle) {
            throw new common_1.NotFoundException('Rifa no encontrada');
        }
        if (user && user.role === 'ADMIN' && raffle.storeId !== user.storeId) {
            throw new common_1.ForbiddenException('No tienes permiso para ver las compras de esta rifa');
        }
        return this.prisma.purchase.findMany({
            where: { raffleId },
            include: {
                numbers: {
                    select: { number: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findOne(id, user) {
        const purchase = await this.prisma.purchase.findUnique({
            where: { id },
            include: {
                raffle: true,
                numbers: true,
                store: {
                    select: { id: true, name: true, slug: true },
                },
            },
        });
        if (!purchase) {
            throw new common_1.NotFoundException('Compra no encontrada');
        }
        if (user && user.role === 'ADMIN' && purchase.storeId !== user.storeId) {
            throw new common_1.ForbiddenException('No tienes permiso para ver esta compra');
        }
        return purchase;
    }
};
exports.PurchasesService = PurchasesService;
exports.PurchasesService = PurchasesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PurchasesService);
//# sourceMappingURL=purchases.service.js.map