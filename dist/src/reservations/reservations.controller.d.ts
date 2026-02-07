import { ReservationsService } from './reservations.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import type { AuthenticatedUser } from '../auth/strategies/jwt.strategy';
export declare class ReservationsController {
    private readonly reservationsService;
    constructor(reservationsService: ReservationsService);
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
    findMyReservations(user: AuthenticatedUser): Promise<({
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
    findMyReservation(id: string, user: AuthenticatedUser): Promise<{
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
    cancelMyReservation(id: string, user: AuthenticatedUser): Promise<{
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
    findAdminReservations(user: AuthenticatedUser, status?: string): never[] | Promise<({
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
    getReservationStats(user: AuthenticatedUser): Promise<{
        pending: number;
        confirmed: number;
        completed: number;
        cancelled: number;
    }> | {
        pending: number;
        confirmed: number;
        completed: number;
        cancelled: number;
    };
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
}
