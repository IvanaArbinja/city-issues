import { Component, DestroyRef, ElementRef, effect, inject, input, output, signal, viewChild } from '@angular/core';
import { Coordinates, loadGoogleMaps } from './google-maps';

@Component({
  selector: 'app-location-map',
  templateUrl: './location-map.html',
  styleUrl: './location-map.css'
})
export class LocationMap {
  readonly position = input<Coordinates | null>(null);
  readonly editable = input(false);
  readonly disabled = input(false);
  readonly positionChange = output<Coordinates | null>();

  readonly state = signal<'idle' | 'loading' | 'ready' | 'error'>('idle');
  readonly error = signal('');
  private readonly surface = viewChild.required<ElementRef<HTMLElement>>('surface');
  private readonly destroyRef = inject(DestroyRef);
  private readonly marker = signal<ReturnType<typeof this.createMarker> | null>(null);
  private readonly map = signal<InstanceType<Awaited<ReturnType<typeof loadGoogleMaps>>['maps']['Map']> | null>(null);

  constructor() {
    effect(() => {
      const marker = this.marker();
      const position = this.position();
      if (!marker) return;
      if (position) marker.position = position;
      marker.map = position ? this.map() : null;
    });

    this.destroyRef.onDestroy(() => {
      const marker = this.marker();
      if (marker) marker.map = null;
    });
  }

  async open(): Promise<void> {
    if (this.state() === 'loading' || this.state() === 'ready') return;
    this.state.set('loading');
    this.error.set('');

    try {
      const { maps, mapId } = await loadGoogleMaps();
      if (this.destroyRef.destroyed) return;

      const position = this.position();
      const center = position ?? { lat: 43.8200, lng: 18.3600 };
      const map = new maps.Map(this.surface().nativeElement, {
        center,
        zoom: position ? 16 : 14,
        mapId,
        clickableIcons: false
      });
      this.map.set(map);
      this.marker.set(this.createMarker(maps, center));
      const listener = map.addListener('click', event => {
        if (event.latLng) this.select(event.latLng.toJSON());
      });
      this.destroyRef.onDestroy(() => listener.remove());
      this.state.set('ready');
    } catch (error) {
      if (this.destroyRef.destroyed) return;
      this.error.set(error instanceof Error ? error.message : 'Google mapa nije dostupna.');
      this.state.set('error');
    }
  }

  selectCenter(): void {
    const center = this.map()?.getCenter();
    if (center) this.select(center.toJSON());
  }

  private select(position: Coordinates): void {
    if (!this.editable() || this.disabled()) return;
    this.positionChange.emit({
      lat: Number(position.lat.toFixed(7)),
      lng: Number(position.lng.toFixed(7))
    });
  }

  private createMarker(maps: Awaited<ReturnType<typeof loadGoogleMaps>>['maps'], position: Coordinates) {
    return new maps.marker.AdvancedMarkerElement({ position, title: 'Lokacija prijave' });
  }
}
