import { Stack } from 'expo-router';
import { Platform } from 'react-native';
import React, { useEffect } from 'react';

export default function RootLayout() {
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const style = document.createElement('style');
      style.textContent = `
        @font-face {
          font-family: 'Vazir';
          src: url('/fonts/Vazir.woff2') format('woff2');
          font-weight: normal;
        }
        @font-face {
          font-family: 'Vazir';
          src: url('/fonts/Vazir-Bold.woff2') format('woff2');
          font-weight: bold;
        }
        @font-face {
          font-family: 'Vazir';
          src: url('/fonts/Vazir-Medium.woff2') format('woff2');
          font-weight: 500;
        }
        * {
          font-family: 'Vazir', system-ui, -apple-system, sans-serif !important;
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  return (
    <Stack screenOptions={{ headerShown: false }} />
  );
}
