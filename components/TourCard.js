// components/TourCard.js — Home's tips card, above "From the blog".
//   • Before the quick start: the welcome card (Start the quick start).
//   • After it: a checklist: Brainstorm and the writing page (ticked by the
//     quick start), then Home, Calendar, Eventbrite and Community, plus the
//     Tour Guide medal you hold and Replay the quick start. Not a path to follow: each row just gets a ✓
//     once that page's tips are seen, in any order (tapping a row opens them,
//     if you like). The card goes away once all four are ticked.
// Not now / Hide tucks it away; ⚙ Settings → Tips & quick start has them all.

import React from 'react';
import { View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from './AppText';
import Medal from './Medal';
import { colors, radius, themed } from '../theme';
import { MEDALS } from '../medals';
import { EXPLORE_IDS, TOUR_CHAPTER_IDS, openTour, setTourHidden, useTour } from '../tour';
import { useRun } from '../tourRun';

const TOUR_MEDAL = MEDALS.find((m) => m.id === 'tour');
// The checklist: the two pages the quick start covers (ticked by it), then
// the four you explore on your own.
const ROWS = [
  { id: 'brainstorm', label: 'Brainstorm home page', sub: 'In the quick start' },
  { id: 'writer', label: 'Writing page', sub: 'In the quick start' },
  ...EXPLORE_IDS.map((id) => ({ id, label: `${{ home: 'Home', calendar: 'Calendar', eventbrite: 'Eventbrite', community: 'Community' }[id]} tips` })),
];
// The Tour Guide tier you hold now (medals.js tour tiers: 1 · 2 · 4 · 5 sets).
const TIER_AT = [[5, 'diamond'], [4, 'gold'], [2, 'silver'], [1, 'bronze']];
const TIER_NEXT = [[1, 'Bronze'], [2, 'Silver'], [4, 'Gold'], [5, 'Diamond']];

export default function TourCard() {
  const tour = useTour();
  const run = useRun();
  // Not while tips are showing: you're already in them.
  if (run || !tour || tour.hidden) return null;
  const done = tour.done || {};
  const quickDone = done.quick || tour.ever?.quick;

  if (!quickDone) {
    return (
      <View style={s.card}>
        <View style={s.row}>
          <Medal medal={TOUR_MEDAL} tier={null} size={46} />
          <View style={{ flex: 1 }}>
            <Text style={s.kick}>NEW HERE? A COUPLE OF MINUTES</Text>
            <Text style={s.title}>Welcome to Pen Parentis</Text>
          </View>
        </View>
        <Text style={s.body}>A quick look at your Brainstorm page and your writing page, so you can start writing.</Text>
        <Pressable onPress={() => openTour('quick')} style={({ pressed }) => [s.btn, pressed && { opacity: 0.85 }]} accessibilityRole="button">
          <Text style={s.btnText}>Start the quick start  ›</Text>
        </Pressable>
        <Pressable onPress={() => setTourHidden(true)} style={({ pressed }) => [s.hideBtn, pressed && { opacity: 0.8 }]} accessibilityRole="button">
          <Text style={s.hideText}>Not now</Text>
        </Pressable>
        <Text style={s.hide}>You can always find it again in ⚙ Settings.</Text>
      </View>
    );
  }

  const left = ROWS.filter((r) => !done[r.id]).length;
  if (!left) return null; // every page seen: the card's job is done
  // Medal: counts sets ever finished (the quick start + each explored page).
  const ever = { ...(tour.ever || {}), ...done };
  const sets = TOUR_CHAPTER_IDS.filter((id) => ever[id]).length;
  const tier = (TIER_AT.find(([k]) => sets >= k) || [])[1] || null;
  const next = TIER_NEXT.find(([k]) => sets < k);
  return (
    <View style={s.card}>
      <View style={s.row}>
        <Medal medal={TOUR_MEDAL} tier={tier} size={44} />
        <View style={{ flex: 1 }}>
          <Text style={s.kick}>EXPLORE AT YOUR OWN PACE</Text>
          <Text style={s.title}>Page tips</Text>
          {next ? <Text style={s.next}>{next[0] - sets} more for {next[1]} Tour Guide</Text> : null}
        </View>
        <Pressable onPress={() => setTourHidden(true)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Hide this card">
          <Text style={s.hideLink}>Hide</Text>
        </Pressable>
      </View>
      <Text style={s.body}>Whenever you’re ready, tap <Text style={{ fontWeight: '800', color: colors.ink }}>? Tips</Text> at the top of a page. Each one gets a ✓ here.</Text>
      <View style={s.list}>
        {ROWS.map(({ id, label, sub }, i) => {
          const on = !!done[id];
          return (
            <Pressable
              key={id} onPress={() => openTour(id)}
              style={({ pressed }) => [s.item, i > 0 && s.itemLine, pressed && { opacity: 0.7 }]}
              accessibilityRole="button" accessibilityState={{ checked: on }}
              accessibilityLabel={`${label}${on ? ', done' : ''}`}
            >
              <View style={[s.box, on && s.boxOn]}>
                {on ? <Ionicons name="checkmark" size={15} color="#FFFFFF" /> : null}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[s.itemText, on && s.itemDone]}>{label}</Text>
                {sub ? <Text style={s.itemSub}>{sub}</Text> : null}
              </View>
            </Pressable>
          );
        })}
      </View>
      <Text style={s.count}>{ROWS.length - left} of {ROWS.length} done · this card goes away when all are ticked</Text>
      <Pressable onPress={() => openTour('quick')} style={({ pressed }) => [s.replay, pressed && { opacity: 0.8 }]} accessibilityRole="button">
        <Ionicons name="play" size={14} color={colors.royal} />
        <Text style={s.replayText}>Replay the quick start</Text>
      </Pressable>
    </View>
  );
}

const s = themed(() => ({
  card: { borderRadius: 18, padding: 16, backgroundColor: '#FFF8E6', borderWidth: 2, borderColor: '#E0C27A', marginBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  kick: { fontSize: 10.5, fontWeight: '800', letterSpacing: 1, color: '#8A5E12' },
  title: { fontSize: 18, fontWeight: '800', color: '#0A1633', marginTop: 2 },
  body: { fontSize: 13.5, lineHeight: 20, color: '#2A3352', marginTop: 8 },
  list: { marginTop: 10, borderRadius: 12, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#EFE0BC', overflow: 'hidden' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 11, minHeight: 46, paddingHorizontal: 12, paddingVertical: 7 },
  itemLine: { borderTopWidth: 1, borderTopColor: '#F3E9D2' },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: '#C9AE6B', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' },
  boxOn: { backgroundColor: '#1E7B3A', borderColor: '#1E7B3A' },
  itemText: { fontSize: 14.5, fontWeight: '600', color: '#0A1633' },
  itemSub: { fontSize: 11.5, color: '#8A5E12', marginTop: 1 },
  next: { fontSize: 12, fontWeight: '700', color: '#8A5E12', marginTop: 2 },
  replay: { flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.royal, borderRadius: radius.md, minHeight: 44, marginTop: 10 },
  replayText: { color: colors.royal, fontWeight: '700', fontSize: 14 },
  itemDone: { color: '#7A7F8E', textDecorationLine: 'line-through' },
  count: { fontSize: 12, fontWeight: '700', color: '#8A5E12', marginTop: 8 },
  btn: { backgroundColor: colors.royal, borderRadius: radius.md, minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  btnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14.5 },
  hideBtn: { borderWidth: 1.5, borderColor: colors.royal, borderRadius: radius.md, minHeight: 44, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  hideText: { color: colors.royal, fontWeight: '700', fontSize: 14 },
  hide: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: 6 },
  hideLink: { fontSize: 13, fontWeight: '700', color: '#8A5E12' },
}));
