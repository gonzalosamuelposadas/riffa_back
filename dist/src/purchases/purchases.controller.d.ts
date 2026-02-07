import { PurchasesService } from './purchases.service';
import { CreatePurchaseDto } from './dto/create-purchase.dto';
import type { AuthenticatedUser } from '../auth/strategies/jwt.strategy';
export declare class PurchasesController {
    private readonly purchasesService;
    constructor(purchasesService: PurchasesService);
    create(createPurchaseDto: CreatePurchaseDto): Promise<{
        success: boolean;
        purchaseId: string;
        message: string;
    }>;
    findAllForAdmin(user: AuthenticatedUser): never[] | Promise<({
        raffle: {
            name: string;
        };
        numbers: {
            number: number;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        storeId: string | null;
        status: import(".prisma/client").$Enums.PurchaseStatus;
        buyerName: string;
        buyerEmail: string;
        buyerPhone: string | null;
        totalAmount: number;
        raffleId: string;
        userId: string | null;
    })[]>;
    findAll(): Promise<({
        store: {
            id: string;
            name: string;
            slug: string;
        } | null;
        raffle: {
            name: string;
        };
        numbers: {
            number: number;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        storeId: string | null;
        status: import(".prisma/client").$Enums.PurchaseStatus;
        buyerName: string;
        buyerEmail: string;
        buyerPhone: string | null;
        totalAmount: number;
        raffleId: string;
        userId: string | null;
    })[]>;
    findPendingForAdmin(user: AuthenticatedUser): never[] | Promise<({
        raffle: {
            name: string;
            price: number;
        };
        numbers: {
            number: number;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        storeId: string | null;
        status: import(".prisma/client").$Enums.PurchaseStatus;
        buyerName: string;
        buyerEmail: string;
        buyerPhone: string | null;
        totalAmount: number;
        raffleId: string;
        userId: string | null;
    })[]>;
    findPending(): Promise<({
        store: {
            id: string;
            name: string;
            slug: string;
        } | null;
        raffle: {
            name: string;
            price: number;
        };
        numbers: {
            number: number;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        storeId: string | null;
        status: import(".prisma/client").$Enums.PurchaseStatus;
        buyerName: string;
        buyerEmail: string;
        buyerPhone: string | null;
        totalAmount: number;
        raffleId: string;
        userId: string | null;
    })[]>;
    findByRaffle(raffleId: string, user: AuthenticatedUser): Promise<({
        numbers: {
            number: number;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        storeId: string | null;
        status: import(".prisma/client").$Enums.PurchaseStatus;
        buyerName: string;
        buyerEmail: string;
        buyerPhone: string | null;
        totalAmount: number;
        raffleId: string;
        userId: string | null;
    })[]>;
    findOne(id: string, user: AuthenticatedUser): Promise<{
        store: {
            id: string;
            name: string;
            slug: string;
        } | null;
        raffle: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            description: string | null;
            storeId: string | null;
            prize: string;
            prizeImage: string | null;
            price: number;
            currency: string;
            totalNumbers: number;
            maxPerUser: number;
            status: import(".prisma/client").$Enums.RaffleStatus;
            drawDate: Date | null;
            winningNumber: number | null;
            completedAt: Date | null;
            winnerId: string | null;
        };
        numbers: {
            number: number;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.NumberStatus;
            raffleId: string;
            reservedAt: Date | null;
            reservedUntil: Date | null;
            purchaseId: string | null;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        storeId: string | null;
        status: import(".prisma/client").$Enums.PurchaseStatus;
        buyerName: string;
        buyerEmail: string;
        buyerPhone: string | null;
        totalAmount: number;
        raffleId: string;
        userId: string | null;
    }>;
    confirm(id: string, user: AuthenticatedUser): Promise<{
        success: boolean;
        message: string;
    }>;
    cancel(id: string, user: AuthenticatedUser): Promise<{
        success: boolean;
        message: string;
    }>;
}
