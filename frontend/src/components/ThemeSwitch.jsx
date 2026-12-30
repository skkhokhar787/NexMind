import { useState } from "react";
import { Moon, Sun } from "lucide-react";

export default function ThemeSwitch() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme ?? "dark");
  const nextTheme = theme === "dark" ? "light" : "dark";
  const ToggleIcon = nextTheme === "light" ? Sun : Moon;

  function chooseTheme(value) {
    document.documentElement.dataset.theme = value;
    setTheme(value);
    try {
      localStorage.setItem("nexmind-theme", value);
    } catch {
      // The current tab can still switch themes without storage.
    }
  }

  const label = `Switch to ${nextTheme} theme`;

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => chooseTheme(nextTheme)}
      className="icon-button border border-line bg-panel text-ink shadow-sm hover:bg-field focus-visible:outline-2 focus-visible:outline-accent"
    >
      <ToggleIcon className="size-[1.0625rem]" />
    </button>
  );
}
