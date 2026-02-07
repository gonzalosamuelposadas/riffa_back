import { UserAuthService } from './user-auth.service';
import { RegisterUserDto } from './dto/register-user.dto';
import { OAuthUserDto } from './dto/oauth-user.dto';
import { LoginDto } from '../auth/dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
export declare class UserAuthController {
    private userAuthService;
    constructor(userAuthService: UserAuthService);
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
    login(loginDto: LoginDto): Promise<{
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
    getSession(req: any): Promise<{
        user: {
            id: string;
            email: string;
            name: string;
            phone: string | null;
            balance: number;
            role: import(".prisma/client").$Enums.UserRole;
        };
    }>;
    forgotPassword(forgotPasswordDto: ForgotPasswordDto): Promise<{
        message: string;
    }>;
    resetPassword(resetPasswordDto: ResetPasswordDto): Promise<{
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
