
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-tracking-search',
  imports: [FormsModule],
  templateUrl: './tracking-search.html',
  styleUrl: './tracking-search.scss',
})
export class TrackingSearch {
  trackingNumber = '';
  errorMessage = '';
  successMessage = '';

  onSearch(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.trackingNumber.trim()) {
      this.errorMessage = 'กรุณากรอกเลขพัสดุก่อนค้นหา';
      return;
    }

    this.successMessage =
      `รับเลขพัสดุ ${this.trackingNumber.trim()} แล้ว (รอเชื่อมต่อระบบค้นหาจริง)`;
  }
}
