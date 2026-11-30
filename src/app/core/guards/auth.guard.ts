
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // ตรวจสอบว่ามี Token หรือไม่
  if (authService.isLoggedIn()) {
    return true;
  }

  // ถ้ายังไม่ได้ Login ให้กลับไปหน้า Login
  return router.createUrlTree(['/login']);
};
