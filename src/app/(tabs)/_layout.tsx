import React from 'react';
import { Tabs, useRouter } from 'expo-router';
import { Button, Text, TouchableOpacity, View } from 'react-native';
import {
  Home2,
  Magicpen,
  Wallet3,
  ReceiptEdit,
  NotificationBing,
  Add,
} from 'iconsax-react-native';
import { clsx } from 'clsx';

const icons = {
  home: Home2,
  wallet: Wallet3,
  transaction: ReceiptEdit,
  notify: NotificationBing,
  chatbot: Magicpen,
};

type TabIconProps = {
  Icon: React.ElementType;
  focused: boolean;
};

const TabIcon = ({ Icon, focused }: TabIconProps) => {
  return (
    <View
      className={clsx(
        'w-14 mt-8 aspect-square rounded-full items-center justify-center',

      )}
    >
      <Icon
        size={24}
        color={focused ? '#0F9754' : '#919EAB'}
        variant='Outline'
      />
    </View>
  );
};

export default function TabsLayout() {
  const router = useRouter();
  return (
    <Tabs
      screenOptions={({ route }: { route: { name: string } }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          position: 'absolute',
          bottom: 20,
          marginLeft: 52,
          marginRight: 52,
          height: 64,
          borderRadius: 999,
          backgroundColor: 'white',
          borderTopWidth: 0,
          elevation: 10,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 3 },
        },
        tabBarItemStyle: {
          alignSelf: 'center',
        },
        tabBarIcon: ({ focused }: { focused: boolean }) => {
          const Icon = icons[route.name as keyof typeof icons];
          return <TabIcon Icon={Icon} focused={focused} />;
        },
      })}
    >
      <Tabs.Screen name='home' options={{ title: 'Home' }} />
      <Tabs.Screen name='wallet' options={{ title: 'Wallet' }} />
      <Tabs.Screen
        name='transaction'
        options={{
          title: 'Transaction',
          tabBarButton: () => (
            <TouchableOpacity
              onPress={() => router.push('/add-expense')}
              style={{
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <View className='w-16 h-16 rounded-full justify-center items-center bg-[#0F9754]'>
                <Add size={32} color='#fff' />
              </View>
            </TouchableOpacity>
          ),
        }}
      />
      <Tabs.Screen name='notify' options={{ title: 'Notify' }} />
      <Tabs.Screen name='chatbot' options={{ title: 'Chatbot' }} />
    </Tabs>
  );
}
