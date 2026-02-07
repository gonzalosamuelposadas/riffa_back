import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePurchaseDto } from './dto/create-purchase.dto';
import { AuthenticatedUser } from '../auth/strategies/jwt.strategy';

@Injectable()
export class PurchasesService {
  constructor(private prisma: PrismaService) {}

  async create(createPurchaseDto: CreatePurchaseDto) {
    const { raffleId, numbers, buyerName, buyerEmail, buyerPhone, userId } =
      createPurchaseDto;

    // Get the raffle and verify it's active
    const raffle = await this.prisma.raffle.findUnique({
      where: { id: raffleId },
      include: {
        numbers: {
          where: { number: { in: numbers } },
        },
      },
    });

    if (!raffle) {
      throw new NotFoundException('Rifa no encontrada');
    }

    if (raffle.status !== 'ACTIVE') {
      throw new BadRequestException('Esta rifa no esta disponible para compra');
    }

    // Check max per user including previous purchases/reservations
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
        throw new BadRequestException(
          `Ya tienes ${existingNumbers} numeros en esta rifa. Has alcanzado el limite de ${raffle.maxPerUser} numeros por persona.`,
        );
      }
      throw new BadRequestException(
        `Ya tienes ${existingNumbers} numeros en esta rifa. Solo puedes reservar ${available} mas (limite: ${raffle.maxPerUser} por persona).`,
      );
    }

    // Check all numbers are available (not SOLD or RESERVED)
    const unavailableNumbers = raffle.numbers.filter(
      (n) => n.status !== 'AVAILABLE',
    );

    if (unavailableNumbers.length > 0) {
      throw new BadRequestException({
        message: 'Algunos numeros ya no estan disponibles',
        unavailable: unavailableNumbers.map((n) => n.number),
      });
    }

    // Calculate total
    const totalAmount = numbers.length * raffle.price;

    // Create purchase as PENDING and mark numbers as RESERVED
    const purchase = await this.prisma.$transaction(async (tx) => {
      // Create the purchase with PENDING status
      const newPurchase = await tx.purchase.create({
        data: {
          buyerName,
          buyerEmail: buyerEmail.toLowerCase(),
          buyerPhone: buyerPhone || null,
          totalAmount,
          status: 'PENDING',
          raffleId,
          userId: userId || null,
          storeId: raffle.storeId, // Multi-tenant: asociar a la tienda de la rifa
        },
      });

      // Update all numbers to RESERVED and link to purchase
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

  // Confirm a pending purchase (admin approves payment)
  async confirm(id: string, user?: AuthenticatedUser) {
    const purchase = await this.prisma.purchase.findUnique({
      where: { id },
      include: { numbers: true, raffle: true },
    });

    if (!purchase) {
      throw new NotFoundException('Reserva no encontrada');
    }

    // Verificar permisos si se pasa el usuario
    if (user && user.role === 'ADMIN' && purchase.storeId !== user.storeId) {
      throw new ForbiddenException('No tienes permiso para confirmar esta reserva');
    }

    if (purchase.status !== 'PENDING') {
      throw new BadRequestException('Esta reserva ya fue procesada');
    }

    // Update purchase to COMPLETED, numbers to SOLD, and create commission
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

      // Crear comisión si la compra tiene tienda asociada
      if (purchase.storeId) {
        const commissionRate = 0.05; // 5%
        const commissionAmount = purchase.totalAmount * commissionRate;
        const currentPeriod = new Date().toISOString().slice(0, 7); // "YYYY-MM"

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

        // Actualizar o crear el periodo de facturación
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

  // Cancel a pending purchase (admin rejects or client didn't pay)
  async cancel(id: string, user?: AuthenticatedUser) {
    const purchase = await this.prisma.purchase.findUnique({
      where: { id },
      include: { numbers: true },
    });

    if (!purchase) {
      throw new NotFoundException('Reserva no encontrada');
    }

    // Verificar permisos si se pasa el usuario
    if (user && user.role === 'ADMIN' && purchase.storeId !== user.storeId) {
      throw new ForbiddenException('No tienes permiso para cancelar esta reserva');
    }

    if (purchase.status !== 'PENDING') {
      throw new BadRequestException('Esta reserva ya fue procesada');
    }

    // Update purchase to CANCELLED and numbers back to AVAILABLE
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

  // ADMIN: Get pending purchases for their store
  async findPendingByStore(storeId: string) {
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

  // SUPER_ADMIN: Get all pending purchases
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

  // ADMIN: Get all purchases for their store
  async findAllByStore(storeId: string) {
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

  // SUPER_ADMIN: Get all purchases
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

  async findByRaffle(raffleId: string, user?: AuthenticatedUser) {
    const raffle = await this.prisma.raffle.findUnique({
      where: { id: raffleId },
    });

    if (!raffle) {
      throw new NotFoundException('Rifa no encontrada');
    }

    // Verificar permisos si se pasa el usuario
    if (user && user.role === 'ADMIN' && raffle.storeId !== user.storeId) {
      throw new ForbiddenException('No tienes permiso para ver las compras de esta rifa');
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

  async findOne(id: string, user?: AuthenticatedUser) {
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
      throw new NotFoundException('Compra no encontrada');
    }

    // Verificar permisos si se pasa el usuario
    if (user && user.role === 'ADMIN' && purchase.storeId !== user.storeId) {
      throw new ForbiddenException('No tienes permiso para ver esta compra');
    }

    return purchase;
  }
}
