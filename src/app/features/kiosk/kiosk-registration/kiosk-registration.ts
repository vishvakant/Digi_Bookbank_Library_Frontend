
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { KioskService } from '../kiosk.service';

@Component({
  selector: 'app-kiosk-registration',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './kiosk-registration.html',
  styleUrl: './kiosk-registration.css'
})
export class KioskRegistrationComponent {

  private kioskService = inject(KioskService);

  registrationCode = '';
  deviceName = '';
  location = '';

  loading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  registeredDevice = signal<any>(null);

  registerDevice(): void {

    this.errorMessage.set('');
    this.successMessage.set('');
    this.registeredDevice.set(null);

    if (
      !this.registrationCode.trim() ||
      !this.deviceName.trim() ||
      !this.location.trim()
    ) {
      this.errorMessage.set('Please fill in all fields.');
      return;
    }

    if (!/^\d{8}$/.test(this.registrationCode.trim())) {
      this.errorMessage.set('Please enter a valid 8-digit code.');
      return;
    }

    this.loading.set(true);

    this.kioskService.registerDevice({

      registrationCode: this.registrationCode.trim(),
      deviceName: this.deviceName.trim(),
      location: this.location.trim()

    }).subscribe({

      next: (response) => {

        this.loading.set(false);
        this.registeredDevice.set(response);
        this.successMessage.set(response.message);

        this.registrationCode = '';

      },

      error: (error) => {

        this.loading.set(false);

        this.errorMessage.set(
          error.error?.message ||
          error.error ||
          'Registration failed. Check the code and try again.'
        );

      }

    });
  }
}
