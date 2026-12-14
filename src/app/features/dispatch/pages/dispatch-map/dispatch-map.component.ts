import {AfterViewInit,Component,computed,effect,ElementRef,inject,input,OnDestroy,output,signal,viewChild
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import * as L from 'leaflet';
import { environment } from '../../../../environments/environment';
import {
  DetailDispatchResponse,
  DispatchRequest,
  TimeLineResponse
} from '../../models/dispatch.interface';
import { SmallDatePipe } from '../../../../core/pipes/small-date.pipe';
import { DetailDispatchService } from '../../services/detail-dispatch.service';
import { LocationCoordItem } from '../../models/location.interface';

@Component({
  selector: 'app-dispatch-map',
  imports: [SmallDatePipe],
  templateUrl: './dispatch-map.component.html',
  styleUrl: './dispatch-map.component.css'
})
export class DispatchMapComponent implements AfterViewInit, OnDestroy {
  private readonly http = inject(HttpClient);
  private readonly dispatchService = inject(DetailDispatchService);
  private readonly mapContainer = viewChild<ElementRef<HTMLDivElement>>('mapCanvas');

  dispatch = input.required<DetailDispatchResponse>();
  back = output<void>();

  readonly locationsResource = rxResource<LocationCoordItem[], void>({
    stream: () => this.http.get<LocationCoordItem[]>(`${environment.apiUrl}/locations/active`)
  });

  readonly timelineResource = rxResource<TimeLineResponse, number>({
    params: () => this.dispatch().id,
    stream: ({ params: dispatchId }) => {
      const request: DispatchRequest = { dispatchId };
      return this.dispatchService.getTimeLine(request);
    }
  });

  nowMs = signal<number>(Date.now());
  private map: L.Map | null = null;
  private truckMarker: L.Marker | null = null;
  private routeLine: L.Polyline | null = null;
  private originMarker: L.CircleMarker | null = null;
  private destMarker: L.CircleMarker | null = null;
  private tickInterval: ReturnType<typeof setInterval> | null = null;

  readonly coords = computed<{ origin: [number, number]; destination: [number, number] }>(() => {
    const disp = this.dispatch();
    const list = this.locationsResource.value() ?? [];

    const foundOrigin = list.find(
      item =>
        item.name.toLowerCase() === disp.origin.toLowerCase() &&
        typeof item.latitude === 'number' &&
        typeof item.longitude === 'number'
    );

    const foundDest = list.find(
      item =>
        item.name.toLowerCase() === disp.destination.toLowerCase() &&
        typeof item.latitude === 'number' &&
        typeof item.longitude === 'number'
    );

    const originLatLng: [number, number] = foundOrigin
      ? [foundOrigin.latitude!, foundOrigin.longitude!]
      : [-12.0254, -77.0321];

    const destLatLng: [number, number] = foundDest
      ? [foundDest.latitude!, foundDest.longitude!]
      : [-12.1211, -77.0297];

    return { origin: originLatLng, destination: destLatLng };
  });

  readonly progress = computed<number>(() => {
    const disp = this.dispatch();
    const departureMs = Date.parse(disp.departureDate);
    const arrivalMs = Date.parse(disp.estimatedArrivalDate);
    const current = this.nowMs();

    if (Number.isNaN(departureMs) || Number.isNaN(arrivalMs)) {
      return 1;
    }
    if (arrivalMs <= departureMs || current >= arrivalMs) {
      return 1;
    }
    if (current <= departureMs) {
      return 0;
    }

    return Math.min(1, Math.max(0, (current - departureMs) / (arrivalMs - departureMs)));
  });

  readonly hasArrived = computed<boolean>(() => {
    const disp = this.dispatch();
    const departureMs = Date.parse(disp.departureDate);
    const arrivalMs = Date.parse(disp.estimatedArrivalDate);

    if (!Number.isNaN(departureMs) && !Number.isNaN(arrivalMs) && departureMs === arrivalMs) {
      return true;
    }

    return this.progress() >= 1;
  });

  readonly progressPercent = computed<number>(() => Math.round(this.progress() * 100));

  constructor() {
    this.tickInterval = setInterval(() => {
      this.nowMs.set(Date.now());
    }, 1000);

    effect(() => {
      const p = this.progress();
      const { origin, destination } = this.coords();
      this.updateMapElements(origin, destination, p);
    });

    effect(() => {
      this.dispatch().id;
      this.timelineResource.reload();
    });
  }

  ngAfterViewInit(): void {
    this.initMap();
    const { origin, destination } = this.coords();
    this.updateMapElements(origin, destination, this.progress());
  }

  private initMap(): void {
    const container = this.mapContainer()?.nativeElement;
    if (!container || this.map) {
      return;
    }

    const { origin, destination } = this.coords();
    this.map = L.map(container, {
      center: origin,
      zoom: 12
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);

    this.routeLine = L.polyline([origin, destination], {
      color: '#263A35',
      weight: 4,
      dashArray: '8, 8'
    }).addTo(this.map);

    this.originMarker = L.circleMarker(origin, {
      radius: 7,
      color: '#263A35',
      fillColor: '#6C8177',
      fillOpacity: 1
    })
      .addTo(this.map)
      .bindPopup(`Origen: ${this.dispatch().origin}`);

    this.destMarker = L.circleMarker(destination, {
      radius: 7,
      color: '#96542b',
      fillColor: '#B36A3C',
      fillOpacity: 1
    })
      .addTo(this.map)
      .bindPopup(`Destino: ${this.dispatch().destination}`);

    const truckIcon = L.divIcon({
      className: 'truck-marker-icon',
      html: `<div class="truck-badge"><span class="material-symbols-outlined">local_shipping</span></div>`,
      iconSize: [38, 38],
      iconAnchor: [19, 19]
    });

    this.truckMarker = L.marker(origin, { icon: truckIcon }).addTo(this.map);
    this.map.fitBounds(L.latLngBounds([origin, destination]).pad(0.25));
  }

  private updateMapElements(
    origin: [number, number],
    destination: [number, number],
    t: number
  ): void {
    if (!this.map) {
      return;
    }

    this.routeLine?.setLatLngs([origin, destination]);
    this.originMarker?.setLatLng(origin).setPopupContent(`Origen: ${this.dispatch().origin}`);
    this.destMarker?.setLatLng(destination).setPopupContent(`Destino: ${this.dispatch().destination}`);

    const currentLat = origin[0] + (destination[0] - origin[0]) * t;
    const currentLng = origin[1] + (destination[1] - origin[1]) * t;
    this.truckMarker?.setLatLng([currentLat, currentLng]);
  }

  ngOnDestroy(): void {
    if (this.tickInterval) {
      clearInterval(this.tickInterval);
      this.tickInterval = null;
    }
    this.map?.remove();
    this.map = null;
  }
}
