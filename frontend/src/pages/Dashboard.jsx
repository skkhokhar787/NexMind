import { Waves } from "../components/SkyArt";
import { useEffect, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { loadHistory, loadModels, loadMessages } from "../features/chat/chatSlice";
import Sidebar from "../components/Sidebar";
import ChatHeader from "../components/ChatHeader";
import ChatWindow from "../components/ChatWindow";
import ChatInput from "../components/ChatInput";
import WelcomeScreen from "../components/WelcomeScreen";
import PromptSuggestions from "../components/PromptSuggestions";

const desktop = window.matchMedia("(min-width: 48rem)");

export default function Dashboard() {
  const { topic } = useParams();
  const dispatch = useDispatch();
  const id = topic && /^[1-9]\d*$/.test(topic) ? Number(topic) : null;
  const conversation = useSelector(state => state.chat.conversations.find(chat => chat.id === id));
  const thread = useSelector(state => state.chat.threads[id]);
  const deleted = useSelector(state => state.chat.lastDeletedId === id);
  const [open, setOpen] = useState(desktop.matches);
  const [mobile, setMobile] = useState(!desktop.matches);

  useEffect(() => {
    dispatch(loadHistory());
    dispatch(loadModels());
  }, [dispatch]);

  useEffect(() => {
    if (id && !deleted && !thread) dispatch(loadMessages(id));
  }, [dispatch, id, deleted, thread]);

  useEffect(() => {
    function resize(event) {
      setMobile(!event.matches);
      setOpen(event.matches);
    }
    function escape(event) {
      if (event.key === "Escape") setOpen(false);
    }
    desktop.addEventListener("change", resize);
    window.addEventListener("keydown", escape);
    return () => {
      desktop.removeEventListener("change", resize);
      window.removeEventListener("keydown", escape);
    };
  }, []);

  if (deleted) return <Navigate to="/dashboard" replace />;

  return (
    <div className="flex min-h-dvh">
      {open && (
        <Sidebar mobile={mobile} close={() => setOpen(false)} />
      )}
      <main inert={mobile && open} className={`relative isolate flex min-w-0 flex-1 flex-col ${topic ? "h-dvh" : ""}`}>
        {!topic && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-[radial-gradient(ellipse_at_50%_24%,#4035ab66,transparent_66%)] light:bg-[radial-gradient(ellipse_at_50%_24%,#d5ceff,transparent_68%)]">
            <div className="absolute inset-x-0 bottom-0 opacity-15 light:opacity-10">
              <Waves />
            </div>
          </div>
        )}
        <ChatHeader conversation={conversation} open={open} showSidebar={() => setOpen(true)} />
        {topic && <ChatWindow id={id} thread={thread} />}
        <div className={`mx-auto w-full max-w-4xl px-4 sm:px-10 ${topic ? "" : "my-auto py-4 sm:pb-12"}`}>
          {!topic && <WelcomeScreen />}
          {(!topic || id) && <ChatInput key={topic || "new"} id={id} thread={thread} />}
          {!topic && <PromptSuggestions />}
        </div>
        <footer className="px-4 py-4 text-center text-xs text-muted">
          NexMind can make mistakes. Check important information.
        </footer>
      </main>
    </div>
  );
}


