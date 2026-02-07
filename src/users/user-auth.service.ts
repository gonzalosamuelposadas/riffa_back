import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterUserDto } from './dto/register-user.dto';
import { OAuthUserDto } from './dto/oauth-user.dto';
import { UsersService } from './users.service';
import { MailService } from '../mail/mail.service';

@Injectable()
export class UserAuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private usersService: UsersService,
    private mailService: MailService,
  ) {}

  async validateUser(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);

    if (!user || !user.password) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return null;
    }

    const { password: _, ...result } = user;
    return result;
  }

  async login(email: string, password: string) {
    const user = await this.validateUser(email, password);

    if (!user) {
      throw new UnauthorizedException('Credenciales invalidas');
    }

    const payload = {
      email: user.email,
      sub: user.id,
      name: user.name,
      role: user.role,
    };

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        balance: user.balance,
        role: user.role,
      },
      access_token: this.jwtService.sign(payload),
    };
  }

  async register(registerDto: RegisterUserDto) {
    const user = await this.usersService.register(registerDto);

    const payload = {
      email: user.email,
      sub: user.id,
      name: user.name,
      role: user.role,
    };

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        balance: user.balance,
        role: user.role,
      },
      access_token: this.jwtService.sign(payload),
    };
  }

  async getSession(userId: string) {
    const user = await this.usersService.findById(userId);
    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        balance: user.balance,
        role: user.role,
      },
    };
  }

  async forgotPassword(email: string) {
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      // Return success even if user not found to prevent email enumeration
      return { message: 'Si el email existe, recibiras un correo con instrucciones' };
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpires = new Date(Date.now() + 3600000); // 1 hour

    // Save token to database
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken,
        resetTokenExpires,
      },
    });

    // Send email
    await this.mailService.sendPasswordResetEmail(user.email, user.name, resetToken);

    return { message: 'Si el email existe, recibiras un correo con instrucciones' };
  }

  async resetPassword(token: string, newPassword: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpires: {
          gt: new Date(),
        },
      },
    });

    if (!user) {
      throw new BadRequestException('Token invalido o expirado');
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password and clear reset token
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetToken: null,
        resetTokenExpires: null,
      },
    });

    return { message: 'Contrasena actualizada correctamente' };
  }

  async validateResetToken(token: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpires: {
          gt: new Date(),
        },
      },
    });

    if (!user) {
      throw new BadRequestException('Token invalido o expirado');
    }

    return { valid: true, email: user.email };
  }

  async oauthLogin(oauthDto: OAuthUserDto) {
    const { provider, providerAccountId, email, name, image } = oauthDto;

    // Check if this OAuth account already exists
    let account = await this.prisma.account.findUnique({
      where: {
        provider_providerAccountId: {
          provider,
          providerAccountId,
        },
      },
      include: {
        user: {
          include: {
            ownedStores: true,
          },
        },
      },
    });

    let user;

    if (account) {
      // Existing OAuth user
      user = account.user;
    } else {
      // Check if user with this email exists
      const existingUser = await this.prisma.user.findUnique({
        where: { email },
        include: { ownedStores: true },
      });

      if (existingUser) {
        // Link OAuth account to existing user
        await this.prisma.account.create({
          data: {
            provider,
            providerAccountId,
            userId: existingUser.id,
          },
        });
        user = existingUser;

        // Update image if not set
        if (!existingUser.image && image) {
          await this.prisma.user.update({
            where: { id: existingUser.id },
            data: { image },
          });
        }
      } else {
        // Create new user with OAuth account
        user = await this.prisma.user.create({
          data: {
            email,
            name,
            image,
            password: null, // OAuth users don't have a password
            accounts: {
              create: {
                provider,
                providerAccountId,
              },
            },
          },
          include: { ownedStores: true },
        });
      }
    }

    // Get store info for ADMIN users
    const store = user.ownedStores?.[0];

    const payload = {
      email: user.email,
      sub: user.id,
      name: user.name,
      role: user.role,
    };

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        balance: user.balance,
        role: user.role,
        storeId: store?.id || null,
        storeName: store?.name || null,
        storeSlug: store?.slug || null,
      },
      access_token: this.jwtService.sign(payload),
    };
  }
}
