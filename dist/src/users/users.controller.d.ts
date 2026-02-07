import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
export declare class UsersController {
    private usersService;
    constructor(usersService: UsersService);
    getProfile(req: any): Promise<{
        id: string;
        email: string;
        name: string;
        phone: string | null;
        balance: number;
        role: import(".prisma/client").$Enums.UserRole;
        createdAt: Date;
    }>;
    updateProfile(req: any, updateDto: UpdateUserDto): Promise<{
        id: string;
        email: string;
        name: string;
        phone: string | null;
        balance: number;
        role: import(".prisma/client").$Enums.UserRole;
        createdAt: Date;
    }>;
    getDashboard(req: any): Promise<{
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
    getPurchases(req: any): Promise<({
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
    getRaffles(req: any): Promise<({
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
    getAllUsers(): Promise<{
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
    getUsersStats(): Promise<{
        totalUsers: number;
        activeUsers: number;
        inactiveUsers: number;
        newUsersThisMonth: number;
    }>;
}
