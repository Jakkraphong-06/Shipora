import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';
import { Order, OrdersService } from '../../../core/services/orders.service';
import { SellerDataService } from '../../../core/services/seller-data.service';
import { Dashboard } from './dashboard';

function createOrder(id: string, status: string): Order {
  const number = id.slice(-1);

  return {
    id,
    shopId: 'shop-1',
    customerId: null,
    orderNumber: `DEMO-00${number}`,
    status,
    paymentStatus: 'UNPAID',
    recipientName: `Test Customer ${number}`,
    recipientPhone: '0800000000',
    shippingAddress: 'Test address',
    subtotal: '100.00',
    shippingFee: '0.00',
    discount: '0.00',
    total: '100.00',
    note: null,
    source: 'DEMO',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    items: [],
    customer: null,
  };
}

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            getMe: () =>
              of({
                success: true,
                data: {
                  user: {
                    id: 'user-1',
                    name: 'Test User',
                    email: 'test@shipora.com',
                    createdAt: '',
                    updatedAt: '',
                  },
                },
              }),
            logout: () => {},
          },
        },
        {
          provide: OrdersService,
          useValue: {
            getMyShops: () =>
              of({
                success: true,
                data: { shops: [{ id: 'shop-1', name: 'Test Shop', role: 'OWNER' }] },
              }),
            getOrders: () =>
              of({
                success: true,
                data: {
                  total: 3,
                  orders: [
                    createOrder('order-1', 'PENDING'),
                    createOrder('order-2', 'CONFIRMED'),
                    createOrder('order-3', 'DELIVERED'),
                  ],
                },
              }),
          },
        },
        {
          provide: SellerDataService,
          useValue: {
            getShopShipments: () =>
              of({
                success: true,
                data: {
                  shipments: [
                    { status: 'PICKED_UP' },
                    { status: 'IN_TRANSIT' },
                    { status: 'DELIVERED' },
                    { status: 'FAILED' },
                  ],
                },
              }),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads live counts for orders and shipments', () => {
    expect(component.totalOrders).toBe(3);
    expect(component.pendingOrders).toBe(1);
    expect(component.activeShipments).toBe(2);
    expect(component.completedShipments).toBe(1);
  });

  it('displays the latest orders returned by the orders API', () => {
    expect(component.recentOrders).toHaveLength(3);
    expect(fixture.nativeElement.textContent).toContain('DEMO-001');
    expect(fixture.nativeElement.textContent).toContain('Test Customer 1');
    expect(fixture.nativeElement.textContent).toContain('รอดำเนินการ');
  });
});
