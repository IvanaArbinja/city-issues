import { ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { IssueService } from '../../services/issue';
import { IssueCreateRequest } from '../../models/issue';

@Component({
  selector: 'app-report-issue',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink
  ],
  templateUrl: './report-issue.html',
  styleUrl: './report-issue.css'
})
export class ReportIssue {

  form: IssueCreateRequest = {
    reporterName: '',
    reporterEmail: '',
    title: '',
    description: '',
    address: '',
    latitude: 43.8200,
    longitude: 18.3600
  };

  submitting = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private issueService: IssueService,
    private cdr: ChangeDetectorRef
  ) {
  }

  submit(): void {

    this.successMessage = '';
    this.errorMessage = '';

    if (
      !this.form.reporterName ||
      !this.form.title ||
      !this.form.description ||
      !this.form.address
    ) {
      this.errorMessage = 'Molimo popunite sva obavezna polja.';
      return;
    }

    this.submitting = true;

    this.issueService.create(this.form).subscribe({

      next: (response) => {

        console.log('Prijava kreirana:', response);

        this.submitting = false;

        this.successMessage =
          'Prijava je uspješno poslana.';

        this.form = {
          reporterName: '',
          reporterEmail: '',
          title: '',
          description: '',
          address: '',
          latitude: 43.8200,
          longitude: 18.3600
        };

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error(
          'Greška prilikom slanja prijave:',
          error
        );

        this.submitting = false;

        this.errorMessage =
          'Došlo je do greške prilikom slanja prijave.';

        this.cdr.detectChanges();
      }
    });
  }
}