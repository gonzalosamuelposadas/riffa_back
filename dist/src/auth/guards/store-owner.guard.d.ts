import { CanActivate, ExecutionContext } from '@nestjs/common';
export declare class StoreOwnerGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean;
}
