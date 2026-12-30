import { useSelector } from "react-redux";
import { Assistant } from "./SkyArt";

export default function WelcomeScreen() {
  const username = useSelector(state => state.auth.user.username);
  return (
    <div className="mb-7 text-center">
      <Assistant className="mx-auto mb-2 w-22 drop-shadow-[0_0_26px_#9084ff66] sm:w-26" />
      <p className="mb-1.5 text-lg font-medium wrap-anywhere text-accent">Hello, {username}</p>
      <h1 className="text-[clamp(1.85rem,4vw,2.875rem)] leading-tight font-medium tracking-[-0.05em]">
        How can I help today?
      </h1>
    </div>
  );
}

