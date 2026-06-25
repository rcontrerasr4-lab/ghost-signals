import { Injectable } from '@angular/core';
import { getFirestore, collection, addDoc, updateDoc, deleteDoc, getDoc, getDocs, doc, query, where, orderBy, serverTimestamp, GeoPoint} from 'firebase/firestore';
import { Signal, SignalCategory} from '../models/signal-model';


@Injectable({
  providedIn: 'root',
})
export class SignalService {

  private db = getFirestore();
  private COLLECTION = 'signals';
 
  async createSignal(data: Omit<Signal, 'id' | 'createdAt' | 'likes' | 'likedBy'>): Promise<string> {
    const ref = await addDoc(collection(this.db, this.COLLECTION), {
      ...data,
      likes: 0,
      likedBy: [],
      createdAt: serverTimestamp(),
    });
    return ref.id;
  }

  async getSignalById(id: string): Promise<Signal | null> {
    const ref = doc(this.db, this.COLLECTION, id);
    const snapshot = await getDoc(ref);
    if (!snapshot.exists()) return null;
    return this.mapSignal(snapshot.id, snapshot.data());
  }

  async getAllSignals(): Promise<Signal[]> {
    const q = query(
      collection(this.db, this.COLLECTION),
      where('visibility', '==', 'public'),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => this.mapSignal(d.id, d.data()));
  }

  async getUserSignals(userId: string): Promise<Signal[]> {
    const q = query(
      collection(this.db, this.COLLECTION),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => this.mapSignal(d.id, d.data()));
  }

  async updateSignal(id: string, data: Partial<Signal>): Promise<void> {
    const ref = doc(this.db, this.COLLECTION, id);
    await updateDoc(ref, { ...data, updatedAt: serverTimestamp() });
  }

  async deleteSignal(id: string): Promise<void> {
    const ref = doc(this.db, this.COLLECTION, id);
    await deleteDoc(ref);
  }

  async toggleLike(signalId: string, userId: string): Promise<void> {
    const ref = doc(this.db, this.COLLECTION, signalId);
    const snapshot = await getDoc(ref);
    if (!snapshot.exists()) return;

    const data = snapshot.data();
    const likedBy: string[] = data['likedBy'] ?? [];
    const alreadyLiked = likedBy.includes(userId);

    await updateDoc(ref, {
      likedBy: alreadyLiked ? likedBy.filter(id => id !== userId): [...likedBy, userId],
      likes: alreadyLiked ? data['likes'] - 1 : data['likes'] + 1,
    });
  }
  
  calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371000; 
    const rad = (deg: number) => deg * Math.PI / 180;
    const dLat= rad(lat2 - lat1);
    const dLng = rad(lng2 - lng1);
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(rad(lat1)) * Math.cos(rad(lat2)) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  }

   private mapSignal(id: string, data: any): Signal {
    return {
      id,
      userId: data['userId'],
      userDisplayName: data['userDisplayName'],
      userPhotoURL: data['userPhotoURL'] ?? '',
      message: data['message'],
      imageURL: data['imageURL'] ?? '',
      category: data['category'] as SignalCategory,
      visibility: data['visibility'],
      latitude: data['latitude'],
      longitude: data['longitude'],
      address: data['address'] ?? '',
      likes: data['likes'] ?? 0,
      likedBy: data['likedBy'] ?? [],
      createdAt: data['createdAt']?.toDate() ?? new Date(),
      updatedAt: data['updatedAt']?.toDate(),
    };
  }
}
