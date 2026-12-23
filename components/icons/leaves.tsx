/**
 * The leaf illustrations used across the site. Each leaf grows in with the
 * `animate-grow` keyframes from its own base (its transform origin).
 */
import type { CSSProperties } from "react";
import type { RequestStatus } from "@/lib/types";
import { cn } from "@/lib/cn";

const GREENS = ["#1c7e4d", "#2f9160", "#12482d"] as const;

type LeafPathProps = {
  d: string;
  fill: string;
  origin: [number, number];
  delay?: number;
  onScroll?: boolean;
};

function GrowingLeaf({ d, fill, origin, delay = 0, onScroll }: LeafPathProps) {
  return (
    <path
      d={d}
      fill={fill}
      className={cn("animate-grow", onScroll && "on-scroll")}
      style={{ transformOrigin: `${origin[0]}px ${origin[1]}px`, animationDelay: `${delay}s` }}
    />
  );
}

/* ── Hero: a stem that draws up, then a leaf opens ───────────── */

type SproutBulletProps = { stemDelay: number; leafDelay: number; short?: boolean };

export function SproutBullet({ stemDelay, leafDelay, short }: SproutBulletProps) {
  return (
    <svg viewBox="0 0 60 72" aria-hidden="true" className="h-[72px] w-[60px] flex-none overflow-visible">
      <path
        className="stem-draw"
        pathLength={100}
        d={short ? "M50 72L50 14" : "M50 72L50 0"}
        stroke="#1c7e4d"
        strokeWidth={3}
        fill="none"
        strokeLinecap="round"
        style={{ animationDelay: `${stemDelay}s` }}
      />
      <GrowingLeaf
        d="M50.0 52.0C42.9 33.6 25.4 25.8 8.5 26.6C16.9 46.9 32.6 59.2 50.0 52.0Z"
        fill="#1c7e4d"
        origin={[50, 52]}
        delay={leafDelay}
      />
    </svg>
  );
}

/* ── Topics: one leaf, grows as it scrolls in, tilts on hover ── */

export function TopicLeaf({ index }: { index: number }) {
  return (
    <svg
      viewBox="0 0 44 44"
      aria-hidden="true"
      className="size-11 flex-none overflow-visible transition-transform duration-[350ms] ease-[cubic-bezier(.2,.8,.25,1)] group-hover:scale-[1.18] group-hover:-rotate-[14deg]"
    >
      <GrowingLeaf
        d="M38.0 38.0C38.1 19.7 24.9 6.9 9.0 1.9C10.1 21.6 20.2 37.6 38.0 38.0Z"
        fill={GREENS[index % GREENS.length]}
        origin={[38, 38]}
        onScroll
      />
    </svg>
  );
}

/* ── Pricing: a branch with one leaf per tier ─────────────────── */

const SPRIG_LEAVES: Record<number, Array<{ d: string; origin: [number, number] }>> = {
  1: [
    { d: "M34.0 74.0C23.9 48.9 -2.7 35.9 -29.0 34.8C-15.9 60.7 7.9 79.0 34.0 74.0Z", origin: [34, 74] },
  ],
  3: [
    { d: "M34.0 74.0C23.5 52.3 -1.0 42.2 -24.3 42.6C-11.2 65.1 11.1 80.0 34.0 74.0Z", origin: [34, 74] },
    { d: "M108.6 94.7C113.7 71.0 100.7 48.1 82.0 34.0C78.5 59.8 86.9 85.3 108.6 94.7Z", origin: [109, 95] },
    { d: "M134.5 97.8C113.3 96.2 94.8 110.1 84.6 127.8C107.7 128.0 129.0 117.8 134.5 97.8Z", origin: [134, 98] },
  ],
  6: [
    { d: "M34.0 74.0C24.4 54.2 2.3 44.9 -18.8 45.0C-7.0 65.7 13.2 79.4 34.0 74.0Z", origin: [34, 74] },
    { d: "M71.1 87.0C77.8 66.8 68.7 45.5 54.0 31.4C48.3 53.7 53.0 76.8 71.1 87.0Z", origin: [71, 87] },
    { d: "M87.5 90.9C69.1 91.4 54.3 104.9 47.0 120.6C67.0 119.0 84.5 108.5 87.5 90.9Z", origin: [87, 91] },
    { d: "M134.5 97.8C143.3 76.0 134.8 51.9 119.5 35.3C111.7 59.4 115.3 85.1 134.5 97.8Z", origin: [134, 98] },
    { d: "M151.7 99.0C131.9 99.6 116.0 114.2 108.2 131.4C129.7 129.5 148.5 118.0 151.7 99.0Z", origin: [152, 99] },
    { d: "M196.8 99.3C206.2 80.2 200.2 57.8 187.6 41.8C178.8 63.1 180.3 86.7 196.8 99.3Z", origin: [197, 99] },
  ],
};

export function PlanSprig({ leaves }: { leaves: 1 | 3 | 6 }) {
  return (
    <svg viewBox="-40 10 290 150" aria-hidden="true" className="block h-auto w-[220px] overflow-visible">
      <path
        className="stem-draw on-scroll"
        pathLength={100}
        d="M232 96C180 104 90 100 34 74"
        fill="none"
        stroke="#12482d"
        strokeWidth={3.5}
        strokeLinecap="round"
      />
      {SPRIG_LEAVES[leaves].map((leaf, i) => (
        <GrowingLeaf key={i} d={leaf.d} origin={leaf.origin} fill={GREENS[i % GREENS.length]} onScroll />
      ))}
    </svg>
  );
}

