import { Component, OnInit, signal, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IonContent, IonHeader, IonToolbar, IonTitle,
  IonButtons, IonBackButton, IonButton, IonIcon,
  IonSpinner, IonBadge } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { heartOutline, heart, shareOutline, createOutline, trashOutline, locationOutline } from 'ionicons/icons';
import { Share } from '@capacitor/share';
import { AlertController, ToastController } from '@ionic/angular';
import { SignalService } from '../core/services/signal';
import { Auth } from '../core/services/auth';
import { Signal } from '../core/models/signal-model';

@Component({
  selector: 'app-signal-detail',
  templateUrl: './signal-detail.page.html',
  styleUrls: ['./signal-detail.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonToolbar, IonTitle,
    IonButtons, IonBackButton, IonButton, IonIcon,
    IonSpinner, IonBadge]
})
export class SignalDetailPage implements OnInit {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private signalService = inject(SignalService);
  private auth = inject(Auth);
  private alertCtrl = inject(AlertController);
  private toastCtrl = inject(ToastController);

  signal_ = signal<Signal | null>(null);
  isLoading = signal(true);
  isLiking = signal(false);

  constructor() {

    addIcons({
      heartOutline, heart, shareOutline, createOutline, trashOutline, locationOutline
    });
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.loadSignal(id);
  }

  async loadSignal(id: string) {
    this.isLoading.set(true);
    try {
      const data = await this.signalService.getSignalById(id);
      this.signal_.set(data);
    } catch (error) {
      console.error('Error cargando señal:', error);
    } finally {
      this.isLoading.set(false);
    }
  }

  get isOwner(): boolean {
    const user = this.auth.getCurrentUser();
    return user?.uid === this.signal_()?.userId;
  }

  get isLiked(): boolean {
    const user = this.auth.getCurrentUser();
    return this.signal_()?.likedBy.includes(user?.uid ?? '') ?? false;
  }

  async toggleLike() {
    const user = this.auth.getCurrentUser();
    const s = this.signal_();
    if (!user || !s?.id) return;

    this.isLiking.set(true);
    try {
      await this.signalService.toggleLike(s.id, user.uid);
      await this.loadSignal(s.id);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      this.isLiking.set(false);
    }
  }

  async shareSignal() {
    const s = this.signal_();
    if (!s) return;

    try {
      await Share.share({
        title: 'Ghost Signal',
        text: s.message,
        dialogTitle: 'Compartir señal',
      });
    } catch (error) {}
  }

  goToEdit() {
    const s = this.signal_();
    if (s?.id) this.router.navigate(['/editar-signal', s.id]);
  }

  async confirmDelete() {
    const alert = await this.alertCtrl.create({
      header: 'Eliminar señal',
      message: '¿Estás seguro? Esta acción no se puede deshacer.',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => this.deleteSignal(),
        },
      ],
    });
    await alert.present();
  }

  async deleteSignal() {
    const s = this.signal_();
    if (!s?.id) return;

    try {
      await this.signalService.deleteSignal(s.id);
      const toast = await this.toastCtrl.create({
        message: 'Señal eliminada',
        duration: 2000,
        color: 'success',
      });
      await toast.present();
      this.router.navigate(['/tabs/explorar'], { replaceUrl: true});
    } catch (error) {
      console.error('Error eliminando señal:', error)
    }
  }

  getTimeAgo(date: Date): string {
    const now = new Date();
    const diff = Math.floor((now.getTime() - new Date(date).getTime()) / 1000);
    if (diff < 60) return 'ahora';
    if (diff < 3600) return `hace ${Math.floor(diff/60)} min`;
    if (diff < 86400)  return `hace ${Math.floor(diff / 3600)} h`;
    if (diff < 604800) return `hace ${Math.floor(diff / 86400)} d`;
    return new Date(date).toLocaleDateString('es-ES');
  }

  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }
}
