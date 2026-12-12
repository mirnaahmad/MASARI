import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { colors } from '@/theme';
import { cairoFonts } from '@/theme/fonts';
import { AuthProvider } from '@/context/auth';
import { ComplaintsProvider } from '@/context/complaints';
import { NotificationsProvider } from '@/context/notifications';
import { WalletProvider } from '@/context/wallet';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(cairoFonts);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <View style={{ flex: 1, backgroundColor: colors.bgPrimary }}>
        <AuthProvider>
          <WalletProvider>
            <ComplaintsProvider>
              <NotificationsProvider>
                <Stack
                  screenOptions={{
                    headerShown: false,
                    contentStyle: { backgroundColor: colors.bgPrimary },
                  }}
                />
              </NotificationsProvider>
            </ComplaintsProvider>
          </WalletProvider>
        </AuthProvider>
      </View>
    </SafeAreaProvider>
  );
}
