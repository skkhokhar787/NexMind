import { memo } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

function ChatMessage({ role, content }) {
  if (role === "user") {
    return <p className="ml-auto w-fit max-w-[88%] rounded-2xl bg-accent/15 px-5 py-3 wrap-anywhere whitespace-pre-wrap">{content}</p>;
  }

  return (
    <article>
      <div className="mb-3 flex items-center gap-2 font-semibold">
        <img src="/nexmind.svg" alt="" className="size-6" /> NexMind
      </div>
      <div className="markdown text-ink">
        <Markdown remarkPlugins={[remarkGfm]} disallowedElements={["img"]}>{content}</Markdown>
      </div>
    </article>
  );
}

export default memo(ChatMessage);

