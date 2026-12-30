import { useId } from "react";

export function Assistant({ className }) {
  const shellId = useId();
  return (
    <svg aria-hidden="true" viewBox="0 0 240 280"
      className={className}>
      <defs>
        <radialGradient id={shellId} cx="26%" cy="15%" r="90%">
          <stop stopColor="#8de1ff" />
          <stop offset=".36" stopColor="#777aff" />
          <stop offset=".74" stopColor="#5140ec" />
          <stop offset="1" stopColor="#9452ed" />
        </radialGradient>
      </defs>
      <g fill="white">
        <path d="M101 15h5v5h-5z M135 30h7v7h-7z M114 47h9v9h-9z" opacity=".8" />
        <path d="M180 44Q182 59 197 61Q182 63 180 78Q178 63 163 61Q178 59 180 44Z" />
      </g>
      <g className="nexmind-float">
        <path fill={`url(#${shellId})`} d="M92 73Q120 51 148 73L165 86Q173 92 185 96Q216 103 215 136L213 154Q212 166 216 178Q224 208 196 223L177 231Q166 236 158 244Q120 277 82 244Q74 236 63 231L44 223Q16 208 24 178Q28 166 27 154L25 136Q24 103 55 96Q67 92 75 86Z" />
        <g fill="white" className="nexmind-eyes">
          <rect x="88" y="136" width="21" height="51" rx="11" />
          <rect x="131" y="136" width="21" height="51" rx="11" />
        </g>
      </g>
    </svg>
  );
}

export function Waves() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1440 200" preserveAspectRatio="none"
      className="absolute inset-x-0 -bottom-px -z-10 h-25 w-full md:h-[clamp(8rem,14vw,13rem)]">
      <path fill="#e6dfff" fillOpacity=".5" d="M0 23Q220 -23 550 52T1050 42Q1260 -4 1440 18V200H0Z" />
      <path fill="#b9a1ef" d="M0 63C225 15 555 100 730 100S1190 20 1440 56V200H0Z" />
      <path fill="#7960df" d="M0 105C250 64 550 134 730 134S1180 66 1440 96V200H0Z" />
      <path fill="#4938b5" d="M0 138C240 112 580 164 730 164S1210 110 1440 133V200H0Z" />
      <path fill="#281f76" d="M0 166C260 152 580 181 730 181S1150 149 1440 163V200H0Z" />
      <path fill="currentColor" className="text-canvas" d="M0 185Q290 181 730 194Q1150 178 1440 185V200H0Z" />
    </svg>
  );
}



