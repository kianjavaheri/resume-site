# Design system

*Split out of CLAUDE.md. Long-form notes and rationale; CLAUDE.md keeps the invariants.*

## Colour: one dark palette, recoloured per section

**Light mode was removed in Dec 2026**, at Kian's call and for the first time in the repo's history. The theme toggle, `useTheme`, the `theme-pref` key, the pre-paint script, the `use-local-storage` dependency and every `srcLight` twin image went with it. `index.html` now just carries `color-scheme: dark; background: #000` on `<html>`, so the page never flashes white before the CSS arrives. A visitor's old `theme-pref` entry in localStorage is ignored.

**Home recolours as you scroll, after DBCo's site** (Kian's recording, Dec 2026), and so does each project page's reading area (paper-pages.md, *Each project has a colour*). The page fades over 0.6s to the colour of whichever section has crossed the middle of the viewport:

| Section | Scheme | `--bgcolor` | `--textcolor` |
|---|---|---|---|
| Hero (both strips) | `black` | `#000000` | `#f5f5f5` |
| Selected Work | `burgundy` | `#861511` | `#ffffff` |
| About, Experience | `periwinkle` | `#555add` | `#ffffff` |
| Education, Honors, Skills & Tools | `lime` | `#dbef00` | `#000000` |
| Get in touch + footer | `black` | `#000000` | `#f5f5f5` |

Selected Work uses its own burgundy so Rerack keeps its original red. Ink is white on periwinkle, as DBCo does it, and black on lime. Experience had its own orange (`#fd5503`) for one round; Kian folded it into About's periwinkle.

- **`useSectionScheme` takes a `[selector, scheme]` list** (in `Home.tsx` and `Paper.tsx`). The active section is the last listed one whose top has passed mid-viewport; a section with no entry carries on its predecessor's colour. It writes to `<html>` so the root-painted things follow: the scrollbar, the compact nav bar, the search drawer and the command palette.
- **The background fades and the text switches halfway through.** `data-backdrop` sets the new colour on `#page-backdrop` immediately. A solid layer on top fades out over 600ms using opacity so WebKit can composite it during a swipe. Reversing direction starts from the current blend. `data-scheme` follows 300ms later. Both timings use `--scheme-fade-ms`, a unitless number shared with the nav transitions.
  - **Don't go back to transitioning `--bgcolor`/`--textcolor`.** That was the first version, with `@property`. It restyled and repainted every element on every frame of the fade and lagged on Kian's Windows machine. Measured at 6x CPU throttle on Home: about 680ms of main-thread work per colour change before, about 110ms after; frames over 25ms went from 6-7 to 0-1.
  - **So nothing in a page's flow may paint the page colour.** `body`, `.home`, `.paper` and the footer have no background, or they would cover the fading layer and snap. Surfaces on the page (`--surface-subtle`, `--band-tray`, `--well-bg`) are translucent ink for the same reason. The pinned nav bars paint `--backdrop` with the same transition.
- **A scheme sets `--bgcolor`, `--textcolor` and `--accent-ink`**, from a `--ground-*` hex; the other colour tokens are mixes of them. The project grounds also raise `--muted-mix` (to reach 4.5:1) and `--rule-mix` (13% rules vanish on mid-tones).
- **The tokens that can't be mixed come in two families**: light ink (every ground but white and lime) and dark ink (white, lime). They cover shadows, the filter pill's glass, the LIVE/release badge colours, `--hover-tint-inverse` and `--icon-invert`.
- **Arriving and leaving are instant**, through `scheme-instant`. Reduced motion drops the fade entirely.
- **Never hard-code a colour inside a recoloured section.** A literal white or grey is wrong on some of the grounds. Mix from `--textcolor`/`--bgcolor` instead.

## Design system

Card-based editorial design: rounded, borderless cards carried by drop shadows, stacked vertically with breathing room, over a flat page. Floating frosted-glass nav bar, aligned to the cards and rounded to match them.

### CSS custom properties (in `src/styling/App.css`)

All on `:root`. Per-scheme values are in the table above. The derived tokens are all `color-mix(in srgb, var(--textcolor) N%, var(--bgcolor) | transparent)`:

