
import {
  Component,
  ChangeDetectorRef,
  OnInit,
  inject,
} from '@angular/core';

import { CommonModule } from '@angular/common';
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
  OrdersService,
  Order,
} from '../../../core/services/orders.service';
import { ThemeToggle } from '../../../shared/components/theme-toggle/theme-toggle';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    ThemeToggle,
  ],
  templateUrl: './orders.html',
  styleUrl: './orders.scss',
})
export class Orders implements OnInit {
  private ordersService = inject(OrdersService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  user: AuthUser | null = null;

  orders: Order[] = [];

  loading = true;
  errorMessage = '';

  totalOrders = 0;
  selectedStatus = 'ALL';
  searchTerm = '';

  ngOnInit(): void {
    this.loadUser();
    this.loadOrders();
  }

  // ==========================================
  // USER
  // ==========================================

  loadUser(): void {
    this.authService.getMe().subscribe({
      next: (response) => {
        this.user = response.data.user;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Load user error:', error);

        if (error.status === 401) {
          this.authService.logout();
          this.router.navigate(['/login']);
          return;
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

  // ==========================================
  // LOAD ORDERS
  // ==========================================

  loadOrders(): void {
    this.loading = true;
    this.errorMessage = '';

    this.ordersService
      .getMyShops()
      .subscribe({
        next: (shopResponse) => {
          const shop = shopResponse.data.shops[0];

          if (!shop) {
            this.orders = [];
            this.totalOrders = 0;
            this.loading = false;
            this.cdr.detectChanges();
            return;
          }

          this.ordersService
            .getOrders(shop.id)
            .pipe(
              finalize(() => {
                this.loading = false;
                this.cdr.detectChanges();
              }),
            )
            .subscribe({
              next: (response) => {
                this.orders = response.data.orders;
                this.totalOrders = response.data.total;
              },
              error: (error) => {
                console.error('Load orders error:', error);

                this.errorMessage =
                  error.error?.message ||
                  'ไม่สามารถโหลดรายการคำสั่งซื้อได้';
              },
            });
        },
        error: (error) => {
          console.error('Load shops error:', error);

          this.errorMessage =
            error.error?.message ||
            'ไม่สามารถโหลดข้อมูลร้านค้าได้';

          this.loading = false;
          this.cdr.detectChanges();
        },
      });
  }

  // ==========================================
  // SEARCH & FILTER
  // ==========================================

  get filteredOrders(): Order[] {
    return this.orders.filter((order) => {
      const keyword = this.searchTerm.toLowerCase().trim();

      const matchesSearch =
        !keyword ||
        order.orderNumber.toLowerCase().includes(keyword) ||
        order.recipientName.toLowerCase().includes(keyword) ||
        order.recipientPhone.includes(keyword);

      const matchesStatus =
        this.selectedStatus === 'ALL' ||
        order.status === this.selectedStatus;

      return matchesSearch && matchesStatus;
    });
  }

  setStatus(status: string): void {
    this.selectedStatus = status;
  }

  onSearch(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchTerm = target.value;
  }

  // ==========================================
  // HELPERS
  // ==========================================

  formatStatus(status: string): string {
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

  formatPaymentStatus(status: string): string {
    const labels: Record<string, string> = {
      UNPAID: 'ยังไม่ชำระ',
      PENDING: 'รอตรวจสอบ',
      PAID: 'ชำระแล้ว',
      REFUNDED: 'คืนเงินแล้ว',
    };

    return labels[status] || status;
  }

  formatCurrency(value: string | number): string {
    return Number(value).toLocaleString('th-TH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  getStatusClass(status: string): string {
    const classes: Record<string, string> = {
      PENDING: 'pending',
      CONFIRMED: 'confirmed',
      PROCESSING: 'processing',
      SHIPPED: 'shipped',
      DELIVERED: 'delivered',
      CANCELLED: 'cancelled',
    };

    return classes[status] || 'default';
  }

  trackByOrderId(index: number, order: Order): string {
    return order.id;
  }
}
