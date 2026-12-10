"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactElement } from "react";
import art from "@/content/scene-art.json";
import { backdrop, type Layer } from "@/content/scene-layout";
import { INK } from "@/components/ui/letter/Envelope";
import { LetterButton } from "@/components/ui/letter/LetterButton";
import "./coconut.css";

// Easter egg on the menu's palm (scene-layout backdrop "palm-right"). Hover: the tree sways a little. Tap: it shakes, harder each time.
// Third tap: one coconut of the painted cluster drops, bounces, rolls up to the back of the auto, bonks it and cracks open, and a letter
// floats up out of it. Clicking the letter hands its position to onOpen, which flies it into the puzzle (CoconutPuzzle.tsx).
// Positions are pixels on the palm image (public/intro/layers/palm-right.webp), so they follow the tree wherever the layout puts it.
const [PW, PH] = art["palm-right"];
const NUT = { x: 411, y: 452, w: 38, h: 48 };   // box around the bottom-left coconut of the painted cluster: this one falls
const CX = NUT.x + NUT.w / 2, CY = NUT.y + NUT.h / 2;
const GROW = 2.1;                               // it falls towards us, onto the promenade in front of the tree, so it ends up bigger (and easy to see)
const R = ((NUT.w + NUT.h) / 4) * GROW;         // its rolling radius on the floor
const TAPS = 3;
const BASE = "37.5% 98.6%";                     // the trunk's foot, so the tree bends from the ground up

// Where the auto is, in palm-image pixels: the coconut rolls to its back bumper and rests on the floor beside its rear wheel.
const layer = (name: string) => {
  const found = backdrop.items.find((i): i is Layer => typeof i === "object" && i.name === name);
  if (!found) throw new Error(`coconut: scene-layout backdrop has no "${name}" layer`);
  return found;
};
const palm = layer("palm-right"), auto = layer("rickshaw");
const k = (palm.h ?? (palm.w! * PH) / PW) / PH;   // canvas px per palm px
const toX = (x: number) => (x - palm.left) / k, toY = (y: number) => (y - (palm.bottom - k * PH)) / k;
const [AW, AH] = art.rickshaw;
const autoH = auto.h ?? (auto.w! * AH) / AW, autoW = (autoH * AW) / AH;
const FLOOR = toY(auto.bottom - autoH * 0.05);   // 95% down the rickshaw image: the floor beside its rear wheel
const STOP = toX(auto.left + autoW) + R + 4;     // its rear bumper is the image's right edge
const REST = FLOOR - R;                          // coconut centre when it lies on the floor

// Clickable area: a rough outline of the crown and trunk (the image box itself is mostly empty sky).
const outline = [[10, 250], [130, 75], [590, 0], [799, 290], [740, 630], [560, 700], [480, 560], [470, 700], [430, 1000], [390, 1250], [440, 1400],
  [90, 1420], [290, 1250], [380, 950], [420, 620], [330, 760], [170, 700], [10, 540]];
const hitShape = `polygon(${outline.map(([x, y]) => `${((100 * x) / PW).toFixed(1)}% ${((100 * y) / PH).toFixed(1)}%`).join(",")})`;
const pctX = (x: number) => `${(100 * x) / PW}%`, pctY = (y: number) => `${(100 * y) / PH}%`;

// The drop, worked out from simple physics so it never speeds up once it has landed. It falls from the cluster (at the screen's right
// edge) under gravity while drifting left at a steady speed, so the fall is an arc; lands left of the trunk; bounces twice, each bounce
// lower and shorter, losing a little sideways speed at each touch; then rolls on at the speed it had and brakes steadily along the
// promenade, creeping up to the auto's back bumper, tapping it and rocking back a hair.
// Two keyframe tracks over the same time: the sideways one (transform: x, spin, size) and the vertical one (the translate property).
const FALL_MS = 760;        // time to fall from the tree to the floor
const BOUNCE = 0.3;         // each bounce leaves the floor at this share of the speed it hit it with
const VX = 0.5;             // sideways speed while falling, palm px per ms
const GRIP = 0.92;          // share of the sideways speed kept at each touch of the floor
const HIGH = REST - CY;     // drop height
const B1 = 2 * BOUNCE * FALL_MS, B2 = BOUNCE * B1;                         // time in the air on each bounce
const land = CX - VX * FALL_MS, hop1 = land - VX * GRIP * B1, hop2 = hop1 - VX * GRIP ** 2 * B2;
const ROLL = [0.3, 0.62, 0.6, 0.96] as const;                              // braking: starts at 0.62/0.3 of its mean speed, still creeping at the end
const ROLL_MS = ((ROLL[1] / ROLL[0]) * (hop2 - STOP)) / (VX * GRIP ** 3);  // so it rolls away from the last bounce at the speed it came in with
const TAP_MS = 520;
const t1 = FALL_MS, t2 = t1 + B1, t3 = t2 + B2, t4 = t3 + ROLL_MS, DROP_MS = t4 + TAP_MS;
const at = (t: number) => t / DROP_MS;
const LAND = at(t1), BONK = at(t4);
// Spin: a little in the air, then exactly the distance rolled.
const AIR_SPIN = 120;
const spin = (x: number) => x >= land ? (-AIR_SPIN * (CX - x)) / (CX - land) : -AIR_SPIN - ((land - x) / R) * (180 / Math.PI);
const across = (x: number, offset: number, easing = "linear", scale = GROW): Keyframe =>
  ({ offset, easing, transform: `translate(${(100 * (x - CX)) / NUT.w}%,0) rotate(${spin(x)}deg) scale(${scale})` });
