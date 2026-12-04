// components/TipsButton.js — the gold "? Tips" button in a page's header.
// Tapping it runs just that page's tips (components/TourContent.js: the
// chapter with this id). Off while other tips are already showing.
// Until this page's tips have been seen, it gently pulses (a growing gold
// ring), so it's clear there's something to tap, and that it counts toward
// the Tour Guide medal. Starting the tips over makes it pulse again.
//   <TipsButton page="home" />          on a header (Home, Brainstorm…)
//   <TipsButton page="writer" compact /> just "?", for the writing page's top bar

import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from './AppText';
import TourTarget from './TourTarget';
import { openTour, useTour } from '../tour';
import { useRun } from '../tourRun';
import { themed } from '../theme';

const GOLD = '#F2C14E';

export default function TipsButton({ page, compact = false }) {
  const run = useRun();
  const tour = useTour();
  const busy = !!run;
  // Not seen yet (and the saved progress has loaded): pulse.
  const fresh = !!tour && !tour.done?.[page] && !busy;
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!fresh) { pulse.stopAnimation(); pulse.setValue(0); return undefined; }
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 1100, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.delay(700),
    ]));
    pulse.setValue(0);
    loop.start();
    return () => loop.stop();
  }, [fresh]);
  const ring = {
    opacity: pulse.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.75, 0] }),
    transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.55] }) }],
  };
  const bob = { transform: [{ scale: pulse.interpolate({ inputRange: [0, 0.12, 0.3, 1], outputRange: [1, 1.08, 1, 1] }) }] };
  return (
    <TourTarget id={`tips.${page}`}>
      <View>
        {fresh ? <Animated.View pointerEvents="none" style={[compact ? s.round : s.pill, s.ring, ring]} /> : null}
        <Animated.View style={fresh ? bob : null}>
          <Pressable
            onPress={() => { if (!busy) openTour(page); }}
            hitSlop={6}
            disabled={busy}
            style={({ pressed }) => [compact ? s.round : s.pill, busy && { opacity: 0.55 }, pressed && { opacity: 0.85 }]}
            accessibilityRole="button"
            accessibilityLabel={fresh ? 'Tips for this page, not seen yet' : 'Tips for this page'}
            accessibilityState={{ disabled: busy }}
          >
            <Ionicons name="help" size={compact ? 16 : 13} color="#241A00" />
            {compact ? null : <Text style={s.text}>Tips</Text>}
          </Pressable>
        </Animated.View>
        {fresh ? <View pointerEvents="none" style={s.dot} /> : null}
      </View>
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
  // The growing ring behind the button (same shape), and a small "new" dot.
  ring: { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, minHeight: 0, backgroundColor: 'transparent', borderWidth: 2, borderColor: GOLD },
  dot: { position: 'absolute', right: -2, top: -2, width: 9, height: 9, borderRadius: 5, backgroundColor: '#E5484D', borderWidth: 1.5, borderColor: '#FFFFFF' },
}));
