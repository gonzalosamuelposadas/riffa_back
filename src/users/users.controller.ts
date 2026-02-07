import {
  Controller,
  Get,
  Patch,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getProfile(@Request() req) {
    return this.usersService.findById(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('me')
  async updateProfile(@Request() req, @Body() updateDto: UpdateUserDto) {
    return this.usersService.update(req.user.id, updateDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me/dashboard')
  async getDashboard(@Request() req) {
    return this.usersService.getDashboard(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me/purchases')
  async getPurchases(@Request() req) {
    return this.usersService.getUserPurchases(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me/raffles')
  async getRaffles(@Request() req) {
    return this.usersService.getUserRaffles(req.user.id);
  }

  // Admin endpoints
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('admin/all')
  async getAllUsers() {
    return this.usersService.getAllUsersWithStats();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('admin/stats')
  async getUsersStats() {
    return this.usersService.getActiveUsersStats();
  }
}
