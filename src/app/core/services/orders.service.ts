
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// ==========================================
// INTERFACES
// ==========================================

export interface Shop {
  id: string;
  name: string;
  role: string;
}

export interface ShopsResponse {
  success: boolean;
  message: string;
  data: {
    total: number;
    shops: Shop[];
  };
}

export interface OrderItem {
  id: string;
  productName: string;
  sku: string | null;
  quantity: number;
  unitPrice: string | number;
  lineTotal: string | number;
}

export interface Order {
  id: string;
  shopId: string;
  customerId: string | null;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  recipientName: string;
  recipientPhone: string;
  shippingAddress: string;
  subtotal: string | number;
  shippingFee: string | number;
  discount: string | number;
  total: string | number;
  note: string | null;
  source: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
  customer: unknown | null;
}

export interface OrdersResponse {
  success: boolean;
  message: string;
  data: {
    total: number;
    orders: Order[];
  };
}

// ==========================================
// ORDERS SERVICE
// ==========================================

@Injectable({
  providedIn: 'root',
})
export class OrdersService {
  private http = inject(HttpClient);

  private readonly API_URL = 'http://localhost:3000/api';

  // ดึงรายการร้านค้าของผู้ใช้
  getMyShops(): Observable<ShopsResponse> {
    return this.http.get<ShopsResponse>(
      `${this.API_URL}/shops`,
    );
  }

  // ดึงรายการคำสั่งซื้อของร้าน
  getOrders(shopId: string): Observable<OrdersResponse> {
    return this.http.get<OrdersResponse>(
      `${this.API_URL}/shops/${shopId}/orders`,
    );
  }
}
