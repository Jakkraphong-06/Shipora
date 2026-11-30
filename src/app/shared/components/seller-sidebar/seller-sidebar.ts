import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { AuthService, AuthUser } from '../../../core/services/auth.service';
import { ThemeToggle } from '../theme-toggle/theme-toggle';

@Component({
  selector: 'app-seller-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, ThemeToggle],
  templateUrl: './seller-sidebar.html',
  styleUrl: './seller-sidebar.scss',
})
export class SellerSidebar implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  user: AuthUser | null = null;

  ngOnInit(): void {
    this.authService.getMe().subscribe({
      next: (response) => {
        this.user = response.data.user;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Load sidebar user error:', error);

        if (error.status === 401) {
          this.authService.logout();
          this.router.navigate(['/login']);
        }

        this.cdr.detectChanges();
      },
    });
  }

  get userInitials(): string {
    if (!this.user?.name) {
      return 'S';
    }

    return this.user.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');
  }

  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
