import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize, forkJoin } from 'rxjs';

import { SellerSidebar } from '../../../shared/components/seller-sidebar/seller-sidebar';
import { Order, OrdersService } from '../../../core/services/orders.service';
import {
  SellerDataService,
  Shipment,
} from '../../../core/services/seller-data.service';

@Component({
  imports: [CommonModule, FormsModule, SellerSidebar],
  selector: 'app-shipments',
  standalone: true,
  styleUrl: './shipments.scss',
  templateUrl: './shipments.html',
})
export class Shipments implements OnInit {
  private sellerData = inject(SellerDataService);
  private ordersService = inject(OrdersService);
  private cdr = inject(ChangeDetectorRef);

  shopId = '';
  shipments: Shipment[] = [];
  availableOrders: Order[] = [];
  loading = true;
  saving = false;
  errorMessage = '';
  successMessage = '';
  newShipment = {
    orderId: '',
    carrier: '',
    trackingNumber: '',
  };

  ngOnInit(): void {
    this.loadShipments();
  }

  loadShipments(): void {
    this.loading = true;
    this.errorMessage = '';

    this.sellerData.getMyShops().subscribe({
      next: (response) => {
        if (!response.success) {
          this.errorMessage = response.message || 'ไม่สามารถโหลดข้อมูลร้านค้าได้';
          this.loading = false;
          this.cdr.detectChanges();
          return;
        }

        const shop = response.data.shops[0];
        if (!shop) {
          this.shipments = [];
          this.availableOrders = [];
          this.loading = false;
          this.errorMessage = 'ไม่พบร้านค้าสำหรับบัญชีนี้';
          this.cdr.detectChanges();
          return;
        }

        this.shopId = shop.id;
        forkJoin({
          shipmentResponse: this.sellerData.getShopShipments(shop.id),
          ordersResponse: this.ordersService.getOrders(shop.id),
        })
          .pipe(
            finalize(() => {
              this.loading = false;
              this.cdr.detectChanges();
            }),
          )
          .subscribe({
            next: ({ shipmentResponse, ordersResponse }) => {
              if (!shipmentResponse.success) {
                this.errorMessage =
                  shipmentResponse.message || 'ไม่สามารถโหลดข้อมูลการจัดส่งได้';
                return;
              }

              if (!ordersResponse.success) {
                this.errorMessage =
                  ordersResponse.message || 'ไม่สามารถโหลดคำสั่งซื้อได้';
                return;
              }

              this.shipments = shipmentResponse.data.shipments;
              const shippedOrderIds = new Set(
                this.shipments.map((shipment) => shipment.orderId),
              );
              this.availableOrders = ordersResponse.data.orders.filter(
                (order) =>
                  order.status === 'PROCESSING' &&
                  !shippedOrderIds.has(order.id),
              );

              if (
                !this.availableOrders.some(
                  (order) => order.id === this.newShipment.orderId,
                )
              ) {
                this.newShipment.orderId =
                  this.availableOrders[0]?.id || '';
              }
            },
            error: (error) => {
              console.error('Load shipment data error:', error);
              this.errorMessage =
                error.error?.message ||
                'ไม่สามารถโหลดข้อมูลการจัดส่งได้';
            },
          });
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

  createShipment(): void {
    const carrier = this.newShipment.carrier.trim();
    const trackingNumber = this.newShipment.trackingNumber.trim();
    const orderId = this.newShipment.orderId;

    if (this.saving) {
      return;
    }

    if (!this.shopId) {
      this.errorMessage = 'ไม่พบร้านค้าสำหรับเพิ่มรายการจัดส่ง';
      return;
    }

    if (!orderId || !carrier || !trackingNumber) {
      this.errorMessage = 'กรุณาเลือกคำสั่งซื้อและกรอกบริษัทขนส่งกับเลขพัสดุ';
      return;
    }

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.sellerData
      .createShipment(this.shopId, orderId, { carrier, trackingNumber })
      .pipe(
        finalize(() => {
          this.saving = false;
          this.cdr.detectChanges();
        }),
      )
      .subscribe({
        next: (response) => {
          if (!response.success) {
            this.errorMessage =
              response.message || 'ไม่สามารถเพิ่มข้อมูลการจัดส่งได้';
            return;
          }

          this.successMessage = response.message || 'เพิ่มข้อมูลการจัดส่งสำเร็จ';
          this.newShipment.carrier = '';
          this.newShipment.trackingNumber = '';
          this.loadShipments();
        },
        error: (error) => {
          console.error('Create shipment error:', error);
          this.errorMessage =
            error.error?.message || 'ไม่สามารถเพิ่มข้อมูลการจัดส่งได้';
        },
      });
  }

  formatStatus(status: string): string {
    const labels: Record<string, string> = {
      PENDING: 'รอดำเนินการ',
      PICKED_UP: 'รับพัสดุแล้ว',
      IN_TRANSIT: 'อยู่ระหว่างจัดส่ง',
      OUT_FOR_DELIVERY: 'กำลังนำส่ง',
      DELIVERED: 'จัดส่งสำเร็จ',
      FAILED: 'จัดส่งไม่สำเร็จ',
      RETURNED: 'ส่งคืนแล้ว',
    };

    return labels[status] || status;
  }

  getStatusClass(status: string): string {
    return status.toLowerCase().replace(/_/g, '-');
  }
}
