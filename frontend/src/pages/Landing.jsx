import ThemeSwitch from "../components/ThemeSwitch";
import { ArrowRight, CodeXml, Lightbulb, PenLine } from "lucide-react";
import { Link } from "react-router-dom";
import Brand from "../components/Brand";
import HeroScene from "../components/HeroScene";

const features = [
  [Lightbulb, "Explore ideas", "Brainstorm a project or see a familiar problem from a new angle."],
  [PenLine, "Write with clarity", "Turn rough notes into a first draft, then refine the tone and structure."],
  [CodeXml, "Work through code", "Trace a bug, compare solutions, or learn how a function works."],
];

export default function Landing() {
  return (
    <div className="landing-page flex min-h-dvh flex-col">
      <div className="relative isolate flex flex-1 flex-col overflow-hidden bg-linear-to-b from-[#191545] via-[#5345ef] via-45% to-[#dedaff] text-white light:from-[#fafaff] light:via-[#dad7ff] light:to-[#9386ff] light:text-ink">
        <header className="mx-auto flex h-18 w-full max-w-6xl items-center justify-between px-3 sm:h-20 sm:px-8">
          <Brand />
          <nav className="flex items-center gap-2 text-xs font-medium min-[420px]:text-sm sm:gap-6">
            <ThemeSwitch />
            <Link to="/register" className="hover:underline">Sign up</Link>
            <Link to="/login" className="rounded-full bg-white px-3 py-2.5 max-[359px]:hidden text-[#201952] hover:bg-violet-100 light:bg-primary light:text-white light:hover:bg-indigo-700 sm:px-5">
              Get started
            </Link>
          </nav>
        </header>
        <section aria-labelledby="hero-title" className="flex flex-1 flex-col pt-10 text-center sm:pt-14">
          <div className="relative z-10 my-auto px-5">
            <h1 id="hero-title" className="text-[clamp(2.35rem,6vw,4.5rem)] leading-[1.03] font-medium tracking-[-0.055em]">
              The Next Generation<br />of Intelligence.
            </h1>
            <p className="mx-auto mt-5 max-w-lg text-balance text-base leading-relaxed text-indigo-50 light:text-indigo-950 sm:text-xl sm:leading-7">
              NexMind is your AI assistant for writing, coding, and thinking through complex questions.
            </p>
            <Link to="/login" className="mt-6 inline-flex items-center gap-3 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#211854] light:bg-primary light:text-white light:hover:bg-indigo-700 shadow-lg shadow-indigo-950/15 hover:bg-violet-100">
              Start chatting <ArrowRight className="size-[1.0625rem]" />
            </Link>
          </div>
          <HeroScene />
        </section>
      </div>
      <main aria-label="What you can do with NexMind" className="mx-auto grid w-full max-w-6xl gap-7 px-6 py-12 sm:px-8 md:grid-cols-3 md:gap-0 md:divide-x md:divide-line">
        {features.map(([Icon, title, description]) => (
          <article key={title} className="md:px-6 md:first:pl-0 md:last:pr-0 lg:px-10">
            <h2 className="flex items-center gap-3 text-lg font-medium tracking-tight">
              <Icon strokeWidth={1.8} className="size-[1.3125rem] text-accent" /> {title}
            </h2>
            <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-muted">{description}</p>
          </article>
        ))}
      </main>
    </div>
  );
}



