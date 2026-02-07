import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { AuthenticatedUser } from '../auth/strategies/jwt.strategy';

@Injectable()
export class ReservationsService {
  constructor(private prisma: PrismaService) {}

  async create(createReservationDto: CreateReservationDto, user: AuthenticatedUser) {
    const { productId, variantId, quantity, ...buyerInfo } = createReservationDto;

    // Get product with store info
    const product = await this.prisma.product.findUnique({
      where: { id: productId, isActive: true },
      include: {
        store: { select: { id: true, isActive: true } },
        variants: variantId ? { where: { id: variantId } } : undefined,
      },
    });

    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }

    if (!product.store.isActive) {
      throw new BadRequestException('La tienda no está disponible');
    }

    // Check stock
    let stockToCheck = 0;

    if (variantId) {
      const variant = product.variants?.[0];
      if (!variant) {
        throw new NotFoundException('Variante no encontrada');
      }
      stockToCheck = variant.stock;
    } else {
      // If no variant, check total variants stock
      const variants = await this.prisma.productVariant.findMany({
        where: { productId },
      });
      stockToCheck = variants.reduce((sum, v) => sum + v.stock, 0);
    }

    if (stockToCheck < quantity) {
      throw new BadRequestException('No hay suficiente stock disponible');
    }

    // Create reservation and update stock in a transaction
    return this.prisma.$transaction(async (tx) => {
      // Decrease stock
      if (variantId) {
        await tx.productVariant.update({
          where: { id: variantId },
          data: { stock: { decrement: quantity } },
        });
      } else {
        // If no specific variant, decrease from first available variant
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

      // Create reservation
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

  async findMyReservations(userId: string) {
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

  async findMyReservation(id: string, userId: string) {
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
      throw new NotFoundException('Reserva no encontrada');
    }

    if (reservation.userId !== userId) {
      throw new ForbiddenException('No tienes acceso a esta reserva');
    }

    return reservation;
  }

  async cancelMyReservation(id: string, userId: string) {
    const reservation = await this.prisma.productReservation.findUnique({
      where: { id },
    });

    if (!reservation) {
      throw new NotFoundException('Reserva no encontrada');
    }

    if (reservation.userId !== userId) {
      throw new ForbiddenException('No tienes acceso a esta reserva');
    }

    if (reservation.status !== 'PENDING') {
      throw new BadRequestException('Solo se pueden cancelar reservas pendientes');
    }

    // Cancel and restore stock
    return this.prisma.$transaction(async (tx) => {
      // Restore stock
      if (reservation.variantId) {
        await tx.productVariant.update({
          where: { id: reservation.variantId },
          data: { stock: { increment: reservation.quantity } },
        });
      }

      // Update reservation
      return tx.productReservation.update({
        where: { id },
        data: {
          status: 'CANCELLED',
          cancelledAt: new Date(),
        },
      });
    });
  }

  // ===== Admin endpoints =====

  async findAdminReservations(storeId: string, status?: string) {
    const where: any = {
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

  async confirmReservation(id: string, user: AuthenticatedUser) {
    const reservation = await this.prisma.productReservation.findUnique({
      where: { id },
      include: {
        product: { select: { storeId: true } },
      },
    });

    if (!reservation) {
      throw new NotFoundException('Reserva no encontrada');
    }

    if (user.role === 'ADMIN' && reservation.product.storeId !== user.storeId) {
      throw new ForbiddenException('No tienes acceso a esta reserva');
    }

    if (reservation.status !== 'PENDING') {
      throw new BadRequestException('Solo se pueden confirmar reservas pendientes');
    }

    return this.prisma.productReservation.update({
      where: { id },
      data: {
        status: 'CONFIRMED',
        confirmedAt: new Date(),
      },
    });
  }

  async completeReservation(id: string, user: AuthenticatedUser) {
    const reservation = await this.prisma.productReservation.findUnique({
      where: { id },
      include: {
        product: { select: { storeId: true } },
      },
    });

    if (!reservation) {
      throw new NotFoundException('Reserva no encontrada');
    }

    if (user.role === 'ADMIN' && reservation.product.storeId !== user.storeId) {
      throw new ForbiddenException('No tienes acceso a esta reserva');
    }

    if (reservation.status !== 'CONFIRMED') {
      throw new BadRequestException('Solo se pueden completar reservas confirmadas');
    }

    return this.prisma.productReservation.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        completedAt: new Date(),
      },
    });
  }

  async cancelReservation(id: string, user: AuthenticatedUser) {
    const reservation = await this.prisma.productReservation.findUnique({
      where: { id },
      include: {
        product: { select: { storeId: true } },
      },
    });

    if (!reservation) {
      throw new NotFoundException('Reserva no encontrada');
    }

    if (user.role === 'ADMIN' && reservation.product.storeId !== user.storeId) {
      throw new ForbiddenException('No tienes acceso a esta reserva');
    }

    if (reservation.status === 'COMPLETED' || reservation.status === 'CANCELLED') {
      throw new BadRequestException('No se puede cancelar esta reserva');
    }

    // Cancel and restore stock
    return this.prisma.$transaction(async (tx) => {
      // Restore stock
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

  // Get reservation stats for admin dashboard
  async getReservationStats(storeId: string) {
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
}
