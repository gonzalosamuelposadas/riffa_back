import { SuperAdminService } from './super-admin.service';
import { CreateAdminDto } from './dto/create-admin.dto';
export declare class SuperAdminController {
    private readonly superAdminService;
    constructor(superAdminService: SuperAdminService);
    getDashboard(): Promise<{
        totalStores: number;
        activeStores: number;
        totalAdmins: number;
        totalSalesThisMonth: number;
        totalCommissionsPending: number;
        totalCommissionsPaid: number;
        salesChart: {
            month: string;
            total: number;
        }[];
        topStores: {
            id: string;
            name: string;
            slug: string;
            owner: {
                email: string;
                name: string;
            };
            totalRevenue: number;
        }[];
    }>;
    getAdmins(): Promise<({
        stats: null;
        id: string;
        email: string;
        name: string;
        phone: string | null;
        createdAt: Date;
        ownedStores: {
            id: string;
            name: string;
            createdAt: Date;
            slug: string;
            isActive: boolean;
        }[];
    } | {
        stats: {
            totalRaffles: number;
            totalSales: number;
            pendingCommission: number;
        };
        id: string;
        email: string;
        name: string;
        phone: string | null;
        createdAt: Date;
        ownedStores: {
            id: string;
            name: string;
            createdAt: Date;
            slug: string;
            isActive: boolean;
        }[];
    })[]>;
    createAdmin(createAdminDto: CreateAdminDto): Promise<{
        user: {
            id: string;
            email: string;
            name: string;
            role: import(".prisma/client").$Enums.UserRole;
        };
        store: {
            id: string;
            name: string;
            slug: string;
        };
    }>;
    getAdminDetail(id: string): Promise<{
        store: null;
        stats: null;
        id: string;
        email: string;
        name: string;
        phone: string | null;
        createdAt: Date;
        ownedStores: {
            id: string;
            email: string | null;
            name: string;
            phone: string | null;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            description: string | null;
            logo: string | null;
            whatsapp: string | null;
            instagram: string | null;
            facebook: string | null;
            isActive: boolean;
            primaryColor: string | null;
            ownerId: string;
        }[];
    } | {
        store: {
            id: string;
            email: string | null;
            name: string;
            phone: string | null;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            description: string | null;
            logo: string | null;
            whatsapp: string | null;
            instagram: string | null;
            facebook: string | null;
            isActive: boolean;
            primaryColor: string | null;
            ownerId: string;
        };
        stats: {
            totalRaffles: number;
            activeRaffles: number;
            completedRaffles: number;
            totalSales: number;
            pendingCommission: number;
            paidCommission: number;
        };
        recentPurchases: {
            id: string;
            createdAt: Date;
            buyerName: string;
            totalAmount: number;
            raffle: {
                name: string;
            };
        }[];
        id: string;
        email: string;
        name: string;
        phone: string | null;
        createdAt: Date;
        ownedStores: {
            id: string;
            email: string | null;
            name: string;
            phone: string | null;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            description: string | null;
            logo: string | null;
            whatsapp: string | null;
            instagram: string | null;
            facebook: string | null;
            isActive: boolean;
            primaryColor: string | null;
            ownerId: string;
        }[];
    }>;
    toggleStoreStatus(id: string): Promise<{
        success: boolean;
        message: string;
        isActive: boolean;
    }>;
    getPendingCommissions(): Promise<({
        store: {
            id: string;
            name: string;
            slug: string;
        };
        purchase: {
            id: string;
            buyerName: string;
            raffle: {
                name: string;
            };
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        storeId: string;
        status: import(".prisma/client").$Enums.CommissionStatus;
        billingPeriod: string | null;
        purchaseId: string;
        saleAmount: number;
        rate: number;
        amount: number;
        paidAt: Date | null;
    })[]>;
    getCommissionsByStore(): Promise<{
        id: string;
        name: string;
        slug: string;
        owner: {
            email: string;
            name: string;
        };
        pendingCommission: number;
        commissionCount: number;
    }[]>;
    markCommissionsAsPaid(storeId: string, body: {
        period?: string;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
    getBillingPeriods(): Promise<({
        store: {
            id: string;
            name: string;
            slug: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        storeId: string;
        status: import(".prisma/client").$Enums.BillingStatus;
        paidAt: Date | null;
        period: string;
        totalSales: number;
        totalCommission: number;
        closedAt: Date | null;
        paymentNote: string | null;
    })[]>;
    getBillingPeriodDetail(period: string): Promise<{
        period: string;
        totals: {
            totalSales: number;
            totalCommission: number;
        };
        stores: ({
            store: {
                id: string;
                name: string;
                slug: string;
                owner: {
                    email: string;
                    name: string;
                };
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            storeId: string;
            status: import(".prisma/client").$Enums.BillingStatus;
            paidAt: Date | null;
            period: string;
            totalSales: number;
            totalCommission: number;
            closedAt: Date | null;
            paymentNote: string | null;
        })[];
    }>;
    closeBillingPeriod(period: string): Promise<{
        success: boolean;
        message: string;
    }>;
}
