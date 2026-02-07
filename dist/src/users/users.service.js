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
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const bcrypt = __importStar(require("bcryptjs"));
const prisma_service_1 = require("../prisma/prisma.service");
let UsersService = class UsersService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async register(registerDto) {
        const existingUser = await this.prisma.user.findUnique({
            where: { email: registerDto.email.toLowerCase() },
        });
        if (existingUser) {
            throw new common_1.ConflictException('Ya existe una cuenta con este email');
        }
        const hashedPassword = await bcrypt.hash(registerDto.password, 10);
        const user = await this.prisma.user.create({
            data: {
                email: registerDto.email.toLowerCase(),
                password: hashedPassword,
                name: registerDto.name,
                phone: registerDto.phone,
            },
            select: {
                id: true,
                email: true,
                name: true,
                phone: true,
                balance: true,
                role: true,
                createdAt: true,
            },
        });
        return user;
    }
    async findById(id) {
        const user = await this.prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                email: true,
                name: true,
                phone: true,
                balance: true,
                role: true,
                createdAt: true,
            },
        });
        if (!user) {
            throw new common_1.NotFoundException('Usuario no encontrado');
        }
        return user;
    }
    async findByEmail(email) {
        return this.prisma.user.findUnique({
            where: { email: email.toLowerCase() },
        });
    }
    async update(id, updateDto) {
        const user = await this.prisma.user.update({
            where: { id },
            data: updateDto,
            select: {
                id: true,
                email: true,
                name: true,
                phone: true,
                balance: true,
                role: true,
                createdAt: true,
            },
        });
        return user;
    }
    async getDashboard(userId) {
        const user = await this.findById(userId);
        const purchases = await this.prisma.purchase.findMany({
            where: { userId },
            include: {
                raffle: true,
                numbers: true,
            },
        });
        const activeRaffles = await this.prisma.raffle.findMany({
            where: {
                status: 'ACTIVE',
                purchases: {
                    some: {
                        userId,
                        status: 'COMPLETED',
                    },
                },
            },
            include: {
                purchases: {
                    where: { userId, status: 'COMPLETED' },
                    include: { numbers: true },
                },
            },
        });
        const totalNumbersBought = purchases
            .filter((p) => p.status === 'COMPLETED')
            .reduce((acc, p) => acc + p.numbers.length, 0);
        const wonRaffles = await this.prisma.raffle.findMany({
            where: {
                status: 'COMPLETED',
                purchases: {
                    some: {
                        userId,
                        status: 'COMPLETED',
                    },
                },
            },
        });
        const pendingRaffles = activeRaffles.length;
        const nextDraw = await this.prisma.raffle.findFirst({
            where: {
                status: 'ACTIVE',
                drawDate: { gte: new Date() },
                purchases: {
                    some: {
                        userId,
                        status: 'COMPLETED',
                    },
                },
            },
            orderBy: { drawDate: 'asc' },
        });
        const totalSpent = purchases
            .filter((p) => p.status === 'COMPLETED')
            .reduce((acc, p) => acc + p.totalAmount, 0);
        return {
            user,
            stats: {
                activeRafflesCount: activeRaffles.length,
                totalNumbersBought,
                wonRafflesCount: wonRaffles.length,
                pendingRafflesCount: pendingRaffles,
                totalSpent,
                balance: user.balance,
            },
            activeRaffles: activeRaffles.map((raffle) => ({
                id: raffle.id,
                name: raffle.name,
                prize: raffle.prize,
                prizeImage: raffle.prizeImage,
                drawDate: raffle.drawDate,
                numbersOwned: raffle.purchases.flatMap((p) => p.numbers.map((n) => n.number)),
            })),
            nextDraw: nextDraw
                ? {
                    id: nextDraw.id,
                    name: nextDraw.name,
                    prize: nextDraw.prize,
                    drawDate: nextDraw.drawDate,
                }
                : null,
        };
    }
    async getUserPurchases(userId) {
        return this.prisma.purchase.findMany({
            where: { userId },
            include: {
                raffle: {
                    select: {
                        id: true,
                        name: true,
                        prize: true,
                        prizeImage: true,
                        status: true,
                        drawDate: true,
                    },
                },
                numbers: {
                    select: {
                        number: true,
                        status: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async getUserRaffles(userId) {
        return this.prisma.raffle.findMany({
            where: {
                purchases: {
                    some: {
                        userId,
                        status: 'COMPLETED',
                    },
                },
            },
            include: {
                purchases: {
                    where: { userId, status: 'COMPLETED' },
                    include: {
                        numbers: {
                            select: { number: true },
                        },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async getAllUsersWithStats() {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const users = await this.prisma.user.findMany({
            where: { role: 'USER' },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                createdAt: true,
                purchases: {
                    where: { status: 'COMPLETED' },
                    select: {
                        id: true,
                        totalAmount: true,
                        createdAt: true,
                        numbers: {
                            select: { id: true },
                        },
                    },
                },
                wonRaffles: {
                    select: {
                        id: true,
                        name: true,
                        prize: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        return users.map((user) => {
            const totalPurchases = user.purchases.length;
            const totalSpent = user.purchases.reduce((acc, p) => acc + p.totalAmount, 0);
            const totalNumbers = user.purchases.reduce((acc, p) => acc + p.numbers.length, 0);
            const lastPurchase = user.purchases.length > 0
                ? user.purchases.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0]
                : null;
            const isActive = lastPurchase
                ? new Date(lastPurchase.createdAt) >= thirtyDaysAgo
                : false;
            return {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                createdAt: user.createdAt,
                totalPurchases,
                totalSpent,
                totalNumbers,
                lastPurchaseAt: lastPurchase?.createdAt || null,
                isActive,
                wonRafflesCount: user.wonRaffles.length,
            };
        });
    }
    async getActiveUsersStats() {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const totalUsers = await this.prisma.user.count({
            where: { role: 'USER' },
        });
        const activeUsers = await this.prisma.user.count({
            where: {
                role: 'USER',
                purchases: {
                    some: {
                        status: 'COMPLETED',
                        createdAt: { gte: thirtyDaysAgo },
                    },
                },
            },
        });
        const newUsersThisMonth = await this.prisma.user.count({
            where: {
                role: 'USER',
                createdAt: { gte: thirtyDaysAgo },
            },
        });
        return {
            totalUsers,
            activeUsers,
            inactiveUsers: totalUsers - activeUsers,
            newUsersThisMonth,
        };
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UsersService);
//# sourceMappingURL=users.service.js.map