import { Assistant, Waves } from "./SkyArt";
import { BookOpen, CodeXml, ListChecks, PenLine } from "lucide-react";

const examples = [
  [PenLine, "Draft an email", "Turn notes into a follow-up", "bg-violet-100 text-violet-600", "md:left-0 md:top-[12%]"],
  [CodeXml, "Explain a function", "Walk through it line by line", "bg-sky-100 text-blue-600", "md:right-0 md:top-[12%]"],
  [BookOpen, "Learn a concept", "Break it down with examples", "bg-amber-100 text-orange-600", "md:left-[3%] md:bottom-[16%]"],
  [ListChecks, "Plan a project", "Map out the next steps", "bg-emerald-100 text-teal-600", "md:right-[3%] md:bottom-[16%]"],
];

function Orbits() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1100 400" preserveAspectRatio="none"
      className="absolute inset-0 hidden size-full fill-none stroke-white/25 md:block">
      <ellipse cx="550" cy="200" rx="457" ry="193" />
      <ellipse cx="550" cy="200" rx="310" ry="132" />
      <path stroke="white" strokeOpacity=".65" strokeWidth="1.5"
        d="M200 78 C340 78 340 174 474 174 M900 78 C760 78 760 174 626 174
           M230 306 C360 306 360 230 474 230 M870 306 C740 306 740 230 626 230" />
      <g className="fill-white/75 stroke-none">
        <path d="M348 42h5v5h-5z M758 111h5v5h-5z M297 272h5v5h-5z M667 320h6v6h-6z M990 249h5v5h-5z M416 382h5v5h-5z" />
      </g>
    </svg>
  );
}

export default function HeroScene() {
  return (
    <div className="relative isolate px-5 pb-28 md:mt-1 md:px-8 md:pb-[clamp(5rem,9vw,9rem)]">
      <div className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_55%_80%_at_50%_88%,#fff_0%,#ffffff60_48%,transparent_100%)]" />
      <div className="relative mx-auto max-w-275 md:h-[clamp(20rem,30vw,25rem)]">
        <Orbits />
        <Assistant className="mx-auto w-36 md:absolute md:top-1/2 md:left-1/2 md:w-[21%] md:-translate-x-1/2 md:translate-y-[-57%]" />
        <ul className="mx-auto mt-4 grid max-w-sm gap-2 text-left sm:max-w-2xl sm:grid-cols-2 md:mt-0">
          {examples.map(([Icon, title, subtitle, color, position]) => (
            <li key={title} className={`flex items-center gap-3 rounded-2xl bg-white px-3 py-2.5 pr-5 shadow-lg shadow-indigo-950/10 md:absolute md:rounded-full lg:min-w-62 ${position}`}>
              <span className={`grid size-9 shrink-0 place-items-center rounded-full ${color}`}>
                <Icon className="size-[1.1875rem]" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-[#1b1731]">{title}</h2>
                <p className="text-xs text-zinc-500">{subtitle}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <Waves />
    </div>
  );
}


