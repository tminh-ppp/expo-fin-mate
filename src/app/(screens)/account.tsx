import React, { useMemo, useState } from 'react';
import {
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import AppBar from '@/components/common/AppBar';
import AppInput from '@/components/form/AppInput';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import { useUser } from '@/modules/auth/hooks/useUser';
import { useToast } from '@/components/ToastNotify/ToastContext';
import { ArrowDown2, Camera } from 'iconsax-react-native';
import { Dropdown } from 'react-native-element-dropdown';

const GENDER_OPTIONS = [
  { label: 'Nam', value: 'MALE' },
  { label: 'Nữ', value: 'FEMALE' },
  { label: 'Khác', value: 'OTHER' },
] as const;
const MONTHS = [
  'Tháng Một',
  'Tháng Hai',
  'Tháng Ba',
  'Tháng Tư',
  'Tháng Năm',
  'Tháng Sáu',
  'Tháng Bảy',
  'Tháng Tám',
  'Tháng Chín',
  'Tháng Mười',
  'Tháng Mười Một',
  'Tháng Mười Hai',
];

const days = [...Array(31).keys()].map(v => `${v + 1}`);
const years = [...Array(2025 - 1980 + 1).keys()].map(v => `${2025 - v}`);

const AccountScreen = () => {
  const { user } = useAuthStore();
  const { getUserProfileQuery, updateUserProfileMutation } = useUser();
  const { showToast } = useToast();

  const { data: userProfile, isLoading, error } = getUserProfileQuery;

  const parseBirthday = (birthday?: string) => {
    if (!birthday) return { day: '15', month: 'Tháng Một', year: '2000' };

    const date = new Date(birthday);
    const day = date.getDate().toString();
    const month = MONTHS[date.getMonth()];
    const year = date.getFullYear().toString();

    return { day, month, year };
  };

  const {
    day: initialDay,
    month: initialMonth,
    year: initialYear,
  } = parseBirthday(userProfile?.birthday);

  const [name, setName] = useState(
    userProfile?.fullName || user?.fullName || ''
  );
  const [email, setEmail] = useState(userProfile?.email || user?.email || '');
  const [gender, setGender] = useState<string | undefined>('MALE');
  const [day, setDay] = useState<string | undefined>(initialDay);
  const [month, setMonth] = useState<string | undefined>(initialMonth);
  const [year, setYear] = useState<string | undefined>(initialYear);
  const [selectedAvatar, setSelectedAvatar] = useState<any>(null);

  // Update form when API data loads
  React.useEffect(() => {
    if (userProfile) {
      setName(userProfile.fullName || '');
      setEmail(userProfile.email || '');
      // Handle gender mapping - backend might return null or different values
      setGender(userProfile.gender || 'MALE');
      const {
        day: apiDay,
        month: apiMonth,
        year: apiYear,
      } = parseBirthday(userProfile.birthday);
      setDay(apiDay);
      setMonth(apiMonth);
      setYear(apiYear);
    }
  }, [userProfile]);

  // Dropdown data helpers
  const toOptions = (arr: readonly string[]) =>
    arr.map(v => ({ label: v, value: v }));
  const genderOptions = useMemo(() => [...GENDER_OPTIONS], []);
  const dayOptions = useMemo(() => toOptions(days), []);
  const monthOptions = useMemo(() => toOptions(MONTHS), []);
  const yearOptions = useMemo(() => toOptions(years), []);

  const canSubmit = name.trim() !== '' && !updateUserProfileMutation.isPending;

  const handlePickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];

        // Create file-like object for React Native
        const fileName = asset.uri.split('/').pop() || 'avatar.jpg';
        const fileInfo = {
          uri: asset.uri,
          name: fileName,
          type: 'image/jpeg',
        };

        setSelectedAvatar(fileInfo);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      showToast('Có lỗi xảy ra khi chọn ảnh', 'error');
    }
  };

  const handleSave = async () => {
    if (!canSubmit) return;

    try {
      // Convert date components to YYYY-MM-DD format
      const monthIndex = MONTHS.indexOf(month || 'Tháng Một');
      const birthday = `${year}-${(monthIndex + 1).toString().padStart(2, '0')}-${day?.padStart(2, '0')}`;

      // Calculate age from birthday
      const birthDate = new Date(birthday);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      const ageToSend =
        monthDiff < 0 ||
        (monthDiff === 0 && today.getDate() < birthDate.getDate())
          ? age - 1
          : age;

      const updateData = {
        fullName: name.trim(),
        age: ageToSend,
        gender: gender || null,
        birthday,
        ...(selectedAvatar && { avatar: selectedAvatar }),
      };

      await updateUserProfileMutation.mutateAsync(updateData);

      showToast('Cập nhật thông tin thành công!', 'success');
      setSelectedAvatar(null);
    } catch (error: any) {
      showToast(
        error?.response?.data?.message ||
          'Có lỗi xảy ra khi cập nhật thông tin',
        'error'
      );
    }
  };

  if (isLoading) {
    return (
      <View className='flex-1 bg-white px-5'>
        <SafeAreaView
          className='flex-1'
          style={{ paddingTop: StatusBar.currentHeight }}
        >
          <AppBar title='Tài khoản' />
          <View className='flex-1 items-center justify-center'>
            <Text className='text-secondary'>Đang tải...</Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  if (error) {
    return (
      <View className='flex-1 bg-white px-5'>
        <SafeAreaView
          className='flex-1'
          style={{ paddingTop: StatusBar.currentHeight }}
        >
          <AppBar title='Tài khoản' />
          <View className='flex-1 items-center justify-center'>
            <Text className='text-red-500'>Có lỗi xảy ra khi tải dữ liệu</Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View className='flex-1 bg-white px-5'>
      <SafeAreaView
        className='flex-1'
        style={{ paddingTop: StatusBar.currentHeight }}
      >
        <AppBar title='Tài khoản' />
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 120 }}
          keyboardShouldPersistTaps='handled'
          showsVerticalScrollIndicator={false}
        >
          {/* Avatar + username */}
          <View className='flex-row items-center gap-4 mb-4 mt-6'>
            <View>
              <Image
                source={{
                  uri:
                    selectedAvatar?.uri ||
                    userProfile?.avatar ||
                    user?.avatar ||
                    'https://sm.ign.com/t/ign_pk/cover/a/avatar-gen/avatar-generations_rpge.600.jpg',
                }}
                className='w-[72] h-[72] rounded-full'
              />
              {/* Change photo button */}
              <TouchableOpacity
                activeOpacity={0.85}
                className='absolute -right-1 -bottom-1 w-7 h-7 rounded-full bg-white items-center justify-center border border-[#E5E7EB]'
                onPress={handlePickImage}
              >
                <Camera size={16} color='#212B36' />
              </TouchableOpacity>
            </View>
            <View>
              <Text className='text-secondary text-xs'>Tên người dùng</Text>
              <Text className='text-primary text-sm font-semibold'>
                {userProfile?.fullName || user?.fullName || 'Người dùng'}
              </Text>
            </View>
          </View>

          {/* Inputs */}
          <AppInput
            label='Tên'
            value={name}
            onChangeText={setName}
            placeholder='Nhập tên'
            style={{ borderColor: '#E5E7EB' }}
          />
          <AppInput
            label='Email'
            value={email}
            onChangeText={setEmail}
            placeholder='user@example.com'
            style={{ borderColor: '#E5E7EB' }}
            editable={false}
          />

          {/* Gender */}
          <View className='mb-4'>
            <Text className='text-sm font-normal text-primary ml-3 mb-1.5'>
              Giới tính
            </Text>
            <Dropdown
              data={genderOptions}
              labelField='label'
              valueField='value'
              value={gender}
              onChange={(item: { label: string; value: string }) =>
                setGender(item.value)
              }
              placeholder='Chọn giới tính'
              style={{
                borderWidth: 1,
                borderColor: '#E5E7EB',
                borderRadius: 16,
                height: 48,
                paddingHorizontal: 12,
                backgroundColor: '#FFFFFF',
              }}
              placeholderStyle={{ color: '#212B36' }}
              selectedTextStyle={{ color: '#212B36' }}
              itemTextStyle={{ color: '#212B36' }}
              containerStyle={{ borderRadius: 16 }}
              renderRightIcon={() => <ArrowDown2 size={18} color='#919EAB' />}
            />
          </View>

          {/* DOB */}
          <Text className='text-sm font-normal text-primary ml-3 mb-1.5'>
            Ngày sinh
          </Text>
          <View className='mb-6'>
            <View className='flex-row gap-3'>
              <View className='flex-1'>
                <Dropdown
                  data={dayOptions}
                  labelField='label'
                  valueField='value'
                  value={day}
                  onChange={(item: { label: string; value: string }) =>
                    setDay(item.value)
                  }
                  placeholder='Ngày'
                  style={{
                    borderWidth: 1,
                    borderColor: '#E5E7EB',
                    borderRadius: 16,
                    height: 48,
                    paddingHorizontal: 12,
                    backgroundColor: '#FFFFFF',
                  }}
                  placeholderStyle={{ color: '#212B36' }}
                  selectedTextStyle={{ color: '#212B36' }}
                  itemTextStyle={{ color: '#212B36' }}
                  containerStyle={{ borderRadius: 16 }}
                  renderRightIcon={() => (
                    <ArrowDown2 size={18} color='#919EAB' />
                  )}
                />
              </View>
              <View className='flex-[1.6]'>
                <Dropdown
                  data={monthOptions}
                  labelField='label'
                  valueField='value'
                  value={month}
                  onChange={(item: { label: string; value: string }) =>
                    setMonth(item.value)
                  }
                  placeholder='Tháng'
                  style={{
                    borderWidth: 1,
                    borderColor: '#E5E7EB',
                    borderRadius: 16,
                    height: 48,
                    paddingHorizontal: 12,
                    backgroundColor: '#FFFFFF',
                  }}
                  placeholderStyle={{ color: '#212B36' }}
                  selectedTextStyle={{ color: '#212B36' }}
                  itemTextStyle={{ color: '#212B36' }}
                  containerStyle={{ borderRadius: 16 }}
                  renderRightIcon={() => (
                    <ArrowDown2 size={18} color='#919EAB' />
                  )}
                />
              </View>
              <View className='flex-1'>
                <Dropdown
                  data={yearOptions}
                  labelField='label'
                  valueField='value'
                  value={year}
                  onChange={(item: { label: string; value: string }) =>
                    setYear(item.value)
                  }
                  placeholder='Năm'
                  style={{
                    borderWidth: 1,
                    borderColor: '#E5E7EB',
                    borderRadius: 16,
                    height: 48,
                    paddingHorizontal: 12,
                    backgroundColor: '#FFFFFF',
                  }}
                  placeholderStyle={{ color: '#212B36' }}
                  selectedTextStyle={{ color: '#212B36' }}
                  itemTextStyle={{ color: '#212B36' }}
                  containerStyle={{ borderRadius: 16 }}
                  renderRightIcon={() => (
                    <ArrowDown2 size={18} color='#919EAB' />
                  )}
                />
              </View>
            </View>
          </View>
        </ScrollView>
        {/* Save button */}
        <TouchableOpacity
          className='h-12 rounded-2xl mb-10 items-center justify-center'
          style={{ backgroundColor: canSubmit ? '#0F9754' : '#C3F9DE' }}
          disabled={!canSubmit}
          activeOpacity={0.9}
          onPress={handleSave}
        >
          <Text className='text-white font-semibold'>
            {updateUserProfileMutation.isPending
              ? 'Đang lưu...'
              : 'Lưu thay đổi'}
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    </View>
  );
};

export default AccountScreen;
