import { Text, TouchableOpacity, View } from 'react-native';
import React, { useState } from 'react';
import AppInput from '@/components/form/AppInput';
import AppButton from '@/components/common/AppButton';
import { useRouter } from 'expo-router';
import { ERouteTable } from '@/constants/route-table';
import { useAuth } from '@/modules/auth/hooks/useAuth';
import { z } from 'zod';

const SignInForm = () => {
  const router = useRouter();
  const { sendOtpSignInMutation } = useAuth();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();

  const _handleSignIn = async () => {
    setEmailError(undefined);

    const emailSchema = z.string().email('Email không hợp lệ');
    const parsed = emailSchema.safeParse(email.trim());
    if (!parsed.success) {
      setEmailError(parsed.error.errors[0]?.message || 'Email không hợp lệ');
      return;
    }

    try {
      const result = await sendOtpSignInMutation.mutateAsync({
        email: parsed.data,
      });

      router.push({
        pathname: ERouteTable.VERIFY_EMAIL,
        params: {
          email: parsed.data,
          userId: result.userId,
          type: 'signin',
        },
      });
    } catch (error) {
      console.error('Sign in error:', error);
    }
  };

  const _onSignUpScreen = () => {
    router.push(ERouteTable.SIGIN_UP);
  };

  return (
    <View className='px-8'>
      <Text className='text-3xl text-center text-primary mb-10'>Đăng nhập</Text>
      {/*<GoogleButton title='Đăng nhập bằng Google' />*/}
      {/* <View className='p-6'>
        <Text className='text-sm text-center text-disabled'>
          Hoặc sử dụng email của bạn
        </Text>
      </View> */}
      <View className='flex-col gap-4'>
        <View>
          <AppInput
            label='Email'
            placeholder='user@example.com'
            autoCapitalize='none'
            keyboardType='email-address'
            value={email}
            onChangeText={setEmail}
            error={emailError}
            className='bg-transparent border border-[#919EAB52] h-14 rounded-xl mt-2 px-4'
            // required
          />
        </View>

        <AppButton
          title='Đăng nhập'
          onPress={_handleSignIn}
          disabled={sendOtpSignInMutation.isPending}
        />
        <View className='flex-row gap-2 justify-center'>
          <Text className='text-secondary text-sm'>Bạn cần một tài khoản?</Text>
          <TouchableOpacity onPress={_onSignUpScreen}>
            <Text className='underline text-primary'>Đăng ký</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default SignInForm;
