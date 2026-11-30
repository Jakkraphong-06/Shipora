import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { SellerSidebar } from '../../../shared/components/seller-sidebar/seller-sidebar';
import { SellerDataService } from '../../../core/services/seller-data.service';

@Component({
  selector: 'app-create-shop',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, SellerSidebar],
  templateUrl: './create-shop.html',
  styleUrl: './create-shop.scss',
})
export class CreateShop {
  private sellerData = inject(SellerDataService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  saving = false;
  errorMessage = '';

  profile = {
    name: '',
    description: '',
    phone: '',
    email: '',
    address: '',
  };

  onSubmit(): void {
    const name = this.profile.name.trim();
    if (!name || this.saving) {
      return;
    }

    this.saving = true;
    this.errorMessage = '';

    this.sellerData
      .createShop({
        ...this.profile,
        name,
      })
      .subscribe({
        next: (response) => {
          if (!response.success) {
            this.errorMessage = response.message || 'สร้างร้านค้าไม่สำเร็จ';
            this.saving = false;
            this.cdr.detectChanges();
            return;
          }

          this.router.navigate(['/seller/shop-settings']);
        },
        error: (error) => {
          console.error('Create shop error:', error);
          this.errorMessage =
            error.error?.message || 'สร้างร้านค้าไม่สำเร็จ กรุณาลองอีกครั้ง';
          this.saving = false;
          this.cdr.detectChanges();
        },
      });
  }
}
