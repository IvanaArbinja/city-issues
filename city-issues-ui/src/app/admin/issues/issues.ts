import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { IssueService } from '../../services/issue';
import { Issue } from '../../models/issue';

@Component({
  selector: 'app-issues',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    FormsModule
  ],
  templateUrl: './issues.html',
  styleUrl: './issues.css'
})
export class Issues implements OnInit {

  issues: Issue[] = [];

  query = '';
  status = '';

  get filteredIssues(): Issue[] {
    const query = this.query.trim().toLocaleLowerCase();
    return this.issues.filter(issue =>
      (!this.status || issue.status === this.status) &&
      [issue.title, issue.address, issue.description, issue.reporterName]
        .some(value => value.toLocaleLowerCase().includes(query))
    );
  }

  loading = true;
  errorMessage = '';

  constructor(
    private issueService: IssueService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadIssues();
  }

  loadIssues(): void {

    this.loading = true;
    this.errorMessage = '';

    this.issueService.getAll().subscribe({

      next: (data) => {

        this.issues = data;

        this.loading = false;

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error(
          'Greška pri učitavanju prijava:',
          error
        );

        this.loading = false;

        this.errorMessage =
          'Nije moguće učitati prijavljene kvarove.';

        this.cdr.detectChanges();
      }
    });
  }

  countByStatus(status: string): number {

    return this.issues.filter(
      issue => issue.status === status
    ).length;
  }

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
}