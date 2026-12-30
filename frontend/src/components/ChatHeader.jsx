import ThemeSwitch from "./ThemeSwitch";
import { Link } from "react-router-dom";
import { Download, PanelLeftOpen, SquarePen } from "lucide-react";

export default function ChatHeader({ conversation, open, showSidebar }) {
  return (
    <header className="flex h-16 items-center gap-2 border-b border-line/60 px-3 text-muted sm:gap-4 sm:h-18 sm:px-7">
      {!open && (
        <button aria-label="Open sidebar" onClick={showSidebar} className="icon-button">
          <PanelLeftOpen size={20} />
        </button>
      )}
      <h2 className="flex-1 truncate text-sm font-medium text-ink">
        {conversation?.title ?? "New chat"}
      </h2>
      {/* {conversation && (
        <button disabled className="flex items-center gap-2 text-sm">
          <Download size={17} /> <span className="hidden sm:inline">Export chat</span>
        </button>
      )}
      {!open && (
        <Link to="/dashboard" aria-label="New Chat" className="icon-button">
          <SquarePen size={19} />
        </Link>
      )} */}
      <ThemeSwitch />
    </header>
  );
}

