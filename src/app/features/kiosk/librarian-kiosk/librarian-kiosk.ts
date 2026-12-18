
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { KioskService } from '../kiosk.service';

@Component({
  selector: 'app-librarian-kiosk',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './librarian-kiosk.html',
  styleUrl: './librarian-kiosk.css'
})
export class LibrarianKioskComponent {

  private kioskService = inject(KioskService);
  private router = inject(Router);

  registrationCode = signal('');
  expiresInMinutes = signal(5);

  loading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  generateCode(): void {

    this.loading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');
    this.registrationCode.set('');

    this.kioskService.generateRegistrationCode().subscribe({

      next: (response) => {
        this.registrationCode.set(response.registrationCode);
        this.expiresInMinutes.set(response.expiresInMinutes);
        this.successMessage.set(response.message);
        this.loading.set(false);
      },

      error: (error) => {
        this.loading.set(false);

        this.errorMessage.set(
          error.error?.message ||
          error.error ||
          'Unable to generate registration code. Please try again.'
        );
      }

    });
  }

  goToDashboard(): void {
    this.router.navigate(['/librarian-dashboard']);
  }

  goToKioskRegistration(): void {
    this.router.navigate(['/kiosk-registration']);
  }
}
