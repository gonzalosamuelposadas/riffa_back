import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterUserDto } from './dto/register-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async register(registerDto: RegisterUserDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: registerDto.email.toLowerCase() },
    });

    if (existingUser) {
      throw new ConflictException('Ya existe una cuenta con este email');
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

  async findById(id: string) {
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
      throw new NotFoundException('Usuario no encontrado');
    }

    return user;
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });
  }

  async update(id: string, updateDto: UpdateUserDto) {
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

  async getDashboard(userId: string) {
    const user = await this.findById(userId);

    // Obtener compras del usuario
    const purchases = await this.prisma.purchase.findMany({
      where: { userId },
      include: {
        raffle: true,
        numbers: true,
      },
    });

    // Rifas activas en las que participa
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

    // Cantidad total de numeros comprados
    const totalNumbersBought = purchases
      .filter((p) => p.status === 'COMPLETED')
      .reduce((acc, p) => acc + p.numbers.length, 0);

    // Rifas ganadas (COMPLETED con ganador = userId)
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

    // Rifas pendientes (activas con compras completadas)
    const pendingRaffles = activeRaffles.length;

    // Proximo sorteo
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

    // Dinero total gastado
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
        numbersOwned: raffle.purchases.flatMap((p) =>
          p.numbers.map((n) => n.number),
        ),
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

  async getUserPurchases(userId: string) {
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

  async getUserRaffles(userId: string) {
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
}
