import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { AuthenticatedUser } from '../auth/strategies/jwt.strategy';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  async create(createCategoryDto: CreateCategoryDto, user: AuthenticatedUser) {
    if (!user.storeId) {
      throw new ForbiddenException('No tienes una tienda asignada');
    }

    const slug = createCategoryDto.slug || this.generateSlug(createCategoryDto.name);

    // Check if slug already exists in this store
    const existing = await this.prisma.productCategory.findUnique({
      where: { storeId_slug: { storeId: user.storeId, slug } },
    });

    if (existing) {
      throw new ConflictException('Ya existe una categoría con ese slug');
    }

    return this.prisma.productCategory.create({
      data: {
        name: createCategoryDto.name,
        slug,
        storeId: user.storeId,
      },
    });
  }

  async findAllByStore(storeId: string) {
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

  async findOne(id: string, user: AuthenticatedUser) {
    const category = await this.prisma.productCategory.findUnique({
      where: { id },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    if (!category) {
      throw new NotFoundException('Categoría no encontrada');
    }

    if (user.role === 'ADMIN' && category.storeId !== user.storeId) {
      throw new ForbiddenException('No tienes acceso a esta categoría');
    }

    return category;
  }

  async update(id: string, updateCategoryDto: UpdateCategoryDto, user: AuthenticatedUser) {
    const category = await this.prisma.productCategory.findUnique({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException('Categoría no encontrada');
    }

    if (user.role === 'ADMIN' && category.storeId !== user.storeId) {
      throw new ForbiddenException('No tienes acceso a esta categoría');
    }

    // If slug is being changed, check for conflicts
    if (updateCategoryDto.slug && updateCategoryDto.slug !== category.slug) {
      const existing = await this.prisma.productCategory.findUnique({
        where: { storeId_slug: { storeId: category.storeId, slug: updateCategoryDto.slug } },
      });

      if (existing) {
        throw new ConflictException('Ya existe una categoría con ese slug');
      }
    }

    return this.prisma.productCategory.update({
      where: { id },
      data: updateCategoryDto,
    });
  }

  async remove(id: string, user: AuthenticatedUser) {
    const category = await this.prisma.productCategory.findUnique({
      where: { id },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    if (!category) {
      throw new NotFoundException('Categoría no encontrada');
    }

    if (user.role === 'ADMIN' && category.storeId !== user.storeId) {
      throw new ForbiddenException('No tienes acceso a esta categoría');
    }

    if (category._count.products > 0) {
      throw new ConflictException(
        'No se puede eliminar la categoría porque tiene productos asociados',
      );
    }

    await this.prisma.productCategory.delete({ where: { id } });

    return { success: true };
  }

  // Public endpoint
  async findPublicByStore(storeSlug: string) {
    const store = await this.prisma.store.findUnique({
      where: { slug: storeSlug, isActive: true },
    });

    if (!store) {
      throw new NotFoundException('Tienda no encontrada');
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
}
