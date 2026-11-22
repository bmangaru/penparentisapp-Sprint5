// When the app opens, it checks for an update sent with `eas update`. If one
// is waiting, an "Updating" screen covers the app: our three rings fill up
// while the update downloads, then the app restarts itself into the new
// version. After that restart the intro is skipped and the same screen shows
// the rings full with "All set", then fades into the app. So it reads as one
// smooth update, never as the app opening twice.
//
// Nothing happens in Expo Go or a dev build (updates are off there), when
// there's no update, or when offline. If the download is slow, it gives up
// after 20 seconds and lets you carry on: the update then applies next open.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Updates from 'expo-updates';

const JUST_UPDATED_KEY = 'pp.justUpdated.v1';
const GIVE_UP_MS = 20000;
const MIN_SHOW_MS = 2200; // the rings always get to fill, even on a fast download
const ALL_SET_MS = 1100;

// Called once at start (App.js): true if we've just restarted into an update.
// Then the intro is skipped and this screen finishes the job instead.
export async function takeJustUpdated() {
  try {
    const at = Number(await AsyncStorage.getItem(JUST_UPDATED_KEY));
    if (!at) return false;
    await AsyncStorage.removeItem(JUST_UPDATED_KEY);
    return Date.now() - at < 2 * 60 * 1000;
  } catch {
    return false;
  }
}

// Same colours as the rings on the dark blue cards: minutes outside (gold),
// words in the middle (green), sessions inside (light blue).
const RINGS = [
  { r: 19, color: '#F2C14E', start: 0 },
  { r: 14, color: '#6EE0A8', start: 0.15 },
  { r: 9, color: '#9AD8FF', start: 0.3 },
];
const STROKE = 4.2;

function UpdateRings({ p, size = 150 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 44 44">
      <G rotation={-90} origin="22, 22">
        {RINGS.map((ring) => {
          const circ = 2 * Math.PI * ring.r;
          const f = Math.max(0, Math.min(1, (p - ring.start) / 0.7));
          return (
            <React.Fragment key={ring.r}>
              <Circle cx="22" cy="22" r={ring.r} fill="none" stroke={ring.color} strokeOpacity={0.22} strokeWidth={STROKE} />
              {f > 0 ? (
                <Circle
                  cx="22" cy="22" r={ring.r} fill="none" stroke={ring.color} strokeWidth={STROKE}
                  strokeLinecap="round" strokeDasharray={`${f * circ} ${circ}`}
                />
              ) : null}
            </React.Fragment>
          );
        })}
      </G>
    </Svg>
  );
}

export default function UpdateOnLaunch({ justUpdated }) {
  // null (nothing) | 'updating' | 'allset'
  const [phase, setPhase] = useState(null);
  const [p, setP] = useState(0); // 0..1, how full the rings are
  const fade = useRef(new Animated.Value(1)).current;

  // Just restarted into an update: full rings, "All set", fade into the app.
  useEffect(() => {
    if (justUpdated !== true) return undefined;
    setP(1);
    setPhase('allset');
    const t = setTimeout(() => {
      Animated.timing(fade, { toValue: 0, duration: 350, useNativeDriver: true }).start(() => setPhase(null));
    }, ALL_SET_MS);
    return () => clearTimeout(t);
  }, [justUpdated]);

  // A normal open: look for an update.
  useEffect(() => {
    if (justUpdated !== false) return undefined; // still reading, or just updated
    if (__DEV__ || !Updates.isEnabled) return undefined;
    let alive = true;
    let tick = null;
    let giveUp = null;
    (async () => {
      try {
        const check = await Updates.checkForUpdateAsync();
        if (!alive || !check.isAvailable) return;
        setPhase('updating');
        const began = Date.now();
        let fetched = false;
        let reloading = false;
        // The rings creep toward 85% while it downloads, then finish.
        let now = 0;
        tick = setInterval(() => {
          const shown = Date.now() - began;
          const cap = fetched && shown >= MIN_SHOW_MS ? 1 : Math.min(0.85, shown / MIN_SHOW_MS);
          now = Math.min(cap, now + Math.max(0.006, (cap - now) * 0.12));
          if (cap === 1 && now > 0.995) now = 1;
          setP(now);
          if (now >= 1 && !reloading) {
            reloading = true;
            clearInterval(tick);
            setTimeout(async () => {
              try {
                await AsyncStorage.setItem(JUST_UPDATED_KEY, String(Date.now()));
                await Updates.reloadAsync();
              } catch {
                if (alive) setPhase(null);
              }
            }, 250);
          }
        }, 30);
        giveUp = setTimeout(() => { if (alive && !fetched) { clearInterval(tick); setPhase(null); } }, GIVE_UP_MS);
        const got = await Updates.fetchUpdateAsync();
        if (!alive) return;
        if (got.isNew) fetched = true;
        else { clearInterval(tick); setPhase(null); }
      } catch {
        clearInterval(tick);
        if (alive) setPhase(null); // offline or failed: carry on as normal
      }
    })();
    return () => { alive = false; clearInterval(tick); clearTimeout(giveUp); };
  }, [justUpdated]);

  if (!phase) return null;
  const allSet = phase === 'allset';
  return (
    <Animated.View style={[s.cover, { opacity: fade }]} accessibilityLiveRegion="polite">
      <UpdateRings p={p} />
      <Text style={s.title}>{allSet ? 'All set ✓' : 'Updating'}</Text>
      <Text style={s.sub}>{allSet ? 'You’re on the newest version of Pen Parentis.' : 'Getting the newest version of Pen Parentis…'}</Text>
      {!allSet ? <Text style={s.pct}>{Math.round(p * 100)}%</Text> : null}
    </Animated.View>
  );
}

const s = StyleSheet.create({
  cover: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
    elevation: 9999,
    backgroundColor: '#0E1430',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  title: { color: '#FFFFFF', fontSize: 22, fontWeight: '800', marginTop: 28 },
  sub: { color: '#C9D2F0', fontSize: 15, textAlign: 'center', marginTop: 6, lineHeight: 21 },
  pct: { color: '#8F9AB8', fontSize: 13, fontWeight: '700', marginTop: 14, fontVariant: ['tabular-nums'] },
});
