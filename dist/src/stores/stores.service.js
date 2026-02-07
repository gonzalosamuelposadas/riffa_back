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
exports.StoresService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let StoresService = class StoresService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(createStoreDto) {
        const existingStore = await this.prisma.store.findUnique({
            where: { slug: createStoreDto.slug },
        });
        if (existingStore) {
            throw new common_1.ConflictException('Ya existe una tienda con ese slug');
        }
        const owner = await this.prisma.user.findUnique({
            where: { id: createStoreDto.ownerId },
        });
        if (!owner) {
            throw new common_1.NotFoundException('Usuario no encontrado');
        }
        if (owner.role !== 'ADMIN') {
            throw new common_1.ForbiddenException('El usuario debe tener rol ADMIN para ser dueño de una tienda');
        }
        const existingOwnerStore = await this.prisma.store.findFirst({
            where: { ownerId: createStoreDto.ownerId },
        });
        if (existingOwnerStore) {
            throw new common_1.ConflictException('Este usuario ya tiene una tienda asignada');
        }
        return this.prisma.store.create({
            data: createStoreDto,
            include: {
                owner: {
                    select: {
                        id: true,
                        email: true,
                        name: true,
                    },
                },
            },
        });
    }
    async findAll() {
        return this.prisma.store.findMany({
            include: {
                owner: {
                    select: {
                        id: true,
                        email: true,
                        name: true,
                    },
                },
                _count: {
                    select: {
                        raffles: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }
    async findAllWithStats() {
        const stores = await this.prisma.store.findMany({
            include: {
                owner: {
                    select: {
                        id: true,
                        email: true,
                        name: true,
                    },
                },
                raffles: {
                    select: {
                        id: true,
                        status: true,
                    },
                },
                commissions: {
                    select: {
                        amount: true,
                        status: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
        return stores.map((store) => {
            const activeRaffles = store.raffles.filter((r) => r.status === 'ACTIVE').length;
            const totalRaffles = store.raffles.length;
            const pendingCommissions = store.commissions
                .filter((c) => c.status === 'PENDING')
                .reduce((sum, c) => sum + c.amount, 0);
            const paidCommissions = store.commissions
                .filter((c) => c.status === 'PAID')
                .reduce((sum, c) => sum + c.amount, 0);
            return {
                id: store.id,
                slug: store.slug,
                name: store.name,
                logo: store.logo,
                isActive: store.isActive,
                owner: store.owner,
                createdAt: store.createdAt,
                stats: {
                    activeRaffles,
                    totalRaffles,
                    pendingCommissions,
                    paidCommissions,
                },
            };
        });
    }
    async findOne(id) {
        const store = await this.prisma.store.findUnique({
            where: { id },
            include: {
                owner: {
                    select: {
                        id: true,
                        email: true,
                        name: true,
                        phone: true,
                    },
                },
            },
        });
        if (!store) {
            throw new common_1.NotFoundException('Tienda no encontrada');
        }
        return store;
    }
    async findBySlug(slug) {
        const store = await this.prisma.store.findUnique({
            where: { slug },
        });
        if (!store) {
            throw new common_1.NotFoundException('Tienda no encontrada');
        }
        return store;
    }
    async findPublicBySlug(slug) {
        const store = await this.prisma.store.findUnique({
            where: { slug, isActive: true },
            select: {
                id: true,
                slug: true,
                name: true,
                description: true,
                logo: true,
                phone: true,
                email: true,
                whatsapp: true,
                instagram: true,
                facebook: true,
                primaryColor: true,
                owner: {
                    select: {
                        name: true,
                    },
                },
            },
        });
        if (!store) {
            throw new common_1.NotFoundException('Tienda no encontrada');
        }
        return store;
    }
    async update(id, updateStoreDto, user) {
        const store = await this.findOne(id);
        if (user.role !== 'SUPER_ADMIN' && store.ownerId !== user.id) {
            throw new common_1.ForbiddenException('No tienes permiso para editar esta tienda');
        }
        if (updateStoreDto.slug && updateStoreDto.slug !== store.slug) {
            const existingStore = await this.prisma.store.findUnique({
                where: { slug: updateStoreDto.slug },
            });
            if (existingStore) {
                throw new common_1.ConflictException('Ya existe una tienda con ese slug');
            }
        }
        return this.prisma.store.update({
            where: { id },
            data: updateStoreDto,
            include: {
                owner: {
                    select: {
                        id: true,
                        email: true,
                        name: true,
                    },
                },
            },
        });
    }
    async remove(id) {
        const store = await this.findOne(id);
        const activeRaffles = await this.prisma.raffle.count({
            where: {
                storeId: id,
                status: 'ACTIVE',
            },
        });
        if (activeRaffles > 0) {
            throw new common_1.ConflictException('No se puede eliminar la tienda porque tiene rifas activas');
        }
        const pendingCommissions = await this.prisma.commission.count({
            where: {
                storeId: id,
                status: 'PENDING',
            },
        });
        if (pendingCommissions > 0) {
            throw new common_1.ConflictException('No se puede eliminar la tienda porque tiene comisiones pendientes');
        }
        return this.prisma.store.delete({
            where: { id },
        });
    }
    async getStoreStats(storeId) {
        const [totalRaffles, activeRaffles, completedRaffles, totalSales, pendingCommissions, paidCommissions,] = await Promise.all([
            this.prisma.raffle.count({ where: { storeId } }),
            this.prisma.raffle.count({ where: { storeId, status: 'ACTIVE' } }),
            this.prisma.raffle.count({ where: { storeId, status: 'COMPLETED' } }),
            this.prisma.purchase.aggregate({
                where: { storeId, status: 'COMPLETED' },
                _sum: { totalAmount: true },
            }),
            this.prisma.commission.aggregate({
                where: { storeId, status: 'PENDING' },
                _sum: { amount: true },
            }),
            this.prisma.commission.aggregate({
                where: { storeId, status: 'PAID' },
                _sum: { amount: true },
            }),
        ]);
        return {
            totalRaffles,
            activeRaffles,
            completedRaffles,
            totalSales: totalSales._sum.totalAmount || 0,
            pendingCommissions: pendingCommissions._sum.amount || 0,
            paidCommissions: paidCommissions._sum.amount || 0,
        };
    }
    async getStoreRaffles(slug) {
        const store = await this.prisma.store.findUnique({
            where: { slug, isActive: true },
        });
        if (!store) {
            throw new common_1.NotFoundException('Tienda no encontrada');
        }
        const raffles = await this.prisma.raffle.findMany({
            where: {
                storeId: store.id,
                status: { in: ['ACTIVE', 'DRAFT'] },
            },
            include: {
                numbers: {
                    where: { status: 'SOLD' },
                    select: { id: true },
                },
            },
            orderBy: [
                { status: 'asc' },
                { drawDate: 'asc' },
            ],
        });
        return raffles.map((raffle) => ({
            id: raffle.id,
            title: raffle.name,
            description: raffle.description,
            prize: raffle.prize,
            prizeImage: raffle.prizeImage,
            ticketPrice: raffle.price,
            totalTickets: raffle.totalNumbers,
            soldTickets: raffle.numbers.length,
            drawDate: raffle.drawDate,
            status: raffle.status,
        }));
    }
    async getStoreWinners(slug) {
        const store = await this.prisma.store.findUnique({
            where: { slug, isActive: true },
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
            include: {
                winner: {
                    select: {
                        name: true,
                    },
                },
            },
            orderBy: {
                completedAt: 'desc',
            },
            take: 20,
        });
        return winners.map((raffle) => ({
            id: raffle.id,
            raffle: {
                id: raffle.id,
                title: raffle.name,
                prize: raffle.prize,
                prizeImage: raffle.prizeImage,
                drawDate: raffle.drawDate,
            },
            winningTicket: raffle.winningNumber,
            user: {
                name: raffle.winner?.name || 'Comprador externo',
            },
            wonAt: raffle.completedAt,
        }));
    }
};
exports.StoresService = StoresService;
exports.StoresService = StoresService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], StoresService);
//# sourceMappingURL=stores.service.js.map