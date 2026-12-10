"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { INK } from "./Envelope";
import "./letter.css";

export type LetterStage = "fly" | "open" | "read" | "done";

type LetterRevealProps = Omit<ComponentPropsWithoutRef<"section">, "children"> & {
  /** Where the letter flies in from, usually what <LetterButton onOpen> gave you. Leave it out and the envelope pops up in the middle. */
  from?: DOMRect | null;
  /** One or two characters on the envelope's wax seal. */
  seal?: string;
  /** Called once the message is fully shown and interactive, e.g. to focus an input. */
  onOpened?: () => void;
  /** The message. Mark the element the note should turn into with data-letter-card; the other children rise in around it. */
  children: ReactNode;
};

// Meant to be shown after a click (on the client); on the server it assumes motion is fine.
const reduceMotion = () => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const FLY_MS = 850, POP_MS = 600, OPEN_MS = 1000, READ_MS = 900;

// Shows a message by opening a letter. In stages: the envelope flies in from `from` (or pops up) to the middle ("fly"); its flap opens
// and the note rises out ("open"); the envelope drops away while the note grows into the [data-letter-card] element and the rest of the
// children rise in ("read"); then it is a plain page ("done"). With reduced motion it starts at "done". Usage: README.md in this folder.
// It renders a <section> with your className and props: style that as the message's page.
export function LetterReveal({ from = null, seal = "?", onOpened, className, children, ...rest }: LetterRevealProps) {
  const [stage, setStage] = useState<LetterStage>(() => (reduceMotion() ? "done" : "fly"));
  const root = useRef<HTMLElement>(null), env = useRef<HTMLDivElement>(null), paper = useRef<HTMLDivElement>(null);
  const opened = useRef(onOpened);
  useEffect(() => { opened.current = onOpened; });

  useLayoutEffect(() => {
    if (stage === "fly" && env.current) {
      // From the small letter's box to the envelope's own, in an arc with a little overshoot; or, with no `from`, a pop.
      const e = env.current.getBoundingClientRect();
      const dx = from ? from.left + from.width / 2 - (e.left + e.width / 2) : 0, dy = from ? from.top + from.height / 2 - (e.top + e.height / 2) : 0;
      const fly = from
        ? env.current.animate([
          { transform: `translate(${dx}px,${dy}px) scale(${from.width / e.width}) rotate(-10deg)`, easing: "cubic-bezier(.4,0,.6,1)" },
          { offset: 0.45, transform: `translate(${dx * 0.4}px,${dy * 0.4 - 90}px) scale(.55) rotate(-16deg)`, easing: "cubic-bezier(.3,0,.2,1)" },
          { offset: 0.82, transform: "translate(0,-10px) scale(1.05) rotate(3deg)", easing: "ease-in-out" },
          { transform: "none" },
        ], { duration: FLY_MS })
        : env.current.animate([
          { transform: "translateY(30%) scale(.2) rotate(-12deg)", opacity: 0, easing: "cubic-bezier(.2,1.3,.4,1)" },
          { offset: 0.7, transform: "scale(1.05) rotate(2deg)", opacity: 1 },
          { transform: "none" },
        ], { duration: POP_MS });
      fly.onfinish = () => setStage("open");
      return () => fly.cancel();
    }
    if (stage === "open") {
      const timer = setTimeout(() => setStage("read"), OPEN_MS);
      return () => clearTimeout(timer);
    }
    if (stage === "read") {
      // The note in the envelope becomes the card: start the card on the note's box and let it settle into its own.
      const card = root.current?.querySelector<HTMLElement>("[data-letter-card]");
      const p = paper.current?.getBoundingClientRect(), c = card?.getBoundingClientRect();
      if (card && p && c && c.width && c.height) {
        card.animate([
          { transformOrigin: "0 0", transform: `translate(${p.left - c.left}px,${p.top - c.top}px) scale(${p.width / c.width},${p.height / c.height})` },
          { transformOrigin: "0 0", transform: "none" },
        ], { duration: 700, easing: "cubic-bezier(.2,.9,.25,1)" });
      }
      const timer = setTimeout(() => setStage("done"), READ_MS);
      return () => clearTimeout(timer);
    }
    if (stage === "done") opened.current?.();
  }, [stage, from]);

  return (
    <>
      <section {...rest} ref={root} className={className ? `letter-reveal ${className}` : "letter-reveal"} data-stage={stage}>{children}</section>
      {stage !== "done" && (
        <div className={`letter-intro ${stage}`} aria-hidden="true">
          <div className="letter-env" ref={env}>
            <div className="letter-env-back" />
            <div className="letter-env-paper" ref={paper}><i /><i /><i /></div>
            <svg className="letter-env-front" viewBox="0 0 120 84" preserveAspectRatio="none">
              <path d="M3 20L60 54L117 20V77Q117 81 113 81H7Q3 81 3 77Z" fill="#fff3dc" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              <path d="M5 79L50 47M115 79L70 47" stroke={INK} strokeWidth="2.5" strokeLinecap="round" opacity=".45" vectorEffect="non-scaling-stroke" />
            </svg>
            <div className="letter-env-flap">
              <svg viewBox="0 0 120 50" preserveAspectRatio="none">
                <path d="M3 3L60 47L117 3Z" fill="#f6dcc0" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              </svg>
              <span className="letter-env-seal">{seal}</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
