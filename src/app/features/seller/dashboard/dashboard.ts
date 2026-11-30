
import {
  Component,
  inject,
  OnInit,
  ChangeDetectorRef,
} from '@angular/core';

import {
  Router,
  RouterLink,
  RouterLinkActive,
} from '@angular/router';

import { finalize } from 'rxjs';

import {
  AuthService,
  AuthUser,
} from '../../../core/services/auth.service';
import {
  Order,
  OrdersService,
} from '../../../core/services/orders.service';
import { SellerDataService } from '../../../core/services/seller-data.service';
import { ThemeToggle } from '../../../shared/components/theme-toggle/theme-toggle';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    ThemeToggle,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private authService = inject(AuthService);
  private ordersService = inject(OrdersService);
  private sellerDataService = inject(SellerDataService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  user: AuthUser | null = null;
  isLoading = true;
  errorMessage = '';
  statsLoading = true;
  statsErrorMessage = '';
  hasShop = false;
  totalOrders = 0;
  pendingOrders = 0;
  activeShipments = 0;
  completedShipments = 0;
  recentOrders: Order[] = [];
  recentOrdersLoading = true;
  recentOrdersErrorMessage = '';

  ngOnInit(): void {
    this.loadUser();
    this.loadDashboardStats();
  }

  // ==========================================
  // LOAD CURRENT USER
  // ==========================================

  loadUser(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.authService
      .getMe()
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cdr.detectChanges();
        }),
      )
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.user = response.data.user;
          }

          this.cdr.detectChanges();
        },

        error: (error) => {
          console.error('Dashboard API Error:', error);

          if (error.status === 401) {
            this.authService.logout();
            this.router.navigate(['/login']);
            return;
          }

          this.errorMessage =
            error.error?.message ||
            'ไม่สามารถโหลดข้อมูลผู้ใช้ได้';

          this.cdr.detectChanges();
        },
      });
  }

  loadDashboardStats(): void {
    this.statsLoading = true;
    this.statsErrorMessage = '';
    this.hasShop = false;
    this.totalOrders = 0;
    this.pendingOrders = 0;
    this.activeShipments = 0;
    this.completedShipments = 0;
    this.recentOrders = [];
    this.recentOrdersLoading = true;
    this.recentOrdersErrorMessage = '';

    this.ordersService.getMyShops().subscribe({
      next: (response) => {
        if (!response.success) {
          this.setOrdersError(
            response.message || 'ไม่สามารถโหลดข้อมูลร้านค้าได้',
          );
          return;
        }

        const shop = response.data.shops[0];
        if (!shop) {
          this.statsLoading = false;
          this.recentOrdersLoading = false;
          this.cdr.detectChanges();
          return;
        }

        this.hasShop = true;
        this.loadShopStats(shop.id);
      },
      error: (error) => {
        console.error('Dashboard shops API error:', error);
        this.setOrdersError(
          error.error?.message || 'ไม่สามารถโหลดข้อมูลสถิติได้',
        );
      },
    });
  }

  private loadShopStats(shopId: string): void {
    this.ordersService.getOrders(shopId).subscribe({
      next: (ordersResponse) => {
        if (!ordersResponse.success) {
          this.setOrdersError(
            ordersResponse.message || 'ไม่สามารถโหลดคำสั่งซื้อได้',
          );
          return;
        }

        this.recentOrders = ordersResponse.data.orders.slice(0, 5);
        this.recentOrdersLoading = false;
        this.cdr.detectChanges();

        this.sellerDataService.getShopShipments(shopId).subscribe({
          next: (shipmentsResponse) => {
            if (!shipmentsResponse.success) {
              this.setStatsError(
                shipmentsResponse.message ||
                  'ไม่สามารถโหลดข้อมูลการจัดส่งได้',
              );
              return;
            }

            const orders = ordersResponse.data.orders;
            const shipments = shipmentsResponse.data.shipments;
            this.totalOrders = ordersResponse.data.total;
            this.pendingOrders = orders.filter(
              (order) => order.status === 'PENDING',
            ).length;
            this.activeShipments = shipments.filter((shipment) =>
              ['PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'].includes(
                shipment.status,
              ),
            ).length;
            this.completedShipments = shipments.filter(
              (shipment) => shipment.status === 'DELIVERED',
            ).length;
            this.statsLoading = false;
            this.cdr.detectChanges();
          },
          error: (error) => {
            console.error('Dashboard shipments API error:', error);
            this.setStatsError(
              error.error?.message || 'ไม่สามารถโหลดข้อมูลการจัดส่งได้',
            );
          },
        });
      },
      error: (error) => {
        console.error('Dashboard orders API error:', error);
        this.setOrdersError(
          error.error?.message || 'ไม่สามารถโหลดคำสั่งซื้อได้',
        );
      },
    });
  }

  private setStatsError(message: string): void {
    this.statsErrorMessage = message;
    this.statsLoading = false;
    this.cdr.detectChanges();
  }

  private setOrdersError(message: string): void {
    this.recentOrdersErrorMessage = message;
    this.recentOrdersLoading = false;
    this.setStatsError(message);
  }

  formatOrderStatus(status: string): string {
    const labels: Record<string, string> = {
      PENDING: 'รอดำเนินการ',
      CONFIRMED: 'ยืนยันแล้ว',
      PROCESSING: 'กำลังเตรียมสินค้า',
      SHIPPED: 'จัดส่งแล้ว',
      DELIVERED: 'จัดส่งสำเร็จ',
      CANCELLED: 'ยกเลิกแล้ว',
    };

    return labels[status] || status;
  }

  formatCurrency(value: string | number): string {
    return Number(value).toLocaleString('th-TH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  // ==========================================
  // USER INITIALS
  // ==========================================

  get userInitials(): string {
    if (!this.user?.name) return 'S';

    return this.user.name
      .split(' ')
      .filter(Boolean)
      .map((part) => part.charAt(0))
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }

  // ==========================================
  // LOGOUT
  // ==========================================

  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
