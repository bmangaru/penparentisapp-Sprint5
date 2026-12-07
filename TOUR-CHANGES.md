# Tour changes (round 169): from a 52-step tour to a quick start + per-page Tips

> **Current state (round 174) — read this first; older sections below are history.**
>
> - **Quick start** (`quick`, welcome + 8 steps): welcome card → Brainstorm page (rings & Edit goals, Log offline writing, This week, the ? Tips button) → **"Your writing page": a task step where the user taps the real start button themselves** (`on: ev === 'writer-open'`; the text never names the button's colour or label, since it turns gold and changes its words once today's goals are met) → the writing page (✦ Prompt, Aa & Pause, Save & check in) → "You're all set" card with one **Start exploring ›** button, which closes the writing page back to Brainstorm. Finishing it also marks `brainstorm` and `writer` done (TourOverlay → `markChapter([...])`), so those Tips buttons stop pulsing.
> - **Explore freely:** Home, Calendar, Eventbrite and Community tips are never chained. Each runs only from that page's pulsing **? Tips** button (or Settings / the Home card). When one ends it just closes; no "next" card and no credits pop-up. A medal card shows only when a Tour Guide tier is earned (one **Keep exploring ›** button).
> - **Home card** (`components/TourCard.js`): before the quick start, the welcome card. After it, the Tour Guide medal you hold (and how many more for the next tier), a checklist — Brainstorm home page and Writing page (ticked by the quick start), then Home / Calendar / Eventbrite / Community tips — and a Replay the quick start button. Rows, each with a checkbox that ticks when that page's tips are done, in any order (tapping a row opens those tips, optional). The card disappears when all four are ticked. "Hide" tucks it away.
> - **Finishing:** the writing page's last tip finishes on Done ✓ *or* Save & check in (`finishOn`/`on: 'session-done'`; after ✕ Close too, quietly via `setTourChapterQuiet`). The quick start also has a "Today's goal" step that opens the day picker by itself (`openPlan`, BrainstormHomeScreen), so it never pops up after the tour.
> - **New tier = full-screen medal:** TourOverlay's `markAndCount` works out tiers crossed from the tip sets before/after, then TourLayer shows `MedalPopup` (EarnedPopup) instead of a card. Tour Guide has its own lines per tier (`MEDAL_MSG` in MedalPopup.js; Bronze says explore freely, ? Tips on every page). **Diamond** then opens the thank-you & credits (`openTour('__end')`: Get Karma, the developers). Other screens' medal pop-ups skip Tour Guide. The quick start with no new tier still ends on "You're all set".
> - **Tour Guide medal:** counts `TOUR_CHAPTER_IDS = ['quick','home','calendar','eventbrite','community']` (tour.js). Tiers `[1, 2, 4, 5]` in medals.js and `TIERS` in TourLayer.js: Bronze = quick start, Diamond = all four pages. `EXPLORE_IDS` (tour.js) = the card's four pages.
> - The `writer` and `brainstorm` chapters still exist as refreshers from their own ? Tips buttons and Settings, but don't count toward the medal.

## Why
Tester feedback: the app tour was too long to finish. The old tour had 10 chapters
and 52 steps, many of them forced tasks (tap this tab, swipe 3 blog posts, type 5
words, try all 3 prompt levels, save goals…). The new design keeps the same tour
engine and the same in-page look, but regroups the content by page and makes
every card look-only.

## Before vs after

| | Before (rounds ≤ 168) | After (round 169) |
| --- | --- | --- |
| Structure | 10 chapters, in a fixed order, later ones locked | 1 quick start + 6 page tip sets, any order |
| Size | 52 steps | 23 tips (quick start: welcome card + 3 tips) |
| Interaction | Many forced tasks (`task` / `on(...)` events, `manual`, `reveal` scroll steps) | Look-only cards (`info: true, look: true`): Next ›, ‹ Back, Close; last card says "Done ✓" (quick start: "Finish ›") |
| How it starts | Home "Welcome" card → chapter 1 → chapter done card → next chapter | Home card starts the quick start once; then a gold **? Tips** button in each page header runs just that page's tips |
| Leaving | "Hide" → confirm (Continue / Hide / Exit tour), paused strip | **Close** (`stopTour()`) on every tip card |
| End of a set | "Chapter N done" card every time | Page tips just close; the done card appears only for the quick start or when a Tour Guide tier is earned |
| Settings | "App tour": numbered chapter list + Start the tour over | "Tips & quick start": list of page tips (with ✓), Replay the quick start, Start over from scratch |
| Tour Guide medal | Bronze 3 · Silver 6 · Gold 9 · Diamond 10 chapters | Bronze 1 · Silver 3 · Gold 5 · Diamond 7 tip sets |
| Credits | After all 10 chapters | After all 7 tip sets (unchanged mechanism: `openTour('__end')`) |

## The new content (components/TourContent.js)
Chapter ids (also `TOUR_CHAPTER_IDS` in `tour.js`, which the medal counts):
`quick, home, brainstorm, writer, calendar, eventbrite, community`

