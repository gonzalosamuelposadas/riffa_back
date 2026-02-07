import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto, CreateProductVariantDto, CreateProductImageDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { AuthenticatedUser } from '../auth/strategies/jwt.strategy';
export declare class ProductsService {
    private prisma;
    constructor(prisma: PrismaService);
    private generateSlug;
    create(createProductDto: CreateProductDto, user: AuthenticatedUser): Promise<{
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
            createdAt: Date;
            updatedAt: Date;
            price: number | null;
            sku: string | null;
            stock: number;
            size: string | null;
            color: string | null;
            colorHex: string | null;
            productId: string;
        }[];
        category: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            storeId: string;
        } | null;
    } & {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        isActive: boolean;
        storeId: string;
        price: number;
        currency: string;
        comparePrice: number | null;
        categoryId: string | null;
        isFeatured: boolean;
    }>;
    findAllByStore(storeId: string): Promise<({
        _count: {
            reservations: number;
            reviews: number;
        };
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
            createdAt: Date;
            updatedAt: Date;
            price: number | null;
            sku: string | null;
            stock: number;
            size: string | null;
            color: string | null;
            colorHex: string | null;
            productId: string;
        }[];
        category: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            storeId: string;
        } | null;
    } & {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        isActive: boolean;
        storeId: string;
        price: number;
        currency: string;
        comparePrice: number | null;
        categoryId: string | null;
        isFeatured: boolean;
    })[]>;
    findOne(id: string, user: AuthenticatedUser): Promise<{
        _count: {
            reservations: number;
            reviews: number;
        };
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
            createdAt: Date;
            updatedAt: Date;
            price: number | null;
            sku: string | null;
            stock: number;
            size: string | null;
            color: string | null;
            colorHex: string | null;
            productId: string;
        }[];
        category: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            storeId: string;
        } | null;
    } & {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        isActive: boolean;
        storeId: string;
        price: number;
        currency: string;
        comparePrice: number | null;
        categoryId: string | null;
        isFeatured: boolean;
    }>;
    update(id: string, updateProductDto: UpdateProductDto, user: AuthenticatedUser): Promise<{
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
            createdAt: Date;
            updatedAt: Date;
            price: number | null;
            sku: string | null;
            stock: number;
            size: string | null;
            color: string | null;
            colorHex: string | null;
            productId: string;
        }[];
        category: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            storeId: string;
        } | null;
    } & {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        isActive: boolean;
        storeId: string;
        price: number;
        currency: string;
        comparePrice: number | null;
        categoryId: string | null;
        isFeatured: boolean;
    }>;
    remove(id: string, user: AuthenticatedUser): Promise<{
        success: boolean;
    }>;
    addImage(productId: string, imageDto: CreateProductImageDto, user: AuthenticatedUser): Promise<{
        id: string;
        createdAt: Date;
        url: string;
        alt: string | null;
        order: number;
        productId: string;
    }>;
    removeImage(productId: string, imageId: string, user: AuthenticatedUser): Promise<{
        success: boolean;
    }>;
    addVariant(productId: string, variantDto: CreateProductVariantDto, user: AuthenticatedUser): Promise<{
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
    }>;
    updateVariant(productId: string, variantId: string, variantDto: Partial<CreateProductVariantDto>, user: AuthenticatedUser): Promise<{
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
    }>;
    removeVariant(productId: string, variantId: string, user: AuthenticatedUser): Promise<{
        success: boolean;
    }>;
    findPublicByStore(storeSlug: string, categorySlug?: string): Promise<{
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
    findPublicOne(storeSlug: string, productSlug: string): Promise<{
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
}
