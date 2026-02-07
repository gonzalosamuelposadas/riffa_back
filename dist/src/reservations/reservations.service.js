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
exports.ReservationsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let ReservationsService = class ReservationsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(createReservationDto, user) {
        const { productId, variantId, quantity, ...buyerInfo } = createReservationDto;
        const product = await this.prisma.product.findUnique({
            where: { id: productId, isActive: true },
            include: {
                store: { select: { id: true, isActive: true } },
                variants: variantId ? { where: { id: variantId } } : undefined,
            },
        });
        if (!product) {
            throw new common_1.NotFoundException('Producto no encontrado');
        }
        if (!product.store.isActive) {
            throw new common_1.BadRequestException('La tienda no está disponible');
        }
        let stockToCheck = 0;
        if (variantId) {
            const variant = product.variants?.[0];
            if (!variant) {
                throw new common_1.NotFoundException('Variante no encontrada');
            }
            stockToCheck = variant.stock;
        }
        else {
            const variants = await this.prisma.productVariant.findMany({
                where: { productId },
            });
            stockToCheck = variants.reduce((sum, v) => sum + v.stock, 0);
        }
        if (stockToCheck < quantity) {
            throw new common_1.BadRequestException('No hay suficiente stock disponible');
        }
        return this.prisma.$transaction(async (tx) => {
            if (variantId) {
                await tx.productVariant.update({
                    where: { id: variantId },
                    data: { stock: { decrement: quantity } },
                });
            }
            else {
                const firstVariant = await tx.productVariant.findFirst({
                    where: { productId, stock: { gte: quantity } },
                });
                if (firstVariant) {
                    await tx.productVariant.update({
                        where: { id: firstVariant.id },
                        data: { stock: { decrement: quantity } },
                    });
                }
            }
            const reservation = await tx.productReservation.create({
                data: {
                    productId,
                    variantId,
                    userId: user.id,
                    quantity,
                    ...buyerInfo,
                },
                include: {
                    product: {
                        select: {
                            id: true,
                            name: true,
                            price: true,
                            images: { take: 1 },
                            store: { select: { name: true, slug: true, whatsapp: true } },
                        },
                    },
                    variant: {
                        select: {
                            id: true,
                            name: true,
                            price: true,
                            size: true,
                            color: true,
                        },
                    },
                },
            });
            return reservation;
        });
    }
    async findMyReservations(userId) {
        return this.prisma.productReservation.findMany({
            where: { userId },
            include: {
                product: {
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                        price: true,
                        images: { take: 1 },
                        store: { select: { name: true, slug: true } },
                    },
                },
                variant: {
                    select: { id: true, name: true, price: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findMyReservation(id, userId) {
        const reservation = await this.prisma.productReservation.findUnique({
            where: { id },
            include: {
                product: {
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                        price: true,
                        images: true,
                        store: { select: { name: true, slug: true, whatsapp: true, phone: true } },
                    },
                },
                variant: true,
                review: true,
            },
        });
        if (!reservation) {
            throw new common_1.NotFoundException('Reserva no encontrada');
        }
        if (reservation.userId !== userId) {
            throw new common_1.ForbiddenException('No tienes acceso a esta reserva');
        }
        return reservation;
    }
    async cancelMyReservation(id, userId) {
        const reservation = await this.prisma.productReservation.findUnique({
            where: { id },
        });
        if (!reservation) {
            throw new common_1.NotFoundException('Reserva no encontrada');
        }
        if (reservation.userId !== userId) {
            throw new common_1.ForbiddenException('No tienes acceso a esta reserva');
        }
        if (reservation.status !== 'PENDING') {
            throw new common_1.BadRequestException('Solo se pueden cancelar reservas pendientes');
        }
        return this.prisma.$transaction(async (tx) => {
            if (reservation.variantId) {
                await tx.productVariant.update({
                    where: { id: reservation.variantId },
                    data: { stock: { increment: reservation.quantity } },
                });
            }
            return tx.productReservation.update({
                where: { id },
                data: {
                    status: 'CANCELLED',
                    cancelledAt: new Date(),
                },
            });
        });
    }
    async findAdminReservations(storeId, status) {
        const where = {
            product: { storeId },
        };
        if (status) {
            where.status = status;
        }
        return this.prisma.productReservation.findMany({
            where,
            include: {
                product: {
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                        price: true,
                        images: { take: 1 },
                    },
                },
                variant: {
                    select: { id: true, name: true, price: true },
                },
                user: {
                    select: { id: true, name: true, email: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async confirmReservation(id, user) {
        const reservation = await this.prisma.productReservation.findUnique({
            where: { id },
            include: {
                product: { select: { storeId: true } },
            },
        });
        if (!reservation) {
            throw new common_1.NotFoundException('Reserva no encontrada');
        }
        if (user.role === 'ADMIN' && reservation.product.storeId !== user.storeId) {
            throw new common_1.ForbiddenException('No tienes acceso a esta reserva');
        }
        if (reservation.status !== 'PENDING') {
            throw new common_1.BadRequestException('Solo se pueden confirmar reservas pendientes');
        }
        return this.prisma.productReservation.update({
            where: { id },
            data: {
                status: 'CONFIRMED',
                confirmedAt: new Date(),
            },
        });
    }
    async completeReservation(id, user) {
        const reservation = await this.prisma.productReservation.findUnique({
            where: { id },
            include: {
                product: { select: { storeId: true } },
            },
        });
        if (!reservation) {
            throw new common_1.NotFoundException('Reserva no encontrada');
        }
        if (user.role === 'ADMIN' && reservation.product.storeId !== user.storeId) {
            throw new common_1.ForbiddenException('No tienes acceso a esta reserva');
        }
        if (reservation.status !== 'CONFIRMED') {
            throw new common_1.BadRequestException('Solo se pueden completar reservas confirmadas');
        }
        return this.prisma.productReservation.update({
            where: { id },
            data: {
                status: 'COMPLETED',
                completedAt: new Date(),
            },
        });
    }
    async cancelReservation(id, user) {
        const reservation = await this.prisma.productReservation.findUnique({
            where: { id },
            include: {
                product: { select: { storeId: true } },
            },
        });
        if (!reservation) {
            throw new common_1.NotFoundException('Reserva no encontrada');
        }
        if (user.role === 'ADMIN' && reservation.product.storeId !== user.storeId) {
            throw new common_1.ForbiddenException('No tienes acceso a esta reserva');
        }
        if (reservation.status === 'COMPLETED' || reservation.status === 'CANCELLED') {
            throw new common_1.BadRequestException('No se puede cancelar esta reserva');
        }
        return this.prisma.$transaction(async (tx) => {
            if (reservation.variantId) {
                await tx.productVariant.update({
                    where: { id: reservation.variantId },
                    data: { stock: { increment: reservation.quantity } },
                });
            }
            return tx.productReservation.update({
                where: { id },
                data: {
                    status: 'CANCELLED',
                    cancelledAt: new Date(),
                },
            });
        });
    }
    async getReservationStats(storeId) {
        const [pending, confirmed, completed, cancelled] = await Promise.all([
            this.prisma.productReservation.count({
                where: { product: { storeId }, status: 'PENDING' },
            }),
            this.prisma.productReservation.count({
                where: { product: { storeId }, status: 'CONFIRMED' },
            }),
            this.prisma.productReservation.count({
                where: { product: { storeId }, status: 'COMPLETED' },
            }),
            this.prisma.productReservation.count({
                where: { product: { storeId }, status: 'CANCELLED' },
            }),
        ]);
        return { pending, confirmed, completed, cancelled };
    }
};
exports.ReservationsService = ReservationsService;
exports.ReservationsService = ReservationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReservationsService);
//# sourceMappingURL=reservations.service.js.map