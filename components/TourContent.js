// components/TourContent.js — the quick start and each page's tips.
// The quick start covers Brainstorm and the writing page. The other pages
// (Home, Calendar, Eventbrite, Community) are explored freely: Home's card
// (components/TourCard.js) ticks each one off once its tips are seen.
// (The old 10-chapter, 52-step tour was too long. Now: a 4-card quick start
// the first time, and a gold ? Tips button in each page's header that runs
// just that page's 2 to 4 tips. Settings → Tips & quick start lists them all.)
// Tip chapters (tips: true) are look-only cards: Next / Done, ‹ Back and Close.
// Chapters with `steps` run ON the real app (components/TourLayer.js): each
// step points at a TourTarget, says what it is, and waits for the real app to
// report the task done (tourEvent in tourRun.js). Step fields:
//   target, title, text (or functions of the step's data), task, on(ev, v, data),
//   info (a "Got it ›" step), go ({ tab }), free (no dim: the writing page),
//   place ('bottom' / 'top'), dim, round (outline corners), wait (the spot
//   appears later, e.g. in a sheet), hold (ms before moving on), doneText.
//   tab (the step's spot is on that tab: ‹ Back goes there), look (the spot
//   can't be tapped, just looked at), lock (the sheet can't be closed),
//   skipIf() (skip the step when it doesn't apply), manual (wait for Next ›
//   once done, label nextLabel), rings ([ids] outlined one by one),
//   reveal (you scroll down to the spot yourself; done when it's on screen),
//   section ('Title': a new numbered section starts here), jump: false (a
//   section that can't be started on its own, e.g. inside a sheet: the
//   chapter list starts it from the section before), freshLine (writing
//   steps: start on a new line with the keyboard up).
//   subsection ('Title': an extra part shown as e.g. 5.2a), noTyping (the
//   writing page can't be typed in during this step), marks ([ids] pulsing
//   "tap here" rings), noRing, inline (the tip sits inside the page instead
//   of over it: true = the writing page; 'bs.today' etc. = the
//   <TourInline at="bs.today" /> placed at the top of that spot),
//   offNote (a 🔒 line in the tips box: this button is off during the tour),
//   box ('id': on an in-page step, the pulsing gold box goes around just that
//   spot instead of the whole part below the tip), boxPad / boxRound (how far
//   outside it the box sits, its corners: 0 / 20 = right on a card's own border), noArrow (no "it's up
//   here" arrow when you scroll away), goal ('text' or (run) => 'text': what
//   the slim "Tour hidden" strip shows, with a ✓ once it's done), noScroll (the
//   page is never scrolled to the spot: it's at the top, and you swipe it).
// Every chapter now runs on the app. (TourModal.js can still show chapters
// made of `cards` — a picture, a title and a few sentences — if one is added.)

import { getTarget, tourFacts } from '../tourRun';

// For spots that work normally but are turned off while the tour shows them
// (they'd take you away from it): a short note in the tips box, so it's
// clear the button isn't broken. Shown under the step's text.
const offInTour = (what, plural) => `${what} ${plural ? 'are' : 'is'} off while these tips are showing. ${plural ? 'They work' : 'It works'} again as soon as you close them.`;

// Already on the writing page? Then the steps that take you there are skipped
// (they only run when the writing page's tips are started from Settings).
const onWriter = () => !!getTarget('writer.page');
const toWriter = [
  {
    target: 'tab.Brainstorm', dim: 0.5, round: 16, growTop: 16, skipIf: onWriter,
    title: 'The writing page', text: 'These tips are on the writing page.',
    task: 'Tap the pencil (Brainstorm) in the tab bar.', on: (ev, v) => ev === 'tab' && v === 'Brainstorm',
  },
  {
    target: 'bs.start', inline: 'bs.start', marks: ['bs.startBtn'], markRound: 16, tab: 'Brainstorm', skipIf: onWriter,
    text: 'Open the writing page.', task: 'Tap the big button under your rings.', on: (ev) => ev === 'writer-open',
  },
];

// A look-only tip: Next ›, or Done on a page's last tip.
const tip = (t) => ({ info: true, look: true, ...t });

