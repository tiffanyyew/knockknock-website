import { FirebaseError } from 'firebase/app';

/** User-facing copy for Firebase Auth errors (console still has full details). */
export function formatFirebaseAuthError(err: unknown, isSignup: boolean): string {
  if (err instanceof FirebaseError) {
    switch (err.code) {
      case 'auth/email-already-in-use':
        return 'This email is already registered. Switch to Login or use another email.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/weak-password':
        return 'Password is too weak. Use at least 6 characters.';
      case 'auth/invalid-credential':
      case 'auth/user-not-found':
      case 'auth/wrong-password':
        return isSignup
          ? 'Could not create account. Please check your password and try again.'
          : 'Wrong email or password. If you do not have an account yet, switch to Sign up.';
      case 'auth/too-many-requests':
        return 'Too many attempts. Wait a few minutes and try again.';
      case 'auth/network-request-failed':
        return 'Network error. Check your connection and try again.';
      case 'auth/unauthorized-domain':
        // Fix: Firebase Console → Authentication → Settings → Authorized domains
        return 'Sign-in is not available on this website address.';
      case 'auth/operation-not-allowed':
        // Fix: Firebase Console → Authentication → Sign-in method → Email/Password
        return 'Email sign-in is not available right now.';
      default:
        return err.message || 'Something went wrong. Please try again.';
    }
  }
  if (err instanceof Error) {
    return err.message;
  }
  return 'Something went wrong. Please try again.';
}
