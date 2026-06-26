import { Component, OnInit, signal, inject } from '@angular/core';
import { IonContent, IonHeader, IonToolbar, IonTitle,
  IonSearchbar, IonChip, IonLabel, IonList,
  IonItem, IonAvatar, IonBadge, IonSpinner,
  IonRefresher, IonRefresherContent } from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { SignalService } from '../core/services/signal';
import { Signal, SIGNAL_CATEGORIES } from '../core/models/signal-model';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-explorar',
  templateUrl: './explorar.page.html',
  styleUrls: ['./explorar.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonToolbar, IonTitle,
    IonSearchbar, IonChip, IonLabel, IonList,
    IonItem, IonAvatar, IonBadge, IonSpinner,
    IonRefresher, IonRefresherContent,
    DatePipe],
})
export class ExplorarPage implements OnInit {

  private signalService = inject(SignalService);
  private router = inject(Router);

  allSignals: Signal[] = [];
  filteredSignals = signal<Signal[]>([]);
  isLoading = signal(true);
  searchTerm = signal('');
  selectedCategory = signal('todas');

  categories = [
    { value: 'todas', label: 'Todas', icon: '🌍' },
    ...SIGNAL_CATEGORIES.map(c => ({ value: c.value, label: c.label, icon: '' }))
  ];

  ngOnInit() {
    this.loadSignals();
  }

  async loadSignals() {
    this.isLoading.set(true);
    try {
      this.allSignals = await this.signalService.getAllSignals();
      this.applyFilters();
    } catch (error) {
      console.error('Error cargando señales:', error);
    } finally {
      this.isLoading.set(false);
    }
  }
  
  applyFilters() {
    let result = [...this.allSignals];

    if (this.selectedCategory() !== 'todas') {
      result = result.filter(s => s.category === this.selectedCategory());
    }

    const term = this.searchTerm().toLowerCase().trim();
    if (term) {
      result = result.filter(s => 
        s.message.toLowerCase().includes(term) ||
        s.userDisplayName.toLowerCase().includes(term) ||
        s.address?.toLowerCase().includes(term)
      );
    }

    this.filteredSignals.set(result);
  }

  onSearch(event: any) {
    this.searchTerm.set(event.detail.value ?? '');
    this.applyFilters();
  }

  selectCategory(value: string) {
    this.selectedCategory.set(value);
    this.applyFilters();
  }

  async onRefresh(event: any) {
    await this.loadSignals();
    event.detail.complete();
  }

  goToDetail(signal: Signal) {
    this.router.navigate(['/signal-detail', signal.id]);
  }

  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  getTimeAgo(date: Date): string {
    const now = new Date();
    const diff = Math.floor((now.getTime() - new Date(date).getTime()) / 1000);

    if (diff < 60) return 'ahora';
    if (diff < 3600) return `hace ${Math.floor(diff / 60)} min`;
    if (diff < 86400) return `hace ${Math.floor(diff / 3600)} h`;
    if (diff < 604800) return `hace ${Math.floor(diff / 86400)} d`;
    return new Date(date).toLocaleDateString('es-ES');
  }
}
