export interface Signal {
    id?: string;
    userId: string;
    userDisplayName: string;
    userPhotoURL?: string;
    message: string;
    imageURL?: string;
    category: SignalCategory;
    visibility: 'public' | 'private';
    latitude: number;
    longitude: number;
    address?: string;
    likes:number;
    likedBy: string[];
    createdAt: Date;
    updatedAt?: Date;
}

export type SignalCategory = 
    | 'historia'
    | 'arte'
    | 'musica'
    | 'deporte'
    | 'naturaleza'
    | 'otro';

export const SIGNAL_CATEGORIES: { value: SignalCategory; label: string; icon: string; }[] = [
    { value: 'historia', label: 'Historia', icon: 'time-outline' },
    { value: 'arte', label: 'Arte', icon: 'color-palette-outline' },
    { value: 'musica', label: 'Música', icon: 'musical-notes-outline' },
    { value: 'deporte', label: 'Deporte', icon: 'football-outline' },
    { value: 'naturaleza', label: 'Naturaleza', icon: 'leaf-outline' },
    { value: 'otro', label: 'Otro', icon: 'ellipsis-horizontal-outline' },
]