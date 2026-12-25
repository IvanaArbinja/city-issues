import {
  Component,
  ChangeDetectorRef,
  OnInit
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { IssueService } from '../../services/issue';
import { Issue, IssueHistory } from '../../models/issue';

import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  issues: Issue[] = [];
  history: IssueHistory[] = [];

  selectedIssue: Issue | null = null;

  loading = false;
  modalLoading = false;
  updatingIssueId: number | null = null;

  errorMessage = '';
  modalError = '';

  constructor(
    private issueService: IssueService,
    private cdr: ChangeDetectorRef,
    private authService: AuthService
  ) {}

  // =========================
  // AUTHENTICATION
  // =========================

  get loggedInEmail(): string {
    return sessionStorage.getItem('city_issues_email') ?? '';
  }

  get isAdmin(): boolean {
    return this.authService.getRole() === 'ADMIN';
  }

  logout(): void {
    this.authService.logout();
  }

  // =========================
  // INITIALIZATION
  // =========================

  ngOnInit(): void {
    this.loadIssues();
  }

  // =========================
  // LOAD ISSUES
  // =========================

  loadIssues(): void {

    this.loading = true;
    this.errorMessage = '';

    this.issueService.getAll().subscribe({

      next: (data) => {

        this.issues = [...data].sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
        );

        this.loading = false;

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error('Error loading issues:', error);

        this.errorMessage =
          'Došlo je do greške prilikom učitavanja prijava.';

        this.loading = false;

        this.cdr.detectChanges();
      }

    });
  }

  // =========================
  // STATISTICS
  // =========================

  countByStatus(status: string): number {

    return this.issues.filter(
      issue => issue.status === status
    ).length;
  }

  // =========================
  // STATUS HELPERS
  // =========================

  getStatusLabel(status: string): string {

    switch (status) {

      case 'REPORTED':
        return 'Prijavljeno';

      case 'IN_PROGRESS':
        return 'U obradi';

      case 'RESOLVED':
        return 'Riješeno';

      default:
        return status;
    }
  }

  getStatusClass(status: string): string {

    switch (status) {

      case 'REPORTED':
        return 'status-reported';

      case 'IN_PROGRESS':
        return 'status-progress';

      case 'RESOLVED':
        return 'status-resolved';

      default:
        return '';
    }
  }

  // =========================
  // ISSUE DETAILS MODAL
  // =========================

  openIssue(issue: Issue): void {

    this.selectedIssue = issue;

    this.history = [];

    this.modalError = '';

    this.loadHistory(issue.id);
  }

  closeModal(): void {

    this.selectedIssue = null;

    this.history = [];

    this.modalError = '';
  }

  // =========================
  // ISSUE HISTORY
  // =========================

  loadHistory(issueId: number): void {

    this.modalLoading = true;

    this.modalError = '';

    this.issueService.getHistory(issueId).subscribe({

      next: (data) => {

        if (this.selectedIssue?.id !== issueId) {
          return;
        }

        this.history = data;

        this.modalLoading = false;

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error('Error loading history:', error);

        if (this.selectedIssue?.id !== issueId) {
          return;
        }

        this.modalError =
          'Historija prijave trenutno nije dostupna.';

        this.modalLoading = false;

        this.cdr.detectChanges();
      }

    });
  }

  // =========================
  // UPDATE ISSUE STATUS
  // =========================

  updateStatus(issue: Issue, status: string): void {

    if (
      this.updatingIssueId !== null ||
      issue.status === status
    ) {
      return;
    }

    this.updatingIssueId = issue.id;

    this.errorMessage = '';

    this.modalError = '';

    this.issueService.updateStatus(
      issue.id,
      { status: status }
    ).subscribe({

      next: (updatedIssue) => {

        this.issues = this.issues.map(
          existing =>
            existing.id === updatedIssue.id
              ? updatedIssue
              : existing
        );

        if (this.selectedIssue?.id === updatedIssue.id) {

          this.selectedIssue = updatedIssue;

          this.loadHistory(updatedIssue.id);
        }

        this.updatingIssueId = null;

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error('Error updating status:', error);

        const message =
          'Promjena statusa nije uspjela. Pokušajte ponovo.';

        this.errorMessage = message;

        if (this.selectedIssue?.id === issue.id) {
          this.modalError = message;
        }

        this.updatingIssueId = null;

        this.cdr.detectChanges();
      }

    });
  }

}