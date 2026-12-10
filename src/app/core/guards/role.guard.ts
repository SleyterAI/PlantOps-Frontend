import { inject } from "@angular/core";
import { CanActivateChildFn, Router } from "@angular/router";
import { AuthCookieService } from "../../features/user/services/auth-cookie.service";
import { UserRole } from "../../features/user/models/user.interface";

export const roleGuard: CanActivateChildFn = (childRoute) => {
  const authService = inject(AuthCookieService);
  const router = inject(Router);

  const role = authService.userRole() as UserRole;
  const allowedRoles = childRoute.data['roles'] as UserRole[] | undefined;

  // ADMIN tiene acceso a todos los módulos.
  if (role === UserRole.ADMIN) {
    return true;
  }

  if (allowedRoles?.includes(role)) {
    return true;
  }

  return router.createUrlTree(['/login']);

};
