# Letter pop-up

Shows a message by opening a letter. It's the same animation as the coconut easter egg on the main menu, ready to reuse anywhere.

It has two parts, and you can use them together or separately:

- **`LetterButton`**: a small envelope that pops in, then floats, glowing and twinkling, until someone clicks it.
- **`LetterReveal`**: the message itself. The envelope flies in from the button (or pops up in the middle), opens, and its note grows into your card. Then the rest of the page rises in around the card.

## Quick start

```tsx
"use client";

import { useState } from "react";
import { LetterButton } from "@/components/ui/letter/LetterButton";
import { LetterReveal } from "@/components/ui/letter/LetterReveal";

export function SecretNote() {
  const [from, setFrom] = useState<DOMRect | null>(null);   // where the clicked letter was
  const [open, setOpen] = useState(false);

  return (
    <>
      {!open && <LetterButton onOpen={(rect) => { setFrom(rect); setOpen(true); }} label="Read the note" />}

      {open && (
        <div className="my-overlay">               {/* any full-screen layer you like */}
          <LetterReveal from={from} className="scene info-scene">
            <button className="back" onClick={() => setOpen(false)}>← BACK</button>
            <h2>You found a note</h2>
            <article className="info-card" data-letter-card>
              <p>Your message goes here.</p>
            </article>
          </LetterReveal>
        </div>
      )}
    </>
  );
}
```

`scene`, `info-scene`, `info-card` and `back` are the main menu's styles, from `src/features/main-menu/main-menu.css`. They only apply where the main menu is loaded (as for the coconut puzzle). Anywhere else, style the message with your own classes; the letter itself brings its own styles.

## LetterButton

| Prop | What it does |
|---|---|
| `onOpen(rect)` | **Required.** Runs on click. You get the envelope's box on screen; pass it to `LetterReveal` as `from`. |
| `seal` | One or two characters on the wax seal. Default `"?"`. |
| `label` | What screen readers announce, and the hover tooltip. Default `"Open the letter"`. |
| `className`, `style`, … | Any other `<button>` prop. Use them to place and size it. |

- **Size:** it's 88 px wide by default and keeps the envelope's shape at any width. Set `width` on your class or in `style`.
- **Placing it:** it's in the normal page flow by default. Give it `position: absolute` (and `left`/`top`) through your class to float it somewhere. Your class always wins over its defaults.
- **Where it pops in from:** set these CSS variables on the button, relative to the envelope's own size. By default it rises from just below.
  - `--letter-from-x` (default `0`)
  - `--letter-from-y` (default `120%`)
  - `--letter-from-rotate` (default `-20deg`)

  The coconut uses `{ "--letter-from-x": "-34%", "--letter-from-y": "215%", "--letter-from-rotate": "-30deg" }` so the letter rises out of the cracked shell.
- It's a real `<button>`, so it also works with the keyboard (Tab, then Enter).

## LetterReveal

| Prop | What it does |
|---|---|
| `from` | Where the letter flies in from, usually the `rect` from `LetterButton`. Leave it out and the envelope pops up in the middle of the screen. |
| `seal` | One or two characters on the envelope's seal. Default `"?"`. |
| `onOpened()` | Runs once the message is fully shown, for example to focus an input. |
| `children` | Your message. |
| `className`, `aria-labelledby`, … | Any other `<section>` prop. It renders a `<section>`, so style it as the message's page. |

- **The card:** put `data-letter-card` on the element the note should turn into, usually your main card. Leave it out and everything just fades in.
- **Rising in:** the section's other direct children rise in one after another. The first three are staggered, so put your heading near the top.
- **Where it shows:** the envelope covers the whole screen. Inside a container that has a `transform`, `filter` or `backdrop-filter` (like the main menu's scene layer), it covers that container instead. Put `LetterReveal` in a full-screen layer.
- **When to show it:** only after a click (client side). It doesn't run on page load.

## Good to know

- **Reduced motion:** if the visitor has turned animations off, `LetterButton` just appears and `LetterReveal` shows the message straight away.
- **Timing:** about 0.9 s to fly in, 1 s to open, then 0.9 s for the card to settle. The timings are at the top of `LetterReveal.tsx`, and the styles are in `letter.css`.
- **Colours:** it uses the site's colour tokens (`--pink`, `--yellow`, `--ink`, `--white`) and the Anton font, so it matches the rest of the site.
- **Example:** see `src/features/coconut/CoconutPalm.tsx` and `CoconutPuzzle.tsx`.
