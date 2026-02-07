import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { CreateRaffleDto } from './dto/create-raffle.dto';
import { UpdateRaffleDto } from './dto/update-raffle.dto';
import { AuthenticatedUser } from '../auth/strategies/jwt.strategy';
export declare class RafflesService {
    private prisma;
    private mailService;
    constructor(prisma: PrismaService, mailService: MailService);
    create(createRaffleDto: CreateRaffleDto, user: AuthenticatedUser): Promise<{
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
    }>;
    findAllByStore(storeId: string): Promise<({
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
        _count: {
            purchases: number;
        };
    } & {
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
    })[]>;
    findAll(): Promise<({
        store: {
            id: string;
            name: string;
            slug: string;
        } | null;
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
        _count: {
            purchases: number;
        };
    } & {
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
    })[]>;
    findActiveByStoreSlug(slug: string): Promise<({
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
    })[]>;
    findAllActive(): Promise<({
        store: {
            id: string;
            name: string;
            slug: string;
        } | null;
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
    })[]>;
    findOne(id: string): Promise<{
        store: {
            id: string;
            name: string;
            slug: string;
        } | null;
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
        winner: {
            id: string;
            email: string;
            name: string;
        } | null;
    } & {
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
    }>;
    findOnePublic(id: string): Promise<{
        id: string;
        title: string;
        description: string | null;
        prize: string;
        prizeImage: string | null;
        ticketPrice: number;
        totalTickets: number;
        soldTickets: number;
        drawDate: Date | null;
        status: import(".prisma/client").$Enums.RaffleStatus;
        store: {
            id: string;
            name: string;
            slug: string;
        } | null;
        availableTickets: number[];
    }>;
    update(id: string, updateRaffleDto: UpdateRaffleDto, user: AuthenticatedUser): Promise<{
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
    }>;
    remove(id: string, user: AuthenticatedUser): Promise<{
        success: boolean;
    }>;
    performDraw(id: string, user: AuthenticatedUser): Promise<{
        message: string;
        winningNumber: number;
        winner: {
            id: string;
            email: string;
            name: string;
        } | null;
        raffle: {
            winner: {
                id: string;
                email: string;
                name: string;
            } | null;
        } & {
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
    }>;
    getWinnersByStore(storeSlug: string): Promise<{
        id: string;
        raffleName: string;
        prize: string;
        prizeImage: string | null;
        winningNumber: number | null;
        winnerName: string;
        completedAt: Date | null;
    }[]>;
    getWinners(): Promise<{
        id: string;
        raffleName: string;
        prize: string;
        prizeImage: string | null;
        winningNumber: number | null;
        winnerName: string;
        completedAt: Date | null;
        store: {
            id: string;
            name: string;
            slug: string;
        } | null;
    }[]>;
    getRaffleSales(id: string, user: AuthenticatedUser): Promise<{
        raffle: {
            id: string;
            name: string;
            prize: string;
            price: number;
            currency: string;
            totalNumbers: number;
            soldNumbers: number;
            totalRevenue: number;
            percentageSold: number;
        };
        purchases: {
            id: string;
            buyerName: string;
            buyerEmail: string;
            buyerPhone: string | null;
            totalAmount: number;
            numbersCount: number;
            numbers: number[];
            user: {
                id: string;
                email: string;
                name: string;
            } | null;
            createdAt: Date;
        }[];
    }>;
    getRaffleParticipants(id: string, user: AuthenticatedUser): Promise<{
        raffle: {
            id: string;
            name: string;
            prize: string;
        };
        totalParticipants: number;
        participants: {
            id: string | null;
            name: string;
            email: string;
            phone: string | null;
            numbersCount: number;
            totalSpent: number;
            numbers: number[];
        }[];
    }>;
}
