import { ChangeDetectorRef, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { IssueService } from '../../services/issue';
import { LocationMap } from '../../shared/location-map/location-map';
import { Coordinates } from '../../shared/location-map/google-maps';
import { IssueCreateRequest } from '../../models/issue';

@Component({
  selector: 'app-report-issue',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    LocationMap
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
    address: ''
  };

  readonly position = signal<Coordinates | null>(null);
  submitting = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private issueService: IssueService,
    private cdr: ChangeDetectorRef
  ) {
  }

  submit(photoInput: HTMLInputElement): void {
    if (this.submitting) return;

    this.successMessage = '';
    this.errorMessage = '';

    if (
      !this.form.reporterName.trim() ||
      !this.form.title.trim() ||
      !this.form.description.trim() ||
      !this.form.address.trim()
    ) {
      this.errorMessage = 'Molimo popunite sva obavezna polja.';
      return;
    }

    const photo = photoInput.files?.[0];
    if (photo && photo.size > 5 * 1024 * 1024) {
      this.errorMessage = 'Fotografija može imati najviše 5 MB.';
      return;
    }

    this.submitting = true;

    const point = this.position();
    const request = point
      ? { ...this.form, latitude: point.lat, longitude: point.lng }
      : this.form;
    this.issueService.create(request, photo).subscribe({

      next: (response) => {

        console.log('Prijava kreirana:', response);

        this.submitting = false;

        this.successMessage =
          'Prijava je uspješno poslana.';

        photoInput.value = '';
        this.position.set(null);
        this.form = {
          reporterName: '',
          reporterEmail: '',
          title: '',
          description: '',
          address: ''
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