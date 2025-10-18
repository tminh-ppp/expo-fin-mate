import React from 'react';
import { Stack } from 'expo-router';

const ScreensLayout = () => {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name='add-expense' options={{ headerShown: false }} />
    </Stack>
  );
};

export default ScreensLayout;
