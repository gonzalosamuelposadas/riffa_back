import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../prisma/prisma.service';

export interface JwtPayload {
  sub: string;
  email: string;
  name: string;
  role: 'SUPER_ADMIN' | 'ADMIN' | 'USER';
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  balance: number;
  role: 'SUPER_ADMIN' | 'ADMIN' | 'USER';
  storeId: string | null;
  storeName: string | null;
  storeSlug: string | null;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'super-secret-key',
    });
  }

  async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        balance: true,
        role: true,
        ownedStores: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
          take: 1,
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException();
    }

    // Para ADMIN, incluir info de su tienda
    const store = user.ownedStores[0] || null;

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      balance: user.balance,
      role: user.role,
      storeId: store?.id || null,
      storeName: store?.name || null,
      storeSlug: store?.slug || null,
    };
  }
}