| Token | Mix | Purpose |
|---|---|---|
| `--page-base` | = `--bgcolor` | Page background |
| `--muted` / `--muted-strong` | 63% / 80% into bg | Secondary text |
| `--rule`, `--card-border` | 13% over transparent | Dividers |
| `--surface-subtle` / `-hover` | 12% / 17% into bg | Tags, chips, buttons |
| `--card-bg`, `--sub-card-fill`, `--well-bg` | 10%, 11.5%, 14% | Card, inner card, recessed well. **Nesting goes down** still holds: the well is the deeper mix |
| `--band-tray` | 5% into bg | Selected Work's recessed tray |
| `--hover-tint` / `--well-hover-tint` / `--nav-hover-tint` | 4% / 6% / 8% over transparent | Layered hover tints |
| `--logo-ring` | 18% | Ring on the Experience/Awards logo tiles |
| `--header-bg` | bg at 96% | Mobile bar, search drawer |
| `--scrollbar-thumb` / `-hover` | 22% / 38% | Root scrollbar |
| `--band-*` | aliases | The names the Selected Work and Contact sheets were written against when those were lighter bands |
| `--masthead-*`, `--site-gutter`, `--ease-*` | layout, not colour | |

`--toggle-btn-bg` / `--toggle-btn-bg-hover` feed only `.card-toggle-btn`, which is never rendered — see *Dead code and assets*.

### The coral accent
`--accent-ink` is `#f28b82` on black, `#c9473c` on white (the coral swatch is only 2.4:1 on white), white on periwinkle and black on lime, where no coral reads. It draws the focus ring and the prev/next arrows on hover. **Text selection is not coral** — it is a literal `#fcf24c` highlighter yellow with black ink, in `::selection`.

