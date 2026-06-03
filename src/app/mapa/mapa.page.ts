import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonFab, IonFabButton, IonIcon, IonSpinner, IonText } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { locateOutline, addOutline } from 'ionicons/icons';
import { Geolocation } from '@capacitor/geolocation';
import * as L from 'leaflet';

@Component({
  selector: 'app-mapa',
  templateUrl: './mapa.page.html',
  styleUrls: ['./mapa.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, IonFab, IonFabButton, IonIcon, IonSpinner, IonText, CommonModule, FormsModule]
})
export class MapaPage implements OnInit, OnDestroy {

  private map!: L.Map;
  private userMarker!: L.CircleMarker;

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
    if (this.map) {
      this.map.remove();
    }
  }

  async initMap() {
    try {
      await Geolocation.requestPermissions();
      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
      });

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
        fillOpacity: 0.1,
        color: '#185FA5',
        weight: 1,
      }).addTo(this.map);

      L.circle([lat, lng], {
        radius: 150,
        fillColor: '#185FA5',
        fillOpacity: 0.01,
        color: '#185FA5',
        weight: 1,
      }).addTo(this.map);

      this.isLoading.set(false);

    } catch (error) {
      console.error('Error al obtener la ubicación:', error);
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

  async centerOnUser() {
    try {
      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
      });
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
    console.log('Crear señal en:', this.userLat(), this.userLng());
  }
}
