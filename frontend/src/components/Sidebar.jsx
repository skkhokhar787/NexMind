import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/auth/authSlice";
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  LogOut,
  MessageSquare,
  Pencil,
  PanelLeftClose,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { loadHistory } from "../features/chat/chatSlice";
import Brand from "./Brand";
import ConversationDialog from "./ConversationDialog";

export default function Sidebar({ mobile, close }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const { conversations, historyError, historyRequest } = useSelector(state => state.chat);
  const [query, setQuery] = useState("");
  const [action, setAction] = useState(null);
  const results = conversations.filter((chat) =>
    chat.title.toLowerCase().includes(query.trim().toLowerCase()),
  );
  
  function selectChat() {
    setQuery("");
    if (mobile) close();
  }

  return (
    <>
      {mobile && (
        <button
          aria-label="Dismiss sidebar"
          onClick={close}
          className="fixed inset-0 z-20 bg-black/60"
        />
      )}
      <aside className="fixed top-0 left-0 z-30 flex h-dvh w-66 max-w-[88vw] shrink-0 flex-col border-r border-line bg-panel md:sticky">
        <div className="flex h-18 items-center justify-between pr-4 pl-6">
          <Brand />
          <button
            autoFocus={mobile}
            aria-label="Close sidebar"
            onClick={close}
            className="icon-button"
          >
            <PanelLeftClose size={19} />
          </button>
        </div>
        <div className="px-4">
          <Link
            to="/dashboard"
            onClick={selectChat}
            className="primary-button mt-3 h-11"
          >
            <Plus size={18} /> New Chat
          </Link>
          <label className="mt-3 flex h-10 items-center gap-2.5 rounded-full border border-line bg-field px-3 text-sm text-muted focus-within:border-accent">
            <Search size={17} />
            <input
              type="search"
              aria-label="Search chats"
              placeholder="Search chats"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="min-w-0 flex-1 text-ink outline-none placeholder:text-muted"
            />
          </label>
        </div>
        <h2 className="mt-8 mb-2 px-6 text-xs font-medium text-muted">
          Recent chats
        </h2>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3">
          {results.map(({ title, id }) => (
            <div key={id} className="group relative flex items-center rounded-lg hover:bg-accent/10 has-aria-[current=page]:bg-accent/15">
              <NavLink
                to={`/chat/${id}`}
                end
                onClick={selectChat}
                className="flex min-w-0 flex-1 items-center gap-3 py-2.5 pl-3 pr-1 text-sm text-ink aria-[current=page]:text-accent"
              >
                <MessageSquare size={16} className="shrink-0 text-muted" />
                <span className="truncate" title={title}>{title}</span>
              </NavLink>
              <div className="flex shrink-0 group-hover:flex group-focus-within:flex [@media(hover:hover)]:hidden">
                <button className="icon-button" aria-label={`Rename ${title}`} title="Rename"
                  onClick={() => setAction({ type: "rename", id, title })}>
                  <Pencil size={15} />
                </button>
                <button className="icon-button hover:text-rose-400" aria-label={`Delete ${title}`} title="Delete"
                  onClick={() => setAction({ type: "delete", id, title })}>
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
          {historyError ? (
            <button onClick={() => dispatch(loadHistory())} className="p-3 text-left text-sm text-muted">
              {historyError} <span className="text-accent">Retry</span>
            </button>
          ) : !results.length && (
            <p className="p-3 text-sm text-muted">{historyRequest ? "Loading chats…" : query ? "No matching chats" : "No chats yet"}</p>
          )}
        </nav>
        {action && <ConversationDialog action={action} dismiss={() => setAction(null)} />}
        <div className="flex items-center gap-3 border-t border-line p-5">
          {user?.profile_picture ? (
            <img
              src={user.profile_picture}
              alt="Profile"
              referrerPolicy="no-referrer"
              className="h-10 w-10 shrink-0 rounded-full object-cover"
            />
          ) : (
            <div
              className="flex h-10 w-10 shrink-0 items-center 
                        justify-center rounded-full bg-indigo-600
                        font-semibold text-white"
            >
              {user?.username?.charAt(0).toUpperCase() || "U"}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{user.username}</p>
            <p className="truncate text-xs text-muted">{user.email}</p>
          </div>
          <button
            onClick={() => dispatch(logout())}
            aria-label="Log out"
            className="icon-button"
          >
            <LogOut size={18} />
          </button>
        </div>
      </aside>
    </>
  );
}
