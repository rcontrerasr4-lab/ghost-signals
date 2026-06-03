import { Component, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule, FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonItem, IonInput, IonButton, IonSpinner,
  IonBackButton, IonButtons } from '@ionic/angular/standalone';
import { Auth } from '../core/services/auth';
import { getFirebaseErrorMessage } from '../core/services/firebase-errors';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.page.html',
  styleUrls: ['./reset-password.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, ReactiveFormsModule, IonItem, IonInput, IonButton, IonSpinner, IonBackButton, IonButtons],
})
export class ResetPasswordPage {

  resetForm: FormGroup;
  isLoading = signal(false)
  errorMessage = signal('');
  emailSent = signal(false);

  constructor(
    private fb: FormBuilder,
    private auth: Auth,
    private router: Router
  ) {
    this.resetForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });
  }

  async sendReset() {
    if (this.resetForm.invalid) return;
    this.isLoading.set(true);
    this.errorMessage.set('');
  
    try {
      await this.auth.resetPassword(this.resetForm.value.email);
      this.emailSent.set(true);
    } catch (error: any) {
      this.errorMessage.set(getFirebaseErrorMessage(error.code));
    } finally {
      this.isLoading.set(false);
    }
  }

  goToLogin() {
    this.router.navigate(['/login'], { replaceUrl: true });
  }
}
