import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AppBar from '@/components/common/AppBar';
import { useRouter } from 'expo-router';
import DotDivider from '@/components/common/DotDivider';
import { ArrowRight2 } from 'iconsax-react-native';

const Row: React.FC<{
  label: string;
  onPress?: () => void;
  withDivider?: boolean;
}> = ({ label, onPress, withDivider }) => (
  <View className='mb-2'>
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      className='flex-row items-center justify-between px-5 py-2'
    >
      <Text className='text-primary text-base'>{label}</Text>
      <ArrowRight2 size={16} color='#637381' />
    </TouchableOpacity>
    {withDivider && <DotDivider className='px-5' />}
  </View>
);

const AboutScreen = () => {
  const router = useRouter();
  return (
    <View className='flex-1 bg-white'>
      <SafeAreaView
        className='flex-1'
        style={{ paddingTop: StatusBar.currentHeight }}
      >
        <View className='px-5'>
          <AppBar title='Giới thiệu' />
        </View>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 60, paddingTop: 20 }}
        >
          <Row
            label='Chính sách bảo mật'
            withDivider
            onPress={() => router.push('/privacy-policy')}
          />
          <Row
            label='Điều khoản & Điều kiện'
            withDivider
            onPress={() => router.push('/terms')}
          />
          <Row label='Hỗ trợ' onPress={() => router.push('/support')} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

export default AboutScreen;
