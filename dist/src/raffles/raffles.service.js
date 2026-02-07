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
exports.RafflesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const mail_service_1 = require("../mail/mail.service");
let RafflesService = class RafflesService {
    prisma;
    mailService;
    constructor(prisma, mailService) {
        this.prisma = prisma;
        this.mailService = mailService;
    }
    async create(createRaffleDto, user) {
        const { totalNumbers, drawDate, ...rest } = createRaffleDto;
        if (user.role === 'ADMIN' && !user.storeId) {
            throw new common_1.ForbiddenException('No tienes una tienda asignada para crear rifas');
        }
        const storeId = user.storeId;
        const raffle = await this.prisma.$transaction(async (tx) => {
            const newRaffle = await tx.raffle.create({
                data: {
                    ...rest,
                    totalNumbers,
                    drawDate: drawDate ? new Date(drawDate) : null,
                    storeId,
                },
            });
            const numbersData = Array.from({ length: totalNumbers }, (_, i) => ({
                number: i + 1,
                raffleId: newRaffle.id,
            }));
            await tx.raffleNumber.createMany({
                data: numbersData,
            });
            return newRaffle;
        });
        return raffle;
    }
    async findAllByStore(storeId) {
        return this.prisma.raffle.findMany({
            where: { storeId },
            include: {
                numbers: true,
                _count: {
                    select: { purchases: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findAll() {
        return this.prisma.raffle.findMany({
            include: {
                numbers: true,
                store: {
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                    },
                },
                _count: {
                    select: { purchases: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findActiveByStoreSlug(slug) {
        const store = await this.prisma.store.findUnique({
            where: { slug, isActive: true },
        });
        if (!store) {
            throw new common_1.NotFoundException('Tienda no encontrada');
        }
        return this.prisma.raffle.findMany({
            where: {
                storeId: store.id,
                status: 'ACTIVE',
            },
            include: {
                numbers: true,
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findAllActive() {
        return this.prisma.raffle.findMany({
            where: { status: 'ACTIVE' },
            include: {
                numbers: true,
                store: {
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findOne(id) {
        const raffle = await this.prisma.raffle.findUnique({
            where: { id },
            include: {
                numbers: {
                    orderBy: { number: 'asc' },
                },
                winner: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                store: {
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                    },
                },
            },
        });
        if (!raffle) {
            throw new common_1.NotFoundException('Rifa no encontrada');
        }
        return raffle;
    }
    async findOnePublic(id) {
        const raffle = await this.prisma.raffle.findUnique({
            where: { id },
            include: {
                numbers: {
                    orderBy: { number: 'asc' },
                },
                store: {
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                    },
                },
            },
        });
        if (!raffle) {
            throw new common_1.NotFoundException('Rifa no encontrada');
        }
        const soldTickets = raffle.numbers.filter((n) => n.status === 'SOLD').length;
        const availableTickets = raffle.numbers
            .filter((n) => n.status === 'AVAILABLE')
            .map((n) => n.number);
        return {
            id: raffle.id,
            title: raffle.name,
            description: raffle.description,
            prize: raffle.prize,
            prizeImage: raffle.prizeImage,
            ticketPrice: raffle.price,
            totalTickets: raffle.totalNumbers,
            soldTickets,
            drawDate: raffle.drawDate,
            status: raffle.status,
            store: raffle.store,
            availableTickets,
        };
    }
    async update(id, updateRaffleDto, user) {
        const raffle = await this.prisma.raffle.findUnique({ where: { id } });
        if (!raffle) {
            throw new common_1.NotFoundException('Rifa no encontrada');
        }
        if (user.role === 'ADMIN' && raffle.storeId !== user.storeId) {
            throw new common_1.ForbiddenException('No tienes permiso para editar esta rifa');
        }
        const { drawDate, ...rest } = updateRaffleDto;
        return this.prisma.raffle.update({
            where: { id },
            data: {
                ...rest,
                drawDate: drawDate ? new Date(drawDate) : null,
            },
        });
    }
    async remove(id, user) {
        const raffle = await this.prisma.raffle.findUnique({ where: { id } });
        if (!raffle) {
            throw new common_1.NotFoundException('Rifa no encontrada');
        }
        if (user.role === 'ADMIN' && raffle.storeId !== user.storeId) {
            throw new common_1.ForbiddenException('No tienes permiso para eliminar esta rifa');
        }
        const soldNumbers = await this.prisma.raffleNumber.count({
            where: { raffleId: id, status: 'SOLD' },
        });
        if (soldNumbers > 0) {
            throw new common_1.BadRequestException('No se puede eliminar una rifa con numeros vendidos');
        }
        await this.prisma.raffle.delete({ where: { id } });
        return { success: true };
    }
    async performDraw(id, user) {
        const raffle = await this.prisma.raffle.findUnique({
            where: { id },
            include: {
                numbers: {
                    where: { status: 'SOLD' },
                    include: {
                        purchase: {
                            include: {
                                user: true,
                            },
                        },
                    },
                },
            },
        });
        if (!raffle) {
            throw new common_1.NotFoundException('Rifa no encontrada');
        }
        if (user.role === 'ADMIN' && raffle.storeId !== user.storeId) {
            throw new common_1.ForbiddenException('No tienes permiso para sortear esta rifa');
        }
        if (raffle.status !== 'ACTIVE') {
            throw new common_1.BadRequestException('Solo se pueden sortear rifas activas');
        }
        if (raffle.winningNumber) {
            throw new common_1.BadRequestException('Esta rifa ya tiene un ganador');
        }
        const soldNumbers = raffle.numbers;
        if (soldNumbers.length === 0) {
            throw new common_1.BadRequestException('No hay numeros vendidos para sortear');
        }
        const randomIndex = Math.floor(Math.random() * soldNumbers.length);
        const winningNumber = soldNumbers[randomIndex];
        const winnerId = winningNumber.purchase?.userId || null;
        const winner = winningNumber.purchase?.user || null;
        const updatedRaffle = await this.prisma.raffle.update({
            where: { id },
            data: {
                status: 'COMPLETED',
                winningNumber: winningNumber.number,
                winnerId,
                completedAt: new Date(),
            },
            include: {
                winner: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });
        if (winner) {
            try {
                await this.mailService.sendWinnerNotificationEmail(winner.email, winner.name, raffle.name, raffle.prize, winningNumber.number);
            }
            catch (error) {
                console.error('Error sending winner notification:', error);
            }
        }
        return {
            message: 'Sorteo realizado exitosamente',
            winningNumber: winningNumber.number,
            winner: updatedRaffle.winner,
            raffle: updatedRaffle,
        };
    }
    async getWinnersByStore(storeSlug) {
        const store = await this.prisma.store.findUnique({
            where: { slug: storeSlug },
        });
        if (!store) {
            throw new common_1.NotFoundException('Tienda no encontrada');
        }
        const winners = await this.prisma.raffle.findMany({
            where: {
                storeId: store.id,
                status: 'COMPLETED',
                winningNumber: { not: null },
            },
            select: {
                id: true,
                name: true,
                prize: true,
                prizeImage: true,
                winningNumber: true,
                completedAt: true,
                winner: {
                    select: {
                        name: true,
                    },
                },
            },
            orderBy: { completedAt: 'desc' },
        });
        return winners.map((raffle) => ({
            id: raffle.id,
            raffleName: raffle.name,
            prize: raffle.prize,
            prizeImage: raffle.prizeImage,
            winningNumber: raffle.winningNumber,
            winnerName: raffle.winner?.name || 'Comprador externo',
            completedAt: raffle.completedAt,
        }));
    }
    async getWinners() {
        const winners = await this.prisma.raffle.findMany({
            where: {
                status: 'COMPLETED',
                winningNumber: { not: null },
            },
            select: {
                id: true,
                name: true,
                prize: true,
                prizeImage: true,
                winningNumber: true,
                completedAt: true,
                winner: {
                    select: {
                        name: true,
                    },
                },
                store: {
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                    },
                },
            },
            orderBy: { completedAt: 'desc' },
        });
        return winners.map((raffle) => ({
            id: raffle.id,
            raffleName: raffle.name,
            prize: raffle.prize,
            prizeImage: raffle.prizeImage,
            winningNumber: raffle.winningNumber,
            winnerName: raffle.winner?.name || 'Comprador externo',
            completedAt: raffle.completedAt,
            store: raffle.store,
        }));
    }
    async getRaffleSales(id, user) {
        const raffle = await this.prisma.raffle.findUnique({
            where: { id },
            include: {
                purchases: {
                    where: { status: 'COMPLETED' },
                    include: {
                        numbers: true,
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                    orderBy: { createdAt: 'desc' },
                },
                numbers: true,
            },
        });
        if (!raffle) {
            throw new common_1.NotFoundException('Rifa no encontrada');
        }
        if (user.role === 'ADMIN' && raffle.storeId !== user.storeId) {
            throw new common_1.ForbiddenException('No tienes permiso para ver las ventas de esta rifa');
        }
        const soldNumbers = raffle.numbers.filter((n) => n.status === 'SOLD').length;
        const totalRevenue = raffle.purchases.reduce((acc, p) => acc + p.totalAmount, 0);
        return {
            raffle: {
                id: raffle.id,
                name: raffle.name,
                prize: raffle.prize,
                price: raffle.price,
                currency: raffle.currency,
                totalNumbers: raffle.totalNumbers,
                soldNumbers,
                totalRevenue,
                percentageSold: Math.round((soldNumbers / raffle.totalNumbers) * 100),
            },
            purchases: raffle.purchases.map((p) => ({
                id: p.id,
                buyerName: p.buyerName,
                buyerEmail: p.buyerEmail,
                buyerPhone: p.buyerPhone,
                totalAmount: p.totalAmount,
                numbersCount: p.numbers.length,
                numbers: p.numbers.map((n) => n.number),
                user: p.user,
                createdAt: p.createdAt,
            })),
        };
    }
    async getRaffleParticipants(id, user) {
        const raffle = await this.prisma.raffle.findUnique({
            where: { id },
        });
        if (!raffle) {
            throw new common_1.NotFoundException('Rifa no encontrada');
        }
        if (user.role === 'ADMIN' && raffle.storeId !== user.storeId) {
            throw new common_1.ForbiddenException('No tienes permiso para ver los participantes de esta rifa');
        }
        const purchases = await this.prisma.purchase.findMany({
            where: {
                raffleId: id,
                status: 'COMPLETED',
            },
            include: {
                numbers: true,
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true,
                    },
                },
            },
        });
        const participantsMap = new Map();
        for (const purchase of purchases) {
            const key = purchase.user?.id || purchase.buyerEmail;
            const existing = participantsMap.get(key);
            if (existing) {
                existing.numbersCount += purchase.numbers.length;
                existing.totalSpent += purchase.totalAmount;
                existing.numbers.push(...purchase.numbers.map((n) => n.number));
            }
            else {
                participantsMap.set(key, {
                    id: purchase.user?.id || null,
                    name: purchase.user?.name || purchase.buyerName,
                    email: purchase.user?.email || purchase.buyerEmail,
                    phone: purchase.user?.phone || purchase.buyerPhone,
                    numbersCount: purchase.numbers.length,
                    totalSpent: purchase.totalAmount,
                    numbers: purchase.numbers.map((n) => n.number),
                });
            }
        }
        const participants = Array.from(participantsMap.values())
            .sort((a, b) => b.numbersCount - a.numbersCount);
        return {
            raffle: {
                id: raffle.id,
                name: raffle.name,
                prize: raffle.prize,
            },
            totalParticipants: participants.length,
            participants,
        };
    }
};
exports.RafflesService = RafflesService;
exports.RafflesService = RafflesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        mail_service_1.MailService])
], RafflesService);
//# sourceMappingURL=raffles.service.js.map