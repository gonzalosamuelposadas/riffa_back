"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SuperAdminService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const bcrypt = __importStar(require("bcryptjs"));
let SuperAdminService = class SuperAdminService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getDashboard() {
        const now = new Date();
        const currentMonth = now.toISOString().slice(0, 7);
        const sixMonthsAgo = new Date(now.setMonth(now.getMonth() - 6));
        const [totalStores, activeStores, totalAdmins, salesThisMonth, pendingCommissions, paidCommissions, recentSales,] = await Promise.all([
            this.prisma.store.count(),
            this.prisma.store.count({ where: { isActive: true } }),
            this.prisma.user.count({ where: { role: 'ADMIN' } }),
            this.prisma.purchase.aggregate({
                where: {
                    status: 'COMPLETED',
                    createdAt: {
                        gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
                    },
                },
                _sum: { totalAmount: true },
            }),
            this.prisma.commission.aggregate({
                where: { status: 'PENDING' },
                _sum: { amount: true },
            }),
            this.prisma.commission.aggregate({
                where: { status: 'PAID' },
                _sum: { amount: true },
            }),
            this.prisma.purchase.groupBy({
                by: ['createdAt'],
                where: {
                    status: 'COMPLETED',
                    createdAt: { gte: sixMonthsAgo },
                },
                _sum: { totalAmount: true },
            }),
        ]);
        const salesByMonth = this.groupSalesByMonth(recentSales);
        const topStores = await this.getTopStoresByRevenue(5);
        return {
            totalStores,
            activeStores,
            totalAdmins,
            totalSalesThisMonth: salesThisMonth._sum.totalAmount || 0,
            totalCommissionsPending: pendingCommissions._sum.amount || 0,
            totalCommissionsPaid: paidCommissions._sum.amount || 0,
            salesChart: salesByMonth,
            topStores,
        };
    }
    groupSalesByMonth(sales) {
        const monthlyData = {};
        for (const sale of sales) {
            const month = sale.createdAt.toISOString().slice(0, 7);
            monthlyData[month] = (monthlyData[month] || 0) + (sale._sum.totalAmount || 0);
        }
        return Object.entries(monthlyData)
            .map(([month, total]) => ({ month, total }))
            .sort((a, b) => a.month.localeCompare(b.month));
    }
    async getTopStoresByRevenue(limit) {
        const stores = await this.prisma.store.findMany({
            include: {
                purchases: {
                    where: { status: 'COMPLETED' },
                    select: { totalAmount: true },
                },
                owner: {
                    select: { name: true, email: true },
                },
            },
        });
        return stores
            .map((store) => ({
            id: store.id,
            name: store.name,
            slug: store.slug,
            owner: store.owner,
            totalRevenue: store.purchases.reduce((sum, p) => sum + p.totalAmount, 0),
        }))
            .sort((a, b) => b.totalRevenue - a.totalRevenue)
            .slice(0, limit);
    }
    async createAdmin(createAdminDto) {
        const { email, password, name, phone, storeName, storeSlug, storeDescription } = createAdminDto;
        const existingUser = await this.prisma.user.findUnique({
            where: { email },
        });
        if (existingUser) {
            throw new common_1.ConflictException('Ya existe un usuario con ese email');
        }
        const existingStore = await this.prisma.store.findUnique({
            where: { slug: storeSlug },
        });
        if (existingStore) {
            throw new common_1.ConflictException('Ya existe una tienda con ese slug');
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const result = await this.prisma.$transaction(async (tx) => {
            const user = await tx.user.create({
                data: {
                    email,
                    password: hashedPassword,
                    name,
                    phone,
                    role: 'ADMIN',
                },
            });
            const store = await tx.store.create({
                data: {
                    name: storeName,
                    slug: storeSlug,
                    description: storeDescription,
                    ownerId: user.id,
                },
            });
            return { user, store };
        });
        return {
            user: {
                id: result.user.id,
                email: result.user.email,
                name: result.user.name,
                role: result.user.role,
            },
            store: {
                id: result.store.id,
                name: result.store.name,
                slug: result.store.slug,
            },
        };
    }
    async getAdmins() {
        const admins = await this.prisma.user.findMany({
            where: { role: 'ADMIN' },
            select: {
                id: true,
                email: true,
                name: true,
                phone: true,
                createdAt: true,
                ownedStores: {
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                        isActive: true,
                        createdAt: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        const adminsWithStats = await Promise.all(admins.map(async (admin) => {
            const store = admin.ownedStores[0];
            if (!store) {
                return { ...admin, stats: null };
            }
            const [totalRaffles, totalSales, pendingCommission] = await Promise.all([
                this.prisma.raffle.count({ where: { storeId: store.id } }),
                this.prisma.purchase.aggregate({
                    where: { storeId: store.id, status: 'COMPLETED' },
                    _sum: { totalAmount: true },
                }),
                this.prisma.commission.aggregate({
                    where: { storeId: store.id, status: 'PENDING' },
                    _sum: { amount: true },
                }),
            ]);
            return {
                ...admin,
                stats: {
                    totalRaffles,
                    totalSales: totalSales._sum.totalAmount || 0,
                    pendingCommission: pendingCommission._sum.amount || 0,
                },
            };
        }));
        return adminsWithStats;
    }
    async getAdminDetail(adminId) {
        const admin = await this.prisma.user.findUnique({
            where: { id: adminId, role: 'ADMIN' },
            select: {
                id: true,
                email: true,
                name: true,
                phone: true,
                createdAt: true,
                ownedStores: true,
            },
        });
        if (!admin) {
            throw new common_1.NotFoundException('Admin no encontrado');
        }
        const store = admin.ownedStores[0];
        if (!store) {
            return { ...admin, store: null, stats: null };
        }
        const [totalRaffles, activeRaffles, completedRaffles, totalSales, pendingCommission, paidCommission, recentPurchases,] = await Promise.all([
            this.prisma.raffle.count({ where: { storeId: store.id } }),
            this.prisma.raffle.count({ where: { storeId: store.id, status: 'ACTIVE' } }),
            this.prisma.raffle.count({ where: { storeId: store.id, status: 'COMPLETED' } }),
            this.prisma.purchase.aggregate({
                where: { storeId: store.id, status: 'COMPLETED' },
                _sum: { totalAmount: true },
            }),
            this.prisma.commission.aggregate({
                where: { storeId: store.id, status: 'PENDING' },
                _sum: { amount: true },
            }),
            this.prisma.commission.aggregate({
                where: { storeId: store.id, status: 'PAID' },
                _sum: { amount: true },
            }),
            this.prisma.purchase.findMany({
                where: { storeId: store.id, status: 'COMPLETED' },
                take: 10,
                orderBy: { createdAt: 'desc' },
                select: {
                    id: true,
                    buyerName: true,
                    totalAmount: true,
                    createdAt: true,
                    raffle: { select: { name: true } },
                },
            }),
        ]);
        return {
            ...admin,
            store,
            stats: {
                totalRaffles,
                activeRaffles,
                completedRaffles,
                totalSales: totalSales._sum.totalAmount || 0,
                pendingCommission: pendingCommission._sum.amount || 0,
                paidCommission: paidCommission._sum.amount || 0,
            },
            recentPurchases,
        };
    }
    async getPendingCommissions() {
        const commissions = await this.prisma.commission.findMany({
            where: { status: 'PENDING' },
            include: {
                store: {
                    select: { id: true, name: true, slug: true },
                },
                purchase: {
                    select: {
                        id: true,
                        buyerName: true,
                        raffle: { select: { name: true } },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        return commissions;
    }
    async getCommissionsByStore() {
        const stores = await this.prisma.store.findMany({
            include: {
                owner: {
                    select: { name: true, email: true },
                },
                commissions: {
                    where: { status: 'PENDING' },
                    select: { amount: true },
                },
            },
        });
        return stores
            .map((store) => ({
            id: store.id,
            name: store.name,
            slug: store.slug,
            owner: store.owner,
            pendingCommission: store.commissions.reduce((sum, c) => sum + c.amount, 0),
            commissionCount: store.commissions.length,
        }))
            .filter((s) => s.pendingCommission > 0)
            .sort((a, b) => b.pendingCommission - a.pendingCommission);
    }
    async getBillingPeriods() {
        return this.prisma.billingPeriod.findMany({
            include: {
                store: {
                    select: { id: true, name: true, slug: true },
                },
            },
            orderBy: [{ period: 'desc' }, { createdAt: 'desc' }],
        });
    }
    async getBillingPeriodDetail(period) {
        const billingPeriods = await this.prisma.billingPeriod.findMany({
            where: { period },
            include: {
                store: {
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                        owner: { select: { name: true, email: true } },
                    },
                },
            },
        });
        const totals = billingPeriods.reduce((acc, bp) => ({
            totalSales: acc.totalSales + bp.totalSales,
            totalCommission: acc.totalCommission + bp.totalCommission,
        }), { totalSales: 0, totalCommission: 0 });
        return {
            period,
            totals,
            stores: billingPeriods,
        };
    }
    async markCommissionsAsPaid(storeId, period) {
        const where = period
            ? { storeId, status: 'PENDING', billingPeriod: period }
            : { storeId, status: 'PENDING' };
        const result = await this.prisma.$transaction(async (tx) => {
            const updated = await tx.commission.updateMany({
                where,
                data: {
                    status: 'PAID',
                    paidAt: new Date(),
                },
            });
            if (period) {
                await tx.billingPeriod.updateMany({
                    where: { storeId, period },
                    data: {
                        status: 'PAID',
                        paidAt: new Date(),
                    },
                });
            }
            return updated;
        });
        return {
            success: true,
            message: `${result.count} comisiones marcadas como pagadas`,
        };
    }
    async closeBillingPeriod(period) {
        const updated = await this.prisma.billingPeriod.updateMany({
            where: { period, status: 'OPEN' },
            data: {
                status: 'CLOSED',
                closedAt: new Date(),
            },
        });
        await this.prisma.commission.updateMany({
            where: { billingPeriod: period, status: 'PENDING' },
            data: { status: 'INVOICED' },
        });
        return {
            success: true,
            message: `Período ${period} cerrado. ${updated.count} tiendas afectadas.`,
        };
    }
    async toggleStoreStatus(storeId) {
        const store = await this.prisma.store.findUnique({
            where: { id: storeId },
        });
        if (!store) {
            throw new common_1.NotFoundException('Tienda no encontrada');
        }
        const updated = await this.prisma.store.update({
            where: { id: storeId },
            data: { isActive: !store.isActive },
        });
        return {
            success: true,
            message: `Tienda ${updated.isActive ? 'activada' : 'desactivada'}`,
            isActive: updated.isActive,
        };
    }
};
exports.SuperAdminService = SuperAdminService;
exports.SuperAdminService = SuperAdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SuperAdminService);
//# sourceMappingURL=super-admin.service.js.map