import { StoresService } from './stores.service';
import { ProductsService } from '../products/products.service';
import { CategoriesService } from '../categories/categories.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';
import type { AuthenticatedUser } from '../auth/strategies/jwt.strategy';
export declare class StoresController {
    private readonly storesService;
    private readonly productsService;
    private readonly categoriesService;
    constructor(storesService: StoresService, productsService: ProductsService, categoriesService: CategoriesService);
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
    findAll(): Promise<{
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
    getMyStore(user: AuthenticatedUser): Promise<({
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
    }) | null>;
    getMyStoreStats(user: AuthenticatedUser): Promise<{
        totalRaffles: number;
        activeRaffles: number;
        completedRaffles: number;
        totalSales: number;
        pendingCommissions: number;
        paidCommissions: number;
    } | null>;
    updateMyStore(updateStoreDto: UpdateStoreDto, user: AuthenticatedUser): Promise<{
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
    }> | null;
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
    getStoreProducts(slug: string, category?: string): Promise<{
        id: string;
        name: string;
        slug: string;
        description: string | null;
        price: number;
        comparePrice: number | null;
        image: string | null;
        category: {
            id: string;
            name: string;
            slug: string;
        } | null;
        isFeatured: boolean;
        totalStock: number;
        inStock: boolean;
        avgRating: number | null;
        reviewCount: number;
    }[]>;
    getStoreProduct(slug: string, productSlug: string): Promise<{
        id: string;
        name: string;
        slug: string;
        description: string | null;
        price: number;
        comparePrice: number | null;
        images: {
            id: string;
            createdAt: Date;
            url: string;
            alt: string | null;
            order: number;
            productId: string;
        }[];
        variants: {
            id: string;
            name: string;
            price: number | null;
            stock: number;
            size: string | null;
            color: string | null;
            colorHex: string | null;
            inStock: boolean;
        }[];
        category: {
            id: string;
            name: string;
            slug: string;
        } | null;
        isFeatured: boolean;
        totalStock: number;
        inStock: boolean;
        avgRating: number | null;
        reviewCount: number;
        reviews: {
            id: string;
            rating: number;
            title: string | null;
            comment: string | null;
            userName: string;
            isVerified: boolean;
            createdAt: Date;
        }[];
        store: {
            name: string;
            slug: string;
            whatsapp: string | null;
            phone: string | null;
        };
    }>;
    getStoreCategories(slug: string): Promise<{
        id: string;
        name: string;
        slug: string;
        _count: {
            products: number;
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
    getStoreStats(id: string): Promise<{
        totalRaffles: number;
        activeRaffles: number;
        completedRaffles: number;
        totalSales: number;
        pendingCommissions: number;
        paidCommissions: number;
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
}
