import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAdminDto } from './dto/create-admin.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class SuperAdminService {
  constructor(private prisma: PrismaService) {}

  // Dashboard general
  async getDashboard() {
    const now = new Date();
    const currentMonth = now.toISOString().slice(0, 7);
    const sixMonthsAgo = new Date(now.setMonth(now.getMonth() - 6));

    const [
      totalStores,
      activeStores,
      totalAdmins,
      salesThisMonth,
      pendingCommissions,
      paidCommissions,
      recentSales,
    ] = await Promise.all([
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
      // Ventas de los últimos 6 meses agrupadas por mes
      this.prisma.purchase.groupBy({
        by: ['createdAt'],
        where: {
          status: 'COMPLETED',
          createdAt: { gte: sixMonthsAgo },
        },
        _sum: { totalAmount: true },
      }),
    ]);

    // Procesar datos de ventas por mes
    const salesByMonth = this.groupSalesByMonth(recentSales);

    // Top 5 tiendas por ingresos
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

  private groupSalesByMonth(sales: { createdAt: Date; _sum: { totalAmount: number | null } }[]) {
    const monthlyData: { [key: string]: number } = {};

    for (const sale of sales) {
      const month = sale.createdAt.toISOString().slice(0, 7);
      monthlyData[month] = (monthlyData[month] || 0) + (sale._sum.totalAmount || 0);
    }

    // Convertir a array ordenado
    return Object.entries(monthlyData)
      .map(([month, total]) => ({ month, total }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }

  private async getTopStoresByRevenue(limit: number) {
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

  // Crear nuevo admin con tienda
  async createAdmin(createAdminDto: CreateAdminDto) {
    const { email, password, name, phone, storeName, storeSlug, storeDescription } =
      createAdminDto;

    // Verificar que el email no existe
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('Ya existe un usuario con ese email');
    }

    // Verificar que el slug no existe
    const existingStore = await this.prisma.store.findUnique({
      where: { slug: storeSlug },
    });

    if (existingStore) {
      throw new ConflictException('Ya existe una tienda con ese slug');
    }

    // Hash de la contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Crear usuario y tienda en una transacción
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

  // Listar todos los admins con sus tiendas y estadísticas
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

    // Agregar estadísticas para cada admin
    const adminsWithStats = await Promise.all(
      admins.map(async (admin) => {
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
      }),
    );

    return adminsWithStats;
  }

  // Detalle de un admin
  async getAdminDetail(adminId: string) {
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
      throw new NotFoundException('Admin no encontrado');
    }

    const store = admin.ownedStores[0];
    if (!store) {
      return { ...admin, store: null, stats: null };
    }

    // Estadísticas detalladas
    const [
      totalRaffles,
      activeRaffles,
      completedRaffles,
      totalSales,
      pendingCommission,
      paidCommission,
      recentPurchases,
    ] = await Promise.all([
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

  // Comisiones pendientes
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

  // Comisiones agrupadas por tienda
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

  // Períodos de facturación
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

  // Detalle de un período de facturación
  async getBillingPeriodDetail(period: string) {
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

    const totals = billingPeriods.reduce(
      (acc, bp) => ({
        totalSales: acc.totalSales + bp.totalSales,
        totalCommission: acc.totalCommission + bp.totalCommission,
      }),
      { totalSales: 0, totalCommission: 0 },
    );

    return {
      period,
      totals,
      stores: billingPeriods,
    };
  }

  // Marcar comisiones de una tienda como pagadas
  async markCommissionsAsPaid(storeId: string, period?: string) {
    const where = period
      ? { storeId, status: 'PENDING' as const, billingPeriod: period }
      : { storeId, status: 'PENDING' as const };

    const result = await this.prisma.$transaction(async (tx) => {
      // Actualizar comisiones
      const updated = await tx.commission.updateMany({
        where,
        data: {
          status: 'PAID',
          paidAt: new Date(),
        },
      });

      // Actualizar período de facturación si se especifica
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

  // Cerrar un período de facturación
  async closeBillingPeriod(period: string) {
    const updated = await this.prisma.billingPeriod.updateMany({
      where: { period, status: 'OPEN' },
      data: {
        status: 'CLOSED',
        closedAt: new Date(),
      },
    });

    // También marcar las comisiones como facturadas
    await this.prisma.commission.updateMany({
      where: { billingPeriod: period, status: 'PENDING' },
      data: { status: 'INVOICED' },
    });

    return {
      success: true,
      message: `Período ${period} cerrado. ${updated.count} tiendas afectadas.`,
    };
  }

  // Desactivar/activar tienda
  async toggleStoreStatus(storeId: string) {
    const store = await this.prisma.store.findUnique({
      where: { id: storeId },
    });

    if (!store) {
      throw new NotFoundException('Tienda no encontrada');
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
}
