export interface AppUser {
    uid: string;
    email: string;
    displayName: string;
    photoURL?: string;
    username?: string;
    bio?: string;
    city?: string;
    signalsCount: number;
    likesReceived: number;
    createdAt: Date;
}