const down = (y: number, offset: number, easing?: string): Keyframe => ({ offset, easing, translate: `0 ${(100 * (y - CY)) / NUT.h}%` });
const acrossFrames: Keyframe[] = [
  across(CX, 0, "linear", 1),
  across(land, LAND),
  across(hop1, at(t2)),
  across(hop2, at(t3), `cubic-bezier(${ROLL.join(",")})`),
  across(STOP, BONK, "ease-out"),
  across(STOP + 3, at(t4 + 220), "ease-in-out"),
  across(STOP + 1, 1),
];
const rising = "cubic-bezier(.33,.67,.67,1)", falling = "cubic-bezier(.33,0,.67,.33)";   // gravity: slowing to the top, speeding up coming down
const downFrames: Keyframe[] = [
  down(CY, 0, falling),
  down(REST, LAND, rising),
  down(REST - BOUNCE ** 2 * HIGH, at(t1 + B1 / 2), falling),
  down(REST, at(t2), rising),
  down(REST - BOUNCE ** 4 * HIGH, at(t2 + B2 / 2), falling),
  down(REST, at(t3)),
  down(REST, 1),
];

const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
// Same guard as the menu keys: nothing happens until the intro has landed on the menu.
const menuReady = () => !!document.querySelector(".opening.done");
// A decaying wobble: rotate a degrees, swing back, settle.
const wobble = (a: number) => [0, a, -0.8 * a, 0.55 * a, -0.3 * a, 0.12 * a, 0].map((d) => ({ transform: `rotate(${d}deg)` }));

type Phase = "hang" | "fall" | "open" | "sent";

