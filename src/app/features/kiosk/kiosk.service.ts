
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface KioskCodeResponse {
  registrationCode: string;
  message: string;
  expiresInMinutes: number;
}

export interface KioskRegistrationRequest {
  registrationCode: string;
  deviceName: string;
  location: string;
}

export interface KioskDeviceResponse {
  deviceId: string;
  deviceName: string;
  status: string;
  deviceCredential: string;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class KioskService {

  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:8080/api/kiosk';

  // Generate code for librarian
  generateRegistrationCode(): Observable<KioskCodeResponse> {
    return this.http.post<KioskCodeResponse>(
      `${this.apiUrl}/registration-code`,
      {}
    );
  }

  // Register laptop using generated code
  registerDevice(
    request: KioskRegistrationRequest
  ): Observable<KioskDeviceResponse> {

    return this.http.post<KioskDeviceResponse>(
      `${this.apiUrl}/register`,
      request
    );
  }
}
