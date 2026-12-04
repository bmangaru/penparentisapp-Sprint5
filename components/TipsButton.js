// components/TipsButton.js — the gold "? Tips" button in a page's header.
// Tapping it runs just that page's tips (components/TourContent.js: the
// chapter with this id). Off while other tips are already showing.
//   <TipsButton page="home" />          on a header (Home, Brainstorm…)
//   <TipsButton page="writer" compact /> just "?", for the writing page's top bar

import React from 'react';
import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from './AppText';
import TourTarget from './TourTarget';
import { openTour } from '../tour';
import { useRun } from '../tourRun';
import { themed } from '../theme';

const GOLD = '#F2C14E';

export default function TipsButton({ page, compact = false }) {
  const run = useRun();
  const busy = !!run;
  return (
    <TourTarget id={`tips.${page}`}>
      <Pressable
        onPress={() => { if (!busy) openTour(page); }}
        hitSlop={6}
        disabled={busy}
        style={({ pressed }) => [compact ? s.round : s.pill, busy && { opacity: 0.55 }, pressed && { opacity: 0.85 }]}
        accessibilityRole="button"
        accessibilityLabel="Tips for this page"
        accessibilityState={{ disabled: busy }}
      >
        <Ionicons name="help" size={compact ? 16 : 13} color="#241A00" />
        {compact ? null : <Text style={s.text}>Tips</Text>}
      </Pressable>
    </TourTarget>
  );
}

// Several header buttons side by side (Tips + Settings, Tips + Show prompt).
export function HeaderButtons({ children }) {
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>{children}</View>;
}

const s = themed(() => ({
  pill: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: GOLD, borderRadius: 999, paddingLeft: 8, paddingRight: 10, minHeight: 30 },
  round: { width: 30, height: 30, borderRadius: 15, backgroundColor: GOLD, alignItems: 'center', justifyContent: 'center' },
  text: { color: '#241A00', fontSize: 12, fontWeight: '800' },
}));
