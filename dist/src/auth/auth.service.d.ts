import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
export type UserRole = 'ADMIN' | 'USER';
export interface AuthUser {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    phone?: string;
    balance?: number;
}
export declare class AuthService {
    private prisma;
    private jwtService;
    constructor(prisma: PrismaService, jwtService: JwtService);
    validateCredentials(email: string, password: string): Promise<AuthUser | null>;
    login(loginDto: LoginDto): Promise<{
        user: AuthUser;
        access_token: string;
    }>;
    getSession(userId: string): Promise<{
        id: string;
        email: string;
        name: string;
        role: UserRole;
        phone: string | undefined;
        balance: number;
    }>;
    getProfile(userId: string): Promise<{
        id: string;
        email: string;
        name: string;
        role: UserRole;
        phone: string | undefined;
        balance: number;
    }>;
}
