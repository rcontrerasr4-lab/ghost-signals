import { Injectable, signal, inject } from '@angular/core';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  onAuthStateChanged,
  updateProfile,
  User
} from 'firebase/auth';
import { UserService } from './user';

@Injectable({
  providedIn: 'root',
})
export class Auth {

  private auth = getAuth();
  private userService = inject(UserService);

  currentUser = signal<User | null>(null);
  isLoading = signal<boolean>(true);

  constructor() {
    onAuthStateChanged(this.auth, async (user) => {
      this.currentUser.set(user);

      if (user) {
        await this.userService.creatOrUpdateUser(user);
      }
      this.isLoading.set(false);
    });
  }

  async loginWithEmail(email: string, password: string): Promise<void> {
    await signInWithEmailAndPassword(this.auth, email, password);
  }

  async loginWithGoogle(): Promise<void> {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(this.auth, provider);
  }

  async register(email: string, password: string, displayName: string): Promise<void> {
    const credential = await createUserWithEmailAndPassword(this.auth, email, password);
    await updateProfile(credential.user, { displayName });
    await sendEmailVerification(credential.user);
  }

  async resetPassword(email: string): Promise<void> {
    await sendPasswordResetEmail(this.auth, email);
  }

  async logout(): Promise<void> {
    await signOut(this.auth);
  }

  isLoggedIn(): boolean {
    return this.currentUser() !== null;
  }

  getCurrentUser(): User | null {
    return this.currentUser();
  }
}
