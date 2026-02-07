import { Strategy } from 'passport-jwt';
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
declare const JwtStrategy_base: new (...args: [opt: import("passport-jwt").StrategyOptionsWithRequest] | [opt: import("passport-jwt").StrategyOptionsWithoutRequest]) => Strategy & {
    validate(...args: any[]): unknown;
};
export declare class JwtStrategy extends JwtStrategy_base {
    private prisma;
    constructor(prisma: PrismaService);
    validate(payload: JwtPayload): Promise<AuthenticatedUser>;
}
export {};
