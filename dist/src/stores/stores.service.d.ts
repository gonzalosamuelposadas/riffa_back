import { PrismaService } from '../prisma/prisma.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';
import { AuthenticatedUser } from '../auth/strategies/jwt.strategy';
export declare class StoresService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createStoreDto: CreateStoreDto): Promise<{
        owner: {
            id: string;
            email: string;
            name: string;
        };
    } & {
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
    }>;
    findAll(): Promise<({
        owner: {
            id: string;
            email: string;
            name: string;
        };
        _count: {
            raffles: number;
        };
    } & {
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
    })[]>;
    findAllWithStats(): Promise<{
        id: string;
        slug: string;
        name: string;
        logo: string | null;
        isActive: boolean;
        owner: {
            id: string;
            email: string;
            name: string;
        };
        createdAt: Date;
        stats: {
            activeRaffles: number;
            totalRaffles: number;
            pendingCommissions: number;
            paidCommissions: number;
        };
    }[]>;
    findOne(id: string): Promise<{
        owner: {
            id: string;
            email: string;
            name: string;
            phone: string | null;
        };
    } & {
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
    }>;
    findBySlug(slug: string): Promise<{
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
    }>;
    findPublicBySlug(slug: string): Promise<{
        id: string;
        email: string | null;
        name: string;
        phone: string | null;
        slug: string;
        description: string | null;
        logo: string | null;
        whatsapp: string | null;
        instagram: string | null;
        facebook: string | null;
        primaryColor: string | null;
        owner: {
            name: string;
        };
    }>;
    update(id: string, updateStoreDto: UpdateStoreDto, user: AuthenticatedUser): Promise<{
        owner: {
            id: string;
            email: string;
            name: string;
        };
    } & {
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
    }>;
    remove(id: string): Promise<{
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
    }>;
    getStoreStats(storeId: string): Promise<{
        totalRaffles: number;
        activeRaffles: number;
        completedRaffles: number;
        totalSales: number;
        pendingCommissions: number;
        paidCommissions: number;
    }>;
    getStoreRaffles(slug: string): Promise<{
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
    }[]>;
    getStoreWinners(slug: string): Promise<{
        id: string;
        raffle: {
            id: string;
            title: string;
            prize: string;
            prizeImage: string | null;
            drawDate: Date | null;
        };
        winningTicket: number | null;
        user: {
            name: string;
        };
        wonAt: Date | null;
    }[]>;
}
