import { Component, OnInit, OnDestroy, signal, inject } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent, IonFab, IonFabButton, IonIcon, IonSpinner, IonText } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { locateOutline, addOutline } from 'ionicons/icons';
import * as L from 'leaflet';
import { SignalService } from '../core/services/signal';
import { Signal } from '../core/models/signal-model';

@Component({
  selector: 'app-mapa',
  templateUrl: './mapa.page.html',
  styleUrls: ['./mapa.page.scss'],
  standalone: true,
  imports: [IonContent, IonFab, IonFabButton, IonIcon, IonSpinner, IonText],
})
export class MapaPage implements OnInit, OnDestroy {

  private signalService = inject(SignalService);
  private router = inject(Router);

  private map!: L.Map;
  private userMarker!: L.CircleMarker;
  private signalMarkers: L.Marker[] = [];

  isLoading = signal(true);
  errorMessage = signal('');
  userLat = signal(0);
  userLng = signal(0);

  constructor() {
    addIcons({ locateOutline, addOutline });
  }

  ngOnInit() {
    this.initMap();
  }

  ngOnDestroy() {
    if (this.map) this.map.remove();
  }

  async initMap() {
    try {
      const position = await this.getPosition();
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;

      this.userLat.set(lat);
      this.userLng.set(lng);

      this.map = L.map('map', {
        center: [lat,lng],
        zoom: 16,
        zoomControl: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(this.map);

      this.userMarker = L.circleMarker([lat, lng], {
        radius: 8,
        fillColor: '#185FA5',
        fillOpacity: 1,
        color: 'white',
        weight: 2,
      }).addTo(this.map);

      L.circle([lat, lng], {
        radius: 150,
        fillColor: '#185FA5',
        fillOpacity: 0.1,
        color: '#185FA5',
        weight: 1,
      }).addTo(this.map);

      this.isLoading.set(false);

      await this.loadSignals();

    } catch (error) {
      console.error('Error:', error);
      this.errorMessage.set('No se pudo obtener la ubicación. Activa el GPS e inténtalo de nuevo.');
      this.isLoading.set(false);

      this.map = L.map('map', {
        center: [41.3851, 2.1734],
        zoom: 14,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(this.map);
    }
  }

  async loadSignals() {
    try {
      const signals = await this.signalService.getAllSignals();
      this.renderSignalMarkers(signals);
    } catch (error) {
      console.error('Error cargando señales:', error);
    }
  }

  renderSignalMarkers(signals: Signal[]) {
    this.signalMarkers.forEach(m => m.remove());
    this.signalMarkers = [];

    const ghostIcon = L.divIcon({
      html: `<div class="ghost-pin">👻</div>`,
      className: '',
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });

    signals.forEach(signal => {
      const marker = L.marker([signal.latitude, signal.longitude], { icon: ghostIcon });

      const distancia = this.signalService.calculateDistance(this.userLat(), this.userLng(), signal.latitude, signal.longitude);
      const distanciaTexto = distancia < 1000 ? `${Math.round(distancia)} m` : `${(distancia / 1000).toFixed(1)} km`;

      marker.bindPopup(`
        <div class="signal-popup">
          <strong>${signal.userDisplayName}</strong>
          <p>${signal.message}</p>
          <span class="category">${signal.category}</span>
          <span class="distance">${distanciaTexto}</span>
        </div>
      `);

      marker.addTo(this.map);
      this.signalMarkers.push(marker);
    });
  }

  async centerOnUser() {
    try {
      const position = await this.getPosition();
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;

      this.userLat.set(lat);
      this.userLng.set(lng);

      this.map.setView([lat, lng], 16);

      if (this.userMarker) {
        this.userMarker.setLatLng([lat, lng]);
      }
    } catch (error) {
      console.error('Error centrando mapa:', error);
    }
  }

  goToCreateSignal() {
    this.router.navigate(['/crear-signal']);
  }

  private getPosition(): Promise<GeolocationPosition> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocalización no soportada'));
        return;
      }
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 10000,
      });
    });
  }
}
