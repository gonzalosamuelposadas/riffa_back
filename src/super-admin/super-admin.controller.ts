import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { SuperAdminService } from './super-admin.service';
import { CreateAdminDto } from './dto/create-admin.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('super-admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPER_ADMIN')
export class SuperAdminController {
  constructor(private readonly superAdminService: SuperAdminService) {}

  // Dashboard general
  @Get('dashboard')
  getDashboard() {
    return this.superAdminService.getDashboard();
  }

  // Listar todos los admins
  @Get('admins')
  getAdmins() {
    return this.superAdminService.getAdmins();
  }

  // Crear nuevo admin con tienda
  @Post('admins')
  createAdmin(@Body() createAdminDto: CreateAdminDto) {
    return this.superAdminService.createAdmin(createAdminDto);
  }

  // Detalle de un admin
  @Get('admins/:id')
  getAdminDetail(@Param('id') id: string) {
    return this.superAdminService.getAdminDetail(id);
  }

  // Activar/desactivar tienda
  @Patch('stores/:id/toggle')
  toggleStoreStatus(@Param('id') id: string) {
    return this.superAdminService.toggleStoreStatus(id);
  }

  // Comisiones pendientes (todas)
  @Get('commissions')
  getPendingCommissions() {
    return this.superAdminService.getPendingCommissions();
  }

  // Comisiones agrupadas por tienda
  @Get('commissions/by-store')
  getCommissionsByStore() {
    return this.superAdminService.getCommissionsByStore();
  }

  // Marcar comisiones como pagadas
  @Patch('commissions/:storeId/pay')
  markCommissionsAsPaid(
    @Param('storeId') storeId: string,
    @Body() body: { period?: string },
  ) {
    return this.superAdminService.markCommissionsAsPaid(storeId, body.period);
  }

  // Períodos de facturación
  @Get('billing')
  getBillingPeriods() {
    return this.superAdminService.getBillingPeriods();
  }

  // Detalle de un período
  @Get('billing/:period')
  getBillingPeriodDetail(@Param('period') period: string) {
    return this.superAdminService.getBillingPeriodDetail(period);
  }

  // Cerrar período de facturación
  @Post('billing/:period/close')
  closeBillingPeriod(@Param('period') period: string) {
    return this.superAdminService.closeBillingPeriod(period);
  }
}
