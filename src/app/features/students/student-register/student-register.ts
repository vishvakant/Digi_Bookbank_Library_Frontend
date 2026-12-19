
import { Component, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  StudentRegistrationService,
  StudentRecord,
  VerifiedStudent
} from '../../../core/services/student-registration.service';

type RegistrationStep =
  | 'mobile'
  | 'email'
  | 'otp'
  | 'details'
  | 'success';

@Component({
  selector: 'app-student-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './student-register.html',
  styleUrl: './student-register.css'
})
export class StudentRegisterComponent implements OnDestroy {

  private fb = inject(FormBuilder);

  private registrationService =
    inject(StudentRegistrationService);

  currentStep: RegistrationStep = 'mobile';

  loading = false;

  errorMessage = '';
  successMessage = '';

  mobileNumber = '';
  emailAddress = '';

  studentRecord: StudentRecord | null = null;
  student: VerifiedStudent | null = null;

  registrationToken: string | null = null;

  selectedPhoto: File | null = null;
  photoPreview: string | null = null;

  // STEP 1: Mobile number form
  mobileForm = this.fb.group({
    mobileNumber: [
      '',
      [
        Validators.required,
        Validators.pattern(/^[6-9]\d{9}$/)
      ]
    ]
  });

  // STEP 2: Email form
  emailForm = this.fb.group({
    email: [
      '',
      [
        Validators.required,
        Validators.email,
        Validators.maxLength(150)
      ]
    ]
  });

  // STEP 3: Email OTP form
  otpForm = this.fb.group({
    otp: [
      '',
      [
        Validators.required,
        Validators.pattern(/^\d{6}$/)
      ]
    ]
  });

  get mobileControl() {
    return this.mobileForm.controls.mobileNumber;
  }

  get emailControl() {
    return this.emailForm.controls.email;
  }

  get otpControl() {
    return this.otpForm.controls.otp;
  }

  // STEP 1: Find student record
  lookupStudent(): void {

    this.clearMessages();

    if (this.mobileForm.invalid) {
      this.mobileForm.markAllAsTouched();

      this.errorMessage =
        'Please enter a valid 10-digit mobile number.';

      return;
    }

    const mobile =
      this.mobileControl.value?.trim() ?? '';

    this.loading = true;

    this.registrationService.lookupStudent(mobile).subscribe({

      next: (record) => {

        this.loading = false;

        this.mobileNumber = mobile;
        this.studentRecord = record;

        this.currentStep = 'email';

        this.successMessage =
          'Student record found successfully.';

      },

      error: (error) => {

        this.loading = false;

        this.errorMessage = error.status === 404
          ? 'Student record not found. Please contact the librarian.'
          : error.error?.message ||
            'Unable to find student record. Please try again.';
      }

    });
  }

  // STEP 2: Send OTP to entered email
  sendEmailOtp(): void {

    this.clearMessages();

    if (this.emailForm.invalid) {
      this.emailForm.markAllAsTouched();

      this.errorMessage =
        'Please enter a valid email address.';

      return;
    }

    const email =
      this.emailControl.value?.trim() ?? '';

    this.loading = true;

    this.registrationService.sendEmailOtp(
      this.mobileNumber,
      email
    ).subscribe({

      next: (response) => {

        this.loading = false;

        this.emailAddress = email;

        this.currentStep = 'otp';

        this.successMessage =
          response.message ||
          'Email verification OTP sent successfully.';

      },

      error: (error) => {

        this.loading = false;

        this.errorMessage =
          error.error?.message ||
          'Unable to send email OTP. Please try again.';
      }

    });
  }

  // STEP 3: Verify email OTP
  verifyEmailOtp(): void {

    this.clearMessages();

    if (this.otpForm.invalid) {
      this.otpForm.markAllAsTouched();

      this.errorMessage =
        'Please enter a valid 6-digit OTP.';

      return;
    }

    const otp = this.otpControl.value ?? '';

    this.loading = true;

    this.registrationService.verifyEmailOtp(
      this.mobileNumber,
      this.emailAddress,
      otp
    ).subscribe({

      next: (response) => {

        this.registrationToken =
          response.registrationToken;

        if (!this.registrationToken) {

          this.loading = false;

          this.errorMessage =
            'Email verification did not return a registration token.';

          return;
        }

        this.loadVerifiedStudent();
      },

      error: (error) => {

        this.loading = false;

        this.errorMessage =
          error.error?.message ||
          'Invalid or expired OTP. Please try again.';
      }

    });
  }

  // STEP 4: Load verified student details
  private loadVerifiedStudent(): void {

    if (!this.registrationToken) {
      this.loading = false;
      return;
    }

    this.registrationService.getVerifiedStudent(
      this.registrationToken
    ).subscribe({

      next: (student) => {

        this.loading = false;

        this.student = student;

        this.currentStep = 'details';

        this.successMessage =
          'Email address verified successfully.';

      },

      error: (error) => {

        this.loading = false;

        this.registrationToken = null;

        this.currentStep = 'email';

        this.errorMessage =
          error.error?.message ||
          'Unable to fetch verified student details.';
      }

    });
  }

  // Resend email OTP
  resendEmailOtp(): void {

    this.otpForm.reset();

    this.sendEmailOtp();
  }

  // Change email address
  changeEmail(): void {

    this.otpForm.reset();

    this.emailForm.patchValue({
      email: this.emailAddress
    });

    this.currentStep = 'email';

    this.clearMessages();
  }

  // Change mobile number
  changeMobileNumber(): void {

    this.registrationToken = null;

    this.studentRecord = null;
    this.student = null;

    this.mobileNumber = '';
    this.emailAddress = '';

    this.mobileForm.reset();
    this.emailForm.reset();
    this.otpForm.reset();

    this.removePhoto();

    this.currentStep = 'mobile';

    this.clearMessages();
  }

  // STEP 5: Select student photo
  onPhotoSelected(event: Event): void {

    const input =
      event.target as HTMLInputElement;

    const file = input.files?.[0];

    this.errorMessage = '';

    if (!file) {
      return;
    }

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {

      this.errorMessage =
        'Please select a JPG, PNG or WEBP image.';

      input.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {

      this.errorMessage =
        'Photo size must not exceed 5 MB.';

      input.value = '';
      return;
    }

    this.removePhoto();

    this.selectedPhoto = file;

    this.photoPreview =
      URL.createObjectURL(file);
  }

  // Remove selected photo
  removePhoto(): void {

    if (this.photoPreview) {
      URL.revokeObjectURL(this.photoPreview);
    }

    this.selectedPhoto = null;
    this.photoPreview = null;
  }

  // STEP 6: Complete registration
  submitRegistration(): void {

    this.clearMessages();

    if (!this.registrationToken || !this.student) {

      this.errorMessage =
        'Please complete email verification first.';

      return;
    }

    if (!this.selectedPhoto) {

      this.errorMessage =
        'Please upload your student photo.';

      return;
    }

    this.loading = true;

    this.registrationService.registerStudent(
      this.registrationToken,
      this.selectedPhoto
    ).subscribe({

      next: (response) => {

        this.loading = false;

        this.successMessage =
          response.message ||
          'Registration completed successfully!';

        this.currentStep = 'success';

        this.registrationToken = null;
        this.student = null;
        this.studentRecord = null;

        this.removePhoto();
      },

      error: (error) => {

        this.loading = false;

        this.errorMessage =
          error.error?.message ||
          'Registration failed. Please try again.';
      }

    });
  }

  private clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }

  ngOnDestroy(): void {

    this.removePhoto();

    this.registrationToken = null;
  }
}
