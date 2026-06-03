import { Injectable } from '@angular/core';
import { getFirestore, doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { User } from 'firebase/auth';
import { AppUser } from '../models/user-model';

@Injectable({
  providedIn: 'root',
})
export class UserService {

  private db = getFirestore();
  private COLLECTION = 'users';

  async creatOrUpdateUser(firebaseUser: User): Promise<void> {
    const ref = doc(this.db, this.COLLECTION, firebaseUser.uid);
    const snapshot = await getDoc(ref);

    if (!snapshot.exists()) {
      const newUser: AppUser = {
        uid: firebaseUser.uid,
        email: firebaseUser.email ?? '',
        displayName: firebaseUser.displayName ?? 'Usuario',
        photoURL: firebaseUser.photoURL ?? '',
        username: '',
        bio: '',
        city: '',
        signalsCount: 0,
        likesReceived: 0,
        createdAt: new Date(),
      };
      await setDoc(ref, { ...newUser, createdAt: serverTimestamp() });
    } else {
      await updateDoc(ref, {
        displayName: firebaseUser.displayName ?? snapshot.data()['displayName'],
        photoURL: firebaseUser.photoURL ?? snapshot.data()['photoURL'],
      });
    }
  }
  
  async getUserProfile(uid: string): Promise<AppUser | null> {
    const ref = doc(this.db, this.COLLECTION, uid);
    const snapshot = await getDoc(ref);

    if (!snapshot.exists()) return null;

    const data = snapshot.data();
    return {
      ...data,
      createdAt: data['createdAt']?.toDate() ?? new Date(),
    } as AppUser;
  }

  async updateUserProfile(uid: string, data: Partial<AppUser>): Promise<void> {
    const ref = doc(this.db, this.COLLECTION, uid);
    await updateDoc(ref, { ...data });
  }
}
