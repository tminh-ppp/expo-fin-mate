import { Text, TouchableOpacity, View, Image, Alert } from 'react-native';
import React, { useState } from 'react';
import AppInput from '@/components/form/AppInput';
import AppButton from '@/components/common/AppButton';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ERouteTable } from '@/constants/route-table';
import { GalleryAdd, Trash } from 'iconsax-react-native';
import { useAuth } from '@/modules/auth/hooks/useAuth';
import { z } from 'zod';
import DottedCircle from './DottedCircle';
import * as ImagePicker from 'expo-image-picker';

type Props = {};

const UserInfoForm = ({}: Props) => {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [nameError, setNameError] = useState<string | undefined>();
  const [ageError, setAgeError] = useState<string | undefined>();
  const [avatar, setAvatar] = useState<ImagePicker.ImagePickerAsset | null>(
    null
  );
  const [avatarError, setAvatarError] = useState<string | undefined>();
  const { updateProfileMutation } = useAuth();

  const _onCompleteProfile = async () => {
    setNameError(undefined);
    setAgeError(undefined);
    setAvatarError(undefined);

    // Validate name
    const nameSchema = z.string().min(2, 'Tên tối thiểu 2 ký tự');
    const nameParsed = nameSchema.safeParse(name.trim());
    if (!nameParsed.success) {
      setNameError(nameParsed.error.errors[0]?.message || 'Tên không hợp lệ');
      return;
    }

    // Validate age (optional)
    let ageNumber: number | undefined;
    if (age.trim()) {
      const ageSchema = z
        .number()
        .min(1, 'Tuổi phải lớn hơn 0')
        .max(120, 'Tuổi không hợp lệ');
      const ageParsed = ageSchema.safeParse(parseInt(age));
      if (!ageParsed.success) {
        setAgeError(ageParsed.error.errors[0]?.message || 'Tuổi không hợp lệ');
        return;
      }
      ageNumber = ageParsed.data;
    }

    try {
      let avatarFile: any = null;
      if (avatar) {
        const fileName = avatar.uri.split('/').pop() || 'avatar.jpg';
        const fileType = fileName.split('.').pop() || 'jpg';

        avatarFile = {
          uri: avatar.uri,
          type: `image/${fileType}`,
          name: fileName,
        };
      }

      await updateProfileMutation.mutateAsync({
        fullName: nameParsed.data,
        age: ageNumber,
        avatar: avatarFile,
      });
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const _onSkip = () => {
    router.replace(ERouteTable.HOME);
  };

  const _pickImage = async () => {
    try {
      const permissionResult =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (permissionResult.granted === false) {
        Alert.alert(
          'Quyền truy cập',
          'Cần quyền truy cập thư viện ảnh để chọn ảnh đại diện.',
          [{ text: 'OK' }]
        );
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        allowsMultipleSelection: false,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const selectedImage = result.assets[0];

        // Validate file size (max 2MB)
        if (
          selectedImage.fileSize &&
          selectedImage.fileSize > 2 * 1024 * 1024
        ) {
          setAvatarError('Kích thước ảnh không được vượt quá 2MB');
          return;
        }

        // Validate dimensions (min 300x300)
        if (selectedImage.width && selectedImage.height) {
          if (selectedImage.width < 300 || selectedImage.height < 300) {
            setAvatarError('Kích thước ảnh tối thiểu 300x300px');
            return;
          }
        }

        setAvatar(selectedImage);
        setAvatarError(undefined);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Lỗi', 'Không thể chọn ảnh. Vui lòng thử lại.');
    }
  };

  const _removeImage = () => {
    setAvatar(null);
    setAvatarError(undefined);
  };

  return (
    <View className='px-8'>
      <Text className='text-3xl text-center text-primary mb-10'>
        Hãy cho chúng tôi biết về bạn
      </Text>

      {/* Avatar Section */}
      <View className='mt-10 mb-10 items-center'>
        <TouchableOpacity onPress={_pickImage} className='relative'>
          {avatar ? (
            <View className='relative'>
              <Image
                source={{ uri: avatar.uri }}
                className='w-20 h-20 rounded-full'
                resizeMode='cover'
              />
              <TouchableOpacity
                onPress={_removeImage}
                className='absolute -top-2 -right-2 bg-red-500 rounded-full p-1'
              >
                <Trash size={16} color='white' />
              </TouchableOpacity>
            </View>
          ) : (
            <DottedCircle
              size={80}
              strokeColor='#919EAB'
              strokeWidth={2}
              dotSpacing={6}
            >
              <View className='bg-neutral p-4 rounded-full'>
                <GalleryAdd size={24} color='#919EAB' variant='Bold' />
              </View>
            </DottedCircle>
          )}
        </TouchableOpacity>

        <View className='mt-4 items-center'>
          <Text className='text-xs text-primary'>Tối thiểu 300x300px</Text>
          <Text className='text-sm text-disabled'>
            JPG hoặc PNG. Tối đa 2MB.
          </Text>
          {avatarError && (
            <Text className='text-xs text-red-500 mt-1'>{avatarError}</Text>
          )}
        </View>
      </View>

      <View className='flex-col gap-4'>
        <View>
          <AppInput
            label='Tên của bạn'
            placeholder='Nhập tên của bạn'
            value={name}
            onChangeText={setName}
            error={nameError}
            required
          />
        </View>
        <View>
          <AppInput
            label='Tuổi'
            placeholder='Nhập tuổi của bạn (tùy chọn)'
            value={age}
            onChangeText={setAge}
            error={ageError}
            keyboardType='numeric'
          />
        </View>

        <AppButton
          title='Tiếp tục'
          onPress={_onCompleteProfile}
          disabled={updateProfileMutation.isPending}
        />
        <AppButton
          title='Bỏ qua'
          className='bg-transparent'
          textStyle='text-secondary'
          onPress={_onSkip}
          disabled={updateProfileMutation.isPending}
        />
      </View>
    </View>
  );
};

export default UserInfoForm;
