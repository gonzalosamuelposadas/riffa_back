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
exports.ReviewsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let ReviewsService = class ReviewsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(createReviewDto, user) {
        const { reservationId, ...reviewData } = createReviewDto;
        const reservation = await this.prisma.productReservation.findUnique({
            where: { id: reservationId },
            include: {
                product: { select: { id: true } },
                review: true,
            },
        });
        if (!reservation) {
            throw new common_1.NotFoundException('Reserva no encontrada');
        }
        if (reservation.userId !== user.id) {
            throw new common_1.ForbiddenException('No tienes acceso a esta reserva');
        }
        if (reservation.status !== 'COMPLETED') {
            throw new common_1.BadRequestException('Solo puedes dejar reseña de reservas completadas');
        }
        if (reservation.review) {
            throw new common_1.ConflictException('Ya has dejado una reseña para esta reserva');
        }
        const existingReview = await this.prisma.productReview.findUnique({
            where: {
                productId_userId: {
                    productId: reservation.productId,
                    userId: user.id,
                },
            },
        });
        if (existingReview) {
            throw new common_1.ConflictException('Ya has dejado una reseña para este producto');
        }
        return this.prisma.productReview.create({
            data: {
                ...reviewData,
                productId: reservation.productId,
                userId: user.id,
                reservationId,
                isVerified: true,
            },
            include: {
                user: { select: { name: true } },
            },
        });
    }
    async findByProduct(productId, take = 20, skip = 0) {
        const [reviews, total] = await Promise.all([
            this.prisma.productReview.findMany({
                where: { productId },
                include: {
                    user: { select: { name: true } },
                },
                orderBy: { createdAt: 'desc' },
                take,
                skip,
            }),
            this.prisma.productReview.count({ where: { productId } }),
        ]);
        const avgResult = await this.prisma.productReview.aggregate({
            where: { productId },
            _avg: { rating: true },
        });
        const distribution = await this.prisma.productReview.groupBy({
            by: ['rating'],
            where: { productId },
            _count: true,
        });
        const ratingDistribution = {
            1: 0,
            2: 0,
            3: 0,
            4: 0,
            5: 0,
        };
        distribution.forEach((d) => {
            ratingDistribution[d.rating] = d._count;
        });
        return {
            reviews: reviews.map((r) => ({
                id: r.id,
                rating: r.rating,
                title: r.title,
                comment: r.comment,
                userName: r.user.name,
                isVerified: r.isVerified,
                createdAt: r.createdAt,
            })),
            total,
            avgRating: avgResult._avg.rating || 0,
            ratingDistribution,
        };
    }
    async update(id, updateReviewDto, user) {
        const review = await this.prisma.productReview.findUnique({
            where: { id },
        });
        if (!review) {
            throw new common_1.NotFoundException('Reseña no encontrada');
        }
        if (review.userId !== user.id) {
            throw new common_1.ForbiddenException('No tienes permiso para editar esta reseña');
        }
        return this.prisma.productReview.update({
            where: { id },
            data: updateReviewDto,
            include: {
                user: { select: { name: true } },
            },
        });
    }
    async remove(id, user) {
        const review = await this.prisma.productReview.findUnique({
            where: { id },
            include: {
                product: { select: { storeId: true } },
            },
        });
        if (!review) {
            throw new common_1.NotFoundException('Reseña no encontrada');
        }
        const isAuthor = review.userId === user.id;
        const isStoreOwner = user.role === 'ADMIN' && review.product.storeId === user.storeId;
        const isSuperAdmin = user.role === 'SUPER_ADMIN';
        if (!isAuthor && !isStoreOwner && !isSuperAdmin) {
            throw new common_1.ForbiddenException('No tienes permiso para eliminar esta reseña');
        }
        await this.prisma.productReview.delete({ where: { id } });
        return { success: true };
    }
};
exports.ReviewsService = ReviewsService;
exports.ReviewsService = ReviewsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReviewsService);
//# sourceMappingURL=reviews.service.js.map