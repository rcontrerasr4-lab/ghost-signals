import { Component, signal, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { IonContent, IonItem, IonInput, IonButton, IonIcon, IonSpinner, IonText, IonInputPasswordToggle } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { logoGoogle, mailOutline, lockClosedOutline } from 'ionicons/icons';
import { Auth } from '../core/services/auth';
import { getFirebaseErrorMessage } from '../core/services/firebase-errors';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [IonContent, ReactiveFormsModule, IonItem, IonInput, IonButton, IonIcon, IonSpinner, IonText, IonInputPasswordToggle],
})
export class LoginPage {

  private fb = inject(FormBuilder);
  private auth = inject(Auth);
  private router = inject(Router);
    
  loginForm: FormGroup;
  isLoading = signal(false);
  errorMessage = signal('');

  constructor() {
    addIcons({ logoGoogle, mailOutline, lockClosedOutline });

    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  async loginWithEmail() {
    if (this.loginForm.invalid) return;
    this.isLoading.set(true);
    this.errorMessage.set('');

    try {
      const { email, password } = this.loginForm.value;
      await this.auth.loginWithEmail(email, password);
      this.router.navigate(['/tabs/mapa'], { replaceUrl: true });
    } catch (error: any) {
      this.errorMessage.set(getFirebaseErrorMessage(error.code));
    } finally {
      this.isLoading.set(false);
    }
  }

  async loginWithGoogle() {
    this.isLoading.set(true);
    this.errorMessage.set('');

    try {
      await this.auth.loginWithGoogle();
      this.router.navigate(['/tabs/mapa'], { replaceUrl: true });
    } catch (error: any) {
      this.errorMessage.set(getFirebaseErrorMessage(error.code));
    } finally {
      this.isLoading.set(false);
    }
  }

  goToRegister() {
    this.router.navigate(['/registro']);
  }

  goToResetPassword() {
    this.router.navigate(['/reset-password']);
  }
}
