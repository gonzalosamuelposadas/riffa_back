"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CategoriesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let CategoriesService = class CategoriesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    generateSlug(name) {
        return name
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
    }
    async create(createCategoryDto, user) {
        if (!user.storeId) {
            throw new common_1.ForbiddenException('No tienes una tienda asignada');
        }
        const slug = createCategoryDto.slug || this.generateSlug(createCategoryDto.name);
        const existing = await this.prisma.productCategory.findUnique({
            where: { storeId_slug: { storeId: user.storeId, slug } },
        });
        if (existing) {
            throw new common_1.ConflictException('Ya existe una categoría con ese slug');
        }
        return this.prisma.productCategory.create({
            data: {
                name: createCategoryDto.name,
                slug,
                storeId: user.storeId,
            },
        });
    }
    async findAllByStore(storeId) {
        return this.prisma.productCategory.findMany({
            where: { storeId },
            include: {
                _count: {
                    select: { products: true },
                },
            },
            orderBy: { name: 'asc' },
        });
    }
    async findOne(id, user) {
        const category = await this.prisma.productCategory.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { products: true },
                },
            },
        });
        if (!category) {
            throw new common_1.NotFoundException('Categoría no encontrada');
        }
        if (user.role === 'ADMIN' && category.storeId !== user.storeId) {
            throw new common_1.ForbiddenException('No tienes acceso a esta categoría');
        }
        return category;
    }
    async update(id, updateCategoryDto, user) {
        const category = await this.prisma.productCategory.findUnique({
            where: { id },
        });
        if (!category) {
            throw new common_1.NotFoundException('Categoría no encontrada');
        }
        if (user.role === 'ADMIN' && category.storeId !== user.storeId) {
            throw new common_1.ForbiddenException('No tienes acceso a esta categoría');
        }
        if (updateCategoryDto.slug && updateCategoryDto.slug !== category.slug) {
            const existing = await this.prisma.productCategory.findUnique({
                where: { storeId_slug: { storeId: category.storeId, slug: updateCategoryDto.slug } },
            });
            if (existing) {
                throw new common_1.ConflictException('Ya existe una categoría con ese slug');
            }
        }
        return this.prisma.productCategory.update({
            where: { id },
            data: updateCategoryDto,
        });
    }
    async remove(id, user) {
        const category = await this.prisma.productCategory.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { products: true },
                },
            },
        });
        if (!category) {
            throw new common_1.NotFoundException('Categoría no encontrada');
        }
        if (user.role === 'ADMIN' && category.storeId !== user.storeId) {
            throw new common_1.ForbiddenException('No tienes acceso a esta categoría');
        }
        if (category._count.products > 0) {
            throw new common_1.ConflictException('No se puede eliminar la categoría porque tiene productos asociados');
        }
        await this.prisma.productCategory.delete({ where: { id } });
        return { success: true };
    }
    async findPublicByStore(storeSlug) {
        const store = await this.prisma.store.findUnique({
            where: { slug: storeSlug, isActive: true },
        });
        if (!store) {
            throw new common_1.NotFoundException('Tienda no encontrada');
        }
        return this.prisma.productCategory.findMany({
            where: { storeId: store.id },
            select: {
                id: true,
                name: true,
                slug: true,
                _count: {
                    select: { products: { where: { isActive: true } } },
                },
            },
            orderBy: { name: 'asc' },
        });
    }
};
exports.CategoriesService = CategoriesService;
exports.CategoriesService = CategoriesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CategoriesService);
//# sourceMappingURL=categories.service.js.map