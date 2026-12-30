import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { deleteChat, renameChat } from "../features/chat/chatSlice";

export default function ConversationDialog({ action, dismiss }) {
  const { id, title, type } = action;
  const deleting = type === "delete";
  const [name, setName] = useState(title);
  const [error, setError] = useState("");
  const dialog = useRef(null);
  const dispatch = useDispatch();
  const busy = useSelector(({ chat }) => Boolean(chat.renameRequest || chat.deleteRequest));

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    element.querySelector("input")?.select();
    return () => element.close();
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (busy || (!deleting && !name.trim())) return;
    setError("");
    try {
      const request = deleting ? deleteChat(id) : renameChat({ id, title: name.trim() });
      await dispatch(request).unwrap();
      dismiss();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="chat-action-title"
      onKeyDown={event => event.stopPropagation()}
      onCancel={event => {
        event.preventDefault();
        if (!busy) dismiss();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-3xl border border-line bg-panel p-6 text-ink shadow-xl backdrop:bg-black/60">
      <form onSubmit={submit}>
        <h2 id="chat-action-title" className="text-lg font-semibold">
          {deleting ? "Delete conversation?" : "Rename conversation"}
        </h2>
        {deleting ? (
          <p className="mt-3 text-sm leading-relaxed wrap-anywhere text-muted">
            “{title}” and all its messages will be permanently deleted.
          </p>
        ) : (
          <input aria-label="Conversation title" value={name} maxLength={255} required
            disabled={busy} onChange={event => setName(event.target.value)}
            className="mt-4 w-full rounded-xl border border-line bg-field px-3 py-2.5 text-sm outline-none focus:border-accent" />
        )}
        {error && <p role="alert" className="mt-3 text-sm text-rose-300 light:text-rose-700">{error}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" disabled={busy} onClick={dismiss}
            className="cursor-pointer rounded-full border border-line px-4 py-2 text-sm hover:bg-accent/10">Cancel</button>
          <button type="submit" disabled={busy || (!deleting && (!name.trim() || name.trim() === title))}
            className={`primary-button cursor-pointer px-5 py-2 disabled:cursor-default disabled:opacity-50 ${deleting ? "bg-rose-600 hover:bg-rose-700" : ""}`}>
            {deleting ? (busy ? "Deleting…" : "Delete") : (busy ? "Saving…" : "Save")}
          </button>
        </div>
      </form>
    </dialog>
  );
}
