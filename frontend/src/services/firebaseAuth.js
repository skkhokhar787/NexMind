import { signInWithPopup, signOut } from "firebase/auth";
import { auth, googleProvider } from "../config/firebase";

import { authenticateGoogle } from "./auth";

export async function signInWithGoogle() {
  const { user } = await signInWithPopup(auth, googleProvider);
  try {
    return await authenticateGoogle(await user.getIdToken());
  } catch (error) {
    await signOutGoogle().catch(() => {});
    throw error;
  }
}

export function googleErrorMessage(error) {
  const messages = {
    "auth/popup-closed-by-user": "",
    "auth/cancelled-popup-request": "",
    "auth/popup-blocked": "Allow pop-ups for NexMind and try again.",
    "auth/network-request-failed": "Check your connection and try again.",
    "auth/unauthorized-domain": "Google sign-in is unavailable on this domain.",
    "auth/operation-not-allowed": "Google sign-in is not enabled for this app.",
  };
  return messages[error.code] ?? "Google sign-in failed. Please try again.";
}

export function signOutGoogle() {
  return signOut(auth);
}
