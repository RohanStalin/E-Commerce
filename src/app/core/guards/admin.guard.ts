import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isLoggedIn()) {
    return router.createUrlTree(['/login']);
  }

  if (!auth.hasRole || !auth.hasRole('ROLE_ADMIN')) {
    // If your AuthService stores roles differently, adapt accordingly.
    return router.createUrlTree(['/']);
  }

  return true;
};

