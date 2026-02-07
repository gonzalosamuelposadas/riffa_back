import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { AuthenticatedUser } from '../auth/strategies/jwt.strategy';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async create(createReviewDto: CreateReviewDto, user: AuthenticatedUser) {
    const { reservationId, ...reviewData } = createReviewDto;

    // Get reservation
    const reservation = await this.prisma.productReservation.findUnique({
      where: { id: reservationId },
      include: {
        product: { select: { id: true } },
        review: true,
      },
    });

    if (!reservation) {
      throw new NotFoundException('Reserva no encontrada');
    }

    // Verify ownership
    if (reservation.userId !== user.id) {
      throw new ForbiddenException('No tienes acceso a esta reserva');
    }

    // Verify reservation is completed
    if (reservation.status !== 'COMPLETED') {
      throw new BadRequestException('Solo puedes dejar reseña de reservas completadas');
    }

    // Check if review already exists
    if (reservation.review) {
      throw new ConflictException('Ya has dejado una reseña para esta reserva');
    }

    // Check if user already has a review for this product
    const existingReview = await this.prisma.productReview.findUnique({
      where: {
        productId_userId: {
          productId: reservation.productId,
          userId: user.id,
        },
      },
    });

    if (existingReview) {
      throw new ConflictException('Ya has dejado una reseña para este producto');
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

  async findByProduct(productId: string, take = 20, skip = 0) {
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

    // Calculate average rating
    const avgResult = await this.prisma.productReview.aggregate({
      where: { productId },
      _avg: { rating: true },
    });

    // Calculate rating distribution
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
      ratingDistribution[d.rating as 1 | 2 | 3 | 4 | 5] = d._count;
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

  async update(id: string, updateReviewDto: UpdateReviewDto, user: AuthenticatedUser) {
    const review = await this.prisma.productReview.findUnique({
      where: { id },
    });

    if (!review) {
      throw new NotFoundException('Reseña no encontrada');
    }

    if (review.userId !== user.id) {
      throw new ForbiddenException('No tienes permiso para editar esta reseña');
    }

    return this.prisma.productReview.update({
      where: { id },
      data: updateReviewDto,
      include: {
        user: { select: { name: true } },
      },
    });
  }

  async remove(id: string, user: AuthenticatedUser) {
    const review = await this.prisma.productReview.findUnique({
      where: { id },
      include: {
        product: { select: { storeId: true } },
      },
    });

    if (!review) {
      throw new NotFoundException('Reseña no encontrada');
    }

    // Allow deletion by author or store owner (ADMIN)
    const isAuthor = review.userId === user.id;
    const isStoreOwner = user.role === 'ADMIN' && review.product.storeId === user.storeId;
    const isSuperAdmin = user.role === 'SUPER_ADMIN';

    if (!isAuthor && !isStoreOwner && !isSuperAdmin) {
      throw new ForbiddenException('No tienes permiso para eliminar esta reseña');
    }

    await this.prisma.productReview.delete({ where: { id } });

    return { success: true };
  }
}