// onOpen gets the letter's box on screen and returns whether the puzzle opened (the menu may be busy).
export function CoconutPalm({ img, box, onOpen }: { img: ReactElement<{ src: string }>; box: CSSProperties; onOpen: (from: DOMRect) => boolean }) {
  const shake = useRef<HTMLDivElement>(null), nut = useRef<HTMLDivElement>(null), swing = useRef<HTMLDivElement>(null);
  const taps = useRef(0), timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [hover, setHover] = useState(false), [phase, setPhase] = useState<Phase>("hang");
  const [round, setRound] = useState(0);   // which coconut this is: each one is a new element (see the nut below)
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (ms: number, fn: () => void) => { timers.current.push(setTimeout(fn, ms)); };

  // Once the puzzle is up (and the tree hidden behind it), grow a fresh coconut so the egg can be found again, as often as you like.
  const regrow = () => later(1400, () => { taps.current = 0; setRound((r) => r + 1); setPhase("hang"); });

  const drop = () => {
    setPhase("fall");
    nut.current?.animate(downFrames, { duration: DROP_MS, fill: "forwards" });
    const fall = nut.current?.animate(acrossFrames, { duration: DROP_MS, fill: "forwards" });
    if (fall) fall.onfinish = () => setPhase("open");
  };

  const tap = () => {
    if (!menuReady() || phase !== "hang") return;
    const n = ++taps.current;
    if (reduceMotion()) { if (n >= TAPS) setPhase("open"); return; }
    shake.current?.animate(wobble(0.9 + 0.8 * n), { duration: 650 + 80 * n, easing: "ease-out" });
    swing.current?.animate(wobble(9 * n), { duration: 700, easing: "ease-out" });
    if (n >= TAPS) later(220, drop); // let go near the top of the last shake
  };

  const send = (from: DOMRect) => {
    if (phase !== "open") return;
    if (onOpen(from)) { setPhase("sent"); regrow(); }
  };

  // The coconut is a window onto the palm image itself, so it is exactly the painted one; the scar under it covers the gap it leaves.
  const crop: CSSProperties = { width: `${(100 * PW) / NUT.w}%`, height: `${(100 * PH) / NUT.h}%`, left: `${(-100 * NUT.x) / NUT.w}%`, top: `${(-100 * NUT.y) / NUT.h}%` };
  const nutBox: CSSProperties = { left: pctX(NUT.x), top: pctY(NUT.y), width: pctX(NUT.w), height: pctY(NUT.h) };
  const cracked = phase === "open" || phase === "sent";

  return (
    <div className={`coco-tree${hover ? " hover" : ""}`} style={box}>
      <div className="coco-shake" ref={shake} style={{ transformOrigin: BASE }}>
        <div className="coco-sway" style={{ transformOrigin: BASE }}>
          {img}
          <i className="coco-scar" style={nutBox} />
          {/* Gone once it cracks (the halves take over), and a new element for every coconut: nothing of the last drop (its animations,
              its hiding) carries over to the next, which Chromium does not always repaint correctly on a reused element. */}
          {!cracked && (
            <div key={round} className={`coco-nut${round ? " regrow" : ""}`} ref={nut} style={nutBox}>
              {/* eslint-disable-next-line @next/next/no-img-element -- a cropped copy of the layer image, positioned in % like the layer itself */}
              <div className="coco-swing" ref={swing}><img src={img.props.src} alt="" style={crop} /></div>
            </div>
          )}
          <div className="coco-hit" style={{ clipPath: hitShape }}
            onPointerEnter={() => setHover(menuReady())} onPointerLeave={() => setHover(false)} onClick={tap} />
        </div>
      </div>
      {phase === "fall" && <>
        <i className="coco-dust" style={{ left: pctX(land), top: pctY(FLOOR), width: pctX(NUT.w * GROW * 2.4), animationDelay: `${t1}ms` }} />
        <i className="coco-bonk" style={{ left: pctX(STOP - R), top: pctY(REST), width: pctX(NUT.w * GROW * 1.2), animationDelay: `${t4}ms` }} />
      </>}
      {cracked && (
        <div className={`coco-halves${phase === "sent" ? " out" : ""}`} style={{ left: pctX(STOP), top: pctY(FLOOR), width: pctX(NUT.w * GROW * 2.4) }}>
          <i className="coco-burst" />
          <Half side="left" /><Half side="right" />
        </div>
      )}
      {/* The shared pop-up letter (src/components/ui/letter), springing up out of the halves. */}
      {phase === "open" && (
        <LetterButton className="coco-letter" onOpen={send}
          style={{ left: pctX(STOP + R), top: pctY(FLOOR - 2 * R - 95), width: pctX(100), "--letter-from-x": "-34%", "--letter-from-y": "215%", "--letter-from-rotate": "-30deg" } as CSSProperties} />
      )}
    </div>
  );
}

// Drawn to match the painted coconuts: mauve-brown shell, deep purple ink line, a few hatch strokes.
function Shell({ id }: { id: string }) {
  return (
    <radialGradient id={id} cx="36%" cy="30%" r="80%">
      <stop offset="0" stopColor="#e0a08e" /><stop offset=".45" stopColor="#a8687a" /><stop offset="1" stopColor="#5a2660" />
    </radialGradient>
  );
}

function Half({ side }: { side: "left" | "right" }) {
  return (
    <svg viewBox="0 0 100 70" className={`coco-svg coco-half ${side}`}>
      <defs><Shell id={`coco-half-${side}`} /></defs>
      <path d="M4 26C4 54 26 67 50 67C74 67 96 54 96 26Z" fill={`url(#coco-half-${side})`} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <g stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" opacity=".75"><path d="M70 56q9-6 12-15" /><path d="M24 54q-6-5-8-12" /></g>
      <ellipse cx="50" cy="26" rx="46" ry="20" fill="#fff3dc" stroke={INK} strokeWidth="5" />
      <ellipse cx="50" cy="28" rx="32" ry="12" fill="#efd4b6" />
      <ellipse cx="41" cy="25" rx="12" ry="3.4" fill="#fff" opacity=".9" />
    </svg>
  );
}
