
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

export interface StudentRecord {
  studentName: string;
  mobileNumber: string;
  department: string;
  studentClass: string;
}

export interface VerifiedStudent extends StudentRecord {
  email: string;
}

export interface ApiMessageResponse {
  message: string;
}

export interface EmailOtpVerificationResponse {
  registrationToken: string;
  message?: string;
}

export interface RegistrationResponse {
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class StudentRegistrationService {

  private readonly http = inject(HttpClient);

  private readonly baseUrl = `${environment.apiUrl}/students`;

  // STEP 1: Lookup student by registered mobile number
  lookupStudent(mobileNumber: string): Observable<StudentRecord> {

    return this.http.post<StudentRecord>(
      `${this.baseUrl}/lookup`,
      {
        mobileNumber: mobileNumber.trim()
      }
    );
  }

  // STEP 2: Send email OTP
  sendEmailOtp(
    mobileNumber: string,
    email: string
  ): Observable<ApiMessageResponse> {

    return this.http.post<ApiMessageResponse>(
      `${this.baseUrl}/send-email-otp`,
      {
        mobileNumber: mobileNumber.trim(),
        email: email.trim()
      }
    );
  }

  // STEP 3: Verify email OTP
  verifyEmailOtp(
    mobileNumber: string,
    email: string,
    otp: string
  ): Observable<EmailOtpVerificationResponse> {

    return this.http.post<EmailOtpVerificationResponse>(
      `${this.baseUrl}/verify-email-otp`,
      {
        mobileNumber: mobileNumber.trim(),
        email: email.trim(),
        otp: otp.trim()
      }
    );
  }

  // STEP 4: Fetch student details using registration token
  getVerifiedStudent(
    registrationToken: string
  ): Observable<VerifiedStudent> {

    const headers = new HttpHeaders({
      Authorization: `Bearer ${registrationToken}`
    });

    return this.http.get<VerifiedStudent>(
      `${this.baseUrl}/verified-details`,
      { headers }
    );
  }

  // STEP 5: Submit student photo and complete registration
  registerStudent(
    registrationToken: string,
    photo: File
  ): Observable<RegistrationResponse> {

    const formData = new FormData();

    formData.append('photo', photo, photo.name);

    const headers = new HttpHeaders({
      Authorization: `Bearer ${registrationToken}`
    });

    return this.http.post<RegistrationResponse>(
      `${this.baseUrl}/register`,
      formData,
      { headers }
    );
  }
}
