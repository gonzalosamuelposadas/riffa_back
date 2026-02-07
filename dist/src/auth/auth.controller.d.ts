import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    login(loginDto: LoginDto): Promise<{
        user: import("./auth.service").AuthUser;
        access_token: string;
    }>;
    getProfile(req: any): Promise<{
        id: string;
        email: string;
        name: string;
        role: import("./auth.service").UserRole;
        phone: string | undefined;
        balance: number;
    }>;
    getSession(req: any): Promise<{
        user: {
            id: string;
            email: string;
            name: string;
            role: import("./auth.service").UserRole;
            phone: string | undefined;
            balance: number;
        };
    }>;
}
