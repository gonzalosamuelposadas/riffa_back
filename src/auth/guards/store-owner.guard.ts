import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { AuthenticatedUser } from '../strategies/jwt.strategy';

/**
 * Guard que valida que el usuario ADMIN solo acceda a recursos de su propia tienda.
 * SUPER_ADMIN tiene acceso a todas las tiendas.
 *
 * Uso:
 * - El storeId debe venir en params, query o body como 'storeId'
 * - También acepta 'store' como alias
 */
@Injectable()
export class StoreOwnerGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user as AuthenticatedUser;

    if (!user) {
      return false;
    }

    // SUPER_ADMIN tiene acceso a todo
    if (user.role === 'SUPER_ADMIN') {
      return true;
    }

    // USER no debería acceder a rutas protegidas por este guard
    if (user.role === 'USER') {
      throw new ForbiddenException('No tienes permiso para acceder a este recurso');
    }

    // Para ADMIN, verificar que tiene una tienda
    if (!user.storeId) {
      throw new ForbiddenException('No tienes una tienda asignada');
    }

    // Obtener storeId de params, query o body
    const storeIdFromRequest =
      request.params?.storeId ||
      request.params?.store ||
      request.query?.storeId ||
      request.body?.storeId;

    // Si no hay storeId en la request, permitir (se filtrará en el servicio)
    if (!storeIdFromRequest) {
      return true;
    }

    // Verificar que el storeId coincide con la tienda del usuario
    if (storeIdFromRequest !== user.storeId) {
      throw new ForbiddenException('No tienes permiso para acceder a esta tienda');
    }

    return true;
  }
}
