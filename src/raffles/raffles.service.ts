import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { CreateRaffleDto } from './dto/create-raffle.dto';
import { UpdateRaffleDto } from './dto/update-raffle.dto';
import { AuthenticatedUser } from '../auth/strategies/jwt.strategy';

@Injectable()
export class RafflesService {
  constructor(
    private prisma: PrismaService,
    private mailService: MailService,
  ) {}

  async create(createRaffleDto: CreateRaffleDto, user: AuthenticatedUser) {
    const { totalNumbers, drawDate, ...rest } = createRaffleDto;

    // Verificar que el usuario tiene una tienda
    if (user.role === 'ADMIN' && !user.storeId) {
      throw new ForbiddenException('No tienes una tienda asignada para crear rifas');
    }

    const storeId = user.storeId;

    // Create raffle with numbers in a transaction
    const raffle = await this.prisma.$transaction(async (tx) => {
      const newRaffle = await tx.raffle.create({
        data: {
          ...rest,
          totalNumbers,
          drawDate: drawDate ? new Date(drawDate) : null,
          storeId,
        },
      });

      // Create all numbers for the raffle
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

  // Para ADMIN: obtener solo rifas de su tienda
  async findAllByStore(storeId: string) {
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

  // Para SUPER_ADMIN: obtener todas las rifas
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

  // Público: rifas activas de una tienda específica
  async findActiveByStoreSlug(slug: string) {
    const store = await this.prisma.store.findUnique({
      where: { slug, isActive: true },
    });

    if (!store) {
      throw new NotFoundException('Tienda no encontrada');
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

  // Público: todas las rifas activas (para marketplace si lo necesitas)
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

  async findOne(id: string) {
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
      throw new NotFoundException('Rifa no encontrada');
    }

    return raffle;
  }

  // Endpoint público para el frontend con formato correcto
  async findOnePublic(id: string) {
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
      throw new NotFoundException('Rifa no encontrada');
    }

    // Calcular boletos vendidos y disponibles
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

  async update(id: string, updateRaffleDto: UpdateRaffleDto, user: AuthenticatedUser) {
    const raffle = await this.prisma.raffle.findUnique({ where: { id } });

    if (!raffle) {
      throw new NotFoundException('Rifa no encontrada');
    }

    // Verificar permisos
    if (user.role === 'ADMIN' && raffle.storeId !== user.storeId) {
      throw new ForbiddenException('No tienes permiso para editar esta rifa');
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

  async remove(id: string, user: AuthenticatedUser) {
    const raffle = await this.prisma.raffle.findUnique({ where: { id } });

    if (!raffle) {
      throw new NotFoundException('Rifa no encontrada');
    }

    // Verificar permisos
    if (user.role === 'ADMIN' && raffle.storeId !== user.storeId) {
      throw new ForbiddenException('No tienes permiso para eliminar esta rifa');
    }

    // Check if there are any sold numbers
    const soldNumbers = await this.prisma.raffleNumber.count({
      where: { raffleId: id, status: 'SOLD' },
    });

    if (soldNumbers > 0) {
      throw new BadRequestException(
        'No se puede eliminar una rifa con numeros vendidos',
      );
    }

    await this.prisma.raffle.delete({ where: { id } });

    return { success: true };
  }

  async performDraw(id: string, user: AuthenticatedUser) {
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
      throw new NotFoundException('Rifa no encontrada');
    }

    // Verificar permisos
    if (user.role === 'ADMIN' && raffle.storeId !== user.storeId) {
      throw new ForbiddenException('No tienes permiso para sortear esta rifa');
    }

    if (raffle.status !== 'ACTIVE') {
      throw new BadRequestException('Solo se pueden sortear rifas activas');
    }

    if (raffle.winningNumber) {
      throw new BadRequestException('Esta rifa ya tiene un ganador');
    }

    const soldNumbers = raffle.numbers;

    if (soldNumbers.length === 0) {
      throw new BadRequestException('No hay numeros vendidos para sortear');
    }

    // Select random winning number from sold numbers
    const randomIndex = Math.floor(Math.random() * soldNumbers.length);
    const winningNumber = soldNumbers[randomIndex];

    // Find the winner (user who bought this number)
    const winnerId = winningNumber.purchase?.userId || null;
    const winner = winningNumber.purchase?.user || null;

    // Update raffle with winner info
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

    // Send notification email to winner if they have an account
    if (winner) {
      try {
        await this.mailService.sendWinnerNotificationEmail(
          winner.email,
          winner.name,
          raffle.name,
          raffle.prize,
          winningNumber.number,
        );
      } catch (error) {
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

  // Ganadores públicos de una tienda
  async getWinnersByStore(storeSlug: string) {
    const store = await this.prisma.store.findUnique({
      where: { slug: storeSlug },
    });

    if (!store) {
      throw new NotFoundException('Tienda no encontrada');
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

  // Ganadores de todas las tiendas (para SUPER_ADMIN o marketplace)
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

  async getRaffleSales(id: string, user: AuthenticatedUser) {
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
      throw new NotFoundException('Rifa no encontrada');
    }

    // Verificar permisos
    if (user.role === 'ADMIN' && raffle.storeId !== user.storeId) {
      throw new ForbiddenException('No tienes permiso para ver las ventas de esta rifa');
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

  async getRaffleParticipants(id: string, user: AuthenticatedUser) {
    const raffle = await this.prisma.raffle.findUnique({
      where: { id },
    });

    if (!raffle) {
      throw new NotFoundException('Rifa no encontrada');
    }

    // Verificar permisos
    if (user.role === 'ADMIN' && raffle.storeId !== user.storeId) {
      throw new ForbiddenException('No tienes permiso para ver los participantes de esta rifa');
    }

    // Get unique participants from completed purchases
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

    // Group by user or buyer email
    const participantsMap = new Map<string, {
      id: string | null;
      name: string;
      email: string;
      phone: string | null;
      numbersCount: number;
      totalSpent: number;
      numbers: number[];
    }>();

    for (const purchase of purchases) {
      const key = purchase.user?.id || purchase.buyerEmail;
      const existing = participantsMap.get(key);

      if (existing) {
        existing.numbersCount += purchase.numbers.length;
        existing.totalSpent += purchase.totalAmount;
        existing.numbers.push(...purchase.numbers.map((n) => n.number));
      } else {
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
}
