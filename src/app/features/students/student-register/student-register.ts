
import {
  Component,
  inject,
  OnDestroy,
  ChangeDetectorRef
} from '@angular/core';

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

  private readonly fb = inject(FormBuilder);

  private readonly registrationService =
    inject(StudentRegistrationService);

  private readonly cdr = inject(ChangeDetectorRef);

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

  // ==========================================
  // STEP 1: MOBILE FORM
  // ==========================================

  mobileForm = this.fb.group({
    mobileNumber: [
      '',
      [
        Validators.required,
        Validators.pattern(/^[6-9]\d{9}$/)
      ]
    ]
  });

  // ==========================================
  // STEP 2: EMAIL FORM
  // ==========================================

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

  // ==========================================
  // STEP 3: OTP FORM
  // ==========================================

  otpForm = this.fb.group({
    otp: [
      '',
      [
        Validators.required,
        Validators.pattern(/^\d{6}$/)
      ]
    ]
  });

  // ==========================================
  // FORM CONTROLS
  // ==========================================

  get mobileControl() {
    return this.mobileForm.controls.mobileNumber;
  }

  get emailControl() {
    return this.emailForm.controls.email;
  }

  get otpControl() {
    return this.otpForm.controls.otp;
  }

  // ==========================================
  // STEP 1: LOOKUP STUDENT
  // ==========================================

  lookupStudent(): void {

    this.clearMessages();

    if (this.loading) {
      return;
    }

    if (this.mobileForm.invalid) {

      this.mobileForm.markAllAsTouched();

      this.errorMessage =
        'Please enter a valid 10-digit Indian mobile number.';

      return;
    }

    const mobile =
      this.mobileControl.value?.trim() ?? '';

    if (!mobile) {
      return;
    }

    this.loading = true;

    this.cdr.detectChanges();

    console.log('Student lookup started:', mobile);

    this.registrationService.lookupStudent(mobile).subscribe({

      next: (record) => {

        console.log('Student lookup response:', record);

        if (!record || !record.studentName) {

          this.loading = false;

          this.errorMessage =
            'Student details could not be retrieved.';

          this.cdr.detectChanges();

          return;
        }

        this.mobileNumber = mobile;

        this.studentRecord = record;

        this.student = null;

        this.registrationToken = null;

        this.currentStep = 'email';

        this.loading = false;

        this.successMessage =
          'Student record found successfully.';

        console.log('Current registration step:', this.currentStep);

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error('Student lookup failed:', error);

        this.loading = false;

        if (error.status === 404) {

          this.errorMessage =
            'Student record not found. Please contact the librarian.';

        } else if (error.status === 0) {

          this.errorMessage =
            'Unable to connect to the server. Please try again.';

        } else {

          this.errorMessage =
            error.error?.message ||
            'Unable to find student record. Please try again.';
        }

        this.cdr.detectChanges();
      }

    });
  }

  // ==========================================
  // STEP 2: SEND EMAIL OTP
  // ==========================================

  sendEmailOtp(): void {

    this.clearMessages();

    if (this.loading) {
      return;
    }

    if (!this.studentRecord || !this.mobileNumber) {

      this.errorMessage =
        'Please verify your mobile number first.';

      this.currentStep = 'mobile';

      this.cdr.detectChanges();

      return;
    }

    if (this.emailForm.invalid) {

      this.emailForm.markAllAsTouched();

      this.errorMessage =
        'Please enter a valid email address.';

      return;
    }

    const email =
      this.emailControl.value?.trim() ?? '';

    if (!email) {
      return;
    }

    this.loading = true;

    this.cdr.detectChanges();

    this.registrationService.sendEmailOtp(
      this.mobileNumber,
      email
    ).subscribe({

      next: (response) => {

        this.loading = false;

        this.emailAddress = email;

        this.otpForm.reset();

        this.currentStep = 'otp';

        this.successMessage =
          response?.message ||
          'Email verification OTP sent successfully.';

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error('Send email OTP failed:', error);

        this.loading = false;

        this.errorMessage =
          error.error?.message ||
          'Unable to send email OTP. Please try again.';

        this.cdr.detectChanges();
      }

    });
  }

  // ==========================================
  // STEP 3: VERIFY EMAIL OTP
  // ==========================================

  verifyEmailOtp(): void {

    this.clearMessages();

    if (this.loading) {
      return;
    }

    if (this.otpForm.invalid) {

      this.otpForm.markAllAsTouched();

      this.errorMessage =
        'Please enter a valid six-digit OTP.';

      return;
    }

    const otp =
      this.otpControl.value?.trim() ?? '';

    this.loading = true;

    this.cdr.detectChanges();

    this.registrationService.verifyEmailOtp(
      this.mobileNumber,
      this.emailAddress,
      otp
    ).subscribe({

      next: (response) => {

        if (!response?.registrationToken) {

          this.loading = false;

          this.errorMessage =
            'Email verification did not return a registration token.';

          this.cdr.detectChanges();

          return;
        }

        this.registrationToken =
          response.registrationToken;

        this.loadVerifiedStudent();
      },

      error: (error) => {

        console.error('OTP verification failed:', error);

        this.loading = false;

        this.errorMessage =
          error.error?.message ||
          'Invalid or expired OTP. Please try again.';

        this.cdr.detectChanges();
      }

    });
  }

  // ==========================================
  // STEP 4: LOAD VERIFIED STUDENT DETAILS
  // ==========================================

  private loadVerifiedStudent(): void {

    if (!this.registrationToken) {

      this.loading = false;

      this.errorMessage =
        'Registration token is missing. Please verify your email again.';

      this.cdr.detectChanges();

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

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error('Verified student details failed:', error);

        this.loading = false;

        this.registrationToken = null;

        this.student = null;

        this.currentStep = 'email';

        this.errorMessage =
          error.error?.message ||
          'Unable to fetch verified student details. Please verify your email again.';

        this.cdr.detectChanges();
      }

    });
  }

  // ==========================================
  // RESEND EMAIL OTP
  // ==========================================

  resendEmailOtp(): void {

    if (this.loading) {
      return;
    }

    this.otpForm.reset();

    this.sendEmailOtp();
  }

  // ==========================================
  // CHANGE EMAIL
  // ==========================================

  changeEmail(): void {

    if (this.loading) {
      return;
    }

    this.otpForm.reset();

    this.emailForm.patchValue({
      email: this.emailAddress
    });

    this.currentStep = 'email';

    this.clearMessages();

    this.cdr.detectChanges();
  }

  // ==========================================
  // CHANGE MOBILE NUMBER
  // ==========================================

  changeMobileNumber(): void {

    if (this.loading) {
      return;
    }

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

    this.cdr.detectChanges();
  }

  // ==========================================
  // STEP 5: PHOTO SELECTION
  // ==========================================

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

      this.cdr.detectChanges();

      return;
    }

    if (file.size > 5 * 1024 * 1024) {

      this.errorMessage =
        'Photo size must not exceed 5 MB.';

      input.value = '';

      this.cdr.detectChanges();

      return;
    }

    this.removePhoto();

    this.selectedPhoto = file;

    this.photoPreview =
      URL.createObjectURL(file);

    this.cdr.detectChanges();
  }

  // ==========================================
  // REMOVE PHOTO
  // ==========================================

  removePhoto(): void {

    if (this.photoPreview) {

      URL.revokeObjectURL(this.photoPreview);
    }

    this.selectedPhoto = null;

    this.photoPreview = null;
  }

  // ==========================================
  // STEP 6: COMPLETE REGISTRATION
  // ==========================================

  submitRegistration(): void {

    this.clearMessages();

    if (this.loading) {
      return;
    }

    if (!this.registrationToken || !this.student) {

      this.errorMessage =
        'Please complete email verification first.';

      return;
    }

    if (!this.selectedPhoto) {

      this.errorMessage =
        'Please upload your student photograph.';

      return;
    }

    this.loading = true;

    this.cdr.detectChanges();

    this.registrationService.registerStudent(
      this.registrationToken,
      this.selectedPhoto
    ).subscribe({

      next: (response) => {

        this.loading = false;

        this.successMessage =
          response?.message ||
          'Registration completed successfully!';

        this.currentStep = 'success';

        this.registrationToken = null;

        this.student = null;

        this.studentRecord = null;

        this.removePhoto();

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error('Student registration failed:', error);

        this.loading = false;

        this.errorMessage =
          error.error?.message ||
          'Registration failed. Please try again.';

        this.cdr.detectChanges();
      }

    });
  }

  // ==========================================
  // CLEAR MESSAGES
  // ==========================================

  private clearMessages(): void {

    this.errorMessage = '';

    this.successMessage = '';
  }

  // ==========================================
  // COMPONENT DESTROY
  // ==========================================

  ngOnDestroy(): void {

    this.removePhoto();

    this.registrationToken = null;
  }
}
