// components/TourOverlay.js — the running tour over the whole app (App.js
// puts it above the navigation, outside the part an Appearance switch
// redraws, so a switch doesn't stop the tour).
//   • Moves the app for a step (e.g. to the Home tab first).
//   • When a set of tips finishes: ticks it; a new Tour Guide tier shows on
//     its card; otherwise a page's tips just close (Home's card ticks it off).

import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import TourLayer from './TourLayer';
import { CHAPTERS } from './TourContent';
import { CommonActions, StackActions } from '@react-navigation/native';
import { showTourEarned, setTourChapterDone, setTourChapterQuiet, setTourChapters, setTourEarned, setTourNavigator, setTourReveal, setTourSwipe, stopTour } from '../tourRun';
import { loadTour, markChapter, TOUR_CHAPTER_IDS } from '../tour';
import { MEDALS } from '../medals';

// Mark a finished chapter (the quick start also ticks Brainstorm and the
// writing page) and return the Tour Guide tiers it just crossed, ready for
// MedalPopup. Worked out from the tip sets before and after, so another
// screen's medal sync can't use the celebration up first.
const TOUR_MEDAL = MEDALS.find((m) => m.id === 'tour');
const TIER_IDS = ['bronze', 'silver', 'gold', 'diamond'];
const setsOf = (t) => { const e = { ...(t?.ever || {}), ...(t?.done || {}) }; return TOUR_CHAPTER_IDS.filter((x) => e[x]).length; };
async function markAndCount(idx) {
  const id = CHAPTERS[idx]?.id;
  if (!id) return [];
  const before = setsOf(await loadTour());
  await markChapter(id === 'quick' ? ['quick', 'brainstorm', 'writer'] : id, TOUR_CHAPTER_IDS);
  const after = setsOf(await loadTour());
  await syncMedals(); // keeps the medal record in step (its own pop-ups skip Tour Guide)
  return TOUR_MEDAL.tiers
    .map((th, i) => (before < th && after >= th ? { ...TOUR_MEDAL, value: after, tier: TIER_IDS[i], tierIndex: i, earnedTier: TIER_IDS[i], earnedTierIndex: i, threshold: th } : null))
    .filter(Boolean);
}
import { syncMedals } from '../writingStore';

setTourChapters(CHAPTERS);

// The way from the top of the navigation to a page: [{ state, i }], where
// state.routes[i] leads to it at each level. null if it isn't there.
function pathTo(state, key, out = []) {
  if (!state?.routes) return null;
  for (let i = 0; i < state.routes.length; i += 1) {
    const r = state.routes[i];
    const here = [...out, { state, i }];
    if (r.key === key) return here;
    const deeper = pathTo(r.state, key, here);
    if (deeper) return deeper;
  }
  return null;
}
// The first route anywhere in the navigation that matches.
function findRoute(state, match) {
  if (!state?.routes) return null;
  for (const route of state.routes) {
    if (match(route)) return { route, parent: state };
    const deeper = findRoute(route.state, match);
    if (deeper) return deeper;
  }
  return null;
}

export default function TourOverlay({ navRef }) {
  useEffect(() => {
    // A step on a tab: go to that tab, on its first page (not Medals, a
    // day or the writing page left open on top of Brainstorm).
    setTourNavigator((go) => {
      const nav = navRef?.current;
      if (!nav || !nav.isReady?.() || !go.tab) return;
      // A page inside the tab (the writing page after the quick start).
      if (go.screen) { nav.navigate(go.tab, { screen: go.screen, initial: false }); return; }
      nav.navigate(go.tab);
      const tab = findRoute(nav.getRootState(), (r) => r.name === go.tab);
      const inner = tab?.route.state;
      if (inner?.type === 'stack' && inner.key && inner.index > 0) {
        nav.dispatch({ ...StackActions.popToTop(), target: inner.key });
      }
    });
    // A step's spot is on a page that's covered: show that page. Every
    // navigator on the way to it switches to it (the tab), and anything
    // opened on top of it is closed (a stack goes back to it). The writing
    // page saves itself when it's closed, so nothing is lost.
    setTourReveal((routeKey) => {
      const nav = navRef?.current;
      if (!nav || !nav.isReady?.()) return;
      const path = pathTo(nav.getRootState(), routeKey);
      if (!path) return;
      path.forEach(({ state, i }) => {
        if (!state.key) return;
        if (state.type === 'stack') {
          if (state.index > i) nav.dispatch({ ...StackActions.pop(state.index - i), target: state.key });
        } else if (state.index !== i) {
          nav.dispatch({ ...CommonActions.navigate({ name: state.routes[i].name }), target: state.key });
        }
      });
    });
    // A sideways swipe on the tour's dim (tab-bar steps): the next tab or
    // the one before, in tab-bar order.
    setTourSwipe((dir) => {
      const nav = navRef?.current;
      if (!nav || !nav.isReady?.()) return;
      const root = nav.getRootState();
      const next = root?.routes?.[root.index + dir];
      if (next) nav.navigate(next.name);
    });
    // Finished by a real action after the tips were closed (e.g. Save &
    // check in after Close on the writing page): mark it, no cards.
    setTourChapterQuiet(async (idx) => {
      const tiers = await markAndCount(idx);
      if (tiers.length) showTourEarned(idx, tiers);
    });
    setTourChapterDone(async (idx) => {
      // The quick start covers Brainstorm and the writing page, so their ?
      // Tips buttons stop pulsing too.
      const tiers = await markAndCount(idx);
      // A new Tour Guide tier: the full-screen medal (TourLayer). Otherwise a page's tips
      // just close, and you carry on exploring (no "next" card, no credits:
      // the pulsing ? Tips buttons show what's left). The quick start always
      // ends on its short "You're all set" card.
      if (tiers.length) { setTourEarned(tiers); return; }
      const chapter = CHAPTERS[idx];
      if (chapter?.tips && !chapter.alwaysDone) stopTour();
      else setTourEarned([]); // the quick start, no new tier: its "You're all set" card
    });
    return () => { setTourNavigator(null); setTourReveal(null); setTourSwipe(null); setTourChapterDone(null); setTourChapterQuiet(null); };
  }, [navRef]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <TourLayer host="root" />
    </View>
  );
}
