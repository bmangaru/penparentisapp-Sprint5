// When the app opens, it checks for an update sent with `eas update`. If one
// is waiting, an "Updating" screen covers the app: our three rings fill up
// while the update downloads, then the app restarts itself into the new
// version. After that restart the intro is skipped and the same screen shows
// the rings full with "All set", then fades into the app. So it reads as one
// smooth update, never as the app opening twice.
//
// The intro waits on its last frame while this checks (onChecked tells App.js
// it's done), so Home never flashes up before the Updating screen. The screen
// is a full-screen modal, above everything else, the tour included.
//
// Nothing happens in Expo Go or a dev build (updates are off there), when
// there's no update, or when offline. If the download is slow, it gives up
// after 20 seconds and lets you carry on: the update then applies next open.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Modal, StyleSheet, View } from 'react-native';
import { Text } from './AppText';
import Svg, { Circle, G } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Updates from 'expo-updates';

const JUST_UPDATED_KEY = 'pp.justUpdated.v1';
const COVER_BG = '#0E1430';
const GIVE_UP_MS = 20000;
const CHECK_MAX_MS = 3000; // a slow or offline check: don't keep the intro waiting
const MIN_SHOW_MS = 3000; // the rings always take 3 s to fill, even on a fast download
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

export default function UpdateOnLaunch({ justUpdated, onChecked }) {
  // null (nothing) | 'updating' | 'allset'
  const [phase, setPhase] = useState(null);
  const [p, setP] = useState(0); // 0..1, how full the rings are
  const [shown, setShown] = useState(false); // the modal is up
  // After the restart, the first frames: a modal takes a moment to appear,
  // so the same screen is also drawn straight into the app until it has
  // (otherwise Home flashes for an instant before "All set").
  const [bridge, setBridge] = useState(justUpdated !== false);
  const fade = useRef(new Animated.Value(0)).current;
  const checkedOnce = useRef(false);
  function checked() {
    if (checkedOnce.current) return;
    checkedOnce.current = true;
    onChecked && onChecked();
  }
  // In: "All set" is there from the first frame (it covers the restart);
  // Updating fades in over the intro. Out: fades into the app.
  useEffect(() => {
    if (phase) {
      setShown(true);
      if (phase === 'allset') fade.setValue(1);
      else Animated.timing(fade, { toValue: 1, duration: 250, useNativeDriver: true }).start();
    } else if (shown) {
      Animated.timing(fade, { toValue: 0, duration: 350, useNativeDriver: true }).start(() => setShown(false));
    }
  }, [phase]);

  // Just restarted into an update: full rings, "All set", fade into the app.
  useEffect(() => {
    if (justUpdated !== true) return undefined;
    checked();
    setP(1);
    setPhase('allset');
    const t = setTimeout(() => { setBridge(false); setPhase(null); }, ALL_SET_MS);
    return () => clearTimeout(t);
  }, [justUpdated]);

  // A normal open: look for an update.
  useEffect(() => {
    if (justUpdated !== false) return undefined; // still reading, or just updated
    if (__DEV__ || !Updates.isEnabled) { checked(); return undefined; }
    let alive = true;
    let tick = null;
    let giveUp = null;
    (async () => {
      try {
        const check = await Promise.race([
          Updates.checkForUpdateAsync(),
          new Promise((res) => setTimeout(() => res({ isAvailable: false }), CHECK_MAX_MS)),
        ]);
        if (!alive) return;
        if (!check.isAvailable) { checked(); return; }
        setPhase('updating');
        const began = Date.now();
        let fetched = false;
        let reloading = false;
        // The rings creep toward 85% while it downloads, then finish.
        let now = 0;
        tick = setInterval(() => {
          const elapsed = Date.now() - began;
          const cap = fetched && elapsed >= MIN_SHOW_MS ? 1 : Math.min(0.85, elapsed / MIN_SHOW_MS);
          now = Math.min(cap, now + Math.max(0.006, (cap - now) * 0.12));
          if (cap === 1 && now > 0.995) now = 1;
          setP(now);
          if (now >= 1 && !reloading) {
            reloading = true;
            clearInterval(tick);
            setTimeout(async () => {
              try {
                await AsyncStorage.setItem(JUST_UPDATED_KEY, String(Date.now()));
                // The screen iOS/Android shows during the restart is white
                // unless told otherwise: make it the same navy, so the
                // restart is invisible between "Updating" and "All set".
                await Updates.reloadAsync({
                  reloadScreenOptions: { backgroundColor: COVER_BG, fade: true, spinner: { enabled: false } },
                });
              } catch {
                if (alive) { setPhase(null); checked(); }
              }
            }, 250);
          }
        }, 30);
        giveUp = setTimeout(() => { if (alive && !fetched) { clearInterval(tick); setPhase(null); checked(); } }, GIVE_UP_MS);
        const got = await Updates.fetchUpdateAsync();
        if (!alive) return;
        if (got.isNew) fetched = true;
        else { clearInterval(tick); setPhase(null); checked(); }
      } catch {
        clearInterval(tick);
        if (alive) setPhase(null); // offline or failed: carry on as normal
        checked();
      }
    })();
    return () => { alive = false; clearInterval(tick); clearTimeout(giveUp); };
  }, [justUpdated]);

  // Not just updated: no bridge needed.
  useEffect(() => { if (justUpdated === false) setBridge(false); }, [justUpdated]);

  const allSet = phase === 'allset';
  const body = (
    <>
      <UpdateRings p={allSet || bridge ? 1 : p} />
      <Text style={s.title}>{allSet || bridge ? 'All set ✓' : 'Updating'}</Text>
      <Text style={s.sub}>{allSet || bridge ? 'You’re on the newest version of Pen Parentis.' : 'Getting the newest version of Pen Parentis…'}</Text>
      <Text style={[s.pct, (allSet || bridge) && { opacity: 0 }]}>{Math.round(p * 100)}%</Text>
    </>
  );
  return (
    <>
      {/* Just restarted into an update: drawn in the same frame as the app,
          until the modal is up. */}
      {bridge && justUpdated === true ? <View style={[StyleSheet.absoluteFill, s.cover, { zIndex: 10000, elevation: 10000 }]}>{body}</View> : null}
      <Modal visible={shown} animationType="none" transparent statusBarTranslucent presentationStyle="overFullScreen" onRequestClose={() => {}} onShow={() => setBridge(false)}>
        <Animated.View style={[s.cover, { opacity: fade }]} accessibilityLiveRegion="polite">
          {body}
        </Animated.View>
      </Modal>
    </>
  );
}

const s = StyleSheet.create({
  cover: {
    flex: 1,
    backgroundColor: COVER_BG,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  title: { color: '#FFFFFF', fontSize: 22, fontWeight: '800', marginTop: 28 },
  sub: { color: '#C9D2F0', fontSize: 15, textAlign: 'center', marginTop: 6, lineHeight: 21 },
  pct: { color: '#8F9AB8', fontSize: 13, fontWeight: '700', marginTop: 14, fontVariant: ['tabular-nums'] },
});
