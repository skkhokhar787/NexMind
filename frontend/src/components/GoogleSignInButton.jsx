import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { settled, submitting } from "../features/auth/authSlice";
import {
  signInWithGoogle,
  googleErrorMessage,
} from "../services/firebaseAuth";

export default function GoogleSignInButton() {
  const dispatch = useDispatch();
  const status = useSelector(state => state.auth.status);
  const loading = status === "google";
  const [error, setError] = useState("");

  async function handleGoogleSignIn() {
    dispatch(submitting("google"));
    setError("");

    try {
      const user = await signInWithGoogle();
      dispatch(settled(user));
    } catch (error) {
      setError(
        error.code?.startsWith("auth/")
          ? googleErrorMessage(error)
          : error.message,
      );
      dispatch(settled(null));
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={status !== "idle"}
        aria-busy={loading}
        className="flex h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-full border border-[#8e918f] bg-[#131314] text-sm font-medium text-[#e3e3e3] hover:bg-[#242424] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-wait disabled:opacity-70 light:border-[#747775] light:bg-white light:text-[#1f1f1f] light:hover:bg-zinc-50"
      >
        <GoogleIcon />
        <span aria-live="polite">{loading ? "Signing in..." : "Continue with Google"}</span>
      </button>
      {error && <p role="alert" className="mt-2 text-sm text-rose-300 light:text-rose-700">{error}</p>}
    </>
  );
}

function GoogleIcon() {
  return (
      <svg aria-hidden="true" viewBox="0 0 18 18" className="size-5 shrink-0">
        <path fill="#4285F4" d="M17.64 9.205c0-.638-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.258h2.909c1.702-1.567 2.683-3.875 2.683-6.614Z" />
        <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.957-2.181l-2.909-2.258c-.806.54-1.837.859-3.048.859-2.344 0-4.328-1.583-5.036-3.711H.957v2.332A9 9 0 0 0 9 18Z" />
        <path fill="#FBBC05" d="M3.964 10.709A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.709V4.959H.957A9 9 0 0 0 0 9c0 1.452.348 2.827.957 4.041l3.007-2.332Z" />
        <path fill="#EA4335" d="M9 3.58c1.321 0 2.507.454 3.44 1.346l2.581-2.581C13.463.892 11.426 0 9 0A9 9 0 0 0 .957 4.959l3.007 2.332C4.672 5.163 6.656 3.58 9 3.58Z" />
      </svg>
  );
}
