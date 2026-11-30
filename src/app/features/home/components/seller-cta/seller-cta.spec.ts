import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SellerCta } from './seller-cta';

describe('SellerCta', () => {
  let component: SellerCta;
  let fixture: ComponentFixture<SellerCta>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SellerCta],
    }).compileComponents();

    fixture = TestBed.createComponent(SellerCta);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
