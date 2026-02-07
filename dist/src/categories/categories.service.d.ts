import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { AuthenticatedUser } from '../auth/strategies/jwt.strategy';
export declare class CategoriesService {
    private prisma;
    constructor(prisma: PrismaService);
    private generateSlug;
    create(createCategoryDto: CreateCategoryDto, user: AuthenticatedUser): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        storeId: string;
    }>;
    findAllByStore(storeId: string): Promise<({
        _count: {
            products: number;
        };
    } & {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        storeId: string;
    })[]>;
    findOne(id: string, user: AuthenticatedUser): Promise<{
        _count: {
            products: number;
        };
    } & {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        storeId: string;
    }>;
    update(id: string, updateCategoryDto: UpdateCategoryDto, user: AuthenticatedUser): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        storeId: string;
    }>;
    remove(id: string, user: AuthenticatedUser): Promise<{
        success: boolean;
    }>;
    findPublicByStore(storeSlug: string): Promise<{
        id: string;
        name: string;
        slug: string;
        _count: {
            products: number;
        };
    }[]>;
}