/* ── FAQ: a bud that turns when its answer opens ──────────────── */

export function FaqBud() {
  return (
    <svg
      viewBox="0 0 44 44"
      aria-hidden="true"
      className="size-9 flex-none origin-[50%_60%] transition-transform duration-400 ease-[cubic-bezier(.2,.8,.25,1)] group-open:-rotate-90"
    >
      <path d="M22.0 40.0C33.5 29.9 31.5 15.5 22.0 4.0C12.5 15.5 10.5 29.9 22.0 40.0Z" fill="#1c7e4d" />
    </svg>
  );
}

/* ── Booking: a plant whose leaves sway gently ────────────────── */

const PLANT_LEAVES = [
  { d: "M230.0 440.0C168.1 377.5 67.5 311.1 -16.1 263.8C49.6 344.7 146.5 418.1 230.0 440.0Z", fill: "#12482d" },
  { d: "M230.0 440.0C187.9 340.7 103.1 218.1 27.8 125.9C70.2 243.9 148.0 371.9 230.0 440.0Z", fill: "#1c7e4d" },
  { d: "M230.0 440.0C223.9 325.2 183.1 170.5 139.0 50.0C144.7 181.5 177.4 338.6 230.0 440.0Z", fill: "#2f9160" },
  { d: "M230.0 440.0C263.4 345.0 263.7 204.2 240.7 89.2C222.1 199.9 213.1 339.7 230.0 440.0Z", fill: "#12482d" },
  { d: "M230.0 440.0C299.5 359.0 351.7 218.2 369.3 92.8C313.1 197.7 252.8 334.1 230.0 440.0Z", fill: "#1c7e4d" },
  { d: "M230.0 440.0C307.7 401.9 386.0 308.6 431.5 213.5C360.4 278.0 276.6 364.9 230.0 440.0Z", fill: "#2f9160" },
  { d: "M230.0 440.0C216.5 367.9 171.8 278.4 126.8 211.8C141.6 294.5 180.0 387.3 230.0 440.0Z", fill: "#58a87e" },
  { d: "M230.0 440.0C269.0 382.0 287.9 287.2 285.1 205.6C255.4 276.6 229.6 369.2 230.0 440.0Z", fill: "#58a87e" },
  { d: "M230.0 440.0C292.5 435.6 368.2 392.1 421.8 338.3C357.1 361.8 279.1 398.8 230.0 440.0Z", fill: "#12482d" },
  { d: "M230.0 440.0C179.6 405.0 101.8 378.0 37.9 363.2C94.0 409.4 170.1 443.0 230.0 440.0Z", fill: "#1c7e4d" },
];

export function SwayingPlant({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 460 440" aria-hidden="true" className={cn("block h-auto w-[min(330px,100%)] overflow-visible", className)}>
      {PLANT_LEAVES.map((leaf, i) => {
        const sway: CSSProperties = {
          transformOrigin: "230px 440px",
          animationDelay: `${-1.3 * i}s`,
          animationDuration: `${7 + (i % 4)}s`,
        };
        return (
          <g key={i} className="animate-sway" style={sway}>
            <GrowingLeaf d={leaf.d} fill={leaf.fill} origin={[230, 440]} delay={0.5 + i * 0.1} />
          </g>
        );
      })}
    </svg>
  );
}

/* ── Booking steps: a leaf that fills and grows as you advance ── */

export function StepLeaf({ reached }: { reached: boolean }) {
  return (
    <svg viewBox="0 0 60 44" aria-hidden="true" className="h-11 w-[60px] overflow-visible">
      <path
        d="M30.0 42.0C41.5 31.4 39.5 16.2 30.0 4.0C20.5 16.2 18.5 31.4 30.0 42.0Z"
        fill={reached ? "#1c7e4d" : "#fff8f3"}
        stroke="#1c7e4d"
        strokeWidth={2}
        className="origin-[30px_42px] transition-[fill,transform] duration-500 ease-[cubic-bezier(.2,.8,.25,1)]"
        style={{ transform: reached ? "scale(1)" : "scale(.62)" }}
      />
    </svg>
  );
}

/* ── Admin: a leaf whose look shows a request's status ────────── */

const STATUS_LOOK: Record<RequestStatus, { fill: string; stroke: string; transform: string }> = {
  new: { fill: "#fff8f3", stroke: "#1c7e4d", transform: "rotate(0deg)" },
  accepted: { fill: "#1c7e4d", stroke: "#1c7e4d", transform: "rotate(0deg) scale(1.08)" },
  rejected: { fill: "#efc3a6", stroke: "#b9805c", transform: "translate(-16px, -7px) rotate(100deg) scale(.86)" },
};

export function StatusLeaf({ status, className }: { status: RequestStatus; className?: string }) {
  const look = STATUS_LOOK[status];
  return (
    <svg viewBox="0 0 44 44" aria-hidden="true" className={cn("flex-none overflow-visible", className)}>
      <path
        d="M22.0 41.0C34.1 30.6 32.0 15.8 22.0 4.0C12.0 15.8 9.9 30.6 22.0 41.0Z"
        fill={look.fill}
        stroke={look.stroke}
        strokeWidth={2.4}
        strokeLinejoin="round"
        className="origin-[22px_41px] transition-[transform,fill,stroke] duration-700 ease-[cubic-bezier(.2,.8,.25,1)]"
        style={{ transform: look.transform }}
      />
    </svg>
  );
}