Meaning: **blue** (`--about-ink`, the Live badge) is "a link / a live thing"; **coral** is "where you are, what's responding". Keep the two jobs apart. Deliberately NOT coral: the commit calendar (GitHub's own green), the pulse ring, the charts — and, tried and rejected as too loud, the WIP badge, back-to-top hover, reading-progress line and active contents marker. It stays a text-level accent: hover ink and the focus ring.

**Keyboard focus** is one global rule in `App.css`, `:focus-visible` minus the two search fields and `.contact-input` (whose underline thickens instead), `!important` and placed after the reset. The reset's `*:focus { outline: none !important }` used to beat every per-component `:focus-visible` rule written without `!important`, so nothing had a visible focus until this.

### Hover is a layered tint, never a replacement fill

**This is the single most important convention here.** Hover is applied as:

```css
background-image: linear-gradient(var(--hover-tint), var(--hover-tint));
```

layered *over* the element's existing `background-color`. It is not a different fill color and never an `opacity` change.

Why it matters:
- A near-white hover fill on a white page composites to white and **disappears**. That bug has been introduced twice.
- On elements that already carry `--sub-card-grad`, a bare `background-image` on hover would **replace the gradient** and flatten the card. Those rules must re-declare it beneath the tint:
  ```css
  background-image:
      linear-gradient(var(--hover-tint), var(--hover-tint)),
      var(--sub-card-grad);
  ```
- On surfaces filled with `--textcolor` (the scroll-to-top button), use `--hover-tint-inverse` — the normal tint is keyed to the page and would be invisible.
- On surfaces filled with `--well-bg` (the coursework headers), use `--well-hover-tint`. `--hover-tint` in dark is only `.022` alpha — deliberately held down for the pure-black page — and on a well it is imperceptible.
- **On the nav bar's chips — the links, the theme toggle, the hamburger, the palette chip and the dropdown's rows — use `--nav-hover-tint`.** Same reasoning one step further: the bar is chrome, not a page-colored surface. **This was a real bug in dark mode**, back when docking swapped the glass for a flat fill: that fill was pure `#000`, and `.022` white on pure black composites to `rgb(6,6,6)` — a 6-point step, invisible, so the hover simply did not exist on the docked bar. At `.10` it lands on `rgb(26,26,26)`, a 26-point step. Measured across all four cases at the time (docked/floating × light/dark) the old tint gave steps of 6, 5, 8 and 8; the new one gives 26, 22, 15 and 14. **The docked-flat case is gone now** — the bar keeps its glass — but the tint stays: it was the better value in the floating cases too (15 and 14 against 8 and 8). **Later turned down by a quarter** (`.06` → `.045` light, `.10` → `.075` dark) at Kian's request, once the chips became pills and read heavier. Dark's `.075` is still more than three times the `.022` that vanished.

### Nesting goes DOWN, not up

A card inside a card does **not** get another raised, lighter fill. Stacking `--sub-card-grad` on `--sub-card-grad` washes the whole stack toward white in light mode and toward grey in dark, and the hierarchy stops reading.

The third level is a **recessed well** — `--well-bg` (darker than the sub-card that contains it) plus the `--well-shadow` inset. Cards placed inside the well keep the normal `--sub-card-grad`, so they read as raised against it. Currently used by `.coursework-block`.

**Dark mode takes a much smaller step down than light.** `--sub-card-grad` already ends near black at `#1a1c24`, so matching light mode's ~9-point drop lands the well on top of `--card-bg` (`#101012`) and it reads as a hole punched through to the page rather than a recess. `#15161d` sits between the two.

**Dark mode has NO inset shadow — `--well-shadow` is `none` there.** An inset darkens the perimeter, and on a fill this close to black the rim composited darker than *both* the well interior and the sub-card outside it. A line darker than both its neighbours reads as a drawn border, and that is precisely what it looked like. The fill step alone carries the recess in dark. Light keeps its `0.06` inset, where the rim is gentle enough to read as depth rather than an edge.

The general rule: **an inset shadow needs enough headroom below the fill to fall into.** Near black there isn't any, so reach for fill contrast instead.

### Global reset
`src/styling/App.css` applies `border-radius: 0 !important` globally — intentional. Anything that needs rounding must use `!important` (`.section-card`, `.sub-card`, `.coursework-block`, `.course-card`, `.contact-card`, `.gallery-frame`, `.nav`, `.scroll-top`, `.skill-icon-wrap`, `.project-wip`, `.tag`, `.pdf-close`, `.paper-expand-btn`). The list isn't exhaustive — grep for `border-radius` before assuming a class is missing one.

### Typography
**Geist** (Vercel's face) from Google Fonts, weight axis requested as the range `100..900`, no italic (nothing sets italic). Swapped in Dec 2026 from DM Sans, which had replaced Google Sans Flex; the previous `@import` is kept in a comment beside the current one.

**The family is named once, in the `--font-sans` token** in `App.css` `:root`, used by the `*` reset, `Nav.css` and `Footer.css`. Swapping a typeface is the `@import` plus that token.

**Geist has no optical-size axis**, unlike Google Sans Flex, so the 0.6rem micro-labels and 2.5rem titles are drawn from the same outlines. Its `latin` subset covers the same range DM Sans's did — U+2212, U+2191/U+2193, the dashes, curly quotes, U+00B7 — so the swap moved no glyph to a fallback. Greek (the papers' β, θ, Σ, Δ, π) and the rarer arrows/symbols (U+2197, U+2248, U+2264/5, U+2318, U+2328, U+27A2) fall back to the system face, as they did under DM Sans.

**Not yet re-measured under Geist:** the constants in the list below (Experience date chip vs the 185px meta column, "Laboratories", Projects tag rows, dropdown `min-width`, `GEO.compact.right`). Renders of the home hero and `/projects/rental-prices` looked right; nothing was measured.

**Glyph coverage was checked against every non-ASCII codepoint in `src/` before the Google Sans Flex swap**, and nothing falls through to a system fallback. The `latin` subset carries U+2212 (the cards' `−`), U+2191/U+2193 (the palette's arrow hints), the dashes, the curly quotes and U+00B7; `math` carries Greek and the relational operators; `symbols` carries the remaining arrows. Note there is **no `greek` subset** — Greek arrives via `math`. Re-run that audit for any future face, because a missing glyph is exactly how an emoji presentation sneaks back in (see *No emoji glyphs in copy*).

**Kian is trying faces out.** Inter, Plus Jakarta Sans and Roboto have all been in here; all three `@import` URLs are kept in a comment beside the current one, so going back is a one-line change. Three things those swaps taught, worth keeping:

- **Metrics differ, and several layout constants here are measured against rendered type** — the Experience meta column against "Laboratories", the Projects tag chips fitting two rows, the Projects dropdown's `min-width` against its longest `navLabel`, the four charts' mobile geometry. Re-measure those after any swap. (The nav used to be the worst of these, because its collapsed "KJ" monogram had a width tuned to one typeface. It docks instead of collapsing now, and nothing in the bar is measured against type any more — but the bar's own slack still is; see below.)
- **Weight is not portable either, and weight is the lever — not size.** Roboto's 700 read noticeably heavier than Plus Jakarta Sans's, and `.about-hero-name` and `.project-title` both had to drop a step under it. Google Sans Flex prompted the same move again, further: see *The headings separate by size, not weight* below.
- **A wider face spends margin you cannot see.** Google Sans Flex runs about 4% wider than Inter on lowercase text and ~9% on the tabular date strings.

#### What the Google Sans Flex swap actually broke, and what it only looked like

Two real breaks, both fixed, and three false alarms. The false alarms are the useful part: **A/B the old face in the page before changing a number**, by appending an Inter stylesheet and a `* { font-family: 'Inter' !important }` override to the loaded document and re-measuring. Half of what looks like a regression after a swap was already there.

Broke, and fixed:

- **The Experience date chip stopped fitting its column.** `.exp-date` went 155px → 173.2px and overhung the 170px meta column by 3.2px at the ≤1024 breakpoint, into the 28px gutter. The column is now **185px** there — see *Experience*.
- **The last x-tick on the mobile charts crossed the svg's edge.** `2024` is centred on the final data point, which sits on the plot's right edge, so half of it hangs into the right gutter; at `GEO.compact.right: 28` that half went 0.8px past the svg box on all four charts. It opened no page scroll, but "nothing paints outside its svg" is the standard the mobile geometry is held to. `right` is **32** now.

Looked broken, wasn't:

- **The Languages group wrapping to two rows at 1280.** It does — and it did under Inter too. The claim that seven tiles fit on one row holds at **≥1500px**, which is where it was measured. Verified 1 row under both faces at 1500/1700/1900, 2 rows under both at 1101/1280. (Re-measured after the tile came down to 64px and Frameworks grew to eight: **all three of the 7/8/7 groups** are 1 row at 1500/1800/1900 and 2 rows at 1101/1280. The shrink bought exactly enough for the wider group, so the ≥1500 rule is unchanged.)
- **Desktop chart end labels painting outside the svg.** Pre-existing, and *better* now: under Inter two charts overhung (+7.3px, +1.9px), under Google Sans Flex one does (+9.1px). The wide geometry has always let the end label run into its gutter; it adds no page scroll.
- **Two collision pairs per chart on desktop.** Already documented below as em-box leading, not ink. Unchanged.

One genuine cosmetic difference was left alone: at exactly 1280, Developer Tools (6 tiles) wraps to two rows where it fit on one under Inter, **missing by 0.7px**. Languages and Frameworks already wrap at that width, so three groups wrapping reads more consistently than two of three, and chasing 0.7px with the grid gap would not fix Languages anyway.

#### The headings separate by size, not weight

One pass, after the Google Sans Flex swap, took most of the site's headings down a step. The result is that **hierarchy here is carried by size and color, with weight nearly flat** — 500 for almost everything, 600 reserved for the two places that should be loudest.

| | was | now |
|---|---|---|
| `.about-hero-name` | 700 | **600** |
| `.paper-title` (a reading page's own title) | 700 | **500** |
| `.project-title` | 600 | **500** |
| `.exp-company` | 600 | **500** |
| `.exp-role` | 600 | **500** |
| `.exp-ta-course` (the CSE 310 / FSE 150 rows) | 600 | **500** |

Three consequences worth knowing before "fixing" any of them:

- **`.paper-title` is now lighter than its own `.paper-section-title`s**, which stayed at 1.1rem/600. That is a size-led hierarchy on purpose — the title outsizes them more than twice over (40px against 17.6px). If the two ever look inverted, `.paper-section-title` is the one to bring down, not the title back up.
- **`.exp-company` is now the same 0.95rem/500 as `.card-title`**, the section header above it. The company name and the word "Experience" match.
- **`.edu-institution` stayed at 1rem/600** and was not part of this pass, so Education's institution name is now heavier than Experience's company name. It was previously the reason `.exp-company` was 600 at all.

The lighter name also bought back layout budget: "Laboratories" went 95.8px at 600 to **93.1px** at 500, so the Experience meta column's tightest measurement has 19.9px of headroom rather than 2.2px.

Section card titles are 0.95rem / 500. Normal casing everywhere — no `text-transform: uppercase` on nav links or section headers. Small uppercase letterspaced labels are used only for micro-labels (project tags, skill names, link buttons).

### The page is capped, and that is what makes images scale on zoom-out

`--page-max` (**1800px**) and `--page-gutter` (36px, 16px at ≤768px) are declared on `.home` in `Home.css`. It was 1500 until a 2560px monitor made the site read as a narrow strip with 530px of dead page down each side; at 1800 that is 416px, the cards go 1428px → 1728px wide, and the project tiles 372px → 545px. Nothing needed retuning with it — all three rules read the token, and the docked bar's padding is a `max()` against it, so the bar's contents stay put above the cap by construction (verified: the name sits at x 62/62 at 1280 and 442/442 at 2560, floating and docked). **Three rules read them and all three centre the same way** — `.cards-wrapper`, `.nav` and `.home footer`. One number, so they cannot drift. A **side effect worth knowing**: at the wider cap the skill groups stop wrapping, because each column finally gets its full width.

**The cap exists for a reason that isn't obvious.** Uncapped, the layout was fluid all the way out, so the About gallery photo and the project thumbnails kept their apparent size on screen as the viewport grew — zoom out and the type shrank while the pictures didn't, because their containers widened in step with the zoom. Capped, the whole page scales together, which is what zooming out is supposed to do.

- **`.nav` is now centred, not pinned.** `left: 0; right: 0; margin: 0 auto` plus `width: calc(100% - gutter*2)` and `max-width: calc(var(--page-max) - gutter*2)`. With the old bare `left: 36px`, a binding `max-width` truncates the RIGHT edge instead of centring, and the bar would sit left of the cards on a wide screen. Verified flush to **0.0px on both edges** against the About card at 375, 1280 and 1900.
- **The docked bar's padding is a `max()`, and that is what keeps "the contents don't move" true above the cap.** Docked it is full-bleed, but floating its contents sit inside a *centred* box — so 62px from the screen's edge is only right below the cap. `max(62px, calc(50% - var(--page-max) / 2 + 62px))` is the cap's own left edge plus the same 62. **`50%`, not `100vw`**: a fixed element's percentage resolves against the initial containing block, which excludes the scrollbar, and `100vw` does not — that would misalign by the scrollbar's width. Below the cap the calc goes negative and `max()` returns the flat number, which is the old behaviour exactly. Measured: the name sits at x 62 / 62 at 1280 and x 260 / 260 at 1900, floating and docked.
- `max-width` joins `width` in the dock transition, so the bar grows smoothly past the cap rather than snapping.

### Card layout system

Sections live in `.cards-wrapper` in `Home.tsx`: vertical flex, `gap: 12px`, `padding: 0 var(--page-gutter) 44px` (no top padding — content sits directly under the floating nav), capped at `--page-max` and centred.

- **`.section-card`** — outer card: `border-radius: 20px !important`, `background: var(--card-bg)`, `box-shadow: var(--card-shadow)`, **no border**, `overflow: hidden`.
- **`.card-header`** — flex row, `.card-title` left + non-clickable `.card-toggle-icon` (`+`/`−`) right. `padding: 18px 28px`. Entire row toggles.
- **`.card-header-static`** — non-collapsible header (About only).
- **`.section-body-wrapper` / `.section-body-inner`** — `grid-template-rows: 0fr → 1fr` expand/collapse (0.35s).
- **`.sub-cards-stack`** — `gap: 8px`, `padding: 10px 22px 22px`.
- **`.sub-card`** — inner card: `border-radius: 14px !important`, `--sub-card-fill` + `--sub-card-grad`, `box-shadow: var(--sub-card-shadow)`, no border, `padding: 20px 26px`.

### Collapse uses a CHILD combinator, not descendant

```css
.section-open > .section-body-wrapper { grid-template-rows: 1fr; }
```

The `>` is **required**. Education contains nested collapsibles that reuse `.section-body-wrapper`; with a descendant selector, an open outer section forces every nested body permanently open and unclosable. The nested rules are `.edu-open > .section-body-wrapper` (the ASU card) and `.coursework-open > .section-body-wrapper` (each coursework tab).


## No emoji glyphs in copy

iOS Safari renders codepoints that carry an *emoji presentation* as color emoji by default. **`↗` (U+2197) is the one that bit us** — the outbound-link arrows on "View Resume", the Projects links and the contact cards all showed up as blue emoji on iPhone.

- **`src/components/ArrowOut.tsx`** replaces every `↗`. Inline SVG, `stroke="currentColor"`, sized `1em × 1em` by the shared `.arrow-out` rule in `App.css`, so it tracks the label's font-size and color. Callers (`.resume-link`, `.project-link`) are `inline-flex` with `gap: 0.5em`; `.contact-card-arrow` just sets `font-size` + `color`, since the em sizing does the rest.
- The two remaining emoji-capable codepoints — `→` in the latency figure and `©` in the footer — are followed by **U+FE0E (VARIATION SELECTOR-15)**, which pins them to text presentation. Invisible, zero-width, no layout effect.
- `—` `–` `−` `·` `•` `─` have no emoji presentation and are safe as-is.

**Before adding any new symbol to visible copy**, check whether it is emoji-capable. If it is, draw it as inline SVG or append U+FE0E.

## Scrollbar

A floating pill, not a groove: no track, a 12px gutter with a 6px mark inside it. **The inset comes from a transparent border plus `background-clip: padding-box`**, which is the only way to pad a scrollbar thumb — it has no padding of its own. `border-radius` needs the usual `!important` to beat the global reset. Firefox gets `scrollbar-width: thin` + `scrollbar-color`, which is the whole API there.

**The colour tokens live on `:root`, and the section scheme is set on `<html>` too.** That is what makes this work at all: the page scrollbar is painted by the ROOT element, so a custom property it reads has to be defined there. On Home the thumb therefore follows the section colour. `color-scheme: dark` on the root still matters — it is what themes the scrollbar on engines that ignore these rules.

`--scrollbar-thumb` is its own token rather than `--card-border`: that one is a hairline at `.1` alpha, which on a 6px pill is barely visible.

**On macOS, scrollbars are overlay by default** and only appear while scrolling, unless *Always show scrollbars* is set — so this shows up far more on Windows and Linux than on Kian's own machine.

## Responsive breakpoints

`768px` is the main one; the rest are local to a single grid that needed to break earlier or later than the others.

| Query | Where | What |
|---|---|---|
| **≤1100px** | Skills, Projects | Skill groups go from 2×2 back to stacked; project grid 3 columns → 2 |
| **≤1024px** | Experience, Education, About, Courses | Reduced padding; `.edu-main` → `auto 210px 1fr` becomes `auto 170px 1fr`; courses → 3 columns; Experience's meta column → **185px** (was 170 until Google Sans Flex). Projects left this breakpoint when it became a grid |
| **≤900px** | Paper pages, Navbar | The contents list is hidden — no room beside the text. The nav's palette chip goes too: the bar clips what it can't fit, and the fit there is tighter than it looks (see *Palette trigger* in `Nav.css`) |
| **≤768px** | everywhere | Single-column layouts, hamburger nav, **the About card drops its full-viewport `min-height` and the dot grid is not rendered at all**, gallery below bio, education logo on top, contact cards stack, courses → 2 columns, project grid → 1 column, survey explorer rows stack label-over-bar, the awards rail turns vertical and its steps loosen to 26px, **skill names hide and become tap-to-reveal (and the tiles become `<button>`s)**, **the palette input goes to 16px**, nav dock shortens to 0.36s, `--page-gutter` → 16 and `--paper-gutter` → 20, PDFs open in a new tab |
| **≤520px** | Courses only | `.course-card-num` watermark drops out |
| **≤480px** | About only | Further font/padding reductions |

There are **eight** `prefers-reduced-motion: reduce` CSS blocks (plus one JS check, in `DotGrid.tsx` — the dot field can't be suppressed from a stylesheet, since what has to stop is a rAF loop) — `Nav.css` 2 (the dock; the Projects caret's rotation), `Paper.css` 3 (the chart marker's `r`; the survey bar's `width`; the figure carousel's slide), and one each in `About.css` (the gallery slide), `Projects.css` (the card's hover lift) and `App.css` (the carousel dots' transition). `Nav.css`'s dock block cuts the travel to a 0.15s cross-fade (it used to also fade the hairline out — that line is gone, see *The docked bar has NO hairline*). `About.css` swaps the gallery's full-width slide for a fade. `Projects.css` drops the card's hover lift and keeps the tint.

Those three sit at the END of their files, so they win on source order. The `Paper.css` blocks and the caret's each sit directly beneath the rule they suppress, which is unambiguous because nothing later re-declares those transitions.
