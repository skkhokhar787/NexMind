import { Link } from "react-router-dom";

export default function Brand({ large = false }) {
  return (
    <Link to="/" aria-label="NexMind home" className={`flex items-center gap-2 font-semibold tracking-tight ${large ? "text-[30px]" : "text-xl"}`}>
      <img src="/nexmind.svg" alt="" className={large ? "size-10 light:brightness-75" : "size-7 light:brightness-75"} />
      NexMind
    </Link>
  );
}


