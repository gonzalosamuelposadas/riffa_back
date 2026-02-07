import { ProductsService } from './products.service';
import { CreateProductDto, CreateProductVariantDto, CreateProductImageDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import type { AuthenticatedUser } from '../auth/strategies/jwt.strategy';
export declare class ProductsController {
    private readonly productsService;
    constructor(productsService: ProductsService);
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
    findAllAdmin(user: AuthenticatedUser): never[] | Promise<({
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
    addImage(id: string, imageDto: CreateProductImageDto, user: AuthenticatedUser): Promise<{
        id: string;
        createdAt: Date;
        url: string;
        alt: string | null;
        order: number;
        productId: string;
    }>;
    removeImage(id: string, imageId: string, user: AuthenticatedUser): Promise<{
        success: boolean;
    }>;
    addVariant(id: string, variantDto: CreateProductVariantDto, user: AuthenticatedUser): Promise<{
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
    updateVariant(id: string, variantId: string, variantDto: Partial<CreateProductVariantDto>, user: AuthenticatedUser): Promise<{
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
    removeVariant(id: string, variantId: string, user: AuthenticatedUser): Promise<{
        success: boolean;
    }>;
}
