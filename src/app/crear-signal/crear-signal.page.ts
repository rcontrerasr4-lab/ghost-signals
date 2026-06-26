import { Component, OnInit, signal, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonToolbar, IonTitle,
  IonButtons, IonBackButton, IonButton, IonIcon,
  IonItem, IonTextarea, IonChip, IonLabel,
  IonSpinner, IonSelect, IonSelectOption, ToastController } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { cameraOutline, locationOutline, closeCircle } from 'ionicons/icons';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { getStorage, ref, uploadString, getDownloadURL } from 'firebase/storage';
import { SignalService } from '../core/services/signal';
import { Auth } from '../core/services/auth';
import { SIGNAL_CATEGORIES, SignalCategory } from '../core/models/signal-model';

@Component({
  selector: 'app-crear-signal',
  templateUrl: './crear-signal.page.html',
  styleUrls: ['./crear-signal.page.scss'],
  standalone: true,
  imports: [ReactiveFormsModule,
    IonContent, IonHeader, IonToolbar, IonTitle,
    IonButtons, IonBackButton, IonButton, IonIcon,
    IonItem, IonTextarea, IonChip, IonLabel,
    IonSpinner, IonSelect, IonSelectOption],
})
export class CrearSignalPage implements OnInit {

  private fb = inject(FormBuilder);
  private router = inject(Router);
  private signalService = inject(SignalService);
  private authService = inject(Auth);
  private toastCtrl = inject(ToastController);

  form: FormGroup;
  categories = SIGNAL_CATEGORIES;
  selectedCategory = signal<SignalCategory>('otro');
  photoDataUrl = signal<string | null>(null);
  isLoading = signal(false);
  isGettingLocation = signal(true);

  latitude = 0;
  longitude = 0;
  address = signal('Obteniendo ubicación...');

  constructor() {
    addIcons({ cameraOutline, locationOutline, closeCircle });

    this.form = this.fb.group({
      message: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(300)]],
      visibility: ['public', Validators.required],
    });
  }

  ngOnInit() {
    this.captureLocation();
  }

  async captureLocation() {
    this.isGettingLocation.set(true);
    try {
      const position = await this.getPosition();
      this.latitude = position.coords.latitude;
      this.longitude = position.coords.longitude;
      this.address.set(`${this.latitude.toFixed(5)}, ${this.longitude.toFixed(5)}`);
    } catch (error) {
      console.error('Error obteniendo ubicación:', error);
      this.address.set('No se pudo obtener la ubicación');
    } finally {
      this.isGettingLocation.set(false);
    }
  }

  selectCategory(value: SignalCategory) {
    this.selectedCategory.set(value);
  }

  async takePhoto() {
    try {
      const photo = await Camera.getPhoto({
        quality: 70,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Prompt,
        promptLabelHeader: 'Foto de la señal',
        promptLabelPhoto: 'Elegir de galería',
        promptLabelPicture: 'Tomar foto',
      });

      this.photoDataUrl.set(photo.dataUrl ?? null);
    } catch (error) {
      console.log('Cámara cancelada');
    }
  }

  removePhoto() {
    this.photoDataUrl.set(null);
  }

  async submit() {
    if (this.form.invalid) return;

    const user = this.authService.getCurrentUser();
    if (!user) return;

    this.isLoading.set(true);

    try {
      let imageURL = '';

      if (this.photoDataUrl()) {
        imageURL = await this.uploadImage(this.photoDataUrl()!, user.uid);
      }

      await this.signalService.createSignal({
        userId: user.uid,
        userDisplayName: user.displayName ?? 'Usuario',
        userPhotoURL: user.photoURL ?? '',
        message: this.form.value.message,
        imageURL,
        category: this.selectedCategory(),
        visibility: this.form.value.visibility,
        latitude: this.latitude,
        longitude: this.longitude,
        address: this.address(),
      });

      const toast = await this.toastCtrl.create({
        message: '👻 Señal creada correctamente',
        duration: 2000,
        color: 'success',
      });
      await toast.present();

      this.router.navigate(['/tabs/mapa'], { replaceUrl: true });

    } catch (error) {
      console.error('Error creando señal:', error);
      const toast = await this.toastCtrl.create({
        message: 'Error al crear la señal. Inténtalo de nuevo.',
        duration: 2500,
        color: 'danger',
      });
      await toast.present();
    } finally {
      this.isLoading.set(false);
    }
  }

  private async uploadImage(dataUrl: string, userId: string): Promise<string> {
    const storage = getStorage();
    const filename = `signals/${userId}_${Date.now()}.jpg`;
    const storageRef = ref(storage, filename);

    await uploadString(storageRef, dataUrl, 'data_url');
    return await getDownloadURL(storageRef);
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