export const CHAPTERS = [
  {
    // The quick start: the Brainstorm page, then the writing page (opened for
    // you). Finishing it also ticks the Brainstorm and writing page tips.
    // Home, Calendar, Eventbrite and Community are left for you to explore
    // (Home's card lists them, with a ✓ as each is seen).
    id: 'quick', tips: true, alwaysDone: true, title: 'Quick start', short: 'Quick start', sub: 'Brainstorm and the writing page',
    steps: [
      { kind: 'welcome', go: { tab: 'Brainstorm' } },
      tip({
        target: 'bs.today', inline: 'bs.today', tab: 'Brainstorm', marks: ['bs.editGoals'], markRound: 999,
        title: 'Your three rings', text: 'Minutes writing, words written and sessions. They fill as you write and close when you reach today’s goal.',
      }),
      {
        // Today's goal, before any writing: the picker opens by itself
        // (openPlan: BrainstormHomeScreen; first-timers set their usual goals
        // first). Picking moves on; closing it is fine too, Next › is there.
        // Skipped if today's goal is already picked.
        info: true, look: false, openPlan: true, skipIf: () => tourFacts.pickedToday,
        target: 'bs.today', inline: 'bs.today', tab: 'Brainstorm', marks: ['bs.editGoals'], markRound: 999,
        title: 'Today’s goal', text: 'Each day, pick how today looks: your usual goal, a lighter day, a stretch day or a rest day. Pick one now, or later with Edit goals.',
        on: (ev) => ev === 'plan-picked',
      },
      tip({
        target: 'bs.offline', inline: 'bs.offline', tab: 'Brainstorm', offNote: offInTour('Log offline writing'),
        title: 'Wrote somewhere else?', text: 'Log writing from Word, a notebook or another app. It counts toward your rings and most medals.',
      }),
      tip({
        target: 'bs.week', inline: 'bs.week', tab: 'Brainstorm',
        title: 'Your week, and more below', text: 'Seven sets of rings with the week’s totals (a 🌙 is a rest day). Further down: everything you’ve written, and your medals.',
      }),
      tip({
        target: 'tips.brainstorm', tab: 'Brainstorm', round: 999, offNote: offInTour('Tips'),
        title: 'Need help later?', text: 'Every page has a ? Tips button up here. Tap it any time for a quick look at just that page.',
      }),
      {
        // Its own step: you open the writing page yourself, with the real
        // button (no colour or label in the text: it's blue, or gold once
        // today's goals are met, and its words change with the day).
        target: 'bs.start', inline: 'bs.start', marks: ['bs.startBtn'], markRound: 16, tab: 'Brainstorm',
        title: 'Your writing page', text: 'This big button opens it, right where you left off. It turns gold once today’s goals are met. Everything you write is saved on your phone and counts toward your rings and medals.',
        task: 'Tap it to open your writing page.', on: (ev) => ev === 'writer-open',
      },
      tip({
        target: 'writer.prompt', inline: true, wait: true, noTyping: true, marks: ['writer.prompt'],
        title: 'Stuck? Try a prompt', text: 'This is your writing page. ✦ Prompt shows a short question to get you going. Tap its level for Simple, Thoughtful or Deep, and ↻ for another. Prompts never count as your words.',
      }),
      tip({
        target: 'writer.page', inline: true, wait: true, noTyping: true, marks: ['writer.aa', 'writer.pause'],
        title: 'Aa and Pause', text: 'Aa changes the text size and turns on Focus mode: just you and your words. Pause stops the clock when life calls; typing starts it again.',
      }),
      tip({
        // Done ✓ or Save & check in both finish these tips: the save counts
        // once its check-in is closed (finishOn, also after Close: tourRun).
        target: 'writer.finish', inline: true, wait: true, noTyping: true, marks: ['writer.finish'], markRound: 14, finishOn: 'session-done',
        on: (ev) => ev === 'session-done', hold: 300,
        title: 'Save & check in', text: 'When you’re done, you’ll see what you wrote, today’s rings, the medals you moved, and you can pick how writing felt. Tap Done, or save your writing to finish.',
      }),
    ],
  },
  {
    id: 'writer', tips: true, title: 'Writing page', short: 'Writing page', sub: 'Prompts, Aa, Pause, and saving',
    steps: [
      ...toWriter,
      tip({
        target: 'writer.prompt', inline: true, wait: true, noTyping: true, marks: ['writer.prompt'],
        title: 'Stuck? Try a prompt', text: '✦ Prompt shows a short question to get you going. Tap its level for Simple, Thoughtful or Deep, and ↻ for another. Prompts never count as your words.',
      }),
      tip({
        target: 'writer.page', inline: true, wait: true, noTyping: true, marks: ['writer.aa', 'writer.pause'],
        title: 'Aa and Pause', text: 'Aa changes the text size and turns on Focus mode: just you and your words. Pause stops the clock when life calls; typing starts it again.',
      }),
      tip({
        // Done ✓ or Save & check in both finish these tips: the save counts
        // once its check-in is closed (finishOn, also after Close: tourRun).
        target: 'writer.finish', inline: true, wait: true, noTyping: true, marks: ['writer.finish'], markRound: 14, finishOn: 'session-done',
        on: (ev) => ev === 'session-done', hold: 300,
        title: 'Save & check in', text: 'When you’re done, you’ll see what you wrote, today’s rings, the medals you moved, and you can pick how writing felt. Tap Done, or save your writing to finish.',
      }),
    ],
  },
  {
    id: 'brainstorm', tips: true, title: 'Brainstorm', short: 'Brainstorm', sub: 'Rings, goals, your week and medals',
    steps: [
      tip({
        go: { tab: 'Brainstorm' }, target: 'bs.today', inline: 'bs.today', tab: 'Brainstorm', marks: ['bs.editGoals'], markRound: 999,
        title: 'Your rings and goals', text: 'Minutes, words and sessions fill as you write and close at today’s goal. Edit goals sets your usual goal, and each day you can pick a lighter day, a stretch day or a rest day.',
      }),
      tip({
        target: 'bs.start', inline: 'bs.start', tab: 'Brainstorm', offNote: offInTour('Keep writing'),
        title: 'Keep writing', text: 'Always here, and it picks up where you left off. Once your rings are closed it says “Write a little more?”.',
      }),
      tip({
        target: 'bs.offline', inline: 'bs.offline', tab: 'Brainstorm', offNote: offInTour('Log offline writing'),
        title: 'Wrote somewhere else?', text: 'Log writing from Word, a notebook or another app. It counts toward your rings and most medals.',
      }),
      tip({
        target: 'bs.week', inline: 'bs.week', tab: 'Brainstorm',
        title: 'Your week, and more below', text: 'Seven sets of rings with the week’s totals (a 🌙 is a rest day). Further down: everything you’ve written, and your medals.',
      }),
    ],
  },
  {
    id: 'home', tips: true, title: 'Home', short: 'Home', sub: 'Settings, the blog, socials and supporters',
    steps: [
      tip({
        go: { tab: 'Home' }, target: 'home.settings', inline: 'home.top', marks: ['home.settings'], markRound: 20, tab: 'Home', offNote: offInTour('Settings'),
        title: 'Settings', text: 'Light or dark, your writing reminders and notifications, and every page’s tips.',
      }),
      tip({
        // look: false = the posts really swipe (and open) during this tip.
        target: 'home.blog', inline: 'home.blog', tab: 'Home', marks: ['blog.prev', 'blog.next'], look: false,
        title: 'From the blog', text: 'The newest posts from penparentis.org. Swipe or use the arrows, and tap a post to read it in the app.',
      }),
      tip({
        target: 'home.socials', inline: 'home.socials', tab: 'Home', offNote: offInTour('These buttons', true),
        title: 'Website & socials', text: 'Visit penparentis.org, or follow Pen Parentis on Facebook, Instagram, LinkedIn, X and Bluesky.',
      }),
      tip({
        target: 'home.supporters', inline: 'home.supporters', box: 'home.karma', tab: 'Home', offNote: offInTour('Get Karma'),
        title: 'Our supporters', text: 'Get Karma keeps the salons free, and the names scrolling here keep Pen Parentis going. Thank you!',
      }),
    ],
  },
  {
    id: 'calendar', tips: true, title: 'Calendar', short: 'Calendar', sub: 'Rings, feelings and monthly medals',
    steps: [
      tip({
        // look: false = the cards really swipe during this tip; no calView,
        // so the tips never flip the cards back to Today's rings.
        go: { tab: 'Calendar' }, target: 'cal.top', inline: 'cal.top', tab: 'Calendar', marks: ['cal.prev', 'cal.next'], noScroll: true, look: false,
        title: 'The top cards', text: 'Today’s rings, this month’s feelings, this month’s medal and the next salon take turns here. Swipe or tap the arrows to try it, or just tap Next.',
      }),
      tip({
        // box: only the days are off; Rings / Feelings / Medals really switch.
        target: 'cal.grid', inline: 'cal.grid', tab: 'Calendar', box: 'cal.days', marks: ['cal.views'], markRound: 999, offNote: offInTour('The days', true),
        title: 'Every day you wrote', text: 'Each day shows its rings. Tap Feelings for how writing felt, or Medals for this month’s medal, to try them. A gold date with a ★ is a salon. Tap a past day to read what you wrote.',
      }),
      tip({
        target: 'cal.grid', inline: 'cal.grid', tab: 'Calendar', marks: ['cal.share'], offNote: offInTour('Share'),
        title: 'Share', text: 'Shares the view you’re on as a picture of 1, 3 or 6 months. Your writing is never included.',
      }),
    ],
  },
  {
    id: 'eventbrite', tips: true, title: 'Eventbrite', short: 'Eventbrite', sub: 'Salons, reminders and recordings',
    steps: [
      tip({
        // The whole list (or its "no events" card), so it fits 0, 1 or many
        // salons. look: false = tap another date to open it; only Register,
        // Add to calendar and Share are off (EventbriteScreen: evLocked).
        go: { tab: 'Eventbrite' }, target: 'ev.list', inline: 'ev.list', boxRound: 20, tab: 'Eventbrite', wait: true, look: false,
        offNote: () => (tourFacts.events ? 'Register, Add to calendar and Share are off while these tips are showing. They work again as soon as you close them.' : null),
        title: () => (tourFacts.events === 0 ? 'Salons' : tourFacts.events > 1 ? 'The next salons' : 'The next salon'),
        text: () => (tourFacts.events === 0
          ? 'Monthly, free and online. None is listed right now: new salons show up here as soon as they’re posted on Eventbrite, and Refresh checks again.'
          : tourFacts.events > 1
            ? 'Monthly, free and online. Tap any date to open it. Register on Eventbrite, watch live on YouTube, add it to your calendar, or share it.'
            : 'Monthly, free and online. Register on Eventbrite, watch live on YouTube, add it to your calendar, or share it.'),
      }),
      tip({
        target: 'ev.remind', inline: 'ev.remind', tab: 'Eventbrite', look: false, round: 16,
        title: 'Never miss one', text: 'Turn this on for one reminder half an hour before a salon goes live. Nothing else.',
      }),
      tip({
        target: 'ev.past', inline: 'ev.past', tab: 'Eventbrite', look: false,
        title: 'Previous salons', text: 'Recordings are on YouTube and the salon podcast is on Spotify. The switch tells you when a new episode lands.',
      }),
    ],
  },
  {
    id: 'community', tips: true, title: 'Community', short: 'Community', sub: 'Discord, Facebook and accountability groups',
    steps: [
      tip({
        go: { tab: 'Community' }, target: 'com.links', inline: 'com.links', tab: 'Community', offNote: offInTour('The Discord and Facebook buttons', true),
        title: 'Write with others', text: 'The Pen Parentis Discord runs around the clock, and the Facebook group is there too. Both are free.',
      }),
      tip({
        target: 'com.groupsInfo', inline: 'com.groupsInfo', tab: 'Community',
        title: 'Accountability groups', text: 'Small groups of writer-parents who meet to set goals and keep each other writing. Each group’s day and time are in the table below.',
      }),
    ],
  },
];

export const CHAPTER_IDS = CHAPTERS.map((c) => c.id);
