import { ArrowUp, Box, ChevronDown, Square } from "lucide-react";
import { stopGenerating } from "../services/chat";
import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { createChat, editDraft, loadModels, selectModel, sendMessage } from "../features/chat/chatSlice";

export default function ChatInput({ id, thread }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const input = useRef(null);
  const { models, model, modelError, drafts, createError, createRequest, historyRequest } = useSelector(state => state.chat);
  const key = id ?? "new";
  const draft = drafts[key] ?? "";
  const error = modelError || (id ? thread?.error : createError);
  const busy = id ? !thread || !!(thread.loading || thread.sending || thread.loadError) : !!createRequest;
  const canSend = !busy && !historyRequest && !!model && !!draft.trim();

  useEffect(() => {
    if (!busy && draft) input.current?.focus();
  }, [busy, draft]);

  async function submit(event) {
    event.preventDefault();
    if (!canSend) return;
    let chatId = id;
    if (!chatId) {
      const result = await dispatch(createChat());
      if (!createChat.fulfilled.match(result) || !input.current) return;
      chatId = result.payload.id;
      navigate(`/chat/${chatId}`);
    }
    dispatch(sendMessage({ id: chatId, model, message: draft.trim() }));
  }

  return (
    <form onSubmit={submit} className="rounded-3xl border border-accent/40 bg-panel p-4 shadow-xl shadow-indigo-950/10">
      <textarea
        ref={input}
        aria-label="Message"
        placeholder="Ask NexMind anything…"
        rows={id ? 1 : 2}
        maxLength={12000}
        disabled={busy}
        value={draft}
        onChange={event => dispatch(editDraft({ id: key, text: event.target.value }))}
        onKeyDown={event => {
          if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            event.currentTarget.form.requestSubmit();
          }
        }}
        className={`block field-sizing-content max-h-48 w-full resize-none px-1.5 pt-1 outline-none placeholder:text-muted ${id ? "min-h-9" : "min-h-16"}`}
      />
      {error && <p role="alert" className="mt-2 text-sm text-rose-300 light:text-rose-700">
        {error} {modelError && <button type="button" className="underline" onClick={() => dispatch(loadModels())}>Retry</button>}
      </p>}
      <div className="mt-3 flex items-center justify-between gap-3">
        <label className="relative flex min-w-0 items-center gap-2 rounded-full bg-accent/10 px-3 py-2 text-sm text-ink focus-within:ring-2 focus-within:ring-accent">
          <Box size={16} className="shrink-0 text-accent" />
          <span className="truncate">{model || (modelError ? "Unavailable" : "Loading models…")}</span>
          <ChevronDown size={15} className="shrink-0" />
          <select aria-label="AI model" value={model} disabled={!models.length}
            onChange={event => dispatch(selectModel(event.target.value))}
            className="absolute inset-0 w-full cursor-pointer opacity-0">
            {models.map(name => <option key={name} value={name}>{name}</option>)}
          </select>
        </label>
        {thread?.sending ? (
          <button type="button" aria-label="Stop generating" title="Stop generating"
            onClick={() => stopGenerating(id)}
            className="flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-3 text-sm text-white sm:px-4">
            <Square size={14} fill="currentColor" />
            <span className="hidden sm:inline">Stop generating</span>
          </button>
        ) : (
          <button disabled={!canSend} aria-label="Send message" className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-white disabled:cursor-default disabled:opacity-60">
            <ArrowUp size={21} />
          </button>
        )}
      </div>
    </form>
  );
}

