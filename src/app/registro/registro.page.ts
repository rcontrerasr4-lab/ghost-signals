import { Component, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule, FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonItem, IonInput, IonButton,
  IonSpinner, IonText, IonInputPasswordToggle, IonBackButton, IonButtons } from '@ionic/angular/standalone';
import { Auth } from '../core/services/auth';
import { getFirebaseErrorMessage } from '../core/services/firebase-errors';

function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password');
  const confirm = control.get('confirmPassword');
  if (password && confirm && password.value !== confirm.value) {
    return { passwordMismatch: true };
  }
  return null;
}

@Component({
  selector: 'app-registro',
  templateUrl: './registro.page.html',
  styleUrls: ['./registro.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, ReactiveFormsModule, IonItem, IonInput, IonButton, IonSpinner, IonText, IonInputPasswordToggle, IonBackButton, IonButtons],
})
export class RegistroPage {

  registroForm: FormGroup;
  isLoading = signal(false);
  errorMessage = signal('');
  emailSent = signal(false);

  constructor(
    private auth: Auth,
    private fb: FormBuilder,
    private router: Router
  ) {
    this.registroForm = this.fb.group({
      displayName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    }, { validators: passwordMatchValidator });
  }

  async register() {
    if (this.registroForm.invalid) return;
    this.isLoading.set(true);
    this.errorMessage.set('');

    try {
      const { email, password, displayName } = this.registroForm.value;
      await this.auth.register(email, password, displayName);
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
