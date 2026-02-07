import { PrismaService } from '../prisma/prisma.service';
import { RegisterUserDto } from './dto/register-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
    register(registerDto: RegisterUserDto): Promise<{
        id: string;
        email: string;
        name: string;
        phone: string | null;
        balance: number;
        role: import(".prisma/client").$Enums.UserRole;
        createdAt: Date;
    }>;
    findById(id: string): Promise<{
        id: string;
        email: string;
        name: string;
        phone: string | null;
        balance: number;
        role: import(".prisma/client").$Enums.UserRole;
        createdAt: Date;
    }>;
    findByEmail(email: string): Promise<{
        id: string;
        email: string;
        password: string | null;
        name: string;
        phone: string | null;
        image: string | null;
        balance: number;
        role: import(".prisma/client").$Enums.UserRole;
        resetToken: string | null;
        resetTokenExpires: Date | null;
        createdAt: Date;
        updatedAt: Date;
    } | null>;
    update(id: string, updateDto: UpdateUserDto): Promise<{
        id: string;
        email: string;
        name: string;
        phone: string | null;
        balance: number;
        role: import(".prisma/client").$Enums.UserRole;
        createdAt: Date;
    }>;
    getDashboard(userId: string): Promise<{
        user: {
            id: string;
            email: string;
            name: string;
            phone: string | null;
            balance: number;
            role: import(".prisma/client").$Enums.UserRole;
            createdAt: Date;
        };
        stats: {
            activeRafflesCount: number;
            totalNumbersBought: number;
            wonRafflesCount: number;
            pendingRafflesCount: number;
            totalSpent: number;
            balance: number;
        };
        activeRaffles: {
            id: string;
            name: string;
            prize: string;
            prizeImage: string | null;
            drawDate: Date | null;
            numbersOwned: number[];
        }[];
        nextDraw: {
            id: string;
            name: string;
            prize: string;
            drawDate: Date | null;
        } | null;
    }>;
    getUserPurchases(userId: string): Promise<({
        raffle: {
            id: string;
            name: string;
            prize: string;
            prizeImage: string | null;
            status: import(".prisma/client").$Enums.RaffleStatus;
            drawDate: Date | null;
        };
        numbers: {
            number: number;
            status: import(".prisma/client").$Enums.NumberStatus;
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
    getUserRaffles(userId: string): Promise<({
        purchases: ({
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
        })[];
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
    getAllUsersWithStats(): Promise<{
        id: string;
        name: string;
        email: string;
        phone: string | null;
        createdAt: Date;
        totalPurchases: number;
        totalSpent: number;
        totalNumbers: number;
        lastPurchaseAt: Date | null;
        isActive: boolean;
        wonRafflesCount: number;
    }[]>;
    getActiveUsersStats(): Promise<{
        totalUsers: number;
        activeUsers: number;
        inactiveUsers: number;
        newUsersThisMonth: number;
    }>;
}
