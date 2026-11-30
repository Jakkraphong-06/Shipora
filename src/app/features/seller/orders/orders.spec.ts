import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthMeResponse, AuthService } from '../../../core/services/auth.service';
import {
  Order,
  OrdersResponse,
  OrdersService,
  ShopsResponse,
} from '../../../core/services/orders.service';
import { Orders } from './orders';

describe('Orders', () => {
  let component: Orders;
  let fixture: ComponentFixture<Orders>;

  const authResponse: AuthMeResponse = {
    success: true,
    message: '',
    data: {
      user: {
        id: 'user-1',
        name: 'Test User',
        email: 'test@shipora.com',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
    },
  };
  const shopsResponse: ShopsResponse = {
    success: true,
    message: '',
    data: {
      total: 1,
      shops: [{ id: 'shop-1', name: 'Test Shop', role: 'OWNER' }],
    },
  };
  const testOrder: Order = {
    id: 'order-1',
    shopId: 'shop-1',
    customerId: null,
    orderNumber: 'SO-1001',
    status: 'PENDING',
    paymentStatus: 'UNPAID',
    recipientName: 'Test Customer',
    recipientPhone: '0800000000',
    shippingAddress: 'Test address',
    subtotal: '100.00',
    shippingFee: '0.00',
    discount: '0.00',
    total: '100.00',
    note: null,
    source: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    items: [
      {
        id: 'item-1',
        productName: 'Test Product',
        sku: null,
        quantity: 1,
        unitPrice: '100.00',
        lineTotal: '100.00',
      },
    ],
    customer: null,
  };

  async function createComponent(ordersResponse: OrdersResponse) {
    await TestBed.configureTestingModule({
      imports: [Orders],
      providers: [
        {
          provide: AuthService,
          useValue: { getMe: () => of(authResponse), logout: () => undefined },
        },
        {
          provide: OrdersService,
          useValue: {
            getMyShops: () => of(shopsResponse),
            getOrders: () => of(ordersResponse),
          },
        },
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Orders);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  }

  it('should create', async () => {
    await createComponent({
      success: true,
      message: '',
      data: { total: 1, orders: [testOrder] },
    });

    expect(component).toBeTruthy();
  });

  it('displays orders returned by the API', async () => {
    await createComponent({
      success: true,
      message: '',
      data: { total: 1, orders: [testOrder] },
    });

    expect(component.loading).toBe(false);
    expect(component.totalOrders).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('SO-1001');
  });

  it('shows the empty state when the shop has no orders', async () => {
    await createComponent({
      success: true,
      message: '',
      data: { total: 0, orders: [] },
    });

    expect(component.loading).toBe(false);
    expect(fixture.nativeElement.textContent).toContain('ไม่พบคำสั่งซื้อ');
  });
});
