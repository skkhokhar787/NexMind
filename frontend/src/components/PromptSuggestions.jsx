import { useDispatch } from "react-redux";
import { editDraft } from "../features/chat/chatSlice";
import { ArrowUpRight, CodeXml, Lightbulb, PenLine, RefreshCw } from "lucide-react";

const prompts = [
  [Lightbulb, "Brainstorm", "Suggest three weekend projects I can build with React", "bg-amber-100 text-amber-700"],
  [CodeXml, "Code", "Explain async and await with a simple example", "bg-sky-100 text-blue-600"],
  [PenLine, "Write", "Draft a friendly follow-up email after an interview", "bg-violet-100 text-violet-600"],
];

export default function PromptSuggestions() {
  const dispatch = useDispatch();
  return (
    <section className="mt-6">
      <div className="mb-3 flex items-center justify-between text-sm text-muted">
        <h2>Suggested prompts</h2>
        <span className="flex items-center gap-1.5 py-1 text-xs">
          <RefreshCw size={14} /> More ideas
        </span>
      </div>
      <div className="grid gap-2 sm:grid-cols-3 sm:gap-3">
        {prompts.map(([Icon, label, prompt, color]) => (
          <button key={label} onClick={() => dispatch(editDraft({ id: "new", text: prompt }))}
            className="flex cursor-pointer items-center gap-3 rounded-2xl border border-line bg-panel p-3 text-left shadow-sm shadow-indigo-950/5 sm:block sm:p-4">
            <span className="flex items-center gap-2 text-sm font-medium sm:mb-3">
              <span className={`grid size-8 place-items-center rounded-full ${color}`}><Icon size={17} /></span>
              <span className="hidden sm:inline">{label}</span>
              <ArrowUpRight size={16} className="ml-auto hidden text-muted sm:block" />
            </span>
            <span className="flex-1 text-sm leading-relaxed text-muted">{prompt}</span>
            <ArrowUpRight size={16} className="text-muted sm:hidden" />
          </button>
        ))}
      </div>
    </section>
  );
}

