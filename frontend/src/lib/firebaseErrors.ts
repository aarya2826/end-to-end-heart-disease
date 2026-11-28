export function friendlyFirebaseError(error: unknown): string {
  const code = typeof error === "object" && error !== null && "code" in error ? String((error as { code: string }).code) : "";
  const offline = typeof navigator !== "undefined" && navigator.onLine === false;

  if (offline || code.includes("unavailable") || code.includes("network")) {
    return "You're offline. Reconnect and try again.";
  }
  if (code.includes("permission-denied")) {
    return "Permission denied. Sign in again to save or view your checks.";
  }
  if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
    return "Sign-in was cancelled.";
  }
  if (code === "auth/email-already-in-use") {
    return "That email already has an account. Try signing in.";
  }
  if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
    return "Email or password is incorrect.";
  }
  if (code === "auth/weak-password") {
    return "Use a password with at least 6 characters.";
  }
  if (code === "auth/invalid-email") {
    return "Enter a valid email address.";
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return "Something went wrong. Please try again.";
}
