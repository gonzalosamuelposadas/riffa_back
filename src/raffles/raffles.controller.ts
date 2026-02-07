import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { RafflesService } from './raffles.service';
import { CreateRaffleDto } from './dto/create-raffle.dto';
import { UpdateRaffleDto } from './dto/update-raffle.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/strategies/jwt.strategy';

@Controller('raffles')
export class RafflesController {
  constructor(private readonly rafflesService: RafflesService) {}

  // Crear rifa (ADMIN con tienda)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Post()
  create(
    @Body() createRaffleDto: CreateRaffleDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.rafflesService.create(createRaffleDto, user);
  }

  // Público: rifas activas (todas)
  @Get()
  findAllActive() {
    return this.rafflesService.findAllActive();
  }

  // Público: rifas activas de una tienda específica
  @Get('store/:slug')
  findActiveByStore(@Param('slug') slug: string) {
    return this.rafflesService.findActiveByStoreSlug(slug);
  }

  // Público: ganadores de todas las tiendas
  @Get('winners')
  getWinners() {
    return this.rafflesService.getWinners();
  }

  // Público: ganadores de una tienda específica
  @Get('winners/store/:slug')
  getWinnersByStore(@Param('slug') slug: string) {
    return this.rafflesService.getWinnersByStore(slug);
  }

  // ADMIN: rifas de su tienda
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('admin')
  findAllAdmin(@CurrentUser() user: AuthenticatedUser) {
    if (!user.storeId) {
      return [];
    }
    return this.rafflesService.findAllByStore(user.storeId);
  }

  // SUPER_ADMIN: todas las rifas
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN')
  @Get('all')
  findAll() {
    return this.rafflesService.findAll();
  }

  // Público: detalle de una rifa (formato para frontend)
  @Get(':id/public')
  findOnePublic(@Param('id') id: string) {
    return this.rafflesService.findOnePublic(id);
  }

  // Detalle de una rifa (admin)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.rafflesService.findOne(id);
  }

  // Realizar sorteo (ADMIN owner o SUPER_ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @Post(':id/draw')
  performDraw(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.rafflesService.performDraw(id, user);
  }

  // Ver ventas de una rifa (ADMIN owner o SUPER_ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @Get(':id/sales')
  getRaffleSales(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.rafflesService.getRaffleSales(id, user);
  }

  // Ver participantes de una rifa (ADMIN owner o SUPER_ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @Get(':id/participants')
  getRaffleParticipants(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.rafflesService.getRaffleParticipants(id, user);
  }

  // Actualizar rifa (ADMIN owner o SUPER_ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateRaffleDto: UpdateRaffleDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.rafflesService.update(id, updateRaffleDto, user);
  }

  // Eliminar rifa (ADMIN owner o SUPER_ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @Delete(':id')
  remove(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.rafflesService.remove(id, user);
  }
}
