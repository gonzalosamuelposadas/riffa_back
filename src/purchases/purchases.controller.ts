import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { PurchasesService } from './purchases.service';
import { CreatePurchaseDto } from './dto/create-purchase.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/strategies/jwt.strategy';

@Controller('purchases')
export class PurchasesController {
  constructor(private readonly purchasesService: PurchasesService) {}

  // Público: crear reserva
  @Post()
  create(@Body() createPurchaseDto: CreatePurchaseDto) {
    return this.purchasesService.create(createPurchaseDto);
  }

  // ADMIN: compras de su tienda
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get()
  findAllForAdmin(@CurrentUser() user: AuthenticatedUser) {
    if (!user.storeId) {
      return [];
    }
    return this.purchasesService.findAllByStore(user.storeId);
  }

  // SUPER_ADMIN: todas las compras
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN')
  @Get('all')
  findAll() {
    return this.purchasesService.findAll();
  }

  // ADMIN: reservas pendientes de su tienda
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('pending')
  findPendingForAdmin(@CurrentUser() user: AuthenticatedUser) {
    if (!user.storeId) {
      return [];
    }
    return this.purchasesService.findPendingByStore(user.storeId);
  }

  // SUPER_ADMIN: todas las reservas pendientes
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN')
  @Get('pending/all')
  findPending() {
    return this.purchasesService.findPending();
  }

  // ADMIN/SUPER_ADMIN: compras de una rifa
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @Get('raffle/:raffleId')
  findByRaffle(
    @Param('raffleId') raffleId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.purchasesService.findByRaffle(raffleId, user);
  }

  // ADMIN/SUPER_ADMIN: detalle de una compra
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @Get(':id')
  findOne(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.purchasesService.findOne(id, user);
  }

  // Confirmar reserva (ADMIN owner o SUPER_ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @Patch(':id/confirm')
  confirm(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.purchasesService.confirm(id, user);
  }

  // Cancelar reserva (ADMIN owner o SUPER_ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @Patch(':id/cancel')
  cancel(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.purchasesService.cancel(id, user);
  }
}
