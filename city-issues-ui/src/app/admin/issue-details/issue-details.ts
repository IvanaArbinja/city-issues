import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Issue, IssueHistory } from '../../models/issue';
import { LocationMap } from '../../shared/location-map/location-map';
import { IssueService } from '../../services/issue';

@Component({
  imports: [DatePipe, FormsModule, RouterLink, LocationMap],
  selector: 'app-issue-details',
  styleUrl: './issue-details.css',
  templateUrl: './issue-details.html'
})
export class IssueDetails {
  private readonly service = inject(IssueService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));

  readonly labels: Record<string, string> = {
    REPORTED: 'Prijavljeno',
    IN_PROGRESS: 'U obradi',
    RESOLVED: 'Riješeno'
  };
  readonly statuses = Object.keys(this.labels);
  readonly issue = signal<Issue | null>(null);
  readonly history = signal<IssueHistory[] | null>(null);
  readonly photo = signal('');
  readonly error = signal('');
  readonly historyError = signal('');
  readonly photoError = signal('');
  readonly saving = signal(false);
  status = '';

  constructor() {
    this.destroyRef.onDestroy(() => URL.revokeObjectURL(this.photo()));
    if (!Number.isSafeInteger(this.id) || this.id < 1) {
      this.error.set('Prijava nije pronađena.');
      return;
    }

    this.service.getById(this.id).pipe(takeUntilDestroyed()).subscribe({
      next: issue => {
        this.status = issue.status;
        this.issue.set(issue);
        this.loadHistory();
        this.service.getPhoto(this.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
          next: photo => this.photo.set(URL.createObjectURL(photo)),
          error: error => {
            if (error.status !== 404) this.photoError.set('Fotografija nije dostupna.');
          }
        });
      },
      error: error => this.error.set(error.status === 404
        ? 'Prijava nije pronađena.'
        : 'Prijava se trenutno ne može učitati.')
    });
  }

  mapsUrl(issue: Issue): string {
    const query = issue.latitude != null && issue.longitude != null
      ? `${issue.latitude},${issue.longitude}`
      : issue.address;
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query);
  }

  save(): void {
    if (this.saving() || this.status === this.issue()?.status) return;

    this.saving.set(true);
    this.error.set('');
    this.service.updateStatus(this.id, { status: this.status })
      .pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: issue => {
          this.issue.set(issue);
          this.saving.set(false);
          this.loadHistory();
        },
        error: () => {
          this.error.set('Promjena statusa nije uspjela. Pokušajte ponovo.');
          this.saving.set(false);
        }
      });
  }

  private loadHistory(): void {
    this.historyError.set('');
    this.history.set(null);
    this.service.getHistory(this.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: history => this.history.set(history),
      error: () => this.historyError.set('Historija statusa trenutno nije dostupna.')
    });
  }
}
