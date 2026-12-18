
import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
<<<<<<< HEAD
import { Router } from '@angular/router';
=======
import { HttpErrorResponse } from '@angular/common/http';

import { StudentUploadService } from '../../../core/services/student-upload.service';
>>>>>>> upstream/main

@Component({
  selector: 'app-librarian-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './librarian-dashboard.html',
  styleUrl: './librarian-dashboard.css'
})
export class LibrarianDashboardComponent {

<<<<<<< HEAD
  private router = inject(Router);
=======
  private studentUploadService = inject(StudentUploadService);
>>>>>>> upstream/main

  currentYear = new Date().getFullYear();

  librarianName = 'Librarian';

  // Navigate to Kiosk Management
  openKioskManagement(): void {
    this.router.navigate(['/librarian-kiosk']);
  }

  // Dashboard Statistics
  stats = [
    {
      title: 'Total Books',
      value: 1250,
      icon: '📚',
      color: 'purple',
      change: 'Available in library'
    },
    {
      title: 'Registered Students',
      value: 485,
      icon: '👨‍🎓',
      color: 'blue',
      change: 'Active members'
    },
    {
      title: 'Books Issued',
      value: 186,
      icon: '📖',
      color: 'green',
      change: 'Currently borrowed'
    },
    {
      title: 'Overdue Books',
      value: 12,
      icon: '⏰',
      color: 'red',
      change: 'Need attention'
    }
  ];

  // Recent Activities
  recentActivities = [
    {
      student: 'Rahul Patil',
      book: 'Java Programming',
      action: 'Issued',
      date: '16 Dec 2026',
      status: 'Issued'
    },
    {
      student: 'Priya Sharma',
      book: 'Database Management',
      action: 'Returned',
      date: '16 Dec 2026',
      status: 'Returned'
    },
    {
      student: 'Amit Deshmukh',
      book: 'Operating System',
      action: 'Issued',
      date: '15 Dec 2026',
      status: 'Issued'
    },
    {
      student: 'Sneha Kulkarni',
      book: 'Python Programming',
      action: 'Returned',
      date: '15 Dec 2026',
      status: 'Returned'
    }
  ];

  // Books Due Soon
  dueBooks = [
    {
      student: 'Akash More',
      book: 'Software Engineering',
      dueDate: '17 Dec 2026',
      daysLeft: '1 day left'
    },
    {
      student: 'Neha Jadhav',
      book: 'Computer Networks',
      dueDate: '18 Dec 2026',
      daysLeft: '2 days left'
    },
    {
      student: 'Rohit Kale',
      book: 'Artificial Intelligence',
      dueDate: '19 Dec 2026',
      daysLeft: '3 days left'
    }
  ];

  // Popular Books
  popularBooks = [
    { name: 'Java Programming', issued: 45 },
    { name: 'Python Programming', issued: 38 },
    { name: 'Database Management', issued: 32 },
    { name: 'Operating System', issued: 27 }
  ];

  // Dashboard Notification
  notification = signal('');

  // Excel Upload States
  selectedFile = signal<File | null>(null);
  fileError = signal('');
  uploadSuccess = signal('');
  uploading = signal(false);

  // Select and Validate Excel File
  onFileSelected(event: Event): void {

    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    this.fileError.set('');
    this.uploadSuccess.set('');
    this.selectedFile.set(null);

    if (!file) {
      return;
    }

    // Allowed file formats
    const allowedExtensions = ['xlsx', 'xls', 'csv'];

    const extension = file.name
      .split('.')
      .pop()
      ?.toLowerCase();

    if (!extension || !allowedExtensions.includes(extension)) {

      this.fileError.set(
        'Invalid file format. Select .xlsx, .xls or .csv.'
      );

      input.value = '';
      return;
    }

    // Empty file validation
    if (file.size === 0) {

      this.fileError.set('The selected file is empty.');
      input.value = '';
      return;
    }

    // Maximum file size: 10 MB
    if (file.size > 10 * 1024 * 1024) {

      this.fileError.set(
        'File size must not exceed 10 MB.'
      );

      input.value = '';
      return;
    }

    this.selectedFile.set(file);
  }

<<<<<<< HEAD
  // Upload Student Excel Sheet
=======
  // Upload Student Excel File to Spring Boot
>>>>>>> upstream/main
  uploadStudentList(): void {

    const file = this.selectedFile();

    if (!file) {
      this.fileError.set('Please select an Excel file first.');
      return;
    }

    if (this.uploading()) {
      return;
    }

    this.fileError.set('');
    this.uploadSuccess.set('');
    this.uploading.set(true);

    this.studentUploadService
      .uploadStudentExcel(file)
      .subscribe({

        next: (response) => {

          this.uploading.set(false);

          // Build accurate import summary
          const summary =
            `${response.message} ` +
            `Total: ${response.totalRecords}, ` +
            `Imported: ${response.importedRecords}, ` +
            `Skipped: ${response.skippedRecords}.`;

          this.uploadSuccess.set(summary);

          // Show first few row errors, if any
          if (response.errors?.length) {

            const errorSummary = response.errors
              .slice(0, 5)
              .join(' | ');

            this.fileError.set(
              `Some records were skipped: ${errorSummary}`
            );
          }

          // Clear selected file after server response
          this.selectedFile.set(null);
          this.resetFileInput();

          this.showNotification(
            `${response.importedRecords} students imported successfully.`
          );
        },

        error: (error: HttpErrorResponse) => {

          this.uploading.set(false);

          let message =
            'Unable to upload student list. Please try again.';

          if (error.status === 0) {

            message =
              'Cannot connect to backend. Check your Spring Boot server and API URL.';

          } else if (error.status === 401) {

            message =
              'Your session has expired. Please login again.';

          } else if (error.status === 403) {

            message =
              'You are not authorized to upload student records.';

          } else if (error.status === 413) {

            message =
              'The uploaded file is too large.';

          } else if (typeof error.error === 'string') {

            message = error.error;

          } else if (error.error?.message) {

            message = error.error.message;

          } else if (error.error?.error) {

            message = error.error.error;
          }

          this.fileError.set(message);
        }

      });
  }

  // Remove Selected File
  removeSelectedFile(): void {

    if (this.uploading()) {
      return;
    }

    this.selectedFile.set(null);
    this.fileError.set('');
    this.uploadSuccess.set('');

    this.resetFileInput();
  }

  // Reset HTML File Input
  private resetFileInput(): void {

    const input = document.getElementById(
      'studentExcel'
    ) as HTMLInputElement | null;

    if (input) {
      input.value = '';
    }
  }

  // Dashboard Notifications
  showNotification(message: string): void {
    this.notification.set(message);
  }

}
