import { StyleSheet } from 'react-native';

import { colors } from './colors';

export const text = StyleSheet.create({
  eyebrow: { color: colors.leafDark, fontWeight: '800', letterSpacing: 1.2, fontSize: 13, textAlign: 'center' },
  title: { color: colors.navy, fontSize: 32, lineHeight: 40, fontWeight: '800', textAlign: 'center' },
  heading: { color: colors.navy, fontSize: 20, fontWeight: '800', textAlign: 'center' },
  body: { color: colors.navy, fontSize: 17, lineHeight: 25, textAlign: 'center' },
  small: { color: colors.navy, fontSize: 14, lineHeight: 20, textAlign: 'center' },
});
