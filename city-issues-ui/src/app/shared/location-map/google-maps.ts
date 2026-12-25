export interface Coordinates {
  lat: number;
  lng: number;
}

interface MapPosition {
  toJSON(): Coordinates;
}

interface GoogleMap {
  getCenter(): MapPosition | undefined;
  addListener(event: 'click', callback: (event: { latLng: MapPosition | null }) => void): {
    remove(): void;
  };
}

interface GoogleMaps {
  Map: new (element: HTMLElement, options: {
    center: Coordinates;
    zoom: number;
    mapId: string;
    clickableIcons: boolean;
  }) => GoogleMap;
  marker: {
    AdvancedMarkerElement: new (options: { position: Coordinates; title: string }) => {
      map: GoogleMap | null;
      position: Coordinates;
    };
  };
}

interface MapsWindow extends Window {
  google?: { maps: GoogleMaps };
  cityIssuesMapsReady?: () => void;
}

let loading: Promise<{ maps: GoogleMaps; mapId: string }> | undefined;

export function loadGoogleMaps() {
  loading ??= initialize().catch(error => {
    loading = undefined;
    throw error;
  });
  return loading;
}

async function initialize() {
  let config: { apiKey?: string; mapId?: string };
  try {
    const response = await fetch(new URL('google-maps.local.json', document.baseURI));
    if (!response.ok) throw new Error();
    config = await response.json();
    if (!config.apiKey?.trim()) throw new Error();
  } catch {
    throw new Error('Google mapa trenutno nije podešena.');
  }

  const browser = window as MapsWindow;
  const maps = await new Promise<GoogleMaps>((resolve, reject) => {
    const script = document.createElement('script');
    const fail = () => {
      clearTimeout(timeout);
      delete browser.cityIssuesMapsReady;
      script.remove();
      reject(new Error('Google mapa se trenutno ne može učitati.'));
    };
    const timeout = window.setTimeout(fail, 15000);
    browser.cityIssuesMapsReady = () => {
      const maps = browser.google?.maps;
      if (!maps?.Map || !maps.marker?.AdvancedMarkerElement) {
        fail();
        return;
      }
      clearTimeout(timeout);
      delete browser.cityIssuesMapsReady;
      resolve(maps);
    };

    const url = new URL('https://maps.googleapis.com/maps/api/js');
    url.search = new URLSearchParams({
      key: config.apiKey!.trim(),
      loading: 'async',
      callback: 'cityIssuesMapsReady',
      libraries: 'marker',
      v: 'quarterly'
    }).toString();
    script.src = url.href;
    script.async = true;
    script.onerror = fail;
    document.head.append(script);
  });

  return { maps, mapId: config.mapId?.trim() || 'DEMO_MAP_ID' };
}
