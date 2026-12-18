
import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';

import { LibrarianKioskComponent } from
  './features/kiosk/librarian-kiosk/librarian-kiosk';

import { KioskRegistrationComponent } from
  './features/kiosk/kiosk-registration/kiosk-registration';

export const routes: Routes = [

  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./features/home/home/home')
        .then(m => m.HomeComponent)
  },

  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login')
        .then(m => m.LoginComponent)
  },

  {
    path: 'students/register',
    loadComponent: () =>
      import('./features/students/student-register/student-register')
        .then(m => m.StudentRegisterComponent)
  },

  {
    path: 'librarian-dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/librarian/librarian-dashboard/librarian-dashboard')
        .then(m => m.LibrarianDashboardComponent)
  },

  {
    path: 'librarian-kiosk',
    canActivate: [authGuard],
    component: LibrarianKioskComponent
  },

  {
    path: 'kiosk-registration',
    component: KioskRegistrationComponent
  },

  {
    path: '**',
    redirectTo: ''
  }

];
