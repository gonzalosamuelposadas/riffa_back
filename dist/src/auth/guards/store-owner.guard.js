"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StoreOwnerGuard = void 0;
const common_1 = require("@nestjs/common");
let StoreOwnerGuard = class StoreOwnerGuard {
    canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        if (!user) {
            return false;
        }
        if (user.role === 'SUPER_ADMIN') {
            return true;
        }
        if (user.role === 'USER') {
            throw new common_1.ForbiddenException('No tienes permiso para acceder a este recurso');
        }
        if (!user.storeId) {
            throw new common_1.ForbiddenException('No tienes una tienda asignada');
        }
        const storeIdFromRequest = request.params?.storeId ||
            request.params?.store ||
            request.query?.storeId ||
            request.body?.storeId;
        if (!storeIdFromRequest) {
            return true;
        }
        if (storeIdFromRequest !== user.storeId) {
            throw new common_1.ForbiddenException('No tienes permiso para acceder a esta tienda');
        }
        return true;
    }
};
exports.StoreOwnerGuard = StoreOwnerGuard;
exports.StoreOwnerGuard = StoreOwnerGuard = __decorate([
    (0, common_1.Injectable)()
], StoreOwnerGuard);
//# sourceMappingURL=store-owner.guard.js.map