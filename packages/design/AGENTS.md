# AGENTS.md — @aphralab/design

Rules for any AI assistant that writes code with the Aphra design kit. The repository rules in `CLAUDE.md` also apply.

## Imports

- Import components and hooks from `@aphralab/design` only. Never import `@aphralab/design/src/...`.
- The site stylesheet, `src/index.css`, has these four lines:

  ```css
  @import 'tailwindcss' source(none);
  @import '@aphralab/design/tokens.css';
  @source '.';
  @source '../packages/design/src';
  ```

  With `source(none)`, Tailwind scans only the listed paths, so a site file outside them needs its own `@source` line.

## Colours

- Only these colours exist: `paper`, `ink`, `black`, `green`, `yellow`, `brown`, `red`. Tailwind default colours such as `neutral-800` do not exist.
- On paper: body text in `ink` or `black`. `red` and `brown` pass for text. `green` is for large text only. `yellow` is never text.
- On black: text in `paper`, `yellow` or `green`.
- Recipe colours come from `RECIPES`. Do not hard-code them.
- No corner radius and no shadow (spec section 5.5): do not use `rounded-*` or `shadow-*` utilities.

## Legal

- Every page shows `HealthWarning`. `LetterPage` and `AgeGate` already include it. Its text cannot change.
- `AgeGate` must wrap every Aphra site before launch. `aphra-web` does not use it yet (sub-project 4).
- Product copy stays objective (loi Évin, article L3323-4): degree, origin, composition, producer, production method, sale terms, way of drinking, smell and taste.

## Fonts

- `font-mono` is DM Mono. `font-script` is Magnolia Cora Script Regular. `font-script-smooth` is Magnolia Cora Script Smooth.
- Never add, convert, upload or commit a Magnolia font file. The MyFonts licences forbid it. Only `aphralab.com` may serve the webfont. No site serves it yet (sub-project 2).
- The "Aphra" wordmark is `Logo`, never text.

## Entry and sound

- `AgeGate` keeps OUI in the browser by default. `remember={false}` shows the envelope on every arrival; `aphra-web` uses it.
- `AgeGate` lies on a solid colour: `backdrop` is `black` (default), `ink`, `brown` or `red`. No picture and no other colour behind the envelope: the health warning must stay readable.
- After OUI the page mounts hidden and its letter column (`LetterPage`, `data-part="letter-sheet"`) comes out of the envelope as an A4 sheet while the envelope drops, in one movement: a still copy that then grows until it lies exactly on the page, then the rest of the page fades in. A page without `LetterPage` gives its centre strip. Do not animate the top of a page on load: the copy is taken 2.6 s after OUI and must match the page.
- Sounds come from `sounds` (`SoundName` lists them), made with Web Audio. Do not add audio files. They stay silent before the visitor's first click or key press, and for visitors who ask for less motion. `sounds.muted = true` turns them off. What the mouse reaches uses `onPointerReach(name)`: one sound at a time, none for a finger.
- The dialog takes the focus on arrival, not OUI: nothing is outlined or circled before the pointer or Tab. Do not put `autoFocus` back.
- OUI and NON use `CircledLink` with `reveal="hover"`. Links in running text use `reveal="hover" nudge`: the word jumps a little and circles itself now and then, and the ellipse is drawn under the pointer (Jérôme, 24 December 2026). Menu rows are circled under the pointer too. Navigation links outside the text keep the default, always drawn.

## Pages

- Words in Clément's handwriting (degrees, 0,75L, marker titles) use `Handwriting`, and the circled contact details `PenCircle`: outlines taken from the site plan, not a font. A new word needs its outline from Clément; never fall back on another script font.
- On phones the letter stands alone: no rules, no pictures, smaller text on the lines of the plan (Jérôme, 24 December 2026).
- `LetterPage oneScreen` never scrolls: the page sets `--letter-size` and `--letter-gap` from the window's height, so the gaps close before the text shrinks. Text added to the letter means new values; check them with the window sizes in `tests/e2e/home.spec.ts`.
- Page text sits in a `Typewriter` (`LetterPage` has its own): it is typed when the page comes out of the envelope and plain otherwise. Never type the `HealthWarning`.
- `AgeGate` takes `cord={false}` for the envelope without its cord; the site uses it.
- Build pages from `Header` (`title`, `menu`, `home`), `Menu` and `MenuItem`, `LetterPage`, `CircledLink`, `RingedWord`, `MarkerScale`, `Logomark` and `Text` before writing new markup.

## Language

- Public copy is in French.
