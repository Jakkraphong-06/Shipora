import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ShopProfile {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  role?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  note: string | null;
  createdAt: string;
}

export interface Shipment {
  id: string;
  orderId: string;
  carrier: string;
  trackingNumber: string;
  status: string;
  shippedAt: string | null;
  deliveredAt: string | null;
  createdAt: string;
  order: {
    orderNumber: string;
    recipientName: string;
    recipientPhone: string;
    shippingAddress: string;
    customer: {
      email: string | null;
      address: string | null;
    } | null;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

@Injectable({
  providedIn: 'root',
})
export class SellerDataService {
  private http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:3000/api';

  getMyShops(): Observable<ApiResponse<{ shops: ShopProfile[] }>> {
    return this.http.get<ApiResponse<{ shops: ShopProfile[] }>>(
      `${this.API_URL}/shops`,
    );
  }

  createShop(
    profile: Pick<
      ShopProfile,
      'name' | 'description' | 'phone' | 'email' | 'address'
    >,
  ): Observable<ApiResponse<{ shop: ShopProfile }>> {
    return this.http.post<ApiResponse<{ shop: ShopProfile }>>(
      `${this.API_URL}/shops`,
      profile,
    );
  }

  getCustomers(
    shopId: string,
  ): Observable<ApiResponse<{ customers: Customer[] }>> {
    return this.http.get<ApiResponse<{ customers: Customer[] }>>(
      `${this.API_URL}/shops/${shopId}/customers`,
    );
  }

  createCustomer(
    shopId: string,
    customer: Pick<Customer, 'name' | 'phone' | 'email' | 'address' | 'note'>,
  ): Observable<ApiResponse<{ customer: Customer }>> {
    return this.http.post<ApiResponse<{ customer: Customer }>>(
      `${this.API_URL}/shops/${shopId}/customers`,
      customer,
    );
  }

  getShopShipments(
    shopId: string,
  ): Observable<ApiResponse<{ shipments: Shipment[] }>> {
    return this.http.get<ApiResponse<{ shipments: Shipment[] }>>(
      `${this.API_URL}/shops/${shopId}/shipments`,
    );
  }

  createShipment(
    shopId: string,
    orderId: string,
    shipment: Pick<Shipment, 'carrier' | 'trackingNumber'>,
  ): Observable<
    ApiResponse<{
      shipment: Pick<Shipment, 'id' | 'carrier' | 'trackingNumber' | 'status'>;
    }>
  > {
    return this.http.post<
      ApiResponse<{
        shipment: Pick<Shipment, 'id' | 'carrier' | 'trackingNumber' | 'status'>;
      }>
    >(
      `${this.API_URL}/shops/${shopId}/orders/${orderId}/shipments`,
      shipment,
    );
  }

  updateShop(
    shopId: string,
    profile: Pick<
      ShopProfile,
      'name' | 'description' | 'phone' | 'email' | 'address'
    >,
  ): Observable<ApiResponse<{ shop: ShopProfile }>> {
    return this.http.put<ApiResponse<{ shop: ShopProfile }>>(
      `${this.API_URL}/shops/${shopId}`,
      profile,
    );
  }
}
