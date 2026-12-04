// components/TourCard.js — Home's welcome card: the one-minute quick start,
// above "From the blog". Gone once the quick start is done (or after Hide;
// ⚙ Settings → Tips & quick start brings it back any time).

import React from 'react';
import { View, Pressable } from 'react-native';
import { Text } from './AppText';
import Medal from './Medal';
import { colors, radius, themed } from '../theme';
import { MEDALS } from '../medals';
import { openTour, setTourHidden, useTour } from '../tour';
import { useRun } from '../tourRun';

const TOUR_MEDAL = MEDALS.find((m) => m.id === 'tour');

export default function TourCard() {
  const tour = useTour();
  const run = useRun();
  // Not while tips are showing: you're already in them.
  if (run) return null;
  if (!tour || tour.hidden || tour.ever?.quick || tour.done?.quick) return null;
  return (
    <View style={s.card}>
      <View style={s.row}>
        <Medal medal={TOUR_MEDAL} tier={null} size={46} />
        <View style={{ flex: 1 }}>
          <Text style={s.kick}>NEW HERE? ONE MINUTE</Text>
          <Text style={s.title}>Welcome to Pen Parentis</Text>
        </View>
      </View>
      <Text style={s.body}>Three quick tips to get you writing. After that, every page has a ? Tips button at the top whenever you want a refresher.</Text>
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

const s = themed(() => ({
  card: { borderRadius: 18, padding: 16, backgroundColor: '#FFF8E6', borderWidth: 2, borderColor: '#E0C27A', marginBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  kick: { fontSize: 10.5, fontWeight: '800', letterSpacing: 1, color: '#8A5E12' },
  title: { fontSize: 18, fontWeight: '800', color: colors.ink, marginTop: 2 },
  body: { fontSize: 13.5, lineHeight: 20, color: colors.body, marginTop: 8 },
  track: { height: 8, borderRadius: 4, backgroundColor: '#EFE4CC', marginTop: 12, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4, backgroundColor: colors.karma },
  count: { fontSize: 12, fontWeight: '700', color: '#8A5E12', marginTop: 6 },
  btn: { backgroundColor: colors.royal, borderRadius: radius.md, minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  btnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14.5 },
  hideBtn: { borderWidth: 1.5, borderColor: colors.royal, borderRadius: radius.md, minHeight: 44, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  hideText: { color: colors.royal, fontWeight: '700', fontSize: 14 },
  hide: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: 6 },
}));
