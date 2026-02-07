import { PrismaService } from '../prisma/prisma.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { AuthenticatedUser } from '../auth/strategies/jwt.strategy';
export declare class ReservationsService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createReservationDto: CreateReservationDto, user: AuthenticatedUser): Promise<{
        product: {
            id: string;
            name: string;
            store: {
                name: string;
                slug: string;
                whatsapp: string | null;
            };
            price: number;
            images: {
                id: string;
                createdAt: Date;
                url: string;
                alt: string | null;
                order: number;
                productId: string;
            }[];
        };
        variant: {
            id: string;
            name: string;
            price: number | null;
            size: string | null;
            color: string | null;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.ReservationStatus;
        completedAt: Date | null;
        buyerName: string;
        buyerEmail: string | null;
        buyerPhone: string;
        userId: string;
        quantity: number;
        notes: string | null;
        confirmedAt: Date | null;
        cancelledAt: Date | null;
        productId: string;
        variantId: string | null;
    }>;
    findMyReservations(userId: string): Promise<({
        product: {
            id: string;
            name: string;
            slug: string;
            store: {
                name: string;
                slug: string;
            };
            price: number;
            images: {
                id: string;
                createdAt: Date;
                url: string;
                alt: string | null;
                order: number;
                productId: string;
            }[];
        };
        variant: {
            id: string;
            name: string;
            price: number | null;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.ReservationStatus;
        completedAt: Date | null;
        buyerName: string;
        buyerEmail: string | null;
        buyerPhone: string;
        userId: string;
        quantity: number;
        notes: string | null;
        confirmedAt: Date | null;
        cancelledAt: Date | null;
        productId: string;
        variantId: string | null;
    })[]>;
    findMyReservation(id: string, userId: string): Promise<{
        product: {
            id: string;
            name: string;
            slug: string;
            store: {
                name: string;
                phone: string | null;
                slug: string;
                whatsapp: string | null;
            };
            price: number;
            images: {
                id: string;
                createdAt: Date;
                url: string;
                alt: string | null;
                order: number;
                productId: string;
            }[];
        };
        review: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            productId: string;
            reservationId: string;
            rating: number;
            title: string | null;
            comment: string | null;
            isVerified: boolean;
        } | null;
        variant: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            price: number | null;
            sku: string | null;
            stock: number;
            size: string | null;
            color: string | null;
            colorHex: string | null;
            productId: string;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.ReservationStatus;
        completedAt: Date | null;
        buyerName: string;
        buyerEmail: string | null;
        buyerPhone: string;
        userId: string;
        quantity: number;
        notes: string | null;
        confirmedAt: Date | null;
        cancelledAt: Date | null;
        productId: string;
        variantId: string | null;
    }>;
    cancelMyReservation(id: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.ReservationStatus;
        completedAt: Date | null;
        buyerName: string;
        buyerEmail: string | null;
        buyerPhone: string;
        userId: string;
        quantity: number;
        notes: string | null;
        confirmedAt: Date | null;
        cancelledAt: Date | null;
        productId: string;
        variantId: string | null;
    }>;
    findAdminReservations(storeId: string, status?: string): Promise<({
        user: {
            id: string;
            email: string;
            name: string;
        };
        product: {
            id: string;
            name: string;
            slug: string;
            price: number;
            images: {
                id: string;
                createdAt: Date;
                url: string;
                alt: string | null;
                order: number;
                productId: string;
            }[];
        };
        variant: {
            id: string;
            name: string;
            price: number | null;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.ReservationStatus;
        completedAt: Date | null;
        buyerName: string;
        buyerEmail: string | null;
        buyerPhone: string;
        userId: string;
        quantity: number;
        notes: string | null;
        confirmedAt: Date | null;
        cancelledAt: Date | null;
        productId: string;
        variantId: string | null;
    })[]>;
    confirmReservation(id: string, user: AuthenticatedUser): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.ReservationStatus;
        completedAt: Date | null;
        buyerName: string;
        buyerEmail: string | null;
        buyerPhone: string;
        userId: string;
        quantity: number;
        notes: string | null;
        confirmedAt: Date | null;
        cancelledAt: Date | null;
        productId: string;
        variantId: string | null;
    }>;
    completeReservation(id: string, user: AuthenticatedUser): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.ReservationStatus;
        completedAt: Date | null;
        buyerName: string;
        buyerEmail: string | null;
        buyerPhone: string;
        userId: string;
        quantity: number;
        notes: string | null;
        confirmedAt: Date | null;
        cancelledAt: Date | null;
        productId: string;
        variantId: string | null;
    }>;
    cancelReservation(id: string, user: AuthenticatedUser): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.ReservationStatus;
        completedAt: Date | null;
        buyerName: string;
        buyerEmail: string | null;
        buyerPhone: string;
        userId: string;
        quantity: number;
        notes: string | null;
        confirmedAt: Date | null;
        cancelledAt: Date | null;
        productId: string;
        variantId: string | null;
    }>;
    getReservationStats(storeId: string): Promise<{
        pending: number;
        confirmed: number;
        completed: number;
        cancelled: number;
    }>;
}
