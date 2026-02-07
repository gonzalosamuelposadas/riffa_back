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
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let ProductsService = class ProductsService {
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
    async create(createProductDto, user) {
        if (!user.storeId) {
            throw new common_1.ForbiddenException('No tienes una tienda asignada');
        }
        const { images, variants, ...productData } = createProductDto;
        const slug = productData.slug || this.generateSlug(productData.name);
        const existingProduct = await this.prisma.product.findUnique({
            where: { storeId_slug: { storeId: user.storeId, slug } },
        });
        if (existingProduct) {
            throw new common_1.ConflictException('Ya existe un producto con ese slug');
        }
        return this.prisma.$transaction(async (tx) => {
            const product = await tx.product.create({
                data: {
                    ...productData,
                    slug,
                    storeId: user.storeId,
                    images: images
                        ? {
                            create: images.map((img, index) => ({
                                url: img.url,
                                alt: img.alt,
                                order: img.order ?? index,
                            })),
                        }
                        : undefined,
                    variants: variants
                        ? {
                            create: variants.map((v) => ({
                                name: v.name,
                                sku: v.sku,
                                price: v.price,
                                stock: v.stock,
                                size: v.size,
                                color: v.color,
                                colorHex: v.colorHex,
                            })),
                        }
                        : undefined,
                },
                include: {
                    images: { orderBy: { order: 'asc' } },
                    variants: true,
                    category: true,
                },
            });
            return product;
        });
    }
    async findAllByStore(storeId) {
        return this.prisma.product.findMany({
            where: { storeId },
            include: {
                images: { orderBy: { order: 'asc' }, take: 1 },
                variants: true,
                category: true,
                _count: {
                    select: { reservations: true, reviews: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findOne(id, user) {
        const product = await this.prisma.product.findUnique({
            where: { id },
            include: {
                images: { orderBy: { order: 'asc' } },
                variants: true,
                category: true,
                _count: {
                    select: { reservations: true, reviews: true },
                },
            },
        });
        if (!product) {
            throw new common_1.NotFoundException('Producto no encontrado');
        }
        if (user.role === 'ADMIN' && product.storeId !== user.storeId) {
            throw new common_1.ForbiddenException('No tienes acceso a este producto');
        }
        return product;
    }
    async update(id, updateProductDto, user) {
        const product = await this.prisma.product.findUnique({
            where: { id },
        });
        if (!product) {
            throw new common_1.NotFoundException('Producto no encontrado');
        }
        if (user.role === 'ADMIN' && product.storeId !== user.storeId) {
            throw new common_1.ForbiddenException('No tienes acceso a este producto');
        }
        const { images, variants, ...productData } = updateProductDto;
        if (productData.slug && productData.slug !== product.slug) {
            const existingProduct = await this.prisma.product.findUnique({
                where: { storeId_slug: { storeId: product.storeId, slug: productData.slug } },
            });
            if (existingProduct) {
                throw new common_1.ConflictException('Ya existe un producto con ese slug');
            }
        }
        return this.prisma.product.update({
            where: { id },
            data: productData,
            include: {
                images: { orderBy: { order: 'asc' } },
                variants: true,
                category: true,
            },
        });
    }
    async remove(id, user) {
        const product = await this.prisma.product.findUnique({
            where: { id },
            include: {
                reservations: {
                    where: { status: { in: ['PENDING', 'CONFIRMED'] } },
                },
            },
        });
        if (!product) {
            throw new common_1.NotFoundException('Producto no encontrado');
        }
        if (user.role === 'ADMIN' && product.storeId !== user.storeId) {
            throw new common_1.ForbiddenException('No tienes acceso a este producto');
        }
        if (product.reservations.length > 0) {
            throw new common_1.ConflictException('No se puede eliminar el producto porque tiene reservas pendientes');
        }
        await this.prisma.product.delete({ where: { id } });
        return { success: true };
    }
    async addImage(productId, imageDto, user) {
        const product = await this.prisma.product.findUnique({
            where: { id: productId },
        });
        if (!product) {
            throw new common_1.NotFoundException('Producto no encontrado');
        }
        if (user.role === 'ADMIN' && product.storeId !== user.storeId) {
            throw new common_1.ForbiddenException('No tienes acceso a este producto');
        }
        const maxOrder = await this.prisma.productImage.aggregate({
            where: { productId },
            _max: { order: true },
        });
        return this.prisma.productImage.create({
            data: {
                url: imageDto.url,
                alt: imageDto.alt,
                order: imageDto.order ?? (maxOrder._max.order ?? -1) + 1,
                productId,
            },
        });
    }
    async removeImage(productId, imageId, user) {
        const product = await this.prisma.product.findUnique({
            where: { id: productId },
        });
        if (!product) {
            throw new common_1.NotFoundException('Producto no encontrado');
        }
        if (user.role === 'ADMIN' && product.storeId !== user.storeId) {
            throw new common_1.ForbiddenException('No tienes acceso a este producto');
        }
        const image = await this.prisma.productImage.findUnique({
            where: { id: imageId },
        });
        if (!image || image.productId !== productId) {
            throw new common_1.NotFoundException('Imagen no encontrada');
        }
        await this.prisma.productImage.delete({ where: { id: imageId } });
        return { success: true };
    }
    async addVariant(productId, variantDto, user) {
        const product = await this.prisma.product.findUnique({
            where: { id: productId },
        });
        if (!product) {
            throw new common_1.NotFoundException('Producto no encontrado');
        }
        if (user.role === 'ADMIN' && product.storeId !== user.storeId) {
            throw new common_1.ForbiddenException('No tienes acceso a este producto');
        }
        return this.prisma.productVariant.create({
            data: {
                ...variantDto,
                productId,
            },
        });
    }
    async updateVariant(productId, variantId, variantDto, user) {
        const product = await this.prisma.product.findUnique({
            where: { id: productId },
        });
        if (!product) {
            throw new common_1.NotFoundException('Producto no encontrado');
        }
        if (user.role === 'ADMIN' && product.storeId !== user.storeId) {
            throw new common_1.ForbiddenException('No tienes acceso a este producto');
        }
        const variant = await this.prisma.productVariant.findUnique({
            where: { id: variantId },
        });
        if (!variant || variant.productId !== productId) {
            throw new common_1.NotFoundException('Variante no encontrada');
        }
        return this.prisma.productVariant.update({
            where: { id: variantId },
            data: variantDto,
        });
    }
    async removeVariant(productId, variantId, user) {
        const product = await this.prisma.product.findUnique({
            where: { id: productId },
        });
        if (!product) {
            throw new common_1.NotFoundException('Producto no encontrado');
        }
        if (user.role === 'ADMIN' && product.storeId !== user.storeId) {
            throw new common_1.ForbiddenException('No tienes acceso a este producto');
        }
        const variant = await this.prisma.productVariant.findUnique({
            where: { id: variantId },
            include: {
                reservations: {
                    where: { status: { in: ['PENDING', 'CONFIRMED'] } },
                },
            },
        });
        if (!variant || variant.productId !== productId) {
            throw new common_1.NotFoundException('Variante no encontrada');
        }
        if (variant.reservations.length > 0) {
            throw new common_1.ConflictException('No se puede eliminar la variante porque tiene reservas pendientes');
        }
        await this.prisma.productVariant.delete({ where: { id: variantId } });
        return { success: true };
    }
    async findPublicByStore(storeSlug, categorySlug) {
        const store = await this.prisma.store.findUnique({
            where: { slug: storeSlug, isActive: true },
        });
        if (!store) {
            throw new common_1.NotFoundException('Tienda no encontrada');
        }
        const where = {
            storeId: store.id,
            isActive: true,
        };
        if (categorySlug) {
            const category = await this.prisma.productCategory.findUnique({
                where: { storeId_slug: { storeId: store.id, slug: categorySlug } },
            });
            if (category) {
                where.categoryId = category.id;
            }
        }
        const products = await this.prisma.product.findMany({
            where,
            include: {
                images: { orderBy: { order: 'asc' }, take: 1 },
                variants: {
                    select: { id: true, stock: true },
                },
                category: {
                    select: { id: true, name: true, slug: true },
                },
                reviews: {
                    select: { rating: true },
                },
            },
            orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
        });
        return products.map((product) => {
            const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
            const avgRating = product.reviews.length > 0
                ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
                : null;
            return {
                id: product.id,
                name: product.name,
                slug: product.slug,
                description: product.description,
                price: product.price,
                comparePrice: product.comparePrice,
                image: product.images[0]?.url || null,
                category: product.category,
                isFeatured: product.isFeatured,
                totalStock,
                inStock: totalStock > 0,
                avgRating,
                reviewCount: product.reviews.length,
            };
        });
    }
    async findPublicOne(storeSlug, productSlug) {
        const store = await this.prisma.store.findUnique({
            where: { slug: storeSlug, isActive: true },
        });
        if (!store) {
            throw new common_1.NotFoundException('Tienda no encontrada');
        }
        const product = await this.prisma.product.findUnique({
            where: {
                storeId_slug: { storeId: store.id, slug: productSlug },
                isActive: true,
            },
            include: {
                images: { orderBy: { order: 'asc' } },
                variants: true,
                category: {
                    select: { id: true, name: true, slug: true },
                },
                reviews: {
                    include: {
                        user: { select: { name: true } },
                    },
                    orderBy: { createdAt: 'desc' },
                    take: 10,
                },
                _count: { select: { reviews: true } },
            },
        });
        if (!product) {
            throw new common_1.NotFoundException('Producto no encontrado');
        }
        const avgRating = product.reviews.length > 0
            ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
            : null;
        const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
        return {
            id: product.id,
            name: product.name,
            slug: product.slug,
            description: product.description,
            price: product.price,
            comparePrice: product.comparePrice,
            images: product.images,
            variants: product.variants.map((v) => ({
                id: v.id,
                name: v.name,
                price: v.price,
                stock: v.stock,
                size: v.size,
                color: v.color,
                colorHex: v.colorHex,
                inStock: v.stock > 0,
            })),
            category: product.category,
            isFeatured: product.isFeatured,
            totalStock,
            inStock: totalStock > 0,
            avgRating,
            reviewCount: product._count.reviews,
            reviews: product.reviews.map((r) => ({
                id: r.id,
                rating: r.rating,
                title: r.title,
                comment: r.comment,
                userName: r.user.name,
                isVerified: r.isVerified,
                createdAt: r.createdAt,
            })),
            store: {
                name: store.name,
                slug: store.slug,
                whatsapp: store.whatsapp,
                phone: store.phone,
            },
        };
    }
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ProductsService);
//# sourceMappingURL=products.service.js.map