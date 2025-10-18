// @@iconify-code-gen
import { Stack } from 'expo-router';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import '~/global.css'; // Tailwind / NativeWind globals
import { QueryProvider } from '@/context/QueryProvider';
import { StatusBar } from 'react-native';
import { ToastProvider } from '@/components/ToastNotify/ToastContext';

export default function RootLayout() {
  return (
    <QueryProvider>
      <ToastProvider>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <BottomSheetModalProvider>
            <StatusBar
              translucent
              backgroundColor={'transparent'}
              barStyle='dark-content'
            />
            <Stack screenOptions={{ headerShown: false }} />
          </BottomSheetModalProvider>
        </GestureHandlerRootView>
      </ToastProvider>
    </QueryProvider>
  );
}
