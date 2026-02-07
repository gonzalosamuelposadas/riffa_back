import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { StoresService } from './stores.service';
import { ProductsService } from '../products/products.service';
import { CategoriesService } from '../categories/categories.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/strategies/jwt.strategy';

@Controller('stores')
export class StoresController {
  constructor(
    private readonly storesService: StoresService,
    private readonly productsService: ProductsService,
    private readonly categoriesService: CategoriesService,
  ) {}

  // Crear tienda (solo SUPER_ADMIN)
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN')
  create(@Body() createStoreDto: CreateStoreDto) {
    return this.storesService.create(createStoreDto);
  }

  // Listar todas las tiendas con estadísticas (SUPER_ADMIN)
  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN')
  findAll() {
    return this.storesService.findAllWithStats();
  }

  // IMPORTANTE: Rutas con prefijos específicos ANTES de rutas con parámetros

  // Obtener mi tienda (ADMIN)
  @Get('my-store')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async getMyStore(@CurrentUser() user: AuthenticatedUser) {
    if (!user.storeId) {
      return null;
    }
    return this.storesService.findOne(user.storeId);
  }

  // Obtener estadísticas de mi tienda (ADMIN)
  @Get('my-store/stats')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async getMyStoreStats(@CurrentUser() user: AuthenticatedUser) {
    if (!user.storeId) {
      return null;
    }
    return this.storesService.getStoreStats(user.storeId);
  }

  // Actualizar mi tienda (ADMIN)
  @Patch('my-store')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  updateMyStore(
    @Body() updateStoreDto: UpdateStoreDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    if (!user.storeId) {
      return null;
    }
    return this.storesService.update(user.storeId, updateStoreDto, user);
  }

  // ===== RUTAS PÚBLICAS POR SLUG =====

  // Obtener tienda pública por slug (público)
  @Get(':slug/public')
  findPublicBySlug(@Param('slug') slug: string) {
    return this.storesService.findPublicBySlug(slug);
  }

  // Obtener rifas activas de una tienda (público)
  @Get(':slug/raffles')
  getStoreRaffles(@Param('slug') slug: string) {
    return this.storesService.getStoreRaffles(slug);
  }

  // Obtener ganadores de una tienda (público)
  @Get(':slug/winners')
  getStoreWinners(@Param('slug') slug: string) {
    return this.storesService.getStoreWinners(slug);
  }

  // Obtener productos de una tienda (público)
  @Get(':slug/products')
  getStoreProducts(
    @Param('slug') slug: string,
    @Query('category') category?: string,
  ) {
    return this.productsService.findPublicByStore(slug, category);
  }

  // Obtener detalle de producto (público)
  @Get(':slug/products/:productSlug')
  getStoreProduct(
    @Param('slug') slug: string,
    @Param('productSlug') productSlug: string,
  ) {
    return this.productsService.findPublicOne(slug, productSlug);
  }

  // Obtener categorías de una tienda (público)
  @Get(':slug/categories')
  getStoreCategories(@Param('slug') slug: string) {
    return this.categoriesService.findPublicByStore(slug);
  }

  // ===== RUTAS PROTEGIDAS POR ID =====

  // Obtener tienda por ID (ADMIN owner o SUPER_ADMIN)
  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  findOne(@Param('id') id: string) {
    return this.storesService.findOne(id);
  }

  // Obtener estadísticas de tienda (SUPER_ADMIN)
  @Get(':id/stats')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN')
  getStoreStats(@Param('id') id: string) {
    return this.storesService.getStoreStats(id);
  }

  // Actualizar tienda (ADMIN owner o SUPER_ADMIN)
  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  update(
    @Param('id') id: string,
    @Body() updateStoreDto: UpdateStoreDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.storesService.update(id, updateStoreDto, user);
  }

  // Eliminar tienda (solo SUPER_ADMIN)
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN')
  remove(@Param('id') id: string) {
    return this.storesService.remove(id);
  }
}
