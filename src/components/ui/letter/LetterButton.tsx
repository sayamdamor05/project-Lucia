"use client";

import { useRef, type ComponentPropsWithoutRef } from "react";
import { Envelope } from "./Envelope";
import "./letter.css";

type LetterButtonProps = Omit<ComponentPropsWithoutRef<"button">, "onClick" | "children"> & {
  /** Called on click with the envelope's box on screen: pass it to <LetterReveal from={...}> so the letter flies from here. */
  onOpen: (from: DOMRect) => void;
  /** One or two characters on the wax seal. */
  seal?: string;
  /** What screen readers announce, and the hover tooltip. */
  label?: string;
};

// A small envelope that pops in, then floats, glowing and twinkling, until it is clicked. Usage: README.md in this folder.
// Size and place it with className or style (it keeps the envelope's shape from its width). Where it pops in from can be changed
// with the CSS variables --letter-from-x, --letter-from-y and --letter-from-rotate (see letter.css).
export function LetterButton({ onOpen, seal = "?", label = "Open the letter", className, ...rest }: LetterButtonProps) {
  const envelope = useRef<HTMLSpanElement>(null);
  return (
    <button type="button" aria-label={label} title={label} {...rest} className={className ? `letter-btn ${className}` : "letter-btn"}
      onClick={() => envelope.current && onOpen(envelope.current.getBoundingClientRect())}>
      <i className="letter-btn-glow" />
      <span className="letter-btn-pop"><span className="letter-btn-float" ref={envelope}><Envelope seal={seal} /></span></span>
      <span className="letter-btn-sparkle s1" /><span className="letter-btn-sparkle s2" /><span className="letter-btn-sparkle s3" />
    </button>
  );
}
