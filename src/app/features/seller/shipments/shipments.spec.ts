import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';

import { AuthService } from '../../../core/services/auth.service';
import { OrdersService } from '../../../core/services/orders.service';
import {
  SellerDataService,
  Shipment,
} from '../../../core/services/seller-data.service';
import { Shipments } from './shipments';

const demoShipment: Shipment = {
  id: 'shipment-1',
  orderId: 'order-14',
  carrier: 'Flash Express',
  trackingNumber: 'DEMO-TRK-014',
  status: 'IN_TRANSIT',
  shippedAt: '2026-01-01T00:00:00.000Z',
  deliveredAt: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  order: {
    orderNumber: 'DEMO-014',
    recipientName: 'Test Customer',
    recipientPhone: '0800000000',
    shippingAddress: 'Test shipping address',
    customer: {
      email: 'customer@gmail.com',
      address: 'Test customer address',
    },
  },
};

describe('Shipments', () => {
  let component: Shipments;
  let fixture: ComponentFixture<Shipments>;
  let createShipmentMock: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    createShipmentMock = vi.fn(() =>
      of({
        success: true,
        message: 'สร้างข้อมูลการจัดส่งสำเร็จ',
        data: {
          shipment: {
            id: 'shipment-2',
            carrier: 'Test Express',
            trackingNumber: 'TEST-001',
            status: 'PENDING',
          },
        },
      }),
    );

    await TestBed.configureTestingModule({
      imports: [Shipments],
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
                  },
                },
              }),
            logout: () => {},
          },
        },
        {
          provide: SellerDataService,
          useValue: {
            getMyShops: () =>
              of({ success: true, data: { shops: [{ id: 'shop-1' }] } }),
            getShopShipments: () =>
              of({ success: true, data: { shipments: [demoShipment] } }),
            createShipment: createShipmentMock,
          },
        },
        {
          provide: OrdersService,
          useValue: {
            getOrders: () =>
              of({
                success: true,
                data: {
                  total: 2,
                  orders: [
                    {
                      id: 'order-11',
                      orderNumber: 'DEMO-011',
                      status: 'PENDING',
                      recipientName: 'Pending Customer',
                    },
                    {
                      id: 'order-15',
                      orderNumber: 'DEMO-015',
                      status: 'PROCESSING',
                      recipientName: 'Available Customer',
                    },
                  ],
                },
              }),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Shipments);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows tracking and customer contact details', () => {
    expect(component.shipments).toHaveLength(1);
    expect(fixture.nativeElement.textContent).toContain('DEMO-TRK-014');
    expect(fixture.nativeElement.textContent).toContain('customer@gmail.com');
    expect(fixture.nativeElement.textContent).toContain('Test customer address');
  });

  it('creates a shipment for a selected order with trimmed tracking details', () => {
    expect(component.availableOrders).toHaveLength(1);
    expect(component.newShipment.orderId).toBe('order-15');

    component.newShipment.carrier = ' Test Express ';
    component.newShipment.trackingNumber = ' TEST-001 ';

    component.createShipment();

    expect(createShipmentMock).toHaveBeenCalledWith('shop-1', 'order-15', {
      carrier: 'Test Express',
      trackingNumber: 'TEST-001',
    });
    expect(component.successMessage).toBe('สร้างข้อมูลการจัดส่งสำเร็จ');
  });

  it('shows validation feedback when shipping details are blank', () => {
    component.newShipment.carrier = '  ';
    component.newShipment.trackingNumber = '  ';

    component.createShipment();

    expect(createShipmentMock).not.toHaveBeenCalled();
    expect(component.errorMessage).toBe(
      'กรุณาเลือกคำสั่งซื้อและกรอกบริษัทขนส่งกับเลขพัสดุ',
    );
  });
});
