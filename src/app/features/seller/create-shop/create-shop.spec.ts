import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';

import { AuthService } from '../../../core/services/auth.service';
import { SellerDataService } from '../../../core/services/seller-data.service';
import { CreateShop } from './create-shop';

describe('CreateShop', () => {
  let component: CreateShop;
  let fixture: ComponentFixture<CreateShop>;
  let createShop: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    createShop = vi.fn().mockReturnValue(
      of({
        success: true,
        message: 'Created',
        data: {
          shop: {
            id: 'shop-1',
            name: 'Test Store',
            slug: 'test-store',
            description: null,
            phone: null,
            email: null,
            address: null,
          },
        },
      }),
    );

    await TestBed.configureTestingModule({
      imports: [CreateShop],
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
          provide: SellerDataService,
          useValue: { createShop },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateShop);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('does not submit without a shop name', () => {
    component.onSubmit();

    expect(createShop).not.toHaveBeenCalled();
  });

  it('creates a shop and opens its settings', async () => {
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    component.profile.name = ' Test Store ';

    component.onSubmit();
    await fixture.whenStable();

    expect(createShop).toHaveBeenCalledWith({
      name: 'Test Store',
      description: '',
      phone: '',
      email: '',
      address: '',
    });
    expect(navigate).toHaveBeenCalledWith(['/seller/shop-settings']);
  });
});
