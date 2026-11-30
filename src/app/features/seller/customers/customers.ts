import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { SellerSidebar } from '../../../shared/components/seller-sidebar/seller-sidebar';
import {
  Customer,
  SellerDataService,
} from '../../../core/services/seller-data.service';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, FormsModule, SellerSidebar],
  templateUrl: './customers.html',
  styleUrl: './customers.scss',
})
export class Customers implements OnInit {
  private sellerData = inject(SellerDataService);
  private cdr = inject(ChangeDetectorRef);

  shopId = '';
  customers: Customer[] = [];
  loading = true;
  saving = false;
  searchTerm = '';
  errorMessage = '';
  successMessage = '';

  newCustomer = {
    name: '',
    phone: '',
    email: '',
    address: '',
    note: '',
  };

  ngOnInit(): void {
    this.sellerData.getMyShops().subscribe({
      next: (response) => {
        const shop = response.data.shops[0];
        if (!shop) {
          this.loading = false;
          this.errorMessage = 'ไม่พบร้านค้าสำหรับบัญชีนี้';
          this.cdr.detectChanges();
          return;
        }

        this.shopId = shop.id;
        this.loadCustomers();
      },
      error: (error) => {
        console.error('Load shops error:', error);
        this.errorMessage =
          error.error?.message || 'ไม่สามารถโหลดข้อมูลร้านค้าได้';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  get filteredCustomers(): Customer[] {
    const keyword = this.searchTerm.trim().toLowerCase();
    if (!keyword) {
      return this.customers;
    }

    return this.customers.filter((customer) =>
      [customer.name, customer.phone, customer.email]
        .some((value) => value?.toLowerCase().includes(keyword)),
    );
  }

  loadCustomers(): void {
    this.loading = true;
    this.sellerData.getCustomers(this.shopId).subscribe({
      next: (response) => {
        this.customers = response.data.customers;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Load customers error:', error);
        this.errorMessage =
          error.error?.message || 'ไม่สามารถโหลดข้อมูลลูกค้าได้';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  createCustomer(): void {
    const name = this.newCustomer.name.trim();
    if (!name || !this.shopId) {
      return;
    }

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.sellerData
      .createCustomer(this.shopId, {
        ...this.newCustomer,
        name,
      })
      .subscribe({
        next: (response) => {
          this.customers = [response.data.customer, ...this.customers];
          this.newCustomer = {
            name: '',
            phone: '',
            email: '',
            address: '',
            note: '',
          };
          this.successMessage = 'เพิ่มข้อมูลลูกค้าสำเร็จ';
          this.saving = false;
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Create customer error:', error);
          this.errorMessage =
            error.error?.message || 'ไม่สามารถเพิ่มข้อมูลลูกค้าได้';
          this.saving = false;
          this.cdr.detectChanges();
        },
      });
  }
}
