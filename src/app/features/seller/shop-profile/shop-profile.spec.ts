import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';
import { SellerDataService } from '../../../core/services/seller-data.service';
import { ShopProfile } from './shop-profile';

describe('ShopProfile', () => {
  let component: ShopProfile;
  let fixture: ComponentFixture<ShopProfile>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShopProfile],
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
              of({
                data: {
                  shops: [
                    {
                      id: 'shop-1',
                      name: 'Test Shop',
                      slug: 'test-shop',
                      description: null,
                      phone: null,
                      email: null,
                      address: null,
                      role: 'OWNER',
                    },
                  ],
                },
              }),
            updateShop: () => of({ data: { shop: {} } }),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ShopProfile);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
