"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserAuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const bcrypt = __importStar(require("bcryptjs"));
const crypto = __importStar(require("crypto"));
const prisma_service_1 = require("../prisma/prisma.service");
const users_service_1 = require("./users.service");
const mail_service_1 = require("../mail/mail.service");
let UserAuthService = class UserAuthService {
    prisma;
    jwtService;
    usersService;
    mailService;
    constructor(prisma, jwtService, usersService, mailService) {
        this.prisma = prisma;
        this.jwtService = jwtService;
        this.usersService = usersService;
        this.mailService = mailService;
    }
    async validateUser(email, password) {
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
    async login(email, password) {
        const user = await this.validateUser(email, password);
        if (!user) {
            throw new common_1.UnauthorizedException('Credenciales invalidas');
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
    async register(registerDto) {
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
    async getSession(userId) {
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
    async forgotPassword(email) {
        const user = await this.usersService.findByEmail(email);
        if (!user) {
            return { message: 'Si el email existe, recibiras un correo con instrucciones' };
        }
        const resetToken = crypto.randomBytes(32).toString('hex');
        const resetTokenExpires = new Date(Date.now() + 3600000);
        await this.prisma.user.update({
            where: { id: user.id },
            data: {
                resetToken,
                resetTokenExpires,
            },
        });
        await this.mailService.sendPasswordResetEmail(user.email, user.name, resetToken);
        return { message: 'Si el email existe, recibiras un correo con instrucciones' };
    }
    async resetPassword(token, newPassword) {
        const user = await this.prisma.user.findFirst({
            where: {
                resetToken: token,
                resetTokenExpires: {
                    gt: new Date(),
                },
            },
        });
        if (!user) {
            throw new common_1.BadRequestException('Token invalido o expirado');
        }
        const hashedPassword = await bcrypt.hash(newPassword, 10);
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
    async validateResetToken(token) {
        const user = await this.prisma.user.findFirst({
            where: {
                resetToken: token,
                resetTokenExpires: {
                    gt: new Date(),
                },
            },
        });
        if (!user) {
            throw new common_1.BadRequestException('Token invalido o expirado');
        }
        return { valid: true, email: user.email };
    }
    async oauthLogin(oauthDto) {
        const { provider, providerAccountId, email, name, image } = oauthDto;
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
            user = account.user;
        }
        else {
            const existingUser = await this.prisma.user.findUnique({
                where: { email },
                include: { ownedStores: true },
            });
            if (existingUser) {
                await this.prisma.account.create({
                    data: {
                        provider,
                        providerAccountId,
                        userId: existingUser.id,
                    },
                });
                user = existingUser;
                if (!existingUser.image && image) {
                    await this.prisma.user.update({
                        where: { id: existingUser.id },
                        data: { image },
                    });
                }
            }
            else {
                user = await this.prisma.user.create({
                    data: {
                        email,
                        name,
                        image,
                        password: null,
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
};
exports.UserAuthService = UserAuthService;
exports.UserAuthService = UserAuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService,
        users_service_1.UsersService,
        mail_service_1.MailService])
], UserAuthService);
//# sourceMappingURL=user-auth.service.js.map