import ChatMessage from "./ChatMessage";
import { useLayoutEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { loadMessages } from "../features/chat/chatSlice";

export default function ChatWindow({ id, thread }) {
  const dispatch = useDispatch();
  const viewport = useRef(null);
  const follow = useRef(true);
  useLayoutEffect(() => {
    follow.current = true;
  }, [id, thread?.pending]);
  useLayoutEffect(() => {
    const node = viewport.current;
    if (follow.current) node.scrollTop = node.scrollHeight;
  }, [id, thread?.messages.length, thread?.pending, thread?.partial]);

  return (
    <section aria-label="Chat messages" ref={viewport}
      onScroll={({ currentTarget }) => {
        follow.current = currentTarget.scrollHeight - currentTarget.scrollTop - currentTarget.clientHeight < 64;
      }}
      className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-4xl space-y-7 px-4 py-8 sm:px-10">
      {!id ? <p role="alert">Conversation not found.</p>
        : !thread || thread.loading ? <p role="status">Loading messages…</p>
        : thread.loadError ? <p role="alert">{thread.loadError} <button className="text-accent" onClick={() => dispatch(loadMessages(id))}>Retry</button></p>
        : thread.messages.map(message => <ChatMessage key={message.id} {...message} />)}
      {thread?.pending && <>
        <ChatMessage role="user" content={thread.pending} />
        {thread.partial && <ChatMessage role="assistant" content={thread.partial} />}
        {thread.stopped ? (
          <p role="status" className="text-sm text-muted">Generation stopped. This exchange is unsaved.</p>
        ) : !thread.partial && <p role="status" className="text-sm text-muted">NexMind is thinking…</p>}
      </>}
      </div>
    </section>
  );
}
