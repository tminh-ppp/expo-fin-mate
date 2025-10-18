import {
  Image,
  Modal,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useState } from 'react';
import { images } from '@/constants';
import {
  ArrowRight2,
  InfoCircle,
  Logout,
  Notification,
  NotificationBing,
  Profile,
  ProfileCircle,
} from 'iconsax-react-native';
import ConfirmModal from '@/components/common/ConfirmModal';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import { useRouter } from 'expo-router';
import { ERouteTable } from '@/constants/route-table';
import DotDivider from './DotDivider';
import AppSwitch from './AppSwitch';
import IcIntro from '../icons/IcIntro';
import IcProfile from '../icons/IcProfile';

type Props = {
  title?: string;
};

const AppHeader = ({ title = '' }: Props) => {
  const [menuVisible, setMenuVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [notifEnabled, setNotifEnabled] = useState(true);
  const { signOut, user } = useAuthStore();
  const router = useRouter();

  const openMenu = () => setMenuVisible(true);
  const closeMenu = () => setMenuVisible(false);
  const onLogout = () => {
    closeMenu();
    setConfirmVisible(true);
  };
  const onConfirmLogout = () => {
    setConfirmVisible(false);
    signOut();
    router.replace(ERouteTable.SIGIN_IN);
  };

  return (
    <View>
      <View className='flex-row justify-between items-center max-h-16 mb-2'>
        <TouchableOpacity onPress={openMenu} className='flex-row gap-2'>
          <Image
            source={{
              uri:
                user?.avatar ||
                'https://sm.ign.com/t/ign_pk/cover/a/avatar-gen/avatar-generations_rpge.600.jpg',
            }}
            className='w-12 h-12 aspect-square rounded-full'
          />
          {title === '' && (
            <View>
              <Text className='text-sm text-primary font-medium'>
                {user?.fullName || user?.email}!
              </Text>
              <Text className='text-xl font-semibold'>Mừng trở lại</Text>
            </View>
          )}
        </TouchableOpacity>
        <Text className='text-lg font-semibold text-primary'>{title}</Text>
        {/* Avatar */}
        <Image source={images.logoApp2} className='w-10' resizeMode='contain' />
      </View>

      <Modal
        visible={menuVisible}
        transparent
        animationType='fade'
        onRequestClose={closeMenu}
      >
        <View className='flex-1'>
          {/* Backdrop to dismiss */}
          <TouchableOpacity
            className='absolute inset-0'
            activeOpacity={1}
            onPress={closeMenu}
          />

          {/* Profile Menu Card */}
          <View className='px-2 mt-[60px]'>
            <View className='bg-white rounded-[32] border border-[#E5E7EB] shadow-lg overflow-hidden'>
              {/* User row */}
              <TouchableOpacity
                activeOpacity={0.85}
                className='px-4 py-4 bg-[#919EAB14] m-3 rounded-[26]'
                onPress={() => {
                  closeMenu();
                  router.push('/account');
                }}
              >
                <View className='flex-row items-center justify-between'>
                  <View className='flex-row items-center gap-3'>
                    <IcProfile color='#637381' />
                    <View>
                      <Text className='text-primary font-semibold'>
                        {user?.fullName || 'Người dùng'}
                      </Text>
                      {!!user?.email && (
                        <Text
                          className='text-secondary text-xs'
                          numberOfLines={1}
                        >
                          {user.email}
                        </Text>
                      )}
                    </View>
                  </View>
                  <ArrowRight2 size={18} color='#919EAB' />
                </View>
              </TouchableOpacity>

              {/* About */}
              <TouchableOpacity
                activeOpacity={0.85}
                className='px-4 py-4 mx-3'
                onPress={() => {
                  closeMenu();
                  router.push('/about');
                }}
              >
                <View className='flex-row items-center justify-between'>
                  <View className='flex-row items-center gap-3'>
                    <IcIntro color='#637381' />
                    <Text className='text-secondary'>Giới thiệu</Text>
                  </View>
                  <ArrowRight2 size={18} color='#919EAB' />
                </View>
              </TouchableOpacity>

              <DotDivider />

              {/* Notifications */}
              <TouchableOpacity
                activeOpacity={1}
                className='px-4 py-4 mx-3'
                onPress={() => setNotifEnabled(v => !v)}
              >
                <View className='flex-row items-center justify-between'>
                  <View className='flex-row items-center gap-3'>
                    <NotificationBing size={20} color='#637381' />
                    <Text className='text-secondary'>Thông báo</Text>
                  </View>
                  <AppSwitch
                    value={notifEnabled}
                    onValueChange={setNotifEnabled}
                    width={46}
                    height={26}
                    trackOnColor='#0F9754'
                    trackOffColor='#DADBE7'
                  />
                </View>
              </TouchableOpacity>

              {/* Logout */}
              <TouchableOpacity
                onPress={onLogout}
                className='px-4 py-4 mx-3 mb-3'
                activeOpacity={0.85}
              >
                <View className='flex-row items-center gap-3'>
                  <Logout size={20} color='#637381' />
                  <Text className='text-secondary'>Đăng xuất</Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <ConfirmModal
        visible={confirmVisible}
        title='Đăng xuất'
        message='Bạn có chắc muốn đăng xuất?'
        confirmText='Đăng xuất'
        cancelText='Hủy'
        onConfirm={onConfirmLogout}
        onCancel={() => setConfirmVisible(false)}
      />
    </View>
  );
};

export default AppHeader;
