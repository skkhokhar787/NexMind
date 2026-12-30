import GoogleSignInButton from "./GoogleSignInButton";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, Navigate, useLocation } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react";
import { clearError, submitAuth } from "../features/auth/authSlice";
import Brand from "./Brand";
import ThemeSwitch from "./ThemeSwitch";
import { Assistant, Waves } from "./SkyArt";

function Field({ label, icon: Icon, name, children, ...props }) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium">{label}</label>
      <div className="mt-2 flex items-center gap-3 rounded-xl border border-line bg-field px-3.5 text-muted focus-within:border-accent">
        <Icon size={18} />
        <input {...props} id={name} name={name} required
          className="h-12 min-w-0 flex-1 text-ink outline-none placeholder:text-muted sm:text-sm" />
        {children}
      </div>
    </div>
  );
}

function WelcomeArt() {
  return (
    <div className="hidden text-center md:block">
      <h2 className="text-[clamp(2.1rem,4.3vw,3.75rem)] leading-[1.05] font-medium tracking-[-0.055em]">
        The Next Generation<br />of Intelligence.
      </h2>
      <div className="relative mt-6 flex h-64 items-center justify-center">
        <svg viewBox="0 0 500 240" aria-hidden="true" className="absolute w-full max-w-125 fill-none stroke-white/35 light:stroke-indigo-500/30">
          <ellipse cx="250" cy="136" rx="239" ry="88" />
          <ellipse cx="250" cy="136" rx="182" ry="65" />
          <path className="fill-white" d="M74 73h6v6h-6z M407 166h6v6h-6z M133 211h5v5h-5z M353 44h6v6h-6z" />
        </svg>
        <Assistant className="relative w-[45%] max-w-52 drop-shadow-[0_0_40px_#ede9ff80]" />
      </div>
    </div>
  );
}

export default function AuthForm({ register = false }) {
  const dispatch = useDispatch();
  const { user, status, error } = useSelector(state => state.auth);
  const { state } = useLocation();
  const [visible, setVisible] = useState(false);
  const busy = status !== "idle";

  useEffect(() => () => { dispatch(clearError()); }, [dispatch]);

  if (user) return <Navigate to={state?.from || "/dashboard"} replace />;

  function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    fields.email = fields.email.trim();
    dispatch(submitAuth(fields));
  }

  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-linear-to-b from-[#191545] via-[#5141df] to-[#c1bcff] light:from-[#fafaff] light:via-[#dedbff] light:to-[#998aff]">
      <header className="mx-auto flex h-20 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
        <Brand />
        <ThemeSwitch />
      </header>
      <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-8 px-4 pt-16 pb-28 sm:px-8 md:pt-5 md:grid-cols-[1fr_1.05fr] md:pb-36 lg:grid-cols-[1fr_27rem] lg:gap-20">
        <WelcomeArt />
        <section className="relative mx-auto w-full max-w-108 rounded-[28px] border border-line bg-panel p-6 shadow-2xl shadow-indigo-950/25 sm:p-9">
          <Assistant className="absolute -top-17 left-1/2 w-20 -translate-x-1/2 md:hidden" />
          <h1 className="mt-3 text-[28px] leading-tight font-semibold tracking-tight md:mt-0">
            {register ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {register ? "Join NexMind to start chatting." : "Sign in to your NexMind account."}
          </p>
          <div className="mt-6">
            <GoogleSignInButton />
          </div>
          <div className="my-5 flex items-center gap-3 text-xs text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
            or continue with email
          </div>
          <form onSubmit={submit}>
            <fieldset disabled={busy} className="min-w-0 space-y-5">
              {register && (
                <Field label="Username" name="username" icon={UserRound} autoComplete="username"
                  placeholder="Your username" minLength={3} maxLength={50} />
              )}
              <Field label="Email address" name="email" type="email" icon={Mail}
                autoComplete="email" placeholder="you@example.com" maxLength={255} />
              <Field label="Password" name="password" icon={LockKeyhole}
                type={visible ? "text" : "password"} minLength={register ? 15 : 1} maxLength={128}
                autoComplete={register ? "new-password" : "current-password"}
                placeholder={register ? "15–128 characters" : "Enter your password"}>
                <button type="button" aria-label={visible ? "Hide password" : "Show password"}
                  onClick={() => setVisible(!visible)} className="cursor-pointer hover:text-ink">
                  {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </Field>
              {error && <p role="alert" className="text-sm text-rose-300 light:text-rose-700">{error}</p>}
              <button type="submit" className="primary-button mt-1 h-12 w-full cursor-pointer disabled:cursor-wait disabled:opacity-70">
                {status === "submitting" ? "Please wait…" : register ? "Create account" : "Sign in"}
                <ArrowRight size={18} />
              </button>
            </fieldset>
          </form>
          <p className="mt-6 text-center text-sm text-muted">
            {register ? "Already have an account? " : "Don’t have an account? "}
            <Link state={state} to={register ? "/login" : "/register"} className="font-semibold text-accent hover:underline">
              {register ? "Sign in" : "Sign up"}
            </Link>
          </p>
        </section>
      </main>
      <Waves />
    </div>
  );
}



