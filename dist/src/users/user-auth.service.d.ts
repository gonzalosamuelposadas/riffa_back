import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterUserDto } from './dto/register-user.dto';
import { OAuthUserDto } from './dto/oauth-user.dto';
import { UsersService } from './users.service';
import { MailService } from '../mail/mail.service';
export declare class UserAuthService {
    private prisma;
    private jwtService;
    private usersService;
    private mailService;
    constructor(prisma: PrismaService, jwtService: JwtService, usersService: UsersService, mailService: MailService);
    validateUser(email: string, password: string): Promise<{
        id: string;
        email: string;
        name: string;
        phone: string | null;
        image: string | null;
        balance: number;
        role: import(".prisma/client").$Enums.UserRole;
        resetToken: string | null;
        resetTokenExpires: Date | null;
        createdAt: Date;
        updatedAt: Date;
    } | null>;
    login(email: string, password: string): Promise<{
        user: {
            id: string;
            email: string;
            name: string;
            phone: string | null;
            balance: number;
            role: import(".prisma/client").$Enums.UserRole;
        };
        access_token: string;
    }>;
    register(registerDto: RegisterUserDto): Promise<{
        user: {
            id: string;
            email: string;
            name: string;
            phone: string | null;
            balance: number;
            role: import(".prisma/client").$Enums.UserRole;
        };
        access_token: string;
    }>;
    getSession(userId: string): Promise<{
        user: {
            id: string;
            email: string;
            name: string;
            phone: string | null;
            balance: number;
            role: import(".prisma/client").$Enums.UserRole;
        };
    }>;
    forgotPassword(email: string): Promise<{
        message: string;
    }>;
    resetPassword(token: string, newPassword: string): Promise<{
        message: string;
    }>;
    validateResetToken(token: string): Promise<{
        valid: boolean;
        email: string;
    }>;
    oauthLogin(oauthDto: OAuthUserDto): Promise<{
        user: {
            id: any;
            email: any;
            name: any;
            phone: any;
            balance: any;
            role: any;
            storeId: any;
            storeName: any;
            storeSlug: any;
        };
        access_token: string;
    }>;
}
