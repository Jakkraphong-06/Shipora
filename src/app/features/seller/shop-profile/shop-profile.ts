import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { SellerSidebar } from '../../../shared/components/seller-sidebar/seller-sidebar';
import {
  SellerDataService,
  ShopProfile as ShopProfileData,
} from '../../../core/services/seller-data.service';

@Component({
  imports: [CommonModule, FormsModule, RouterLink, SellerSidebar],
  selector: 'app-shop-profile',
  standalone: true,
  styleUrl: './shop-profile.scss',
  templateUrl: './shop-profile.html',
})
export class ShopProfile implements OnInit {
  private sellerData = inject(SellerDataService);
  private cdr = inject(ChangeDetectorRef);

  shop: ShopProfileData | null = null;
  profile = {
    name: '',
    description: '',
    phone: '',
    email: '',
    address: '',
  };
  loading = true;
  saving = false;
  errorMessage = '';
  successMessage = '';

  ngOnInit(): void {
    this.sellerData.getMyShops().subscribe({
      next: (response) => {
        this.shop = response.data.shops[0] || null;
        if (this.shop) {
          this.profile = {
            name: this.shop.name,
            description: this.shop.description || '',
            phone: this.shop.phone || '',
            email: this.shop.email || '',
            address: this.shop.address || '',
          };
        } else {
          this.errorMessage = '';
        }

        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Load shop profile error:', error);
        this.errorMessage =
          error.error?.message || 'ไม่สามารถโหลดข้อมูลร้านค้าได้';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  saveProfile(): void {
    if (!this.shop || this.saving || this.shop.role === 'STAFF') {
      return;
    }

    const shop = this.shop;
    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.sellerData.updateShop(shop.id, this.profile).subscribe({
      next: (response) => {
        this.shop = {
          ...response.data.shop,
          role: shop.role,
        };
        this.successMessage = 'บันทึกข้อมูลร้านค้าสำเร็จ';
        this.saving = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Save shop profile error:', error);
        this.errorMessage =
          error.error?.message || 'ไม่สามารถบันทึกข้อมูลร้านค้าได้';
        this.saving = false;
        this.cdr.detectChanges();
      },
    });
  }
}
