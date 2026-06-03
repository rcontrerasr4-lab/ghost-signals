export function getFirebaseErrorMessage(code: string): string {
  const errors: Record<string, string> = {
    'auth/invalid-email':            'El email no tiene un formato válido.',
    'auth/user-disabled':            'Esta cuenta ha sido desactivada.',
    'auth/user-not-found':           'No existe una cuenta con este email.',
    'auth/wrong-password':           'La contraseña es incorrecta.',
    'auth/invalid-credential':       'Email o contraseña incorrectos.',
    'auth/email-already-in-use':     'Ya existe una cuenta con este email.',
    'auth/weak-password':            'La contraseña debe tener al menos 6 caracteres.',
    'auth/popup-closed-by-user':     'Cerraste la ventana de Google antes de completar el login.',
    'auth/network-request-failed':   'Error de red. Comprueba tu conexión.',
    'auth/too-many-requests':        'Demasiados intentos. Espera unos minutos.',
  };

  return errors[code] ?? 'Ha ocurrido un error inesperado. Inténtalo de nuevo.';
}