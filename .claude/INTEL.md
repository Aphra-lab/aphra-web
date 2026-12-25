# INTEL — Lessons Learned

Every agent reads this at startup and applies these lessons. Append a new entry whenever you learn a durable lesson or make a mistake worth never repeating.

<!-- Format: - **[Category]**: mistake → what to do instead -->

- **[Merge Gate]**: `dev`/`main` require one human approval. Agents OPEN PRs (`gh pr create`) and STOP — never run `gh pr merge`. A human approves and merges.
- **[TDD]**: Wrote implementation before the test → ALWAYS Red-Green-Refactor. Write the failing test first, watch it fail for the right reason, then write the minimum code to pass.
- **[Done means tested]**: "The code is written" is not done. A task is done when it is complete, its tests pass, the CI gates are green, and the acceptance criteria are demonstrably met.
- **[Requirements Fidelity]**: Reworded a user's request and changed its meaning → copy user-provided statements verbatim where they state a decision, and verify exact polarity before acting.
- **[Scope Control]**: Built beyond the ask → only do what the current task requires; surface extra ideas, do not silently implement them.
- **[Sequential delivery]**: Started the next task before finishing the current one → work strictly one task at a time; finish, verify, and test before advancing (see the `sequential-delivery` skill if present).
- **[Port fidelity]**: Ported the envelope from the published test bench and left out its sounds, the hover ellipse on OUI and NON and the stamp font → before calling a port done, list every behaviour of the source (search it for audio, event handlers, fonts, props) and check the list against the project journal.
- **[Kit first]**: Rebuilt the header, the letter and the faces by hand in the site → start every page from the `@aphralab/design` components and their stories (`LetterPage`, `Header`, `CircledLink`, `Logomark`); what is missing goes into the kit with a story, not into the site.
- **[Pixel match]**: Built the pages from the look of the plan, and the faces, bottles and handwriting came out wrong → measure the plan (pdfplumber), place with `src/utils/plan.ts`, then overlay a 1920 x 1080 screenshot on the rendered PDF page and correct until the lines merge. Move the pointer away first: hover states shift images.
- **[Firefox lengths]**: `100vw / 1920` gave 0.983px in Firefox (each vw term is cut to 1/60 px), so the plan came out 1.7 % small → nudge the vw term itself (`100.1vw`); a px added beside it does nothing. Only CI has Firefox and WebKit: wait for its result before calling a layout done.
- **[Phone recipes]**: `RecipeTurntable` moves the bottles by writing styles in a frame loop, never by re-rendering: the texts of all four recipes stay in the page, because `Typewriter` swaps text nodes and React must not change them meanwhile.
- **[The Brand page]**: every scene is a tall section with a pinned screen; `src/brand/engine.ts` writes `--p` (0 to 1) on it and `src/brand/brand.css` draws from there with `seg(from, to)`. Compare the scroll position to the end of the page with a 2 px margin: heights are fractional, and an exact test never loops. An image with `loading="lazy"` and no height may never load when a transform keeps it under the screen.
- **[Brandbook content]**: the brandbook is marked confidential and holds a phone number, sample restaurants and invented figures → check every extracted picture at full size before it goes on a page, and remove personal data from the file itself, not with CSS.
- **[The Brand page]**: Jérôme found a first scene that zooms into the ink, shows one text, then comes back to the wordmark pointless → one idea per scene, and change the ground only when the chapter is over. The page is reached from the menu only: `SiteRoutes` sends an arrival on `/the-brand` to the home page.
