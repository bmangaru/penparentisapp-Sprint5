// components/AppText.js — the app's Text and TextInput.
// They're React Native's own, with one difference: text grows with the
// phone's Text Size setting only up to the largest normal size (about 1.35×,
// the end of the slider in Settings → Display & Brightness → Text Size).
// The extra-large Accessibility sizes (up to 3×) would otherwise break
// buttons, pills and the calendar apart. Any Text can still set its own
// maxFontSizeMultiplier (or allowFontScaling={false} for logo-like text).
import React, { forwardRef } from 'react';
import { Text as RNText, TextInput as RNTextInput } from 'react-native';

export const MAX_TEXT_SCALE = 1.35;

export const Text = forwardRef(function Text(props, ref) {
  return <RNText maxFontSizeMultiplier={MAX_TEXT_SCALE} {...props} ref={ref} />;
});

export const TextInput = forwardRef(function TextInput(props, ref) {
  return <RNTextInput maxFontSizeMultiplier={MAX_TEXT_SCALE} {...props} ref={ref} />;
});
