// When the app opens, it checks for an update sent with `eas update`. If one
// is waiting, a short "Updating…" screen covers the app while it downloads,
// then the app restarts itself into the new version. Without this, an update
// only showed on the second open.
//
// Nothing happens in Expo Go or a dev build (updates are off there), when
// there's no update, or when offline. If the download is slow, it gives up
// after 20 seconds and lets you carry on: the update then applies next open.
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import * as Updates from 'expo-updates';

const GIVE_UP_MS = 20000;

export default function UpdateOnLaunch() {
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (__DEV__ || !Updates.isEnabled) return undefined;
    let alive = true;
    let timer = null;
    (async () => {
      try {
        const check = await Updates.checkForUpdateAsync();
        if (!alive || !check.isAvailable) return;
        setUpdating(true);
        timer = setTimeout(() => { if (alive) setUpdating(false); }, GIVE_UP_MS);
        const got = await Updates.fetchUpdateAsync();
        if (alive && got.isNew) await Updates.reloadAsync();
        else if (alive) setUpdating(false);
      } catch {
        if (alive) setUpdating(false); // offline or failed: carry on as normal
      }
    })();
    return () => { alive = false; clearTimeout(timer); };
  }, []);

  if (!updating) return null;
  return (
    <View style={s.cover} accessibilityLiveRegion="polite">
      <Image source={require('../assets/icon.png')} style={s.icon} />
      <ActivityIndicator size="large" color="#FFFFFF" style={{ marginTop: 28 }} />
      <Text style={s.title}>Updating…</Text>
      <Text style={s.sub}>Getting the newest version. This only takes a moment.</Text>
    </View>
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
  icon: { width: 96, height: 96, borderRadius: 22 },
  title: { color: '#FFFFFF', fontSize: 20, fontWeight: '800', marginTop: 16 },
  sub: { color: '#C9D2F0', fontSize: 15, textAlign: 'center', marginTop: 6, lineHeight: 21 },
});