| Id | Tips (TourTarget ids) |
| --- | --- |
| `quick` | welcome card (`kind: 'welcome'`, goes to Brainstorm) · `bs.today` rings · `bs.start` start writing · `tips.brainstorm` "Need help later?" |
| `home` | `home.settings` · `home.blog` · `home.socials` · `home.supporters` |
| `brainstorm` | `bs.today` (+ mark on `bs.editGoals`) · `bs.start` · `bs.offline` · `bs.week` |
| `writer` | (from Settings only: 2 steps to open the writing page, skipped via `skipIf` when already there) · `writer.prompt` · `writer.page` (marks Aa, Pause) · `writer.finish` |
| `calendar` | `cal.top` · `cal.grid` · `cal.grid` + mark on `cal.share` |
| `eventbrite` | `ev.next` · `ev.remind` (switch usable) · `ev.past` (switch usable) |
| `community` | `com.links` · `com.groupsInfo` |

Chapter flags: `tips: true` on all of them; `alwaysDone: true` on `quick` (its done
card always shows). The first tip of each page set has `go: { tab }`, so starting it
from Settings navigates there. A `tip(...)` helper fills in `info: true, look: true`.
`offInTour(...)` notes now read "… is off while these tips are showing".

## Code changes by file
- **components/TipsButton.js (new):** gold "? Tips" pill (or round "?" with `compact`),
  wrapped in `TourTarget id="tips.<page>"`, calls `openTour(page)`, disabled while any
  tips run. Also exports `HeaderButtons` (a row for two header buttons).
- **Headers:** `HomeScreen` (Tips + Settings), `PromptHeader` (Tips always; "✦ Show prompt"
  renamed "✦ Prompt"), `CalendarScreen`, `EventbriteScreen`, `CommunitiesScreen`
  (`Header right={<TipsButton … />}`), `BrainstormWriterScreen` (compact "?" next to Saved).
- **components/TourLayer.js:**
  - `Bubble`: kick reads "BRAINSTORM TIPS · 2 OF 4" / "QUICK START · 1 OF 3" for `tips`
    chapters, with Close instead of Hide. It has ‹ Back (via `backIndex`/`prevStep`), and
    the button label is Next › / Done ✓ / Finish ›. Steps skipped by `skipIf` aren't
    counted in the dots.
  - `WelcomeCard`: rewritten for the one-minute quick start.
  - `DoneCard`: rewritten. It shows a medal or "You're all set" / "<Page> tips done",
    "n of 7 sets of tips", "↺ See again" and Done. The quick start's button is
    "Start writing ›", which opens the writing page. When everything is done it leads
    to "Thank you & credits ›".
  - "Quiet end": the done phase of a page's tips draws nothing.
- **components/TourOverlay.js:**
  - `setTourChapterDone`: when all tip sets are done for the first time, it opens the
    credits. If a tier was earned, it shows the done card. Otherwise a page's tips just
    `stopTour()`.
  - The navigator accepts `{ tab, screen }` (used to open `BrainstormWriter`).
- **tourRun.js:** new `tourGo(go)`, a public wrapper around the navigator for cards.
- **tour.js:** new `TOUR_CHAPTER_IDS`.
- **medals.js:** Tour Guide tiers `[1, 3, 5, 7]`, unit "tip sets", new description.
- **components/TourCard.js:** Home card shown until the quick start is done (or hidden).
  It says "Start the quick start ›" / "Not now".
- **components/SettingsSheet.js:** row and page renamed "Tips & quick start", with the new
  page list, Replay the quick start, and Start over from scratch.
- **components/TourModal.js:** list no longer locks chapters, and the wording is
  "Tips" / "Open ›" / "Again". Its credits view (`'__end'`) is unchanged.

## What did not change
- The tour engine (`tourRun.js` run state, `startChapter`, `nextStep`, targets/hosts,
  `tabsLocked`), `TourTarget` pulsing outlines, inline tips (`TourInline`), marks,
  look-blockers and the credits screen.
- The old step features (`task`, `on`, `manual`, `reveal`, `goal`, paused strip,
  `ExitConfirm`) still exist in TourLayer/tourRun and still work for any chapter
  without `tips: true`. They're simply no longer used by the content.
- All `TourTarget` / `TourInline` ids in the screens are the same (only `tips.*` were added).

## Saved data / compatibility
- Progress lives in AsyncStorage `pp.tour.v1` (`done`, `ever`, `hidden`, `finished`).
  Old chapter ids are ignored except those that still exist (`home`, `calendar`,
  `community`), which count as seen.
- Users who finished the old tour (`finished: true`) won't get the credits again
  automatically. The Home card is gone for anyone who has done `quick`.
- No native changes: ships with `eas update` (app.json must stay `version 1.0.0`,
  `bundleIdentifier com.brianmangaru.penparentis` for the current TestFlight build).

## How it was checked
- `tsc` (allowJs, noEmit) over the project: no syntax or undefined-name errors.
- The tour engine run in Node with a React stub. This checked:
  - each set's step order;
  - that the writer set skips its "open the writing page" steps when the page is open;
  - that ‹ Back goes to the previous tip;
  - that the done callback fires.
- Not yet checked on a phone: header spacing with two buttons on small iPhones, and
  the position of the quick start's last bubble under the Brainstorm header.
